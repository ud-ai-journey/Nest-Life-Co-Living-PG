import { useState } from 'react';
import { Check } from 'lucide-react';
import { formatINR, startingPrice, type Occupancy, type Property } from '../data/nestlife';
import { ScheduleVisitForm } from './ScheduleVisitForm';
import { priceLabel } from './ReserveModal';
import { PrimaryButton } from './FormFields';

export type BookingTab = 'visit' | 'reserve';

interface Props {
  property: Property;
  tab: BookingTab;
  onTabChange: (t: BookingTab) => void;
  onReserve: (room?: Occupancy['id']) => void;
}

export function BookingTabs({ tab, onTabChange }: { tab: BookingTab; onTabChange: (t: BookingTab) => void }) {
  return (
    <div role="tablist" aria-label="Booking" className="mac-segmented w-full">
      {(
        [
          ['visit', 'Schedule Visit'],
          ['reserve', 'Reserve'],
        ] as const
      ).map(([id, label]) => (
        <button key={id} role="tab" type="button" aria-selected={tab === id} onClick={() => onTabChange(id)} className="mac-segment">
          {label}
        </button>
      ))}
    </div>
  );
}

/** Desktop inspector panel: Schedule Visit / Reserve. */
export function BookingPanel({ property, tab, onTabChange, onReserve }: Props) {
  const [room, setRoom] = useState<Occupancy['id']>(property.occupancies[0].id);

  return (
    <div id="book" className="mac-panel p-4 space-y-4 scroll-mt-24">
      <div>
        <p className="mac-label">Starts from</p>
        <p className="text-[26px] font-semibold tracking-tight leading-tight">
          {formatINR(startingPrice(property))}
          <span className="text-[15px] font-normal text-ink-3"> / month</span>
        </p>
      </div>

      <BookingTabs tab={tab} onTabChange={onTabChange} />

      {tab === 'visit' ? (
        <ScheduleVisitForm property={property} />
      ) : (
        <div className="space-y-3.5">
          <div role="radiogroup" aria-label="Room type" className="rounded-[10px] overflow-hidden ring-[0.5px] ring-black/10 dark:ring-white/10 mac-rows">
            {property.occupancies.map((o) => (
              <label
                key={o.id}
                className="flex items-center gap-3 px-2.5 py-2 cursor-pointer bg-white dark:bg-[#2c2c2e] hover:bg-black/[0.02]"
              >
                <input type="radio" name="panel-room" className="sr-only" checked={room === o.id} onChange={() => setRoom(o.id)} />
                <img src={o.photos[0]?.src} alt="" className="w-11 h-9 rounded-md object-cover" />
                <span className="flex-1 min-w-0">
                  <span className="block text-[14px] font-medium">{o.label}</span>
                  <span className="block text-[12px] text-ink-3">
                    {priceLabel(o)}
                    {o.price !== null && ' / month'}
                  </span>
                </span>
                <span
                  className={`w-[18px] h-[18px] rounded-full inline-flex items-center justify-center ${
                    room === o.id ? 'bg-brand text-white' : 'border border-black/20 dark:border-white/25'
                  }`}
                  aria-hidden="true"
                >
                  {room === o.id && <Check className="w-3 h-3" strokeWidth={3} />}
                </span>
              </label>
            ))}
          </div>
          <PrimaryButton onClick={() => onReserve(room)}>Reserve…</PrimaryButton>
          <p className="text-[12px] leading-snug text-ink-3 text-center">
            See photos & details next · Zero brokerage · No online payment
          </p>
        </div>
      )}
    </div>
  );
}
