import type { ReactNode } from 'react';
import { Check, Snowflake } from 'lucide-react';
import type { Diet, Room } from '../../lib/ledger';
import { DIETS, roomKind } from '../../lib/ledger';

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

/** Indian packaging-style food mark: green = veg, red = non-veg. */
export function DietMark({ diet, label }: { diet: Diet | ''; label?: boolean }) {
  if (!diet) return null;
  const c = diet === 'veg' ? '#1f9d3a' : '#c4271b';
  return (
    <span className="inline-flex items-center gap-1" title={diet === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}>
      <span className="w-3 h-3 rounded-[3px] border-[1.5px] inline-flex items-center justify-center" style={{ borderColor: c }} aria-hidden="true">
        <span className="w-1.5 h-1.5 rounded-full" style={{ background: c }} />
      </span>
      {label ? <span>{diet === 'veg' ? 'Veg' : 'Non-veg'}</span> : <span className="sr-only">{diet === 'veg' ? 'Vegetarian' : 'Non-vegetarian'}</span>}
    </span>
  );
}

/**
 * Veg / Non-veg picker. Two separate cards, each with its own food mark and a radio circle,
 * so "nothing chosen yet" looks empty and a choice is unmistakable (filled colour + tick).
 */
export function DietPicker({ value, onChange, label }: { value: Diet | ''; onChange: (d: Diet) => void; label: string }) {
  return (
    <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={label}>
      {DIETS.map((d) => {
        const on = value === d.id;
        const c = d.id === 'veg' ? '#1f9d3a' : '#c4271b';
        return (
          <button
            key={d.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(d.id)}
            className="h-11 rounded-xl px-3 flex items-center gap-2.5 text-[14px] font-semibold border-2 transition-colors bg-white dark:bg-[#2c2c2e] text-ink dark:text-white"
            style={on ? { borderColor: c, background: d.id === 'veg' ? 'rgb(31 157 58 / 0.12)' : 'rgb(196 39 27 / 0.10)' } : { borderColor: 'rgb(60 60 67 / 0.18)' }}
          >
            <span className="w-4 h-4 rounded-[4px] border-[1.5px] inline-flex items-center justify-center shrink-0" style={{ borderColor: c }} aria-hidden="true">
              <span className="w-2 h-2 rounded-full" style={{ background: c }} />
            </span>
            <span className="flex-1 text-left">{d.label}</span>
            <span className="w-5 h-5 rounded-full inline-flex items-center justify-center shrink-0" style={on ? { background: c } : { boxShadow: 'inset 0 0 0 1.5px rgb(60 60 67 / 0.3)' }} aria-hidden="true">
              {on && <Check className="w-3 h-3 text-white" strokeWidth={3.5} />}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** AC / Non-AC picker used when adding or editing rooms. */
export function AcToggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="mac-segmented w-full" role="group" aria-label="Air conditioning">
      {([[false, 'Non-AC'], [true, 'AC']] as const).map(([v, l]) => (
        <button key={l} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className="mac-segment flex-1">
          {v && <Snowflake className="w-3.5 h-3.5 mr-1 inline" aria-hidden="true" />}{l}
        </button>
      ))}
    </div>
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
        aria-label={`Room ${room.number}, ${roomKind(room)}, ${used} of ${room.capacity} beds taken`}
        className={`w-full aspect-[5/4] rounded-xl px-3 py-2.5 flex flex-col justify-between text-left transition-transform active:scale-[0.97] shadow-[0_0_0_0.5px_rgba(0,0,0,0.12),0_1px_2px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.12)] ${skin}`}
      >
        <span className="flex items-start justify-between gap-1">
          <span className="text-[20px] font-semibold tracking-tight leading-none">{room.number}</span>
          {room.ac ? <Snowflake className={`w-3.5 h-3.5 shrink-0 ${full || selected ? 'text-white/85' : 'text-[#0a84ff]'}`} aria-hidden="true" /> : null}
        </span>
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
            Room {room.number} · {roomKind(room)}
          </p>
          {room.residents.map((g) => (
            <p key={g.id} className="text-[13px] leading-5 truncate">
              <DietMark diet={g.diet} /> {g.name} <span className="text-white/55">· {g.phone}</span>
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
