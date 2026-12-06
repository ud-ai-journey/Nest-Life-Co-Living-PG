// Resident ledger API: rooms, check-ins/outs, pricing and invoices, stored in Cloudflare D1.
// One endpoint, POST { action, ...args }. Everything except `login` and `invoice.public`
// needs the signed session token from `login` in the Authorization header.
//
// Vercel env vars: ADMIN_PASSWORD, CF_ACCOUNT_ID, CF_D1_DATABASE_ID, CF_API_TOKEN
// (optional LEDGER_SECRET to sign sessions with something other than the password).
import { randomBytes } from 'node:crypto';
import { all, get, run, backend } from './_lib/db.js';
import { ensureSchema } from './_lib/schema.js';
import { issueToken, passwordOk, tokenOk } from './_lib/auth.js';

const BRANCHES = ['gowlidoddi', 'financial-district'];
const BRANCH_CODE = { gowlidoddi: 'G', 'financial-district': 'F' };
const MAX_FAILS = 5;
const WINDOW_MS = 10 * 60 * 1000;
const fails = new Map();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class Bad extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}

// ── validation ───────────────────────────────────────────────────────────
const isDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const text = (v, label, max = 120) => {
  const s = String(v ?? '').trim().replace(/\s+/g, ' ');
  if (!s) throw new Bad(`${label} is required.`);
  if (s.length > max) throw new Bad(`${label} is too long.`);
  return s;
};
const phone = (v) => {
  const d = String(v ?? '').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
  if (!/^[6-9]\d{9}$/.test(d)) throw new Bad('Enter a valid 10-digit mobile number.');
  return d;
};
const aadhaar = (v) => {
  const d = String(v ?? '').replace(/\D/g, '');
  if (!d) return ''; // optional
  if (!/^\d{12}$/.test(d)) throw new Bad('Aadhaar number must be 12 digits, or leave it empty.');
  return d;
};
const diet = (v) => {
  if (v !== 'veg' && v !== 'non-veg') throw new Bad('Choose Veg or Non-veg for every guest.');
  return v;
};
const maskAadhaar = (a) => !a ? '' : `XXXX XXXX ${String(a).slice(-4)}`;
const int = (v, label, min = 0, max = 10_000_000) => {
  const n = Math.round(Number(v));
  if (!Number.isFinite(n) || n < min || n > max) throw new Bad(`${label} is not valid.`);
  return n;
};
const branchOf = (v) => {
  if (!BRANCHES.includes(v)) throw new Bad('Unknown branch.');
  return v;
};
const dateOf = (v, label) => {
  if (!isDate(v)) throw new Bad(`${label} must be a date.`);
  return v;
};

// ── helpers ──────────────────────────────────────────────────────────────
const occupantsOf = (roomId) =>
  get(`SELECT COUNT(*) AS n FROM residents WHERE room_id = ? AND status = 'active'`, [roomId]).then((r) => r.n);

async function roomOf(id, branch) {
  const room = await get(`SELECT * FROM rooms WHERE id = ?`, [int(id, 'Room', 1)]);
  if (!room || (branch && room.branch !== branch)) throw new Bad('That room does not exist.', 404);
  return room;
}

const addDaysISO = (iso, n) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

async function makeInvoice(r, from, to, description, amount) {
  const next = (await get(`SELECT COALESCE(MAX(id), 0) + 1 AS n FROM invoices`)).n;
  const yymm = from.slice(2, 4) + from.slice(5, 7);
  const number = `NL-${BRANCH_CODE[r.branch]}-${yymm}-${String(next).padStart(4, '0')}`;
  const token = randomBytes(18).toString('base64url');
  const res = await run(
    `INSERT INTO invoices (number, token, resident_id, branch, bill_name, bill_phone, room_number, period_from, period_to, description, amount)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [number, token, r.id, r.branch, r.name, r.phone, r.room_number, from, to, description, amount]
  );
  return get(`SELECT * FROM invoices WHERE id = ?`, [res.lastId]);
}

const publicResident = (r) => ({ ...r, aadhaar: maskAadhaar(r.aadhaar) });

// ── actions ──────────────────────────────────────────────────────────────
const actions = {
  async load() {
    const rooms = await all(`SELECT * FROM rooms ORDER BY branch, CAST(number AS INTEGER), number`);
    const active = await all(
      `SELECT id, room_id, name, phone, diet, check_in, days, amount FROM residents WHERE status = 'active' ORDER BY id`
    );
    const byRoom = new Map();
    for (const r of active) {
      if (!byRoom.has(r.room_id)) byRoom.set(r.room_id, []);
      byRoom.get(r.room_id).push(r);
    }
    const row = await get(`SELECT value FROM settings WHERE key = 'pricing'`);
    const unpaid = {};
    for (const u of await all(`SELECT branch, COUNT(*) AS n, COALESCE(SUM(amount), 0) AS total FROM invoices WHERE status = 'unpaid' GROUP BY branch`))
      unpaid[u.branch] = { n: u.n, total: u.total };
    return {
      unpaid,
      rooms: rooms.map((r) => ({ ...r, residents: byRoom.get(r.id) || [] })),
      pricing: row ? JSON.parse(row.value) : null,
      backend: backend(),
    };
  },

  async 'rooms.add'({ branch, capacity, numbers, ac }) {
    branchOf(branch);
    const cap = int(capacity, 'Room type', 1, 3);
    if (!Array.isArray(numbers) || !numbers.length || numbers.length > 200) throw new Bad('Add at least one room number.');
    let added = 0;
    const skipped = [];
    for (const raw of numbers) {
      const number = text(raw, 'Room number', 12);
      const exists = await get(`SELECT id FROM rooms WHERE branch = ? AND number = ?`, [branch, number]);
      if (exists) {
        skipped.push(number);
        continue;
      }
      await run(`INSERT INTO rooms (branch, number, capacity, ac) VALUES (?, ?, ?, ?)`, [branch, number, cap, ac ? 1 : 0]);
      added++;
    }
    return { added, skipped };
  },

  async 'rooms.update'({ id, number, capacity, ac }) {
    const room = await roomOf(id);
    const next = number === undefined ? room.number : text(number, 'Room number', 12);
    const cap = capacity === undefined ? room.capacity : int(capacity, 'Room type', 1, 3);
    if (cap < (await occupantsOf(room.id))) throw new Bad('More people are staying here than that room type holds.');
    const clash = await get(`SELECT id FROM rooms WHERE branch = ? AND number = ? AND id != ?`, [room.branch, next, room.id]);
    if (clash) throw new Bad('Another room already has that number.');
    const cool = ac === undefined ? room.ac : ac ? 1 : 0;
    await run(`UPDATE rooms SET number = ?, capacity = ?, ac = ? WHERE id = ?`, [next, cap, cool, room.id]);
    return {};
  },

  async 'rooms.delete'({ id }) {
    const room = await roomOf(id);
    const used = await get(`SELECT COUNT(*) AS n FROM residents WHERE room_id = ?`, [room.id]);
    if (used.n) throw new Bad('This room has stay history, so it can’t be deleted.');
    await run(`DELETE FROM rooms WHERE id = ?`, [room.id]);
    return {};
  },

  async checkin({ branch, room_id, check_in, days, guests, invoice }) {
    branchOf(branch);
    const room = await roomOf(room_id, branch);
    if (!Array.isArray(guests) || !guests.length || guests.length > 3) throw new Bad('Add 1 to 3 guests.');
    const clean = guests.map((g, i) => ({
      name: text(g.name, `Guest ${i + 1} name`),
      phone: phone(g.phone),
      aadhaar: aadhaar(g.aadhaar),
      diet: diet(g.diet),
      amount: int(g.amount, `Guest ${i + 1} amount`, 0),
    }));
    const when = dateOf(check_in, 'Check-in date');
    const stay = int(days, 'Days', 1, 3650);
    const free = room.capacity - (await occupantsOf(room.id));
    if (clean.length > free) throw new Bad(`Room ${room.number} only has ${free} free bed${free === 1 ? '' : 's'}.`);
    const invoices = [];
    for (const g of clean) {
      const ins = await run(
        `INSERT INTO residents (branch, room_id, name, phone, aadhaar, diet, check_in, days, amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [branch, room.id, g.name, g.phone, g.aadhaar, g.diet, when, stay, g.amount]
      );
      if (invoice && g.amount > 0) {
        const label = stay % 30 === 0 ? `${stay / 30} month${stay === 30 ? '' : 's'}` : `${stay} day${stay === 1 ? '' : 's'}`;
        invoices.push(
          await makeInvoice(
            { id: ins.lastId, branch, name: g.name, phone: g.phone, room_number: room.number },
            when,
            addDaysISO(when, stay - 1),
            `Room rent · ${label} · Room ${room.number}`,
            g.amount
          )
        );
      }
    }
    return { room: room.number, invoices };
  },

  async 'residents.list'({ branch, status }) {
    branchOf(branch);
    const rows = await all(
      `SELECT r.*, rm.number AS room_number, rm.capacity AS room_capacity, rm.ac AS room_ac,
              (SELECT COUNT(*) FROM invoices i WHERE i.resident_id = r.id) AS invoice_count,
              (SELECT COALESCE(SUM(amount), 0) FROM invoices i WHERE i.resident_id = r.id AND i.status = 'unpaid') AS unpaid
         FROM residents r JOIN rooms rm ON rm.id = r.room_id
        WHERE r.branch = ? ${status === 'active' || status === 'ended' ? 'AND r.status = ?' : ''}
        ORDER BY (r.status = 'active') DESC, r.check_in DESC, r.id DESC LIMIT 500`,
      status === 'active' || status === 'ended' ? [branch, status] : [branch]
    );
    return { residents: rows.map(publicResident) };
  },

  async 'resident.get'({ id }) {
    const r = await get(
      `SELECT r.*, rm.number AS room_number, rm.capacity AS room_capacity, rm.ac AS room_ac FROM residents r JOIN rooms rm ON rm.id = r.room_id WHERE r.id = ?`,
      [int(id, 'Resident', 1)]
    );
    if (!r) throw new Bad('Resident not found.', 404);
    const invoices = await all(`SELECT * FROM invoices WHERE resident_id = ? ORDER BY id DESC`, [r.id]);
    return { resident: r, invoices };
  },

  async 'resident.update'({ id, name, phone: ph, aadhaar: aa, diet: dt, check_in, days, amount, notes, room_id }) {
    const r = await get(`SELECT * FROM residents WHERE id = ?`, [int(id, 'Resident', 1)]);
    if (!r) throw new Bad('Resident not found.', 404);
    let roomId = r.room_id;
    if (room_id !== undefined && Number(room_id) !== r.room_id) {
      if (r.status !== 'active') throw new Bad('Only people currently staying can move rooms.');
      const room = await roomOf(room_id, r.branch);
      if ((await occupantsOf(room.id)) >= room.capacity) throw new Bad(`Room ${room.number} is full.`);
      roomId = room.id;
    }
    await run(
      `UPDATE residents SET name=?, phone=?, aadhaar=?, diet=?, check_in=?, days=?, amount=?, notes=?, room_id=? WHERE id=?`,
      [
        text(name, 'Name'),
        phone(ph),
        aadhaar(aa),
        dt === '' || dt === undefined || dt === null ? r.diet : diet(dt),
        dateOf(check_in, 'Check-in date'),
        int(days, 'Days', 1, 3650),
        int(amount, 'Amount', 0),
        String(notes ?? '').slice(0, 500),
        roomId,
        r.id,
      ]
    );
    return {};
  },

  async 'resident.checkout'({ id, date, undo }) {
    const r = await get(`SELECT * FROM residents WHERE id = ?`, [int(id, 'Resident', 1)]);
    if (!r) throw new Bad('Resident not found.', 404);
    if (undo) {
      const room = await roomOf(r.room_id);
      if ((await occupantsOf(room.id)) >= room.capacity) throw new Bad(`Room ${room.number} is full now.`);
      await run(`UPDATE residents SET status='active', checked_out_on=NULL WHERE id=?`, [r.id]);
    } else {
      await run(`UPDATE residents SET status='ended', checked_out_on=? WHERE id=?`, [dateOf(date, 'Check-out date'), r.id]);
    }
    return {};
  },

  async 'settings.save'({ pricing }) {
    if (!pricing || typeof pricing !== 'object') throw new Bad('Nothing to save.');
    const out = {};
    for (const b of BRANCHES) {
      const p = pricing[b];
      if (!p) throw new Bad('Fill in the rates for every branch.');
      out[b] = {};
      for (const plan of ['monthly', 'daily']) {
        out[b][plan] = {};
        for (const t of ['single', 'double', 'triple']) {
          const v = p[plan]?.[t];
          // A plain number (older format) means the same rate for AC and non-AC.
          const ac = v && typeof v === 'object' ? v.ac : v;
          const non = v && typeof v === 'object' ? v.non : v;
          out[b][plan][t] = {
            ac: int(ac, `${b} ${plan} ${t} AC rate`, 0, 1_000_000),
            non: int(non, `${b} ${plan} ${t} non-AC rate`, 0, 1_000_000),
          };
        }
      }
    }
    await run(`INSERT INTO settings (key, value) VALUES ('pricing', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`, [
      JSON.stringify(out),
    ]);
    return {};
  },

  async 'invoice.create'({ resident_id, period_from, period_to, description, amount }) {
    const r = await get(
      `SELECT r.*, rm.number AS room_number FROM residents r JOIN rooms rm ON rm.id = r.room_id WHERE r.id = ?`,
      [int(resident_id, 'Resident', 1)]
    );
    if (!r) throw new Bad('Resident not found.', 404);
    const from = dateOf(period_from, 'Start date');
    const to = dateOf(period_to, 'End date');
    if (to < from) throw new Bad('End date is before the start date.');
    return { invoice: await makeInvoice(r, from, to, text(description, 'Description', 200), int(amount, 'Amount', 1)) };
  },

  async 'invoice.list'({ branch }) {
    branchOf(branch);
    return { invoices: await all(`SELECT * FROM invoices WHERE branch = ? ORDER BY id DESC LIMIT 500`, [branch]) };
  },

  async 'invoice.setStatus'({ id, status, paid_on }) {
    const inv = await get(`SELECT id FROM invoices WHERE id = ?`, [int(id, 'Invoice', 1)]);
    if (!inv) throw new Bad('Invoice not found.', 404);
    if (status === 'paid') await run(`UPDATE invoices SET status='paid', paid_on=? WHERE id=?`, [dateOf(paid_on, 'Paid date'), inv.id]);
    else await run(`UPDATE invoices SET status='unpaid', paid_on=NULL WHERE id=?`, [inv.id]);
    return {};
  },

  async 'invoice.delete'({ id }) {
    await run(`DELETE FROM invoices WHERE id = ?`, [int(id, 'Invoice', 1)]);
    return {};
  },
};

// Public: the link sent to a resident. Unguessable token; only invoice fields, never Aadhaar.
async function publicInvoice({ token }) {
  if (typeof token !== 'string' || token.length < 12) throw new Bad('Invoice not found.', 404);
  const inv = await get(
    `SELECT number, branch, bill_name, bill_phone, room_number, period_from, period_to, description, amount, status, paid_on, created_at FROM invoices WHERE token = ?`,
    [token]
  );
  if (!inv) throw new Bad('Invoice not found.', 404);
  return { invoice: inv };
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const action = String(body.action || '');

    if (action === 'login') {
      if (!process.env.ADMIN_PASSWORD) return res.status(503).json({ error: 'Admin password is not set up yet.' });
      const ip = String(req.headers['x-forwarded-for'] || 'local').split(',')[0].trim();
      const now = Date.now();
      let rec = fails.get(ip);
      if (rec && now - rec.first > WINDOW_MS) fails.delete(ip), (rec = undefined);
      if (rec && rec.n >= MAX_FAILS) return res.status(429).json({ error: 'Too many wrong attempts. Try again in 10 minutes.' });
      if (passwordOk(String(body.password || ''))) {
        fails.delete(ip);
        return res.status(200).json({ token: issueToken() });
      }
      fails.set(ip, { n: (rec ? rec.n : 0) + 1, first: rec ? rec.first : now });
      await sleep(1000);
      return res.status(401).json({ error: 'Wrong password.' });
    }

    if (action === 'invoice.public') {
      await ensureSchema();
      return res.status(200).json(await publicInvoice(body));
    }

    if (!tokenOk(req.headers.authorization)) return res.status(401).json({ error: 'Please sign in again.' });
    const fn = actions[action];
    if (!fn) return res.status(400).json({ error: 'Unknown action.' });
    await ensureSchema();
    return res.status(200).json(await fn(body));
  } catch (e) {
    if (e instanceof Bad) return res.status(e.status).json({ error: e.message });
    if (e && e.notConfigured) return res.status(503).json({ error: 'The database is not connected yet. Add the Cloudflare D1 keys in Vercel (see docs/RESIDENT-LEDGER-SETUP.md).' });
    console.error('ledger error', e);
    return res.status(500).json({ error: 'Something went wrong on the server. Please try again.' });
  }
}
