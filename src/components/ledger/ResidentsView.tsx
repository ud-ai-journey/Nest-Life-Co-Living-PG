import { useCallback, useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, FileText, Loader2, LogOut, RotateCcw, Search } from 'lucide-react';
import { Modal } from '../Modal';
import { Chip, DietMark, DietPicker, Empty, Field, StatusPill, muted, type Notify } from './ui';
import { fmtAadhaar } from './CheckInSheet';
import {
  addDays, addMonths, api, daysBetween, fmtDate, fmtShort, inr, rateOf, roomKind, stayEnd, suggestAmount, todayISO, typeOf,
  type Diet, type Invoice, type Pricing, type Resident, type Room,
} from '../../lib/ledger';
import type { BranchId } from '../../data/branchInfo';

type Filter = 'active' | 'ended' | 'all';

export function ResidentsView({ branch, refreshKey, onOpen }: { branch: BranchId; refreshKey: number; onOpen: (id: number) => void }) {
  const [filter, setFilter] = useState<Filter>('active');
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<Resident[] | null>(null);

  useEffect(() => {
    let live = true;
    setRows(null);
    api<{ residents: Resident[] }>('residents.list', { branch, status: filter }).then((r) => live && setRows(r.residents)).catch(() => live && setRows([]));
    return () => { live = false; };
  }, [branch, filter, refreshKey]);

  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (rows ?? []).filter((r) => !s || r.name.toLowerCase().includes(s) || r.phone.includes(s) || r.room_number.toLowerCase() === s);
  }, [rows, q]);

  return (
    <>
      <div className="flex flex-col sm:flex-row gap-2.5">
        <label className="mac-field flex items-center gap-2 flex-1">
          <Search className="w-4 h-4 text-ink-3 shrink-0" />
          <input className="flex-1 bg-transparent outline-none min-w-0" placeholder="Search name, mobile or room" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search residents" />
        </label>
        <div className="mac-segmented">
          {([['active', 'Staying'], ['ended', 'Past'], ['all', 'All']] as const).map(([id, l]) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)} className="mac-segment px-4">{l}</button>
          ))}
        </div>
      </div>

      <div className="mt-4">
        {rows === null ? (
          <p className="text-center py-14"><Loader2 className="w-5 h-5 animate-spin inline text-ink-3" /></p>
        ) : shown.length === 0 ? (
          <Empty title={q ? 'No match' : 'Nobody here yet'} body={q ? 'Try a different name, number or room.' : 'People you check in will show up here.'} />
        ) : (
          <div className="mac-panel mac-rows overflow-hidden">
            {shown.map((r) => (
              <button key={r.id} type="button" onClick={() => onOpen(r.id)} className="w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-black/[0.03] dark:hover:bg-white/5">
                <span className={`w-10 h-10 rounded-full font-semibold inline-flex items-center justify-center shrink-0 ${r.status === 'active' ? 'bg-brand-soft text-brand' : 'bg-black/[0.06] text-ink-2'}`}>{r.name[0]?.toUpperCase()}</span>
                <span className="flex-1 min-w-0">
                  <span className="flex items-center gap-1.5 text-[15px] font-medium"><span className="truncate">{r.name}</span><DietMark diet={r.diet} /></span>
                  <span className={`block text-[12px] truncate ${muted}`}>
                    Room {r.room_number} · {fmtShort(r.check_in)} → {fmtShort(r.checked_out_on ?? stayEnd(r))} · {r.phone}
                  </span>
                </span>
                <span className="text-right shrink-0">
                  <span className="block text-[14px] tabular-nums">{inr(r.amount)}</span>
                  {r.status === 'ended' ? <StatusPill tone="grey">Left</StatusPill> : (
                    <span className="flex flex-col items-end gap-1">
                      {r.unpaid ? <StatusPill tone="amber">{inr(r.unpaid)} unpaid</StatusPill> : null}
                      {(() => {
                        const left = daysBetween(todayISO(), stayEnd(r));
                        return left < 0 ? <StatusPill tone="red">Stay ended</StatusPill> : left <= 3 ? <StatusPill tone="amber">{left === 0 ? 'Ends today' : `Ends in ${left}d`}</StatusPill> : null;
                      })()}
                    </span>
                  )}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

// ── one resident ─────────────────────────────────────────────────────────

const PERIODS = [
  { id: 'd1', label: '1 day', kind: 'day', n: 1 },
  { id: 'd3', label: '3 days', kind: 'day', n: 3 },
  { id: 'w1', label: '1 week', kind: 'day', n: 7 },
  { id: 'm1', label: '1 month', kind: 'month', n: 1 },
  { id: 'm2', label: '2 months', kind: 'month', n: 2 },
  { id: 'm3', label: '3 months', kind: 'month', n: 3 },
  { id: 'custom', label: 'Custom', kind: 'custom', n: 0 },
] as const;

export function ResidentSheet({
  id, onClose, rooms, pricing, onChanged, onInvoice, notify,
}: {
  id: number | null;
  onClose: () => void;
  rooms: Room[];
  pricing: Pricing;
  onChanged: () => void;
  onInvoice: (inv: Invoice) => void;
  notify: Notify;
}) {
  const [res, setRes] = useState<Resident | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [busy, setBusy] = useState('');
  const [showAadhaar, setShowAadhaar] = useState(false);
  const [f, setF] = useState({ name: '', phone: '', aadhaar: '', diet: '', check_in: '', days: '', amount: '', notes: '', room_id: 0 });
  const [out, setOut] = useState(todayISO());
  // invoice builder
  const [period, setPeriod] = useState<(typeof PERIODS)[number]['id']>('m1');
  const [from, setFrom] = useState(todayISO());
  const [to, setTo] = useState(todayISO());
  const [amt, setAmt] = useState('');
  const [amtTouched, setAmtTouched] = useState(false);
  const [desc, setDesc] = useState('');
  const [descTouched, setDescTouched] = useState(false);

  const load = useCallback(async () => {
    if (id === null) return;
    const r = await api<{ resident: Resident; invoices: Invoice[] }>('resident.get', { id });
    setRes(r.resident);
    setInvoices(r.invoices);
    const x = r.resident;
    setF({ name: x.name, phone: x.phone, aadhaar: fmtAadhaar(x.aadhaar), diet: x.diet, check_in: x.check_in, days: String(x.days), amount: String(x.amount), notes: x.notes ?? '', room_id: x.room_id });
    setFrom(r.invoices[0] ? addDays(r.invoices[0].period_to, 1) : x.check_in);
    if (x.days < 30 && r.invoices.length === 0) {
      // Short stay, not billed yet: default to the whole stay at the agreed amount.
      setPeriod('custom');
      setFrom(x.check_in);
      setTo(stayEnd(x));
      setAmt(String(x.amount));
      setAmtTouched(true);
    } else {
      setPeriod(x.days >= 30 ? 'm1' : 'd1');
      setAmtTouched(false);
    }
    setDescTouched(false);
    setShowAadhaar(false);
  }, [id]);

  useEffect(() => {
    setRes(null);
    load().catch((e) => notify('error', e instanceof Error ? e.message : 'Could not open.'));
  }, [load, notify]);

  const p = PERIODS.find((x) => x.id === period)!;
  const type = res ? typeOf(res.room_capacity).id : 'single';
  const span = useMemo(() => {
    if (p.kind === 'custom') return { end: to, days: Math.max(1, daysBetween(from, to) + 1) };
    if (p.kind === 'month') { const end = addDays(addMonths(from, p.n), -1); return { end, days: daysBetween(from, end) + 1 }; }
    return { end: addDays(from, p.n - 1), days: p.n };
  }, [p, from, to]);
  const suggestion = useMemo(() => {
    if (!res) return 0;
    const ac = !!res.room_ac;
    if (p.kind === 'month') return rateOf(pricing, res.branch, 'monthly', type, ac) * p.n;
    return suggestAmount(pricing, res.branch, type, span.days, ac);
  }, [res, p, pricing, type, span.days]);
  useEffect(() => { if (!amtTouched) setAmt(suggestion ? String(suggestion) : ''); }, [suggestion, amtTouched]);
  const autoDesc = `Room rent · ${p.kind === 'custom' ? `${span.days} day${span.days > 1 ? 's' : ''}` : p.label}${res ? ` · Room ${res.room_number}` : ''}`;
  useEffect(() => { if (!descTouched) setDesc(autoDesc); }, [autoDesc, descTouched]);

  if (id === null) return null;

  const freeRooms = rooms.filter((r) => res && r.branch === res.branch && (r.id === res.room_id || r.residents.length < r.capacity));
  const run = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    try { await fn(); } catch (e) { notify('error', e instanceof Error ? e.message : 'Something went wrong.'); } finally { setBusy(''); }
  };

  const save = () => run('save', async () => {
    await api('resident.update', { id, ...f, days: Number(f.days), amount: Number(f.amount) });
    notify('ok', 'Saved.');
    onChanged();
    await load();
  });
  const checkout = () => run('out', async () => {
    await api('resident.checkout', { id, date: out });
    notify('ok', `${res?.name} checked out.`);
    onChanged();
    onClose();
  });
  const reopen = () => run('out', async () => {
    await api('resident.checkout', { id, undo: true });
    notify('ok', 'Back to staying.');
    onChanged();
    await load();
  });
  const makeInvoice = () => run('inv', async () => {
    const r = await api<{ invoice: Invoice }>('invoice.create', { resident_id: id, period_from: from, period_to: span.end, description: desc, amount: Number(amt) });
    onChanged();
    await load();
    onInvoice(r.invoice);
  });

  return (
    <Modal open wide onClose={onClose} title={res?.name ?? 'Loading…'} subtitle={res ? `Room ${res.room_number} · ${res.status === 'active' ? 'Staying' : `Left ${fmtDate(res.checked_out_on ?? res.check_in)}`}` : undefined}>
      {!res ? (
        <p className="text-center py-10"><Loader2 className="w-5 h-5 animate-spin inline text-ink-3" /></p>
      ) : (
        <div className="space-y-6">
          {/* Invoice builder */}
          <section>
            <p className="mac-label mb-2">New invoice</p>
            <div className="mac-panel p-3.5 space-y-3.5">
              <div className="flex flex-wrap gap-1.5">
                {PERIODS.map((x) => <Chip key={x.id} active={period === x.id} onClick={() => { setPeriod(x.id); setAmtTouched(false); setDescTouched(false); }}>{x.label}</Chip>)}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <Field label="From"><input type="date" className="mac-field" value={from} onChange={(e) => e.target.value && setFrom(e.target.value)} /></Field>
                {p.kind === 'custom' ? (
                  <Field label="To"><input type="date" className="mac-field" value={to} min={from} onChange={(e) => e.target.value && setTo(e.target.value)} /></Field>
                ) : (
                  <Field label="To"><div className="mac-field flex items-center text-ink-2">{fmtDate(span.end)}</div></Field>
                )}
              </div>
              <div className="grid grid-cols-[1fr_8rem] gap-2.5">
                <Field label="Description"><input className="mac-field" value={desc} onChange={(e) => { setDescTouched(true); setDesc(e.target.value); }} /></Field>
                <Field label="Amount ₹"><input className="mac-field tabular-nums" inputMode="numeric" value={amt} onChange={(e) => { setAmtTouched(true); setAmt(e.target.value.replace(/\D/g, '')); }} /></Field>
              </div>
              <div className="flex items-center gap-3">
                <p className={`text-[12px] flex-1 ${muted}`}>
                  {suggestion ? <>From your {res.room_ac ? 'AC' : 'non-AC'} rates: {inr(suggestion)}{amtTouched && Number(amt) !== suggestion && <> · <button type="button" className="text-brand font-medium" onClick={() => setAmtTouched(false)}>use it</button></>}</> : 'No rate set yet — type the amount.'}
                </p>
                <button type="button" className="mac-btn-primary" disabled={!Number(amt) || !desc.trim() || busy === 'inv'} onClick={makeInvoice}>
                  {busy === 'inv' ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />} Generate
                </button>
              </div>
            </div>
          </section>

          {invoices.length > 0 && (
            <section>
              <p className="mac-label mb-2">Invoices</p>
              <div className="mac-panel mac-rows overflow-hidden">
                {invoices.map((i) => (
                  <button key={i.id} type="button" onClick={() => onInvoice(i)} className="w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-black/[0.03] dark:hover:bg-white/5">
                    <span className="flex-1 min-w-0">
                      <span className="block text-[14px] font-medium truncate">{i.description}</span>
                      <span className={`block text-[12px] ${muted}`}>{i.number} · {fmtShort(i.period_from)} – {fmtShort(i.period_to)}</span>
                    </span>
                    <span className="text-[14px] tabular-nums">{inr(i.amount)}</span>
                    <StatusPill tone={i.status === 'paid' ? 'green' : 'amber'}>{i.status === 'paid' ? 'Paid' : 'Unpaid'}</StatusPill>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Details */}
          <section>
            <p className="mac-label mb-2">Details</p>
            <div className="mac-panel p-3.5 space-y-3">
              <Field label="Name"><input className="mac-field" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
              <div className="grid sm:grid-cols-2 gap-3">
                <Field label="Mobile"><input className="mac-field" inputMode="numeric" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value.replace(/[^\d+\s]/g, '').slice(0, 14) })} /></Field>
                <Field label="Aadhaar (optional)">
                  <div className="mac-field flex items-center gap-2 !pr-2">
                    <input className="flex-1 bg-transparent outline-none min-w-0 tabular-nums" inputMode="numeric" type={showAadhaar ? 'text' : 'password'} value={showAadhaar ? f.aadhaar : f.aadhaar.replace(/\d/g, '•')} readOnly={!showAadhaar && !!f.aadhaar} onChange={(e) => setF({ ...f, aadhaar: fmtAadhaar(e.target.value) })} />
                    <button type="button" className="mac-icon-btn !w-8 !h-8" aria-label={showAadhaar ? 'Hide Aadhaar' : 'Show Aadhaar'} onClick={() => setShowAadhaar((v) => !v)}>
                      {showAadhaar ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </Field>
              </div>
              <div>
                <span className="block text-[13px] font-medium text-ink-2 dark:text-[#aeaeb2] mb-1.5">Food</span>
                <DietPicker value={f.diet as Diet | ''} onChange={(d) => setF({ ...f, diet: d })} label="Food preference" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <div className="col-span-2 sm:col-span-1"><Field label="Check-in"><input type="date" className="mac-field" value={f.check_in} onChange={(e) => e.target.value && setF({ ...f, check_in: e.target.value })} /></Field></div>
                <Field label="Days"><input className="mac-field tabular-nums" inputMode="numeric" value={f.days} onChange={(e) => setF({ ...f, days: e.target.value.replace(/\D/g, '') })} /></Field>
                <Field label="₹ charged"><input className="mac-field tabular-nums" inputMode="numeric" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value.replace(/\D/g, '') })} /></Field>
              </div>
              {res.status === 'active' && (
                <Field label="Room">
                  <select className="mac-field" value={f.room_id} onChange={(e) => setF({ ...f, room_id: Number(e.target.value) })}>
                    {freeRooms.map((r) => <option key={r.id} value={r.id}>Room {r.number} · {roomKind(r)}</option>)}
                  </select>
                </Field>
              )}
              <Field label="Notes"><input className="mac-field" value={f.notes} placeholder="Optional" onChange={(e) => setF({ ...f, notes: e.target.value })} /></Field>
              <button type="button" className="mac-btn-primary w-full !h-11" onClick={save} disabled={busy === 'save'}>
                {busy === 'save' ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save changes'}
              </button>
            </div>
          </section>

          {/* Exit */}
          <section>
            <p className="mac-label mb-2">{res.status === 'active' ? 'Check out' : 'Stay ended'}</p>
            <div className="mac-panel p-3.5">
              {res.status === 'active' ? (
                <div className="flex items-end gap-2.5">
                  <div className="flex-1"><Field label="Leaving on"><input type="date" className="mac-field" value={out} onChange={(e) => e.target.value && setOut(e.target.value)} /></Field></div>
                  <button type="button" className="mac-btn !h-10" onClick={checkout} disabled={busy === 'out'}>
                    {busy === 'out' ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />} Check out
                  </button>
                </div>
              ) : (
                <button type="button" className="mac-btn" onClick={reopen} disabled={busy === 'out'}><RotateCcw className="w-4 h-4" /> Undo check-out</button>
              )}
            </div>
          </section>
        </div>
      )}
    </Modal>
  );
}
