import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowRight, Building2, Crosshair, Loader2, MapPin, Search } from 'lucide-react';
import { BRANCH_INFO, type BranchId } from '../../data/branchInfo';

interface Place {
  label: string;
  /** Other ways people type it. */
  aliases: string[];
  branch: BranchId;
  kind: 'Office' | 'Area' | 'Landmark';
  note: string;
}

/** Real places near each branch. Times are only given where the site already states them. */
const PLACES: Place[] = [
  { label: 'WaveRock SEZ', aliases: ['waverock', 'wave rock', 'accenture'], branch: 'financial-district', kind: 'Office', note: '6 min walk' },
  { label: 'Q-City', aliases: ['qcity', 'q city'], branch: 'gowlidoddi', kind: 'Office', note: '5 min' },
  { label: 'Wipro Circle', aliases: ['wipro'], branch: 'gowlidoddi', kind: 'Office', note: '5 min' },
  { label: 'Amazon', aliases: ['amazon development centre', 'adc'], branch: 'financial-district', kind: 'Office', note: 'Nanakramguda' },
  { label: 'Microsoft', aliases: ['microsoft india', 'msit'], branch: 'financial-district', kind: 'Office', note: 'Nanakramguda' },
  { label: 'ICICI Towers', aliases: ['icici'], branch: 'financial-district', kind: 'Office', note: 'Nanakramguda' },
  { label: 'Infosys', aliases: ['infosys sez'], branch: 'financial-district', kind: 'Office', note: 'Financial District' },
  { label: 'Financial District', aliases: ['fd', 'financial'], branch: 'financial-district', kind: 'Area', note: 'Our branch' },
  { label: 'Nanakramguda', aliases: ['nanak'], branch: 'financial-district', kind: 'Area', note: 'Our branch' },
  { label: 'Gachibowli', aliases: ['gachi'], branch: 'gowlidoddi', kind: 'Area', note: 'Close by' },
  { label: 'Gowlidoddi', aliases: ['gowli', 'gouli'], branch: 'gowlidoddi', kind: 'Area', note: 'Our branch' },
  { label: 'Outer Ring Road', aliases: ['orr'], branch: 'gowlidoddi', kind: 'Landmark', note: 'Close by' },
  { label: 'The Shri Ram Universal School', aliases: ['shri ram school', 'sri ram school'], branch: 'financial-district', kind: 'Landmark', note: 'Close by' },
];

const POPULAR = ['WaveRock SEZ', 'Q-City', 'Wipro Circle', 'Amazon', 'Microsoft', 'Gachibowli'];
const WORDS = ['office', 'tech park', 'locality', 'landmark'];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
const km = (aLat: number, aLng: number, bLat: number, bLng: number) => {
  const r = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(r(bLat - aLat) / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(r(bLng - aLng) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
};
const goto = (branch: BranchId) => {
  window.location.href = `/${BRANCH_INFO[branch].slug}`;
};

type Near = { state: 'idle' } | { state: 'busy' } | { state: 'denied' } | { state: 'found'; branch: BranchId; km: number };

/** Search your office, area or landmark, or use your location. Suggests the closest NestLife. */
export function HomeSearch() {
  const id = useId();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [wordIdx, setWordIdx] = useState(0);
  const [near, setNear] = useState<Near>({ state: 'idle' });
  const box = useRef<HTMLDivElement>(null);

  // Rotating hint: "Search your office / tech park / locality / landmark".
  useEffect(() => {
    if (open || q) return;
    const t = window.setInterval(() => setWordIdx((i) => (i + 1) % WORDS.length), 2200);
    return () => window.clearInterval(t);
  }, [open, q]);

  useEffect(() => {
    const away = (e: PointerEvent) => !box.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, []);

  const results = useMemo(() => {
    const s = norm(q);
    if (!s) return POPULAR.map((l) => PLACES.find((p) => p.label === l)!);
    return PLACES.filter((p) => norm(p.label).includes(s) || p.aliases.some((a) => norm(a).includes(s))).slice(0, 6);
  }, [q]);

  const locate = () => {
    if (!('geolocation' in navigator)) return setNear({ state: 'denied' });
    setNear({ state: 'busy' });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const all = (Object.keys(BRANCH_INFO) as BranchId[]).map((b) => ({ b, d: km(latitude, longitude, BRANCH_INFO[b].lat, BRANCH_INFO[b].lng) }));
        all.sort((x, y) => x.d - y.d);
        setNear({ state: 'found', branch: all[0].b, km: all[0].d });
      },
      () => setNear({ state: 'denied' }),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((i) => Math.min(i + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter') { const p = results[active]; if (p) { e.preventDefault(); goto(p.branch); } }
    else if (e.key === 'Escape') setOpen(false);
  };

  const submit = () => {
    const p = results[0];
    if (p && (q || open)) goto(p.branch);
    else setOpen(true);
  };

  return (
    <div ref={box} className="relative">
      <label htmlFor={`${id}-in`} className="sr-only">Search your office, area or landmark</label>
      <div className="bg-white dark:bg-[#232528] rounded-xl lg:rounded-2xl shadow-[0_10px_30px_-12px_rgba(21,31,48,0.3)] ring-1 ring-black/[0.06] dark:ring-white/10 px-3.5 lg:px-5 h-[47px] lg:h-20 flex items-center gap-3">
        <Search className="w-5 h-5 text-ink-3 shrink-0 lg:hidden" strokeWidth={2.2} />
        <div className="flex-1 min-w-0 lg:flex lg:flex-col lg:justify-center">
          <span className="hidden lg:block text-[16px] font-medium leading-5 text-ink dark:text-white">Find in and around...</span>
          <div className="relative">
            <input
              id={`${id}-in`}
              data-home-search
              role="combobox"
              aria-expanded={open}
              aria-controls={`${id}-list`}
              aria-autocomplete="list"
              autoComplete="off"
              value={q}
              onChange={(e) => { setQ(e.target.value); setOpen(true); setActive(0); }}
              onFocus={() => setOpen(true)}
              onKeyDown={onKey}
              className="w-full bg-transparent outline-none text-[15px] lg:text-[14px] h-[47px] lg:h-6 text-ink dark:text-white"
              placeholder={q || open ? 'Search office, area or landmark' : ''}
            />
            {!open && !q && (
              <span aria-hidden="true" className="absolute left-0 top-1/2 -translate-y-1/2 text-[15px] lg:text-[14px] text-[#999] pointer-events-none flex items-center gap-1.5 whitespace-nowrap">
                Search your <span key={wordIdx} className="text-[#4fae3f] animate-[fadeUp_.45s_ease]">{WORDS[wordIdx]}</span>
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={() => { setOpen(true); locate(); }}
          aria-label="Use my current location"
          title="Use my current location"
          className="w-9 h-9 lg:w-10 lg:h-10 rounded-full lg:bg-[#e7f4e3] dark:lg:bg-white/10 text-[#4fae3f] inline-flex items-center justify-center shrink-0"
        >
          {near.state === 'busy' ? <Loader2 className="w-[22px] h-[22px] animate-spin" /> : <Crosshair className="w-[22px] h-[22px]" strokeWidth={1.8} />}
        </button>
        <button type="button" onClick={submit} className="hidden lg:inline-flex items-center justify-center h-10 px-6 rounded-lg bg-[#5cb94a] hover:bg-[#4fae3f] text-white text-[14px] font-medium">
          Search
        </button>
      </div>

      {open && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-40 rounded-2xl bg-white dark:bg-[#2c2c2e] shadow-[0_24px_60px_-18px_rgba(0,0,0,0.4)] ring-1 ring-black/10 dark:ring-white/10 overflow-hidden">
          <ul id={`${id}-list`} role="listbox" aria-label="Suggestions" className="max-h-[320px] overflow-auto py-1.5">
            {!q && <li role="presentation" className="px-4 pt-1.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-ink-3">Popular near our homes</li>}
            {results.map((p, i) => (
              <li key={p.label} role="option" aria-selected={i === active}>
                <button
                  type="button"
                  onMouseEnter={() => setActive(i)}
                  onClick={() => goto(p.branch)}
                  className={`w-full text-left px-4 py-2.5 flex items-center gap-3 ${i === active ? 'bg-brand-soft dark:bg-white/10' : ''}`}
                >
                  <span className="w-9 h-9 rounded-xl bg-black/[0.05] dark:bg-white/10 inline-flex items-center justify-center shrink-0">
                    {p.kind === 'Office' ? <Building2 className="w-4 h-4" /> : <MapPin className="w-4 h-4" />}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-[15px] font-medium truncate">{p.label}</span>
                    <span className="block text-[12.5px] text-ink-2 dark:text-[#aeaeb2] truncate">
                      {p.kind} · {BRANCH_INFO[p.branch].locality} · {p.note}
                    </span>
                  </span>
                  <ArrowRight className="w-4 h-4 text-ink-3 shrink-0" />
                </button>
              </li>
            ))}
            {q && results.length === 0 && (
              <li role="presentation" className="px-4 py-3 text-[14px] text-ink-2 dark:text-[#aeaeb2]">
                No match for “{q}”. Our two homes:
                <span className="mt-2 flex flex-wrap gap-2">
                  {(Object.keys(BRANCH_INFO) as BranchId[]).map((b) => (
                    <a key={b} href={`/${BRANCH_INFO[b].slug}`} className="mac-btn !h-9 !px-3 !text-[13px]">{BRANCH_INFO[b].locality}</a>
                  ))}
                </span>
              </li>
            )}
          </ul>
          <div className="border-t mac-hairline p-2">
            <button type="button" onClick={locate} className="w-full text-left px-2.5 py-2 rounded-xl flex items-center gap-3 hover:bg-black/[0.04] dark:hover:bg-white/10">
              <span className="w-9 h-9 rounded-xl bg-brand-soft dark:bg-brand/25 text-brand dark:text-[#6fd34f] inline-flex items-center justify-center shrink-0">
                {near.state === 'busy' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Crosshair className="w-4 h-4" />}
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[15px] font-medium">Use my current location</span>
                <span className="block text-[12.5px] text-ink-2 dark:text-[#aeaeb2]">Your location stays on your device.</span>
              </span>
            </button>
            {near.state === 'found' && (
              <a href={`/${BRANCH_INFO[near.branch].slug}`} className="mt-1 flex items-center gap-3 px-2.5 py-2 rounded-xl bg-brand-soft dark:bg-brand/20">
                <span className="flex-1 text-[14px]">
                  Closest to you: <b>{BRANCH_INFO[near.branch].name}</b>, about {near.km < 10 ? near.km.toFixed(1) : Math.round(near.km)} km away
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </a>
            )}
            {near.state === 'denied' && <p className="px-2.5 py-2 text-[13px] text-ink-2 dark:text-[#aeaeb2]">Location is off or unavailable. Type your office or area instead.</p>}
          </div>
        </div>
      )}
    </div>
  );
}
