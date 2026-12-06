import { Moon, Phone, Sun } from 'lucide-react';
import { NestLifeLogoBadge } from './NestLifeLogo';
import { PROPERTY_LIST, type BranchId } from '../data/nestlife';
import { useTheme } from '../lib/useTheme';

export function NestLifeWordmark() {
  return (
    <a href="/" className="inline-flex items-center gap-3 shrink-0" aria-label="NestLife Co-Living home">
      <span className="sm:hidden"><NestLifeLogoBadge size={48} /></span>
      <span className="hidden sm:inline-flex"><NestLifeLogoBadge size={56} /></span>
      <span className="leading-tight">
        <span className="block text-[22px] sm:text-[26px] lg:text-[30px] font-bold tracking-tight text-ink dark:text-white whitespace-nowrap">
          Nest<span className="text-brand dark:text-[#6fd34f]">Life</span> <span className="font-semibold">Co-Living</span>
        </span>
        <span className="block text-[11px] sm:text-[12px] font-medium text-ink-2 dark:text-[#aeaeb2]">Spaces in Hyderabad</span>
      </span>
    </a>
  );
}

/** Translucent macOS-style toolbar. */
export function SiteHeader({
  current,
  onRequestCallback,
}: {
  current: 'home' | BranchId;
  onRequestCallback: () => void;
}) {
  const { isDark, toggle } = useTheme();

  return (
    <header className="relative md:sticky top-0 z-50 mac-material border-b mac-hairline">
      <div className="max-w-[1320px] mx-auto px-4 lg:px-6 h-[76px] sm:h-[84px] flex items-center justify-between gap-4">
        <NestLifeWordmark />

        <nav aria-label="Residences" className="hidden md:block">
          <div className="mac-segmented">
            <a href="/" aria-current={current === 'home' ? 'page' : undefined} className="mac-segment px-4 text-center">
              Home
            </a>
            {PROPERTY_LIST.map((p) => (
              <a
                key={p.id}
                href={`/${p.slug}`}
                aria-current={current === p.id ? 'page' : undefined}
                className="mac-segment px-4 text-center whitespace-nowrap"
              >
                {p.locality}
              </a>
            ))}
          </div>
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggle}
            aria-label={isDark ? 'Switch to light appearance' : 'Switch to dark appearance'}
            className="mac-icon-btn"
          >
            {isDark ? <Sun className="w-[17px] h-[17px]" /> : <Moon className="w-[17px] h-[17px]" />}
          </button>
          <button
            type="button"
            onClick={onRequestCallback}
            className="hidden lg:inline-flex mac-btn-primary !h-8 !px-3 !text-[13px] whitespace-nowrap shrink-0"
          >
            <Phone className="w-3.5 h-3.5" />
            Request a Callback
          </button>
          <button
            type="button"
            onClick={onRequestCallback}
            aria-label="Request a callback"
            className="lg:hidden mac-icon-btn !text-brand dark:!text-[#6fd34f]"
          >
            <Phone className="w-[18px] h-[18px]" />
          </button>
        </div>
      </div>

      {/* Residence switcher on phones */}
      <nav aria-label="Residences" className="md:hidden px-4 pb-2.5">
        <div className="mac-segmented w-full">
          <a href="/" aria-current={current === 'home' ? 'page' : undefined} className="mac-segment text-center">
            Home
          </a>
          {PROPERTY_LIST.map((p) => (
            <a
              key={p.id}
              href={`/${p.slug}`}
              aria-current={current === p.id ? 'page' : undefined}
              className="mac-segment text-center whitespace-nowrap"
            >
              {p.locality}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
}
