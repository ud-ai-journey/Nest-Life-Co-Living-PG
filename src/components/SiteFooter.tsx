import { PROPERTY_LIST } from '../data/nestlife';
import { displayPhone, telHref } from '../lib/contact';
import { NestLifeLogoBadge } from './NestLifeLogo';

export function SiteFooter() {
  return (
    <footer className="border-t mac-hairline mt-10 pt-8 pb-28 lg:pb-10 text-[13px] text-ink-2 dark:text-[#aeaeb2]">
      <div className="max-w-[1320px] mx-auto px-4 lg:px-6 grid gap-8 sm:grid-cols-3">
        <div className="flex items-start gap-3.5">
          <NestLifeLogoBadge size={64} />
          <div>
            <p className="text-[22px] font-bold tracking-tight leading-tight text-ink dark:text-white">
              Nest<span className="text-brand dark:text-[#6fd34f]">Life</span>
            </p>
            <p className="text-[13px] font-medium text-ink-2 dark:text-[#aeaeb2]">Co-Living · Hyderabad</p>
            <p className="mt-2 max-w-xs">Fully furnished co-living for working professionals in Hyderabad.</p>
          </div>
        </div>
        <div>
          <p className="mac-label mb-2">Residences</p>
          <ul className="space-y-1.5">
            {PROPERTY_LIST.map((p) => (
              <li key={p.id}>
                <a href={`/${p.slug}`} className="hover:text-ink dark:hover:text-white">
                  {p.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mac-label mb-2">Contact</p>
          <ul className="space-y-1.5 tabular-nums">
            {PROPERTY_LIST.map((p) => (
              <li key={p.id}>
                <a href={telHref(p.phone)} className="hover:text-ink dark:hover:text-white">
                  {p.locality} · {displayPhone(p.phone)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="max-w-[1320px] mx-auto px-4 lg:px-6 mt-8 text-[12px] text-ink-3">
        © {new Date().getFullYear()} NestLife Co-Living, Hyderabad. Prices are starting rents; final rent varies by
        occupancy and AC / Non-AC choice.
      </p>
    </footer>
  );
}
