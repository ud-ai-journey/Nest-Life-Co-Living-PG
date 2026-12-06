import { useEffect, useMemo, useState } from 'react';
import { Loader2, Plus, Snowflake } from 'lucide-react';
import { Modal } from '../Modal';
import { Field, Chip, DietPicker, RoomTile, muted, type Notify } from './ui';
import {
  TYPES, api, inr, suggestAmount, todayISO, typeOf,
  type Diet, type Invoice, type Pricing, type Room, type RoomType,
} from '../../lib/ledger';
import type { BranchId } from '../../data/branchInfo';

interface GuestForm { name: string; phone: string; aadhaar: string; diet: Diet | '' }
const blank = (): GuestForm => ({ name: '', phone: '', aadhaar: '', diet: '' });
type AcPref = 'any' | 'ac' | 'non';
const DAY_CHIPS = [1, 2, 3, 7, 15, 30, 60, 90];

/** Aadhaar is optional: empty is fine, otherwise it must be 12 digits. */
const aadhaarOk = (v: string) => { const n = v.replace(/\D/g, '').length; return n === 0 || n === 12; };
export const fmtAadhaar = (v: string) => v.replace(/\D/g, '').slice(0, 12).replace(/(\d{4})(?=\d)/g, '$1 ');

export function CheckInSheet({
  open, onClose, branch, rooms, pricing, presetRoom, onDone, notify, onAddRooms,
}: {
  open: boolean;
  onClose: () => void;
  branch: BranchId;
  rooms: Room[];
  pricing: Pricing;
  presetRoom?: Room | null;
  onDone: (result: { room: string; invoices: Invoice[] }) => void;
  notify: Notify;
  onAddRooms: () => void;
}) {
  const [type, setType] = useState<RoomType>('double');
  const [count, setCount] = useState(2);
  const [guests, setGuests] = useState<GuestForm[]>([blank(), blank()]);
  const [date, setDate] = useState(todayISO());
  const [days, setDays] = useState(30);
  const [amount, setAmount] = useState('');
  const [touched, setTouched] = useState(false);
  const [roomId, setRoomId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [withInvoice, setWithInvoice] = useState(true);
  const [acPref, setAcPref] = useState<AcPref>('any');

  const cap = TYPES.find((t) => t.id === type)!.cap;

  // Fresh form each time the sheet opens (or opens for a specific room).
  useEffect(() => {
    if (!open) return;
    const t = presetRoom ? typeOf(presetRoom.capacity).id : 'double';
    const free = presetRoom ? presetRoom.capacity - presetRoom.residents.length : TYPES.find((x) => x.id === t)!.cap;
    setType(t);
    setCount(free);
    setGuests(Array.from({ length: free }, blank));
    setDate(todayISO());
    setDays(30);
    setTouched(false);
    setRoomId(presetRoom ? presetRoom.id : null);
    setAcPref('any');
  }, [open, presetRoom]);

  const pickType = (t: RoomType) => {
    const c = TYPES.find((x) => x.id === t)!.cap;
    setType(t);
    setCount(c);
    setGuests((g) => Array.from({ length: c }, (_, i) => g[i] ?? blank()));
  };
  const pickCount = (n: number) => {
    setCount(n);
    setGuests((g) => Array.from({ length: n }, (_, i) => g[i] ?? blank()));
  };

  // AC rooms cost more: price by the chosen room, or by the AC filter until a room is picked.
  const chosen = rooms.find((r) => r.id === roomId);
  const isAc = chosen ? !!chosen.ac : acPref === 'ac';
  const suggested = useMemo(() => suggestAmount(pricing, branch, type, Math.max(1, days), isAc), [pricing, branch, type, days, isAc]);
  useEffect(() => {
    if (!touched) setAmount(suggested ? String(suggested) : '');
  }, [suggested, touched]);

  const fits = rooms.filter((r) => r.capacity === cap && r.capacity - r.residents.length >= count);
  const hasAc = fits.some((r) => r.ac);
  const hasNon = fits.some((r) => !r.ac);
  const eligible = fits.filter((r) => acPref === 'any' || (acPref === 'ac') === !!r.ac);
  // Keep the chosen room only while it still fits the type and number of guests.
  useEffect(() => {
    if (roomId !== null && !eligible.some((r) => r.id === roomId)) setRoomId(null);
  }, [eligible, roomId]);
  const filled = guests.slice(0, count);
  const ok =
    roomId !== null &&
    Number(amount) > 0 &&
    days >= 1 &&
    filled.every((g) => g.name.trim() && g.phone.replace(/\D/g, '').length >= 10 && aadhaarOk(g.aadhaar) && g.diet);

  /** Tells the admin exactly what is still missing instead of a vague message. */
  const missing = () => {
    const bad = filled.findIndex((g) => !g.name.trim() || g.phone.replace(/\D/g, '').length < 10 || !aadhaarOk(g.aadhaar) || !g.diet);
    if (bad >= 0) {
      const g = filled[bad];
      const who = count > 1 ? `guest ${bad + 1}` : 'the guest';
      return !g.name.trim() ? `Enter ${who}'s name` : g.phone.replace(/\D/g, '').length < 10 ? `Enter ${who}'s 10-digit mobile` : !aadhaarOk(g.aadhaar) ? `${who}'s Aadhaar must be 12 digits (or empty)` : `Choose Veg or Non-veg for ${who}`;
    }
    if (!(days >= 1)) return 'Enter how many days';
    if (!(Number(amount) > 0)) return 'Enter the amount';
    if (roomId === null) return 'Pick a room below';
    return '';
  };

  const submit = async () => {
    setBusy(true);
    try {
      const r = await api<{ room: string; invoices: Invoice[] }>('checkin', {
        branch,
        room_id: roomId,
        check_in: date,
        days,
        invoice: withInvoice,
        guests: filled.map((g) => ({ ...g, amount: Number(amount) })),
      });
      onDone(r);
      onClose();
    } catch (e) {
      notify('error', e instanceof Error ? e.message : 'Could not check in.');
    } finally {
      setBusy(false);
    }
  };

  const setG = (i: number, patch: Partial<GuestForm>) => setGuests((g) => g.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  return (
    <Modal
      open={open}
      onClose={onClose}
      wide
      title="Check in"
      subtitle="Pick the room type, add the guests, choose the room."
      footer={
        <>
          <p className={`text-[13px] sm:mr-auto self-center ${muted}`}>
            {ok ? `${count} guest${count > 1 ? 's' : ''} · ${inr(Number(amount))} each` : missing()}
          </p>
          <button type="button" className="mac-btn-primary !h-11 sm:min-w-40" disabled={!ok || busy} onClick={submit}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Check in'}
          </button>
        </>
      }
    >
      <div className="space-y-6">
        <section>
          <p className="mac-label mb-2">1 · Room type</p>
          <div className="grid grid-cols-3 gap-2">
            {TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => pickType(t.id)}
                aria-pressed={type === t.id}
                className={`rounded-xl px-3 py-3 text-left transition ${
                  type === t.id
                    ? 'bg-brand text-white shadow-md'
                    : 'bg-white dark:bg-[#2c2c2e] shadow-[0_0_0_0.5px_rgba(0,0,0,0.12)] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.12)]'
                }`}
              >
                <span className="block text-[15px] font-semibold leading-tight">{t.label}</span>
                <span className={`block text-[12px] mt-0.5 ${type === t.id ? 'text-white/80' : muted}`}>{t.short}</span>
              </button>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-2">
            <p className="mac-label">2 · Guests</p>
            {cap > 1 && (
              <div className="mac-segmented" role="group" aria-label="How many people are arriving">
                {Array.from({ length: cap }, (_, i) => i + 1).map((n) => (
                  <button key={n} type="button" aria-pressed={count === n} onClick={() => pickCount(n)} className="mac-segment !px-3">
                    {n}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="space-y-3">
            {filled.map((g, i) => (
              <div key={i} className="mac-panel p-3.5 space-y-2.5">
                {count > 1 && <p className={`text-[12px] font-semibold ${muted}`}>Guest {i + 1}</p>}
                <input className="mac-field" placeholder="Full name" value={g.name} autoComplete="off" onChange={(e) => setG(i, { name: e.target.value })} aria-label={`Guest ${i + 1} name`} />
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <input className="mac-field" placeholder="Mobile number" inputMode="numeric" autoComplete="off" value={g.phone} onChange={(e) => setG(i, { phone: e.target.value.replace(/[^\d+\s]/g, '').slice(0, 14) })} aria-label={`Guest ${i + 1} mobile`} />
                  <input className="mac-field tabular-nums" placeholder="Aadhaar (optional)" inputMode="numeric" autoComplete="off" value={g.aadhaar} onChange={(e) => setG(i, { aadhaar: fmtAadhaar(e.target.value) })} aria-label={`Guest ${i + 1} Aadhaar`} />
                </div>
                <DietPicker value={g.diet} onChange={(d) => setG(i, { diet: d })} label={`Guest ${i + 1} food preference`} />
              </div>
            ))}
          </div>
        </section>

        <section>
          <p className="mac-label mb-2">3 · Stay & charge</p>
          <div className="mac-panel p-3.5 space-y-3.5">
            <div className="flex flex-wrap gap-1.5">
              {DAY_CHIPS.map((d) => (
                <Chip key={d} active={days === d} onClick={() => setDays(d)}>
                  {d === 1 ? '1 day' : d === 30 ? '1 month' : d === 60 ? '2 months' : d === 90 ? '3 months' : `${d} days`}
                </Chip>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <div className="col-span-2 sm:col-span-1">
                <Field label="Check-in date">
                  <input type="date" className="mac-field" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
                </Field>
              </div>
              <Field label="Days">
                <input className="mac-field tabular-nums" inputMode="numeric" value={days || ''} onChange={(e) => setDays(Math.min(3650, Number(e.target.value.replace(/\D/g, '')) || 0))} />
              </Field>
              <Field label="₹ per person">
                <input className="mac-field tabular-nums" inputMode="numeric" value={amount} onChange={(e) => { setTouched(true); setAmount(e.target.value.replace(/\D/g, '')); }} />
              </Field>
            </div>
            <p className={`text-[12px] ${muted}`}>
              {touched && suggested ? (
                <>
                  Suggested {inr(suggested)} from your {isAc ? 'AC' : 'non-AC'} rates.{' '}
                  <button type="button" className="text-brand font-medium" onClick={() => setTouched(false)}>Use it</button>
                </>
              ) : suggested ? (
                `Filled from your ${isAc ? 'AC' : 'non-AC'} ${days < 30 ? 'daily' : 'monthly'} rate. You can change it.`
              ) : (
                `No ${isAc ? 'AC' : 'non-AC'} rate set for this room type yet. Type the amount, or set rates in Pricing.`
              )}
            </p>
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-2">
            <p className="mac-label">4 · Room</p>
            {hasAc && hasNon && (
              <div className="mac-segmented" role="group" aria-label="Filter rooms by AC">
                {([['any', 'All'], ['ac', 'AC'], ['non', 'Non-AC']] as const).map(([id, l]) => (
                  <button key={id} type="button" aria-pressed={acPref === id} onClick={() => setAcPref(id)} className="mac-segment !px-3">
                    {id === 'ac' && <Snowflake className="w-3.5 h-3.5 mr-1 inline" aria-hidden="true" />}{l}
                  </button>
                ))}
              </div>
            )}
          </div>
          {eligible.length ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              {eligible.map((r) => (
                <RoomTile key={r.id} room={r} freeOnly selected={roomId === r.id} onClick={() => setRoomId(r.id)} />
              ))}
            </div>
          ) : (
            <div className="mac-panel p-4 text-[14px]">
              <p className={muted}>
                No {acPref === 'ac' ? 'AC ' : acPref === 'non' ? 'non-AC ' : ''}{typeOf(cap).label.toLowerCase()} room has {count} free bed{count > 1 ? 's' : ''}.
                {rooms.every((r) => r.capacity !== cap) && ' None added yet.'}
              </p>
              <button type="button" className="mac-btn mt-3 !h-9" onClick={() => { onClose(); onAddRooms(); }}>
                <Plus className="w-4 h-4" /> Add rooms
              </button>
            </div>
          )}
        </section>

        <label className="flex items-start gap-3 mac-panel p-3.5 cursor-pointer">
          <input type="checkbox" className="mt-0.5 w-[18px] h-[18px] accent-[#2f7d1e]" checked={withInvoice} onChange={(e) => setWithInvoice(e.target.checked)} />
          <span>
            <span className="block text-[14px] font-medium">Also create the invoice now</span>
            <span className={`block text-[12px] ${muted}`}>You can send it on WhatsApp right after check-in. Untick to bill later.</span>
          </span>
        </label>
      </div>
    </Modal>
  );
}
