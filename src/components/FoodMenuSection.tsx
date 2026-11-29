import { useState } from 'react';
import { Coffee, Moon, Sun } from 'lucide-react';
import type { FoodMenu, FoodMenuDay } from '../data/nestlife';
import { GlyphTile } from './Icons';

const MEALS = [
  { key: 'breakfast', label: 'Breakfast', Icon: Coffee, color: '#ff9f0a' },
  { key: 'lunch', label: 'Lunch', Icon: Sun, color: '#34c759' },
  { key: 'dinner', label: 'Dinner', Icon: Moon, color: '#5856d6' },
] as const;

/** Weekly menu in a Calendar-like layout: day segmented control + three meal columns. */
export function FoodMenuSection({ menu }: { menu: FoodMenu }) {
  const todayIdx = (new Date().getDay() + 6) % 7;
  const [dayIdx, setDayIdx] = useState(Math.min(todayIdx, menu.days.length - 1));
  const day: FoodMenuDay = menu.days[dayIdx];

  return (
    <div>
      <div role="tablist" aria-label="Day of week" className="mac-segmented w-full mb-3">
        {menu.days.map((d, i) => (
          <button
            key={d.day}
            role="tab"
            type="button"
            aria-selected={i === dayIdx}
            onClick={() => setDayIdx(i)}
            className="mac-segment !px-1 relative"
          >
            {d.day}
            {i === todayIdx && <span className="absolute top-1 right-1.5 w-1 h-1 rounded-full bg-[#ff3b30]" aria-label="today" />}
          </button>
        ))}
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        {MEALS.map(({ key, label, Icon, color }) => (
          <div key={key} className="mac-panel overflow-hidden">
            <div className="flex items-center gap-2.5 px-3.5 pt-3 pb-2">
              <GlyphTile Icon={Icon} color={color} size={24} />
              <div>
                <p className="text-[14px] font-semibold leading-tight">{label}</p>
                <p className="text-[11px] text-ink-3">{menu.timings[key]}</p>
              </div>
            </div>
            <ul className="mac-rows">
              {day[key].map((item) => (
                <li key={item} className="px-3.5 py-2 text-[14px]">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[12px] text-ink-3">Menu currently served at the residence; subject to change.</p>
    </div>
  );
}
