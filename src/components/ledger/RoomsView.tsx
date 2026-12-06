import { useState } from 'react';
import { Check, Loader2, LogOut, Pencil, Plus, Trash2, UserPlus, X } from 'lucide-react';
import { Modal } from '../Modal';
import { AcToggle, DietMark, Empty, Field, RoomTile, muted, roomState, type Notify } from './ui';
import { TYPES, api, fmtShort, inr, roomKind, stayEnd, todayISO, type Room } from '../../lib/ledger';
import type { BranchId } from '../../data/branchInfo';

/** "101, 102, 110-115" → ["101","102","110",…,"115"] */
function expandNumbers(input: string): string[] {
  const out: string[] = [];
  for (const part of input.split(/[,\s]+/).filter(Boolean)) {
    const m = /^(\d+)-(\d+)$/.exec(part);
    if (m && Number(m[2]) >= Number(m[1]) && Number(m[2]) - Number(m[1]) < 100) {
      for (let n = Number(m[1]); n <= Number(m[2]); n++) out.push(String(n));
    } else out.push(part);
  }
  return [...new Set(out)];
}

const DISMISS_KEY = 'nestlife-ledger-checklist-dismissed';

export function RoomsView({
  branch, rooms, pricingSaved, onChanged, onCheckIn, onOpenResident, onGoPricing, notify, addOpen, setAddOpen,
}: {
  branch: BranchId;
  rooms: Room[];
  pricingSaved: boolean;
  onChanged: () => void;
  onCheckIn: (room?: Room) => void;
  onOpenResident: (id: number) => void;
  onGoPricing: () => void;
  notify: Notify;
  addOpen: boolean;
  setAddOpen: (v: boolean) => void;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const [editing, setEditing] = useState(false);
  const [editRoom, setEditRoom] = useState<number | null>(null);
  const [dismissed, setDismissed] = useState(() => localStorage.getItem(DISMISS_KEY) === '1');
  const room = rooms.find((r) => r.id === open) ?? null;
  const beds = rooms.reduce((n, r) => n + r.capacity, 0);
  const taken = rooms.reduce((n, r) => n + r.residents.length, 0);

  const steps = [
    { done: rooms.length > 0, title: 'Add your rooms', body: 'Type the room numbers once, for example 101-108.', cta: 'Add rooms', go: () => setAddOpen(true) },
    { done: pricingSaved, title: 'Check your rates', body: 'Daily and monthly rent per room type, for AC and non-AC. They pre-fill every amount.', cta: 'Open Pricing', go: onGoPricing },
    { done: taken > 0, title: 'Check in your first guest', body: 'Or just tap any free room on the map below.', cta: 'Check in', go: () => onCheckIn() },
  ];
  const showChecklist = !dismissed && steps.some((s) => !s.done);
  const next = steps.findIndex((s) => !s.done);

  const checklist = showChecklist && (
    <div className="mac-panel p-4 mb-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[15px] font-semibold">Getting started</p>
          <p className={`text-[13px] ${muted}`}>Three quick steps. This card disappears when you are done.</p>
        </div>
        <button type="button" className="mac-icon-btn !w-8 !h-8" aria-label="Hide getting started" onClick={() => { localStorage.setItem(DISMISS_KEY, '1'); setDismissed(true); }}>
          <X className="w-4 h-4" />
        </button>
      </div>
      <ol className="mt-3 space-y-2.5">
        {steps.map((s, i) => (
          <li key={s.title} className="flex items-center gap-3">
            <span className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-[12px] font-semibold shrink-0 ${s.done ? 'bg-brand text-white' : i === next ? 'bg-brand-soft text-brand ring-1 ring-brand/40' : 'bg-black/[0.06] text-ink-3'}`}>
              {s.done ? <Check className="w-3.5 h-3.5" strokeWidth={3} /> : i + 1}
            </span>
            <span className="flex-1 min-w-0">
              <span className={`block text-[14px] font-medium ${s.done ? 'line-through text-ink-3' : ''}`}>{s.title}</span>
              {!s.done && <span className={`block text-[12px] ${muted}`}>{s.body}</span>}
            </span>
            {!s.done && i === next && <button type="button" className="mac-btn !h-8 !px-3 !text-[13px]" onClick={s.go}>{s.cta}</button>}
          </li>
        ))}
      </ol>
    </div>
  );

  if (!rooms.length) {
    return (
      <>
        {checklist}
        <Empty
          title="No rooms yet"
          body="Add the room numbers of this branch once. After that, checking someone in is just tapping a free room."
          action={<button type="button" className="mac-btn-primary mx-auto" onClick={() => setAddOpen(true)}><Plus className="w-4 h-4" /> Add rooms</button>}
        />
        <AddRooms open={addOpen} onClose={() => setAddOpen(false)} branch={branch} onDone={onChanged} notify={notify} />
      </>
    );
  }

  const tap = (r: Room) => {
    if (editing) return setEditRoom(r.id);
    if (r.residents.length === 0) return onCheckIn(r); // free room: straight to check-in
    setOpen(r.id);
  };

  return (
    <>
      {checklist}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {[
          ['Beds taken', `${taken}/${beds}`],
          ['Beds free', String(beds - taken)],
          ['Rooms full', `${rooms.filter((r) => roomState(r) === 'full').length}/${rooms.length}`],
          ['Rooms empty', String(rooms.filter((r) => roomState(r) === 'free').length)],
        ].map(([k, v]) => (
          <div key={k} className="mac-panel px-4 py-3">
            <p className={`text-[12px] ${muted}`}>{k}</p>
            <p className="text-[24px] font-semibold tracking-tight tabular-nums leading-tight">{v}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-5 text-[12px]">
        {[['bg-white ring-1 ring-black/15 dark:bg-[#2c2c2e]', 'Free'], ['bg-brand-soft ring-1 ring-black/10', 'Partly taken'], ['bg-brand', 'Full']].map(([c, l]) => (
          <span key={l} className={`inline-flex items-center gap-1.5 ${muted}`}><span className={`w-3.5 h-3.5 rounded ${c}`} />{l}</span>
        ))}
        <span className="ml-auto flex items-center gap-4">
          <button type="button" className={`font-medium inline-flex items-center gap-1 ${editing ? 'text-[#d70015]' : 'text-brand'}`} onClick={() => setEditing((v) => !v)}>
            {editing ? <><Check className="w-3.5 h-3.5" /> Done editing</> : <><Pencil className="w-3.5 h-3.5" /> Edit rooms</>}
          </button>
          <button type="button" className="text-brand font-medium inline-flex items-center gap-1" onClick={() => setAddOpen(true)}>
            <Plus className="w-3.5 h-3.5" /> Add rooms
          </button>
        </span>
      </div>
      <p className={`text-[13px] mt-1.5 ${muted}`}>
        {editing
          ? 'Tap a room to rename it, change its type, or delete it.'
          : 'Tap a free room to check someone in. Tap a taken room to see who is inside or check them out.'}
      </p>

      {TYPES.map((t) => {
        const list = rooms.filter((r) => r.capacity === t.cap);
        if (!list.length) return null;
        return (
          <section key={t.id} className="mt-5">
            <h2 className="text-[15px] font-semibold mb-2.5">
              {t.label} <span className={`font-normal ${muted}`}>· {list.length} room{list.length > 1 ? 's' : ''}{list.some((r) => r.ac) ? ` · ${list.filter((r) => r.ac).length} AC` : ''}</span>
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-2.5">
              {list.map((r) => <RoomTile key={r.id} room={r} onClick={() => tap(r)} />)}
            </div>
          </section>
        );
      })}

      <RoomSheet room={room} onClose={() => setOpen(null)} onChanged={onChanged} onCheckIn={onCheckIn} onOpenResident={onOpenResident} notify={notify} />
      <RoomSettings room={rooms.find((r) => r.id === editRoom) ?? null} onClose={() => setEditRoom(null)} onChanged={onChanged} notify={notify} />
      <AddRooms open={addOpen} onClose={() => setAddOpen(false)} branch={branch} onDone={onChanged} notify={notify} />
    </>
  );
}

function RoomSheet({
  room, onClose, onChanged, onCheckIn, onOpenResident, notify,
}: {
  room: Room | null;
  onClose: () => void;
  onChanged: () => void;
  onCheckIn: (room: Room) => void;
  onOpenResident: (id: number) => void;
  notify: Notify;
}) {
  const [busy, setBusy] = useState<number | null>(null);
  if (!room) return null;
  const free = room.capacity - room.residents.length;
  const out = async (id: number, name: string) => {
    if (!window.confirm(`Check out ${name} today?`)) return;
    setBusy(id);
    try {
      await api('resident.checkout', { id, date: todayISO() });
      notify('ok', `${name} checked out.`);
      onChanged();
      if (room.residents.length === 1) onClose();
    } catch (e) {
      notify('error', e instanceof Error ? e.message : 'Could not check out.');
    } finally {
      setBusy(null);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={`Room ${room.number}`}
      subtitle={`${roomKind(room)} · ${free ? `${free} bed${free > 1 ? 's' : ''} free` : 'Full'}`}
      footer={
        free > 0 ? (
          <button type="button" className="mac-btn-primary !h-11" onClick={() => { onClose(); onCheckIn(room); }}>
            <UserPlus className="w-4 h-4" /> Check in{free > 1 ? '' : ' the other bed'}
          </button>
        ) : undefined
      }
    >
      <div className="mac-panel mac-rows overflow-hidden">
        {room.residents.map((g) => (
          <div key={g.id} className="flex items-center gap-2 pr-3">
            <button type="button" onClick={() => { onClose(); onOpenResident(g.id); }} className="flex-1 min-w-0 text-left px-4 py-3 flex items-center gap-3 hover:bg-black/[0.03] dark:hover:bg-white/5">
              <span className="w-9 h-9 rounded-full bg-brand-soft text-brand font-semibold inline-flex items-center justify-center shrink-0">{g.name[0]?.toUpperCase()}</span>
              <span className="flex-1 min-w-0">
                <span className="block text-[15px] font-medium truncate">{g.name}</span>
                <span className={`flex items-center gap-1.5 text-[12px] ${muted}`}><DietMark diet={g.diet} />{g.phone} · until {fmtShort(stayEnd(g))} · {inr(g.amount)}</span>
              </span>
            </button>
            <button type="button" className="mac-btn !h-9 !px-3 !text-[13px]" disabled={busy === g.id} onClick={() => out(g.id, g.name)} title="Check out today">
              {busy === g.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LogOut className="w-3.5 h-3.5" />} Out
            </button>
          </div>
        ))}
      </div>
      <p className={`text-[12px] mt-3 ${muted}`}>Tap a name to edit details or make an invoice. “Out” checks them out today.</p>
    </Modal>
  );
}

function RoomSettings({ room, onClose, onChanged, notify }: { room: Room | null; onClose: () => void; onChanged: () => void; notify: Notify }) {
  const [number, setNumber] = useState('');
  const [cap, setCap] = useState(2);
  const [ac, setAc] = useState(false);
  const [busy, setBusy] = useState(false);
  const [seen, setSeen] = useState<number | null>(null);
  if (room && seen !== room.id) { setSeen(room.id); setNumber(room.number); setCap(room.capacity); setAc(!!room.ac); }
  if (!room) return null;
  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try { await fn(); onChanged(); onClose(); } catch (e) { notify('error', e instanceof Error ? e.message : 'Something went wrong.'); } finally { setBusy(false); }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={`Edit room ${room.number}`}
      subtitle={room.residents.length ? `${room.residents.length} staying now. You can rename it but not make it smaller.` : undefined}
      footer={
        <>
          <button type="button" className="mac-btn !text-[#d70015] sm:mr-auto" disabled={busy || room.residents.length > 0} title={room.residents.length ? 'Check everyone out first' : ''}
            onClick={() => window.confirm(`Delete room ${room.number}?`) && run(async () => { await api('rooms.delete', { id: room.id }); notify('ok', 'Room deleted.'); })}>
            <Trash2 className="w-4 h-4" /> Delete
          </button>
          <button type="button" className="mac-btn-primary" disabled={busy || !number.trim()} onClick={() => run(async () => { await api('rooms.update', { id: room.id, number, capacity: cap, ac }); notify('ok', 'Room updated.'); })}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save'}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Room number"><input className="mac-field" value={number} onChange={(e) => setNumber(e.target.value)} /></Field>
        <div className="grid grid-cols-3 gap-2">
          {TYPES.map((t) => (
            <button key={t.id} type="button" aria-pressed={cap === t.cap} onClick={() => setCap(t.cap)} className={`rounded-xl px-3 py-2.5 text-[14px] font-semibold ${cap === t.cap ? 'bg-brand text-white' : 'bg-white dark:bg-[#2c2c2e] shadow-[0_0_0_0.5px_rgba(0,0,0,0.12)]'}`}>{t.label}</button>
          ))}
        </div>
        <AcToggle value={ac} onChange={setAc} />
        <p className={`text-[12px] ${muted}`}>A room can be deleted only if nobody has ever stayed in it, because past stays are kept for invoices.</p>
      </div>
    </Modal>
  );
}

function AddRooms({ open, onClose, branch, onDone, notify }: { open: boolean; onClose: () => void; branch: BranchId; onDone: () => void; notify: Notify }) {
  const [cap, setCap] = useState(2);
  const [ac, setAc] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const numbers = expandNumbers(text);
  const submit = async () => {
    setBusy(true);
    try {
      const r = await api<{ added: number; skipped: string[] }>('rooms.add', { branch, capacity: cap, numbers, ac });
      notify('ok', `${r.added} room${r.added === 1 ? '' : 's'} added${r.skipped.length ? ` (${r.skipped.join(', ')} already existed)` : ''}.`);
      setText('');
      onDone();
      onClose();
    } catch (e) {
      notify('error', e instanceof Error ? e.message : 'Could not add rooms.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add rooms"
      subtitle="Add rooms of one kind at a time (type + AC or Non-AC). Repeat for the others."
      footer={
        <button type="button" className="mac-btn-primary !h-11" disabled={!numbers.length || busy} onClick={submit}>
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Add {numbers.length || ''} room{numbers.length === 1 ? '' : 's'}
        </button>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {TYPES.map((t) => (
            <button key={t.id} type="button" aria-pressed={cap === t.cap} onClick={() => setCap(t.cap)} className={`rounded-xl px-3 py-2.5 text-left ${cap === t.cap ? 'bg-brand text-white' : 'bg-white dark:bg-[#2c2c2e] shadow-[0_0_0_0.5px_rgba(0,0,0,0.12)]'}`}>
              <span className="block text-[14px] font-semibold">{t.label}</span>
              <span className={`block text-[12px] ${cap === t.cap ? 'text-white/80' : muted}`}>{t.short}</span>
            </button>
          ))}
        </div>
        <AcToggle value={ac} onChange={setAc} />
        <Field label="Room numbers" hint="Commas or ranges: 101-108, 201, 203. Rooms that already exist are skipped.">
          <input className="mac-field" value={text} placeholder="101-108, 201" onChange={(e) => setText(e.target.value)} autoFocus />
        </Field>
        {numbers.length > 0 && <p className={`text-[13px] ${muted}`}>Will add {numbers.length} {ac ? 'AC' : 'Non-AC'}: {numbers.slice(0, 30).join(', ')}{numbers.length > 30 ? ' …' : ''}</p>}
      </div>
    </Modal>
  );
}
