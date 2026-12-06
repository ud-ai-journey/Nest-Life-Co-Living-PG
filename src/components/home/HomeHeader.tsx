import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Moon, Phone, Search, Sun } from 'lucide-react';
import { PROPERTY_LIST } from '../../data/nestlife';
import { GUIDES } from '../../pages/GuidePage';
import { NestLifeLogoBadge } from '../NestLifeLogo';
import { useTheme } from '../../lib/useTheme';

/**
 * Home header. Phones: logo sits on the picture and turns into a white bar once you scroll,
 * with a round search button. Laptops: a plain white bar with two links.
 */
export function HomeHeader({ onRequestCallback, onSearch }: { onRequestCallback: () => void; onSearch: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const { isDark, toggle } = useTheme();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 300);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  useEffect(() => {
    const away = (e: PointerEvent) => !menuRef.current?.contains(e.target as Node) && setMenu(false);
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, []);

  const solid = scrolled;
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow] duration-200 lg:bg-white lg:dark:bg-[#161617] ${
        solid ? 'bg-white dark:bg-[#161617] shadow-[0_6px_18px_-10px_rgba(0,0,0,0.25)]' : 'bg-transparent'
      }`}
    >
      <div className="max-w-[1300px] mx-auto px-5 h-[60px] lg:h-[72px] flex items-center justify-between gap-4">
        <a href="/" className="inline-flex items-center gap-2.5 shrink-0" aria-label="NestLife Co-Living home">
          <span className="lg:hidden"><NestLifeLogoBadge size={38} /></span>
          <span className="hidden lg:inline-flex"><NestLifeLogoBadge size={46} /></span>
          <span className="leading-none">
            <span className={`block text-[19px] lg:text-[24px] font-bold tracking-tight whitespace-nowrap ${solid ? 'text-ink dark:text-white' : 'text-white'} lg:text-ink lg:dark:text-white`}>
              Nest<span className={solid ? 'text-[#3f9a30] dark:text-[#6fd34f]' : 'text-[#9be382]'} style={undefined}>Life</span>{' '}
              <span className="font-semibold">Co-Living</span>
            </span>
            <span className={`mt-1 block text-[10.5px] lg:text-[11.5px] font-medium ${solid ? 'text-ink-2' : 'text-white/80'} lg:text-ink-2`}>Spaces in Hyderabad</span>
          </span>
        </a>

        <nav className="hidden lg:flex items-center gap-8 text-[15px] font-medium text-ink dark:text-white">
          <a href="#residences" className="hover:text-[#3f9a30]">Explore Residences</a>
          <div ref={menuRef} className="relative">
            <button type="button" onClick={() => setMenu((v) => !v)} aria-expanded={menu} className="inline-flex items-center gap-1.5 hover:text-[#3f9a30]">
              Know More <ChevronDown className={`w-4 h-4 transition-transform ${menu ? 'rotate-180' : ''}`} />
            </button>
            {menu && (
              <div className="absolute right-0 top-[calc(100%+14px)] w-64 rounded-2xl bg-white dark:bg-[#2c2c2e] shadow-[0_24px_60px_-18px_rgba(0,0,0,0.35)] ring-1 ring-black/10 dark:ring-white/10 p-2">
                {PROPERTY_LIST.map((p) => (
                  <a key={p.id} href={`/${p.slug}`} className="block rounded-xl px-3 py-2.5 hover:bg-black/[0.04] dark:hover:bg-white/10">{p.name}</a>
                ))}
                <a href="/articles" className="block rounded-xl px-3 py-2.5 hover:bg-black/[0.04] dark:hover:bg-white/10">Articles</a>
                <a href={`/${GUIDES[0]?.slug ?? ''}`} className="block rounded-xl px-3 py-2.5 hover:bg-black/[0.04] dark:hover:bg-white/10">PG guides</a>
              </div>
            )}
          </div>
          <button type="button" onClick={onRequestCallback} className="inline-flex items-center gap-2 rounded-xl bg-[#3f9a30] hover:bg-[#368a29] text-white px-4 h-10 text-[14px] font-semibold">
            <Phone className="w-4 h-4" /> Request a Callback
          </button>
          <button type="button" onClick={toggle} aria-label={isDark ? 'Switch to light appearance' : 'Switch to dark appearance'} className="mac-icon-btn">
            {isDark ? <Sun className="w-[17px] h-[17px]" /> : <Moon className="w-[17px] h-[17px]" />}
          </button>
        </nav>

        <div className="lg:hidden flex items-center gap-2">
                    <button
            type="button"
            onClick={onSearch}
            aria-label="Search"
            className={`w-10 h-10 rounded-full bg-[#5cb94a] text-white inline-flex items-center justify-center transition-opacity ${solid ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={2.6} />
          </button>
          <button type="button" onClick={onRequestCallback} aria-label="Request a callback" className={`w-10 h-10 rounded-full inline-flex items-center justify-center ${solid ? 'text-[#3f9a30]' : 'text-white'}`}>
            <Phone className="w-[18px] h-[18px]" />
          </button>
        </div>
      </div>
    </header>
  );
}
