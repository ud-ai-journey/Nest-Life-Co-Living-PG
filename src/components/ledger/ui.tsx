import type { ReactNode } from 'react';
import type { Room } from '../../lib/ledger';
import { typeOf } from '../../lib/ledger';

export type Notify = (kind: 'ok' | 'error', text: string) => void;

export const muted = 'text-ink-2 dark:text-[#aeaeb2]';

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="block text-[13px] font-medium text-ink-2 dark:text-[#aeaeb2] mb-1.5">{label}</span>
      {children}
      {hint && <span className={`block text-[12px] mt-1 ${muted}`}>{hint}</span>}
    </label>
  );
}

export function Chip({ active, onClick, children }: { active?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={!!active}
      className={`h-8 px-3 rounded-full text-[13px] font-medium transition-colors ${
        active
          ? 'bg-brand text-white'
          : 'bg-black/[0.05] hover:bg-black/[0.09] dark:bg-white/10 dark:hover:bg-white/15'
      }`}
    >
      {children}
    </button>
  );
}

export function Empty({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <div className="mac-panel px-6 py-12 text-center">
      <p className="text-[17px] font-semibold">{title}</p>
      <p className={`text-[14px] mt-1 max-w-sm mx-auto ${muted}`}>{body}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function StatusPill({ tone, children }: { tone: 'green' | 'amber' | 'grey' | 'red'; children: ReactNode }) {
  const t = {
    green: 'bg-brand-soft text-brand dark:bg-brand/20 dark:text-[#7bd163]',
    amber: 'bg-[#fff1d6] text-[#9a5b00] dark:bg-[#ff9f0a]/20 dark:text-[#ffb340]',
    grey: 'bg-black/[0.06] text-ink-2 dark:bg-white/10 dark:text-[#aeaeb2]',
    red: 'bg-[#ffe3e0] text-[#c4271b] dark:bg-[#ff453a]/20 dark:text-[#ff6961]',
  }[tone];
  return <span className={`inline-flex items-center h-[22px] px-2 rounded-full text-[12px] font-semibold ${t}`}>{children}</span>;
}

/** Bed dots: filled = occupied. */
export function Beds({ total, used, onDark }: { total: number; used: number; onDark?: boolean }) {
  return (
    <span className="inline-flex gap-1" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <span
          key={i}
          className={`w-2 h-2 rounded-full ${
            i < used
              ? onDark ? 'bg-white' : 'bg-brand'
              : onDark ? 'bg-white/35' : 'bg-black/15 dark:bg-white/25'
          }`}
        />
      ))}
    </span>
  );
}

export const roomState = (r: Room) => {
  const n = r.residents.length;
  return n === 0 ? 'free' : n >= r.capacity ? 'full' : 'partly';
};

/**
 * One room on the map. Hover (mouse) or focus shows who is staying; tap opens the room.
 * Free = plain, partly = soft green, full = solid green.
 */
export function RoomTile({
  room,
  onClick,
  selected,
  freeOnly,
}: {
  room: Room;
  onClick: () => void;
  selected?: boolean;
  /** Check-in picker mode: show free beds instead of names. */
  freeOnly?: boolean;
}) {
  const state = roomState(room);
  const used = room.residents.length;
  const full = state === 'full';
  const skin = selected
    ? 'bg-brand text-white ring-2 ring-brand ring-offset-2 ring-offset-[#f5f5f7] dark:ring-offset-[#161617]'
    : full
      ? 'bg-brand text-white'
      : state === 'partly'
        ? 'bg-brand-soft text-ink dark:bg-brand/20 dark:text-white'
        : 'bg-white text-ink dark:bg-[#2c2c2e] dark:text-white';
  return (
    <div className="relative group">
      <button
        type="button"
        onClick={onClick}
        aria-label={`Room ${room.number}, ${typeOf(room.capacity).label}, ${used} of ${room.capacity} beds taken`}
        className={`w-full aspect-[5/4] rounded-xl px-3 py-2.5 flex flex-col justify-between text-left transition-transform active:scale-[0.97] shadow-[0_0_0_0.5px_rgba(0,0,0,0.12),0_1px_2px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.12)] ${skin}`}
      >
        <span className="text-[20px] font-semibold tracking-tight leading-none">{room.number}</span>
        <span className="flex items-end justify-between gap-1">
          <Beds total={room.capacity} used={used} onDark={full || selected} />
          <span className={`text-[11px] font-medium ${full || selected ? 'text-white/85' : muted}`}>
            {freeOnly ? `${room.capacity - used} free` : full ? 'Full' : state === 'partly' ? `${used}/${room.capacity}` : 'Free'}
          </span>
        </span>
      </button>
      {!freeOnly && used > 0 && (
        <div
          role="tooltip"
          className="hidden md:block pointer-events-none absolute z-30 left-1/2 -translate-x-1/2 bottom-[calc(100%+8px)] w-56 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition duration-150 mac-panel !bg-[#1d1d1f] text-white px-3 py-2.5 shadow-xl"
        >
          <p className="text-[11px] uppercase tracking-wide text-white/55 mb-1">
            Room {room.number} · {typeOf(room.capacity).label}
          </p>
          {room.residents.map((g) => (
            <p key={g.id} className="text-[13px] leading-5 truncate">
              {g.name} <span className="text-white/55">· {g.phone}</span>
            </p>
          ))}
          {room.residents.length < room.capacity && (
            <p className="text-[12px] text-[#7bd163] mt-1">{room.capacity - room.residents.length} bed{room.capacity - room.residents.length > 1 ? 's' : ''} free</p>
          )}
        </div>
      )}
    </div>
  );
}
