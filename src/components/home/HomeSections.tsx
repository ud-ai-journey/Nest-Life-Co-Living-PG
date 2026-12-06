import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { BadgeCheck, Building2, ChevronLeft, ChevronRight, Phone, Star } from 'lucide-react';
import { PROPERTIES } from '../../data/nestlife';
import { BRANCH_INFO } from '../../data/branchInfo';
import { CONTACT_NUMBERS } from '../../data/site';
import { displayPhone, telHref, whatsappHref } from '../../lib/contact';
import { WhatsAppIcon } from '../Icons';
import { NestLifeLogoBadge } from '../NestLifeLogo';
import { HomeImg } from './HomeImg';

export const ACCENT = 'text-[#3f9a30] dark:text-[#6fd34f]';

/** Heading where one part is highlighted: ['Not just ', 'four walls'] */
function Title({ parts, className = '' }: { parts: [string, string] | [string, string, string]; className?: string }) {
  return (
    <span className={className}>
      {parts.map((p, i) => (i === 1 ? <span key={i} className={ACCENT}>{p}</span> : <span key={i}>{p}</span>))}
    </span>
  );
}

/* ───────────────────────── trust line + numbers ───────────────────────── */

export function TrustStats() {
  const rating = BRANCH_INFO['financial-district'].rating;
  const items = [
    { Icon: Building2, n: '2', label: 'Residences' },
    { Icon: Star, n: rating ? String(rating.value) : '4.9', label: 'Google rating' },
    { Icon: BadgeCheck, n: '₹0', label: 'Brokerage' },
  ];
  return (
    <section aria-labelledby="trust-title" className="pt-12 lg:pt-16">
      <h2 id="trust-title" className="px-5 text-center text-[24px] leading-9 lg:text-[42px] lg:leading-[63px] font-bold tracking-[-0.01em] max-w-[1000px] mx-auto">
        <Title parts={['Managed co-living ', 'for working professionals']} />
      </h2>
      {/* phones: three cards */}
      <ul className="lg:hidden mt-7 mx-5 grid grid-cols-3 gap-2.5">
        {items.map(({ Icon, n, label }) => (
          <li key={label} className="rounded-[10px] bg-white dark:bg-[#1f2021] ring-1 ring-black/[0.07] dark:ring-white/10 px-2.5 pt-5 pb-4 text-center">
            <Icon className={`w-10 h-10 mx-auto ${ACCENT}`} strokeWidth={1.4} />
            <p className="mt-3.5 text-[18.6px] leading-[25px] font-medium text-[#232728] dark:text-white">{n}</p>
            <p className="text-[14px] leading-5 text-ink-2 dark:text-[#aeaeb2]">{label}</p>
          </li>
        ))}
      </ul>
      {/* laptops: one white band */}
      <ul className="hidden lg:flex mt-10 bg-white dark:bg-[#1b1c1d] border-y border-black/[0.06] dark:border-white/10 h-[95px] items-center justify-center gap-24">
        {items.map(({ Icon, n, label }) => (
          <li key={label} className="flex items-center gap-3">
            <Icon className={`w-9 h-9 ${ACCENT}`} strokeWidth={1.5} />
            <span className="text-[24px] leading-9 font-medium text-[#232728] dark:text-white">{n} <span className="text-[20px] font-normal text-ink-2 dark:text-[#aeaeb2]">{label}</span></span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ───────────────────────── "designed around your day" ───────────────────────── */

type Variant = 'A' | 'B' | 'C';
interface Story {
  title: [string, string];
  text: string;
  variant: Variant;
  imgs: { name: string; alt: string; pos?: string }[];
}

const STORIES: Story[] = [
  {
    title: ['Move in with ', 'just a bag'],
    text: 'Your room already has a bed, a wardrobe and a study desk. Meals, Wi-Fi and housekeeping are sorted too. Bring your clothes and your laptop, and you are home.',
    variant: 'A',
    imgs: [
      { name: 'building', alt: 'NestLife building at dusk', pos: 'object-[50%_30%]' },
      { name: 'lobby', alt: 'Bright reception and lobby', pos: 'object-[60%_50%]' },
      { name: 'corridor', alt: 'Clean, well-lit corridor' },
    ],
  },
  {
    title: ['A room with ', 'space to breathe'],
    text: 'Choose single, double or triple sharing, AC or non-AC. Your own bed, wardrobe and a bright window, in a room that is cleaned every day.',
    variant: 'B',
    imgs: [
      { name: 'room-double-yellow', alt: 'Bright double sharing room' },
      { name: 'room-triple-desk', alt: 'Triple sharing room with study desks', pos: 'object-[50%_65%]' },
    ],
  },
  {
    title: ['Housekeeping, ', 'handled daily'],
    text: 'Your room is cleaned every day and the common areas stay spotless. Washing machines are on site, so laundry is one less thing to plan.',
    variant: 'C',
    imgs: [
      { name: 'corridor', alt: 'Clean, well-lit corridor' },
      { name: 'laundry', alt: 'Laundry area with washing machines', pos: 'object-[50%_60%]' },
    ],
  },
  {
    title: ['Shared spaces ', 'you will use'],
    text: 'Bright lobbies, a self-cooking kitchen and work tables for the evenings you want company. Gowlidoddi also has a game zone.',
    variant: 'A',
    imgs: [
      { name: 'room-double-desk', alt: 'Work desk by a window' },
      { name: 'lobby', alt: 'Bright reception and lobby', pos: 'object-[65%_50%]' },
      { name: 'dining-fd', alt: 'Dining hall', pos: 'object-[50%_65%]' },
    ],
  },
  {
    title: ['Meals that taste ', 'like home'],
    text: 'Three home-style meals a day, North and South Indian, in a bright dining hall. The weekly menu is on this site, so you know what is cooking.',
    variant: 'B',
    imgs: [
      { name: 'dining-fd', alt: 'Dining hall with tables and chairs' },
      { name: 'dining-gd', alt: 'Second dining hall', pos: 'object-[50%_60%]' },
    ],
  },
];

const frame = 'absolute overflow-hidden rounded-[10px] lg:rounded-[22px] bg-black/5 shadow-[0_14px_30px_-18px_rgba(21,31,48,0.5)]';

function Collage({ story }: { story: Story }) {
  const [a, b, c] = story.imgs;
  const img = (i: { name: string; alt: string; pos?: string }, sizes: string) => (
    <HomeImg name={i.name} alt={i.alt} sizes={sizes} className={`w-full h-full object-cover ${i.pos ?? 'object-center'}`} />
  );
  if (story.variant === 'A') {
    return (
      <>
        <div className={`${frame} left-0 top-0 w-[48.2%] h-full`}>{img(a, '(min-width:1024px) 270px, 130px')}</div>
        <div className={`${frame} left-[51.8%] top-0 w-[48.2%] h-[47.7%]`}>{img(b, '(min-width:1024px) 270px, 130px')}</div>
        <div className={`${frame} left-[51.8%] top-[52.3%] w-[48.2%] h-[47.7%]`}>{img(c, '(min-width:1024px) 270px, 130px')}</div>
      </>
    );
  }
  const ring = 'ring-[3px] lg:ring-[5px] ring-white dark:ring-[#2a2c2d] z-10';
  if (story.variant === 'B') {
    return (
      <>
        <div className={`${frame} left-[51.8%] top-0 w-[48.2%] h-full`}>{img(a, '(min-width:1024px) 270px, 130px')}</div>
        <div className={`${frame} ${ring} left-[2%] top-[22%] w-[62%] h-[56%]`}>{img(b, '(min-width:1024px) 350px, 170px')}</div>
      </>
    );
  }
  return (
    <>
      <div className={`${frame} left-0 top-0 w-[48.2%] h-full`}>{img(a, '(min-width:1024px) 270px, 130px')}</div>
      <div className={`${frame} ${ring} left-[37%] top-[20%] w-[63%] h-[60%]`}>{img(b, '(min-width:1024px) 350px, 170px')}</div>
    </>
  );
}

export function DaySection() {
  return (
    <section aria-labelledby="day-title" className="pt-16 lg:pt-28">
      <div className="px-5 text-center max-w-[760px] mx-auto">
        <h2 id="day-title" className="text-[30px] leading-[38px] lg:text-[42px] lg:leading-[54px] font-bold tracking-[-0.01em]">
          <Title parts={['Designed around ', 'your day']} />
        </h2>
        <p className="mt-3 text-[16px] leading-[22px] lg:text-[18px] lg:leading-7 text-[#4e5253] dark:text-[#aeaeb2]">
          A good home is a handful of small things done right, every single day. This is how we run ours.
        </p>
      </div>

      <div className="mt-10 lg:mt-20 mx-5 lg:mx-auto lg:max-w-[1160px] lg:px-5 space-y-6 lg:space-y-[150px]">
        {STORIES.map((s, i) => {
          const flip = i % 2 === 1;
          return (
            <article
              key={s.title.join('')}
              className="relative flex flex-col items-center rounded-[20px] bg-white dark:bg-[#1f2021] px-5 py-8 shadow-[0_25px_50px_rgba(21,31,48,0.05)] ring-1 ring-black/[0.04] dark:ring-white/10 lg:grid lg:grid-cols-2 lg:gap-20 lg:items-center lg:bg-transparent lg:dark:bg-transparent lg:p-0 lg:shadow-none lg:ring-0"
            >
              <div className={`contents lg:block ${flip ? 'lg:col-start-1' : 'lg:col-start-2'} lg:row-start-1`}>
                <h3 className="order-1 text-center lg:text-left text-[24px] leading-8 lg:text-[34px] lg:leading-[44px] font-bold tracking-[-0.01em]">
                  <Title parts={s.title} />
                </h3>
                <p className="order-3 mt-5 text-center lg:text-left text-[16px] leading-[22px] lg:text-[18px] lg:leading-7 text-[#4e5253] dark:text-[#aeaeb2] lg:max-w-[470px]">{s.text}</p>
              </div>
              <div className={`order-2 relative mt-8 lg:mt-0 w-full max-w-[272px] lg:max-w-[560px] aspect-[560/440] ${flip ? 'lg:col-start-2' : 'lg:col-start-1'} lg:row-start-1`}>
                <Collage story={s} />
              </div>
              {i < STORIES.length - 1 && (
                <svg aria-hidden="true" className="hidden lg:block absolute left-0 right-0 top-full w-full h-[150px] pointer-events-none" viewBox="0 0 1000 150" preserveAspectRatio="none" fill="none">
                  <path
                    d={flip ? 'M 740 0 C 740 90, 270 60, 270 150' : 'M 260 0 C 260 90, 730 60, 730 150'}
                    stroke="#5cb94a"
                    strokeOpacity="0.6"
                    strokeWidth="1.4"
                    strokeDasharray="5 6"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

/* ───────────────────────── "always a message away" (phone) ───────────────────────── */

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
const MEALS = ['breakfast', 'lunch', 'dinner'] as const;

function MenuScreen() {
  const menu = PROPERTIES.gowlidoddi.foodMenu;
  const [day, setDay] = useState(Math.min((new Date().getDay() + 6) % 7, 6));
  const [meal, setMeal] = useState<(typeof MEALS)[number]>('lunch');
  const today = (new Date().getDay() + 6) % 7;
  const row = menu?.days.find((d) => d.day === DAYS[day]);
  const dishes = row ? row[meal] : [];
  return (
    <div className="h-full bg-[#f4f6f4] text-ink">
      <div className="bg-white px-4 pt-3 pb-3">
        <p className="text-[15px] font-semibold">Food</p>
        <p className="text-[12px] text-ink-2 mt-0.5">Menu for the week · Gowlidoddi</p>
      </div>
      <div className="px-3 pt-3">
        <div className="flex gap-1.5">
          {DAYS.map((d, i) => (
            <button key={d} type="button" onClick={() => setDay(i)} className={`flex-1 rounded-lg py-1.5 text-[10.5px] font-medium ${i === day ? 'bg-[#5cb94a] text-white' : 'bg-white text-ink-2'}`}>
              {d}
              {i === today && <span className="block w-1 h-1 rounded-full bg-current mx-auto mt-0.5 opacity-70" />}
            </button>
          ))}
        </div>
        <div className="mt-2.5 grid grid-cols-3 rounded-full bg-white p-0.5 text-[11.5px] font-medium">
          {MEALS.map((m) => (
            <button key={m} type="button" onClick={() => setMeal(m)} className={`rounded-full py-1.5 capitalize ${m === meal ? 'bg-[#e1f2dc] text-[#2f7d1e]' : 'text-ink-2'}`}>{m}</button>
          ))}
        </div>
        <ul className="mt-3 space-y-2">
          {dishes.slice(0, 5).map((d, i) => (
            <li key={`${d}-${i}`} className="rounded-xl bg-white px-3 py-2.5 flex items-center gap-2.5 shadow-[0_0_0_1px_rgba(0,0,0,0.04)]">
              <span className="w-8 h-8 rounded-full bg-[#e1f2dc] text-[#2f7d1e] text-[12px] font-bold inline-flex items-center justify-center shrink-0">{d[0]}</span>
              <span className="text-[12.5px] font-medium leading-tight">{d}</span>
            </li>
          ))}
          {!dishes.length && <li className="text-[12px] text-ink-2 px-1">No menu added for this day.</li>}
        </ul>
        {menu?.timings && <p className="mt-3 text-center text-[11px] text-ink-2 capitalize">{meal} · {menu.timings[meal]}</p>}
      </div>
    </div>
  );
}

function InvoiceScreen() {
  return (
    <div className="h-full bg-[#e9e2d6] flex flex-col">
      <div className="bg-[#1f6f3b] text-white px-3 py-2.5 flex items-center gap-2.5">
        <NestLifeLogoBadge size={30} />
        <div className="leading-tight">
          <p className="text-[13px] font-semibold">NestLife Co-Living</p>
          <p className="text-[10.5px] text-white/80">Business account</p>
        </div>
      </div>
      <div className="flex-1 p-3 space-y-2 text-ink">
        <div className="max-w-[88%] rounded-xl rounded-tl-sm bg-white px-3 py-2 text-[12px] leading-snug shadow-sm">
          Hi, your NestLife invoice for one month is ready.
          <span className="mt-1.5 block rounded-lg bg-[#f0f4f0] px-2.5 py-2 text-[11px]">
            <span className="block font-semibold">Invoice NL-G-2601-0001</span>
            <span className="block text-ink-2">₹13,000 · 1 month</span>
            <span className="block text-[#1f6f3b] underline mt-0.5">View / download</span>
          </span>
        </div>
        <div className="ml-auto max-w-[70%] rounded-xl rounded-tr-sm bg-[#d9fdd3] px-3 py-2 text-[12px] shadow-sm">Thanks, paid ✓</div>
        <p className="text-center text-[10px] text-ink-2 pt-2">Sample message</p>
      </div>
    </div>
  );
}

function HelpScreen() {
  return (
    <div className="h-full bg-[#f4f6f4] text-ink">
      <div className="bg-white px-4 pt-3 pb-3">
        <p className="text-[15px] font-semibold">Talk to us</p>
        <p className="text-[12px] text-ink-2 mt-0.5">Call or WhatsApp, any time</p>
      </div>
      <ul className="p-3 space-y-2.5">
        {CONTACT_NUMBERS.map((n) => (
          <li key={n} className="rounded-xl bg-white px-3 py-3 flex items-center gap-2 shadow-[0_0_0_1px_rgba(0,0,0,0.04)]">
            <span className="flex-1 text-[13px] font-medium tabular-nums">{displayPhone(n)}</span>
            <a href={telHref(n)} aria-label={`Call ${n}`} className="w-8 h-8 rounded-full bg-[#e1f2dc] text-[#2f7d1e] inline-flex items-center justify-center"><Phone className="w-4 h-4" /></a>
            <a href={whatsappHref(n, 'Hi NestLife, I would like to know more.')} target="_blank" rel="noopener" aria-label={`WhatsApp ${n}`} className="w-8 h-8 rounded-full bg-[#25D366]/15 text-[#25D366] inline-flex items-center justify-center"><WhatsAppIcon className="w-4 h-4" /></a>
          </li>
        ))}
      </ul>
    </div>
  );
}

const APP_TABS = [
  { id: 'menu', title: 'See what is cooking', text: 'Check the weekly menu and the meal timings before you decide. Breakfast, lunch and dinner, every day.', Screen: MenuScreen },
  { id: 'invoice', title: 'Invoices on WhatsApp', text: 'Your rent invoice arrives on WhatsApp with a link to view or download it. No paperwork, no running around.', Screen: InvoiceScreen },
  { id: 'help', title: 'A real person, any time', text: 'Call or WhatsApp any of our three numbers. Tell us what you need and we will sort it out.', Screen: HelpScreen },
] as const;

function Phone3D({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto w-[260px] sm:w-[280px]">
      <div aria-hidden="true" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] sm:w-[440px] sm:h-[440px] rounded-full bg-[#5cb94a]/55" />
      <div className="relative rounded-[40px] bg-[#101214] p-[9px] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.5)]">
        <div className="relative h-[520px] sm:h-[560px] rounded-[32px] overflow-hidden bg-white">
          <div aria-hidden="true" className="absolute left-1/2 -translate-x-1/2 top-0 z-10 w-24 h-5 rounded-b-2xl bg-[#101214]" />
          <div className="pt-5 h-full">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function AppSection() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % APP_TABS.length), 7000);
    return () => window.clearInterval(t);
  }, [paused]);
  const Active = APP_TABS[i].Screen;
  return (
    <section aria-labelledby="app-title" className="mt-16 lg:mt-32 bg-[#e5f2e1] dark:bg-[#17201a] py-14 lg:py-24" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)}>
      <div className="max-w-[1160px] mx-auto px-5 lg:grid lg:grid-cols-2 lg:items-center lg:gap-16">
        <div>
          <h2 id="app-title" className="text-center lg:text-left text-[30px] leading-[38px] lg:text-[48px] lg:leading-[58px] font-bold tracking-[-0.01em]">
            <span className="block">Always a message</span>
            <span className={`block ${ACCENT}`}>away</span>
          </h2>
          <ul className="hidden lg:block mt-10 space-y-5 max-w-[470px]">
            {APP_TABS.map((t, n) => (
              <li key={t.id}>
                <button type="button" onClick={() => setI(n)} aria-expanded={n === i} className="text-left w-full">
                  <span className={`block text-[20px] font-semibold ${n === i ? 'text-ink dark:text-white' : 'text-ink-3'}`}>{t.title}</span>
                  <span className={`mt-2 block h-[2px] bg-[#5cb94a] transition-all ${n === i ? 'w-10' : 'w-0'}`} />
                  {n === i && <span className="mt-3 block text-[17px] leading-7 text-[#4e5253] dark:text-[#aeaeb2]">{t.text}</span>}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-10 lg:mt-0"><Phone3D><Active /></Phone3D></div>
        <div className="lg:hidden mt-8 text-center max-w-[420px] mx-auto">
          <div className="flex justify-center gap-2" role="tablist">
            {APP_TABS.map((t, n) => (
              <button key={t.id} type="button" role="tab" aria-selected={n === i} onClick={() => setI(n)} className={`h-2 rounded-full transition-all ${n === i ? 'w-6 bg-[#3f9a30]' : 'w-2 bg-[#3f9a30]/35'}`} aria-label={t.title} />
            ))}
          </div>
          <p className="mt-5 text-[20px] font-semibold">{APP_TABS[i].title}</p>
          <p className="mt-2 text-[16px] leading-[22px] text-[#4e5253] dark:text-[#aeaeb2]">{APP_TABS[i].text}</p>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── a peek inside (carousel) ───────────────────────── */

const PEEK = [
  { img: 'building', alt: 'The building at dusk', label: 'Home, after work' },
  { img: 'room-double-yellow', alt: 'Bright double sharing room', label: 'Your room' },
  { img: 'dining-fd', alt: 'Dining hall', label: 'Meal time' },
  { img: 'room-double-desk', alt: 'Desk by the window', label: 'Work from room' },
  { img: 'corridor', alt: 'Clean corridor', label: 'Fresh and bright' },
];

export function PeekSection() {
  const [i, setI] = useState(2);
  const startX = useRef<number | null>(null);
  const n = PEEK.length;
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % n), 4000);
    return () => window.clearInterval(t);
  }, [n]);
  const pos = useMemo(
    () => PEEK.map((_, k) => {
      let d = k - i;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      return d;
    }),
    [i, n]
  );
  return (
    <section aria-labelledby="peek-title" className="pt-16 lg:pt-28 overflow-hidden">
      <div className="px-5 text-center max-w-[640px] mx-auto">
        <h2 id="peek-title" className="text-[30px] leading-[38px] lg:text-[42px] lg:leading-[54px] font-bold tracking-[-0.01em]">
          <Title parts={['A ', 'peek', ' inside']} />
        </h2>
        <p className="mt-3 text-[16px] leading-[22px] lg:text-[18px] lg:leading-7 text-[#4e5253] dark:text-[#aeaeb2]">Take a look around before you come to visit.</p>
      </div>
      <div
        className="relative mt-10 h-[430px] lg:h-[520px] select-none touch-pan-y"
        onPointerDown={(e) => { startX.current = e.clientX; }}
        onPointerUp={(e) => {
          if (startX.current == null) return;
          const dx = e.clientX - startX.current;
          if (Math.abs(dx) > 40) setI((x) => (x + (dx < 0 ? 1 : n - 1)) % n);
          startX.current = null;
        }}
      >
        {PEEK.map((p, k) => {
          const d = pos[k];
          const abs = Math.abs(d);
          return (
            <figure
              key={p.img}
              aria-hidden={abs > 0}
              onClick={() => setI(k)}
              className="absolute left-1/2 top-0 m-0 w-[230px] h-[390px] lg:w-[290px] lg:h-[480px] rounded-[30px] overflow-hidden bg-black/5 border-[6px] border-white dark:border-[#2a2c2d] shadow-[0_30px_60px_-24px_rgba(21,31,48,0.55)] transition-all duration-500 ease-out cursor-pointer"
              style={{
                transform: `translateX(calc(-50% + ${d * 62}%)) scale(${1 - Math.min(abs, 2) * 0.14})`,
                opacity: abs > 1 ? 0 : 1 - abs * 0.25,
                zIndex: 10 - abs,
                pointerEvents: abs > 1 ? 'none' : 'auto',
              }}
            >
              <HomeImg name={p.img} alt={p.alt} sizes="290px" className="w-full h-full object-cover" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent px-4 pb-4 pt-12 text-white text-[16px] font-semibold">{p.label}</figcaption>
            </figure>
          );
        })}
        <button type="button" onClick={() => setI((x) => (x + n - 1) % n)} aria-label="Previous" className="hidden lg:inline-flex absolute left-[max(1.5rem,calc(50%-380px))] top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white dark:bg-[#2c2c2e] shadow-lg items-center justify-center"><ChevronLeft className="w-5 h-5" /></button>
        <button type="button" onClick={() => setI((x) => (x + 1) % n)} aria-label="Next" className="hidden lg:inline-flex absolute right-[max(1.5rem,calc(50%-380px))] top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white dark:bg-[#2c2c2e] shadow-lg items-center justify-center"><ChevronRight className="w-5 h-5" /></button>
      </div>
      <div className="flex justify-center gap-2 -mt-2">
        {PEEK.map((p, k) => (
          <button key={p.img} type="button" onClick={() => setI(k)} aria-label={p.label} className={`h-2 rounded-full transition-all ${k === i ? 'w-6 bg-[#3f9a30]' : 'w-2 bg-[#3f9a30]/35'}`} />
        ))}
      </div>
    </section>
  );
}
