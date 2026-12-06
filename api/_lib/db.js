// One tiny database layer with two backends, so the same SQL runs everywhere:
//   • Production → Cloudflare D1 over its HTTP API (CF_ACCOUNT_ID, CF_D1_DATABASE_ID, CF_API_TOKEN)
//   • Local dev  → a SQLite file in .data/ (Node's built-in node:sqlite). D1 *is* SQLite,
//                  so what works here works on D1.

const { CF_ACCOUNT_ID, CF_D1_DATABASE_ID, CF_API_TOKEN } = process.env;
const useD1 = !!(CF_ACCOUNT_ID && CF_D1_DATABASE_ID && CF_API_TOKEN);

let local; // lazily opened node:sqlite handle

async function localDb() {
  if (local) return local;
  // On Vercel the disk is throwaway: refuse to run rather than silently lose data.
  if (process.env.VERCEL) throw Object.assign(new Error('DB_NOT_CONFIGURED'), { notConfigured: true });
  const [{ DatabaseSync }, fs, path] = await Promise.all([
    import('node:sqlite'),
    import('node:fs'),
    import('node:path'),
  ]);
  const file = process.env.LOCAL_DB_PATH || path.join(process.cwd(), '.data', 'ledger.sqlite');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  local = new DatabaseSync(file);
  local.exec('PRAGMA foreign_keys = ON;');
  return local;
}

async function d1(sql, params) {
  const resp = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${CF_ACCOUNT_ID}/d1/database/${CF_D1_DATABASE_ID}/query`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${CF_API_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ sql, params }),
    }
  );
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.success) {
    const msg = (data.errors && data.errors[0] && data.errors[0].message) || `D1 error ${resp.status}`;
    throw new Error(msg);
  }
  const r = data.result && data.result[0];
  return { rows: (r && r.results) || [], changes: r?.meta?.changes ?? 0, lastId: r?.meta?.last_row_id ?? null };
}

async function exec(sql, params = []) {
  if (useD1) return d1(sql, params);
  const db = await localDb();
  const stmt = db.prepare(sql);
  if (/^\s*(select|pragma|with)/i.test(sql)) return { rows: stmt.all(...params), changes: 0, lastId: null };
  const r = stmt.run(...params);
  return { rows: [], changes: Number(r.changes), lastId: Number(r.lastInsertRowid) };
}

export const all = async (sql, params) => (await exec(sql, params)).rows;
export const get = async (sql, params) => (await exec(sql, params)).rows[0] || null;
export const run = (sql, params) => exec(sql, params);
export const backend = () => (useD1 ? 'cloudflare-d1' : 'local-sqlite');
