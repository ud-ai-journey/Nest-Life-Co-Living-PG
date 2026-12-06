import { useState } from 'react';
import { Loader2, Plus, Trash2, UserPlus } from 'lucide-react';
import { Modal } from '../Modal';
import { Empty, Field, RoomTile, muted, roomState, type Notify } from './ui';
import { TYPES, api, fmtShort, inr, stayEnd, typeOf, type Room } from '../../lib/ledger';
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

export function RoomsView({
  branch, rooms, onChanged, onCheckIn, onOpenResident, notify, addOpen, setAddOpen,
}: {
  branch: BranchId;
  rooms: Room[];
  onChanged: () => void;
  onCheckIn: (room?: Room) => void;
  onOpenResident: (id: number) => void;
  notify: Notify;
  addOpen: boolean;
  setAddOpen: (v: boolean) => void;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const room = rooms.find((r) => r.id === open) ?? null;
  const beds = rooms.reduce((n, r) => n + r.capacity, 0);
  const taken = rooms.reduce((n, r) => n + r.residents.length, 0);

  if (!rooms.length) {
    return (
      <>
        <Empty
          title="Add your rooms first"
          body="Tell us the room numbers once. After that, check-ins just pick a free room."
          action={<button type="button" className="mac-btn-primary mx-auto" onClick={() => setAddOpen(true)}><Plus className="w-4 h-4" /> Add rooms</button>}
        />
        <AddRooms open={addOpen} onClose={() => setAddOpen(false)} branch={branch} onDone={onChanged} notify={notify} />
      </>
    );
  }

  return (
    <>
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

      <div className="flex items-center gap-4 mt-5 mb-1 text-[12px]">
        {[['bg-white ring-1 ring-black/15 dark:bg-[#2c2c2e]', 'Free'], ['bg-brand-soft ring-1 ring-black/10', 'Partly taken'], ['bg-brand', 'Full']].map(([c, l]) => (
          <span key={l} className={`inline-flex items-center gap-1.5 ${muted}`}><span className={`w-3.5 h-3.5 rounded ${c}`} />{l}</span>
        ))}
        <button type="button" className="ml-auto text-brand font-medium inline-flex items-center gap-1" onClick={() => setAddOpen(true)}>
          <Plus className="w-3.5 h-3.5" /> Add rooms
        </button>
      </div>

      {TYPES.map((t) => {
        const list = rooms.filter((r) => r.capacity === t.cap);
        if (!list.length) return null;
        return (
          <section key={t.id} className="mt-5">
            <h2 className="text-[15px] font-semibold mb-2.5">
              {t.label} <span className={`font-normal ${muted}`}>· {list.length} room{list.length > 1 ? 's' : ''}</span>
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-2.5">
              {list.map((r) => <RoomTile key={r.id} room={r} onClick={() => setOpen(r.id)} />)}
            </div>
          </section>
        );
      })}

      <RoomSheet room={room} onClose={() => setOpen(null)} onChanged={onChanged} onCheckIn={onCheckIn} onOpenResident={onOpenResident} notify={notify} />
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
  const [busy, setBusy] = useState(false);
  if (!room) return null;
  const free = room.capacity - room.residents.length;
  const del = async () => {
    if (!window.confirm(`Delete room ${room.number}?`)) return;
    setBusy(true);
    try {
      await api('rooms.delete', { id: room.id });
      onChanged();
      onClose();
    } catch (e) {
      notify('error', e instanceof Error ? e.message : 'Could not delete.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal
      open
      onClose={onClose}
      title={`Room ${room.number}`}
      subtitle={`${typeOf(room.capacity).label} · ${free ? `${free} bed${free > 1 ? 's' : ''} free` : 'Full'}`}
      footer={
        free > 0 ? (
          <button type="button" className="mac-btn-primary !h-11" onClick={() => { onClose(); onCheckIn(room); }}>
            <UserPlus className="w-4 h-4" /> Check in here
          </button>
        ) : undefined
      }
    >
      {room.residents.length ? (
        <div className="mac-panel mac-rows overflow-hidden">
          {room.residents.map((g) => (
            <button key={g.id} type="button" onClick={() => { onClose(); onOpenResident(g.id); }} className="w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-black/[0.03] dark:hover:bg-white/5">
              <span className="w-9 h-9 rounded-full bg-brand-soft text-brand font-semibold inline-flex items-center justify-center shrink-0">{g.name[0]?.toUpperCase()}</span>
              <span className="flex-1 min-w-0">
                <span className="block text-[15px] font-medium truncate">{g.name}</span>
                <span className={`block text-[12px] ${muted}`}>{g.phone} · until {fmtShort(stayEnd(g))}</span>
              </span>
              <span className="text-[13px] tabular-nums">{inr(g.amount)}</span>
            </button>
          ))}
        </div>
      ) : (
        <p className={`text-[14px] ${muted}`}>Nobody is staying here right now.</p>
      )}
      {room.residents.length === 0 && (
        <button type="button" className="mt-4 text-[13px] text-[#d70015] inline-flex items-center gap-1" onClick={del} disabled={busy}>
          {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />} Delete this room
        </button>
      )}
    </Modal>
  );
}

function AddRooms({ open, onClose, branch, onDone, notify }: { open: boolean; onClose: () => void; branch: BranchId; onDone: () => void; notify: Notify }) {
  const [cap, setCap] = useState(2);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const numbers = expandNumbers(text);
  const submit = async () => {
    setBusy(true);
    try {
      const r = await api<{ added: number; skipped: string[] }>('rooms.add', { branch, capacity: cap, numbers });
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
      subtitle="Add them in groups of the same type."
      footer={
        <button type="button" className="mac-btn-primary !h-11" disabled={!numbers.length || busy} onClick={submit}>
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} Add {numbers.length || ''} room{numbers.length === 1 ? '' : 's'}
        </button>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2">
          {TYPES.map((t) => (
            <button key={t.id} type="button" aria-pressed={cap === t.cap} onClick={() => setCap(t.cap)} className={`rounded-xl px-3 py-2.5 text-[14px] font-semibold ${cap === t.cap ? 'bg-brand text-white' : 'bg-white dark:bg-[#2c2c2e] shadow-[0_0_0_0.5px_rgba(0,0,0,0.12)]'}`}>
              {t.label}
            </button>
          ))}
        </div>
        <Field label="Room numbers" hint="Separate with commas, or use ranges: 101-108, 201, 203">
          <input className="mac-field" value={text} placeholder="101-108, 201" onChange={(e) => setText(e.target.value)} autoFocus />
        </Field>
        {numbers.length > 0 && <p className={`text-[13px] ${muted}`}>{numbers.slice(0, 30).join(', ')}{numbers.length > 30 ? ` … (${numbers.length})` : ''}</p>}
      </div>
    </Modal>
  );
}

