import { useEffect, useState } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { HomeSearch } from './HomeSearch';
import { HomeImg } from './HomeImg';

interface Slide {
  id: string;
  lines: string[];
  sub: string;
  wide: string;
  tall: string;
  alt: string;
  /** Where the picture is anchored on phones / laptops. */
  mobilePos: string;
  widePos: string;
}

const SLIDES: Slide[] = [
  {
    id: 'dusk',
    lines: ['Where the workday', 'ends, home begins.'],
    sub: 'Furnished co-living minutes from WaveRock, Q-City and Wipro Circle.',
    wide: 'hero-wide',
    tall: 'building',
    alt: 'NestLife Financial District building at dusk with warm lights in the windows',
    mobilePos: 'object-[50%_0%]',
    widePos: 'sm:object-[100%_50%]',
  },
  {
    id: 'walk',
    lines: ['Close to work.', 'Calm at home.'],
    sub: 'WaveRock is a 6-minute walk from NestLife Financial District.',
    wide: 'waverock-view',
    tall: 'waverock-view',
    alt: 'WaveRock business park seen from NestLife Financial District',
    mobilePos: 'object-[60%_50%]',
    widePos: 'sm:object-center',
  },
  {
    id: 'price',
    lines: ['Zero brokerage.', 'No surprises.'],
    sub: 'Rent includes three meals, Wi-Fi and daily housekeeping.',
    wide: 'lobby',
    tall: 'lobby',
    alt: 'Bright lobby and reception at NestLife',
    mobilePos: 'object-[65%_50%]',
    widePos: 'sm:object-center',
  },
];

const CATS = [
  { key: 'fd', href: '/financial-district', title: 'Financial District', sub: 'A short walk to WaveRock', cta: 'Explore', img: 'waverock-view', pos: 'object-[68%_55%]' },
  { key: 'gd', href: '/gowlidoddi', title: 'Gowlidoddi', sub: 'Near Q-City and Wipro Circle', cta: 'Explore', img: 'room-triple-desk', pos: 'object-center' },
  { key: 'visit', href: '', title: 'Book a visit', sub: 'See it in person', cta: 'Book now', img: 'lobby', pos: 'object-[62%_50%]' },
];

function CategoryCards({ onVisit, desktop }: { onVisit: () => void; desktop?: boolean }) {
  return (
    <>
      {CATS.map((c) => {
        const inner = desktop ? (
          <>
            <HomeImg name={c.img} alt="" sizes="260px" className={`absolute right-0 top-0 h-full w-[58%] object-cover ${c.pos} [mask-image:linear-gradient(to_left,#000_55%,transparent)] [-webkit-mask-image:linear-gradient(to_left,#000_55%,transparent)]`} />
            <div className="relative z-10 h-full p-5 flex flex-col justify-between max-w-[62%]">
              <div>
                <p className="text-[24px] leading-[29.6px] font-medium text-ink dark:text-white">{c.title}</p>
                <p className="mt-1 text-[13.5px] text-ink-2 dark:text-[#aeaeb2]">{c.sub}</p>
              </div>
              <span className="w-10 h-10 rounded-full border-2 border-ink dark:border-white inline-flex items-center justify-center group-hover:bg-[#3f9a30] group-hover:border-[#3f9a30] group-hover:text-white transition-colors">
                <ArrowRight className="w-[18px] h-[18px]" />
              </span>
            </div>
          </>
        ) : (
          <>
            <HomeImg name={c.img} alt="" sizes="220px" className={`absolute right-0 top-0 h-full w-[62%] object-cover ${c.pos}`} />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#2c7a22] via-[#3f9a30]/85 to-[#3f9a30]/10" />
            <div className="relative z-10 h-full px-5 pt-3 pb-3 flex flex-col justify-between">
              <p className="text-[18.6px] leading-[23px] font-medium text-white">{c.title}</p>
              <span className="self-start inline-flex items-center gap-2 h-[30px] pl-1.5 pr-3.5 rounded-full bg-white text-[#3f9a30] text-[14px] font-medium">
                <span className="w-[22px] h-[22px] rounded-full border-[1.5px] border-[#3f9a30] inline-flex items-center justify-center"><ChevronRight className="w-3.5 h-3.5" strokeWidth={2.4} /></span>
                {c.cta}
              </span>
            </div>
          </>
        );
        const cls = desktop
          ? 'group relative block h-[170px] rounded-2xl overflow-hidden bg-gradient-to-br from-[#eef1ee] to-[#d9ded9] dark:from-[#26282a] dark:to-[#1d1f20] text-left'
          : 'relative block w-full h-[93px] rounded-xl overflow-hidden bg-[#3f9a30] text-left';
        return c.href ? (
          <a key={c.key} href={c.href} className={cls}>{inner}</a>
        ) : (
          <button key={c.key} type="button" onClick={onVisit} className={cls}>{inner}</button>
        );
      })}
    </>
  );
}

/** Hero: three slides, search straight below (on the picture on laptops), three tiles beside / under it. */
export function HomeHero({ onVisit }: { onVisit: () => void }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % SLIDES.length), 6000);
    return () => window.clearInterval(t);
  }, [paused]);

  return (
    <section aria-label="Welcome">
      <div className="lg:max-w-[1300px] lg:mx-auto lg:px-5 lg:pt-[88px] lg:grid lg:grid-cols-[minmax(0,1fr)_430px] lg:gap-5">
        <div
          className="relative h-[355px] sm:h-[440px] lg:h-[550px] lg:rounded-2xl overflow-hidden bg-[#0a2342]"
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
        >
          {SLIDES.map((s, n) => (
            <div key={s.id} aria-hidden={n !== i} className={`absolute inset-0 transition-opacity duration-700 ${n === i ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
              <picture>
                <source media="(min-width:1024px)" srcSet={`/images/home/${s.wide}.jpg`} />
                <img
                  src={`/images/home/${s.tall}.jpg`}
                  srcSet={`/images/home/${s.tall}-sm.jpg 640w, /images/home/${s.tall}.jpg 1200w`}
                  sizes="100vw"
                  alt={s.alt}
                  loading={n === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  {...(n === 0 ? { fetchPriority: 'high' as const } : {})}
                  className={`absolute inset-0 w-full h-full object-cover ${s.mobilePos} ${s.widePos}`}
                />
              </picture>
              <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-[#051a34]/75 via-[#051a34]/30 to-transparent lg:from-[#051a34]/65 lg:via-[#051a34]/15" />
              <div aria-hidden="true" className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#051a34]/55 to-transparent lg:hidden" />
              <div className="absolute left-5 top-[88px] lg:left-10 lg:top-[66px] right-5 lg:right-auto text-white">
                {n === i ? (
                  <h1 className="text-[34px] leading-[40px] lg:text-[50px] lg:leading-[54.7px] font-bold tracking-[-0.01em] [text-shadow:0_2px_20px_rgba(0,20,60,0.5)]">
                    {s.lines.map((l, k) => (<span key={k} className="block">{l}</span>))}
                  </h1>
                ) : (
                  <p className="text-[34px] leading-[40px] lg:text-[50px] lg:leading-[54.7px] font-bold">{s.lines.join(' ')}</p>
                )}
                <p className="mt-3 lg:mt-5 text-[16px] leading-5 lg:text-[20px] lg:leading-7 max-w-[330px] lg:max-w-[360px] [text-shadow:0_1px_12px_rgba(0,20,60,0.5)]">{s.sub}</p>
              </div>
            </div>
          ))}

          <div role="tablist" aria-label="Slides" className="absolute left-5 lg:left-10 bottom-[64px] lg:bottom-5 z-10 flex items-center gap-3">
            {SLIDES.map((s, n) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={n === i}
                aria-label={`Slide ${n + 1}`}
                onClick={() => setI(n)}
                className={`rounded-full transition-all ${n === i ? 'w-6 h-6 border-2 border-white p-[5px]' : 'w-[9px] h-[9px] bg-white/80'}`}
              >
                {n === i && <span className="block w-full h-full rounded-full bg-white" />}
              </button>
            ))}
          </div>

          <div className="hidden lg:block absolute left-10 bottom-[94px] w-[517px] max-w-[calc(100%-5rem)] z-20">
            <HomeSearch />
          </div>
        </div>

        <div id="residences" className="hidden lg:flex flex-col gap-5 h-[550px] scroll-mt-24">
          <CategoryCards onVisit={onVisit} desktop />
        </div>
      </div>

      <div className="relative z-20 -mt-[25px] mx-5 lg:hidden"><HomeSearch /></div>
      <div id="residences-m" className="lg:hidden mx-5 mt-3 space-y-3"><CategoryCards onVisit={onVisit} /></div>
      <p className="mx-5 mt-2 lg:max-w-[1300px] lg:mx-auto lg:px-5 text-[10.5px] text-ink-3">Images shown are for representational purposes only.</p>
    </section>
  );
}
