import { useEffect, useState } from 'react';
import { ArrowRight, BadgeCheck, Check, MapPin, Sparkles, Star, UtensilsCrossed, Wifi } from 'lucide-react';
import { articles } from 'virtual:nestlife-content';
import { BRANCH_INFO } from '../data/branchInfo';
import { PROPERTIES, PROPERTY_LIST, formatINR, startingPrice, type BranchId } from '../data/nestlife';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { FloatingContact } from '../components/FloatingContact';
import { CallbackModal } from '../components/CallbackModal';
import { Feedback } from '../components/Feedback';
import { FaqSection } from '../components/FaqSection';
import { ArticleList } from '../components/ArticleList';
import { GUIDES } from './GuidePage';
import { GlyphTile } from '../components/Icons';
import { HomeSearch } from '../components/home/HomeSearch';

/**
 * Home-page pictures are bright, polished copies of our own photos (scripts/make-home-images.mjs).
 * To change one, replace /public/images/home/<name>.jpg (1200 px wide) and <name>-sm.jpg (640 px wide).
 */
function HomeImg({ name, alt, sizes, className = '', priority }: { name: string; alt: string; sizes: string; className?: string; priority?: boolean }) {
  return (
    <img
      src={`/images/home/${name}.jpg`}
      srcSet={`/images/home/${name}-sm.jpg 640w, /images/home/${name}.jpg 1200w`}
      sizes={sizes}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      {...(priority ? { fetchPriority: 'high' as const } : {})}
      className={className}
    />
  );
}

const PERKS = [
  { Icon: UtensilsCrossed, color: '#ff9500', title: '3 meals a day', text: 'Home-style North & South Indian food' },
  { Icon: Wifi, color: '#007aff', title: 'High-speed Wi-Fi', text: 'With power backup for calls and deploys' },
  { Icon: Sparkles, color: '#af52de', title: 'Daily housekeeping', text: 'Rooms cleaned, washrooms sanitised' },
  { Icon: BadgeCheck, color: '#34c759', title: 'Zero brokerage', text: 'Transparent monthly rent' },
];

/** Where people work → the branch that is closest. */
const LANDMARKS: { label: string; branch: BranchId; note: string }[] = [
  { label: 'WaveRock SEZ', branch: 'financial-district', note: '6 min walk' },
  { label: 'Amazon', branch: 'financial-district', note: 'Nanakramguda' },
  { label: 'Microsoft', branch: 'financial-district', note: 'Nanakramguda' },
  { label: 'ICICI Towers', branch: 'financial-district', note: 'Nanakramguda' },
  { label: 'Infosys & Wipro', branch: 'financial-district', note: 'Financial District' },
  { label: 'Q-City', branch: 'gowlidoddi', note: '5 min' },
  { label: 'Wipro Circle', branch: 'gowlidoddi', note: '5 min' },
  { label: 'Gachibowli', branch: 'gowlidoddi', note: 'Gowlidoddi' },
];

const ROOMS = [
  { img: 'room-double-yellow', label: 'Double sharing', note: 'Twin beds, wardrobe, attached washroom' },
  { img: 'room-double-ac', label: 'Double sharing with AC', note: 'AC and non-AC rooms available' },
  { img: 'room-triple-desk', label: 'Triple sharing', note: 'Own bed, storage and study desk' },
  { img: 'room-double-bright', label: 'Bright, airy rooms', note: 'Big windows, fresh paint, clean floors' },
  { img: 'room-double-desk', label: 'Work-from-room ready', note: 'Study desk and fast Wi-Fi' },
  { img: 'room-double-pattern', label: 'Comfortable bedding', note: 'Fresh linen, cross-ventilation' },
];

/** The four parts of a good day, each shown in an arch frame. */
const DAY = [
  { img: 'room-double-yellow', tag: 'Rest', title: 'A calm place to switch off', text: 'Your own bed and wardrobe in a bright, clean room that is cleaned every day.' },
  { img: 'dining-fd', tag: 'Eat', title: 'Meals worth coming home to', text: 'Three home-style meals a day, North and South Indian, in a bright dining hall.' },
  { img: 'room-double-desk', tag: 'Work', title: 'A desk and a connection you can trust', text: 'Study desks, fast Wi-Fi and power backup for the late calls and early deploys.' },
  { img: 'lobby', tag: 'Unwind', title: 'Shared space that never feels crowded', text: 'Bright common areas, laundry and a self-cooking kitchen. A game zone at Gowlidoddi.' },
];

const PROMISES = [
  { title: 'Close to work', text: 'Both homes are a short walk or ride from Hyderabad’s IT hubs, so your commute stops eating your evening.' },
  { title: 'Cared for, every day', text: 'Daily housekeeping, 24×7 CCTV and a team on site, so small problems are fixed quickly.' },
  { title: 'Clear on price', text: 'Zero brokerage. Rent includes meals, Wi-Fi and housekeeping, with no surprises later.' },
];

export function HomePage() {
  const lowestPrice = Math.min(...PROPERTY_LIST.map(startingPrice));
  const [callbackOpen, setCallbackOpen] = useState(false);
  const rating = BRANCH_INFO['financial-district'].rating;

  useEffect(() => {
    document.title = 'NestLife Co-Living PG in Hyderabad – Financial District & Gowlidoddi';
    // The browser tries to jump to #anchors before React has rendered them;
    // scroll once the page exists (e.g. breadcrumb "Hyderabad" → /#residences).
    const id = window.location.hash.slice(1);
    if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }, []);

  return (
    <div className="min-h-screen">
      <SiteHeader current="home" onRequestCallback={() => setCallbackOpen(true)} />

      <main>
        {/* ── Hero: the building at dusk, headline on the sky, search straight below ── */}
        <section className="relative isolate overflow-hidden bg-[#0a2342]">
          <div className="absolute inset-0">
            <picture>
              <source media="(min-width:640px)" srcSet="/images/home/hero-wide-sm.jpg 1000w, /images/home/hero-wide.jpg 2000w" sizes="100vw" />
              <img
                src="/images/home/building.jpg"
                srcSet="/images/home/building-sm.jpg 640w, /images/home/building.jpg 1200w"
                sizes="100vw"
                alt="NestLife Financial District building at dusk with warm lights in the windows"
                loading="eager"
                decoding="async"
                fetchPriority="high"
                className="absolute inset-0 w-full h-full object-cover object-[50%_0%] sm:object-[100%_50%]"
              />
            </picture>
          </div>
          <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[280px] bg-gradient-to-b from-[#0a2342]/80 via-[#0a2342]/35 to-transparent sm:hidden" />
          <div aria-hidden="true" className="absolute inset-0 hidden sm:block bg-gradient-to-r from-[#051a34]/60 via-[#051a34]/10 to-transparent" />

          <div className="relative z-10 max-w-[1120px] mx-auto px-4 lg:px-6 h-[560px] sm:h-[540px] lg:h-[600px] pt-9 sm:pt-0 pb-24 flex flex-col sm:justify-center text-white">
            <p className="inline-flex self-start items-center gap-1.5 rounded-full bg-white/15 backdrop-blur-md ring-1 ring-white/25 px-3 py-1.5 text-[12.5px] font-semibold">
              <MapPin className="w-3.5 h-3.5" /> NestLife Co-Living · Hyderabad
            </p>
            <h1 className="mt-4 text-[35px] sm:text-[54px] lg:text-[64px] font-bold leading-[1.04] tracking-[-0.035em] [text-shadow:0_2px_24px_rgba(0,20,60,0.45)] max-w-[12ch] sm:max-w-[13ch]">
              Where the workday ends, home begins.
            </h1>
            <p className="hidden sm:block mt-4 text-[18px] sm:text-[19px] leading-relaxed text-white/90 max-w-md [text-shadow:0_1px_12px_rgba(0,20,60,0.4)]">
              Furnished co-living minutes from WaveRock, Q-City and Wipro Circle, from {formatINR(lowestPrice)} a month.
            </p>
            <div className="hidden sm:flex mt-6 flex-wrap gap-2.5">
              <a href="#residences" className="mac-btn-primary !h-12 !px-6 !text-[16px]">
                Explore residences <ArrowRight className="w-4 h-4" />
              </a>
              <button type="button" onClick={() => setCallbackOpen(true)} className="mac-btn !h-12 !px-6 !text-[16px]">
                Request a Callback
              </button>
            </div>
          </div>
          <p className="absolute left-4 lg:left-auto lg:right-4 bottom-[5.5rem] z-10 text-[10.5px] text-white/65">Illustrative image</p>
        </section>

        {/* ── Search ───────────────────────────────────────────── */}
        <section aria-label="Find your NestLife" className="relative z-20 -mt-16 sm:-mt-[4.5rem] max-w-[1120px] mx-auto px-4 lg:px-6">
          <div className="mac-panel !rounded-3xl p-3 sm:p-4 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.35)]">
            <HomeSearch />
          </div>
          <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1.5 text-[13px] text-ink-2 dark:text-[#aeaeb2]">
            {rating && (
              <li className="inline-flex items-center gap-1.5">
                <Star className="w-4 h-4 fill-[#ff9f0a] text-[#ff9f0a]" /> {rating.value} · {rating.count} Google reviews
              </li>
            )}
            {['Zero brokerage', '3 meals a day', 'Men & women'].map((t) => (
              <li key={t} className="inline-flex items-center gap-1.5">
                <BadgeCheck className="w-4 h-4 text-brand dark:text-[#6fd34f]" /> {t}
              </li>
            ))}
          </ul>
        </section>

        {/* ── Philosophy: a good day, in four frames ───────────── */}
        <section aria-labelledby="day-title" className="max-w-[1120px] mx-auto px-4 lg:px-6 pt-16 sm:pt-24">
          <p className="text-[13px] font-semibold text-brand dark:text-[#6fd34f]">How we think about home</p>
          <h2 id="day-title" className="mt-1 text-[30px] sm:text-[46px] font-bold tracking-[-0.03em] leading-[1.05] max-w-2xl">Designed around your day.</h2>
          <p className="mt-3 text-[16px] sm:text-[18px] text-ink-2 dark:text-[#aeaeb2] max-w-xl">
            A good home is a handful of small things done right, every single day. We run NestLife around them.
          </p>
          <div className="mt-8 sm:mt-10 grid grid-cols-2 lg:grid-cols-4 gap-x-3 sm:gap-x-5 gap-y-8">
            {DAY.map((d, i) => (
              <figure key={d.tag} className={`m-0 ${i % 2 ? 'lg:mt-14' : ''}`}>
                <div className="aspect-[3/4] rounded-t-[999px] rounded-b-[22px] overflow-hidden bg-black/5 shadow-[0_20px_44px_-26px_rgba(0,0,0,0.5)] ring-1 ring-black/5">
                  <HomeImg name={d.img} alt={`${d.tag}: ${d.title}`} sizes="(min-width:1024px) 260px, 50vw" className="w-full h-full object-cover" />
                </div>
                <figcaption className="mt-4 px-1">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-brand dark:text-[#6fd34f]">{d.tag}</p>
                  <p className="mt-1 text-[16px] sm:text-[18px] font-semibold leading-snug">{d.title}</p>
                  <p className="mt-1.5 text-[13.5px] sm:text-[14.5px] leading-relaxed text-ink-2 dark:text-[#aeaeb2]">{d.text}</p>
                </figcaption>
              </figure>
            ))}
          </div>
          <ul className="mt-12 grid sm:grid-cols-3 gap-4 sm:gap-6 border-t mac-hairline pt-8">
            {PROMISES.map((x) => (
              <li key={x.title} className="flex gap-3">
                <span className="mt-0.5 w-6 h-6 rounded-full bg-brand text-white inline-flex items-center justify-center shrink-0"><Check className="w-3.5 h-3.5" strokeWidth={3} /></span>
                <span>
                  <span className="block text-[16px] font-semibold">{x.title}</span>
                  <span className="block mt-1 text-[14px] leading-relaxed text-ink-2 dark:text-[#aeaeb2]">{x.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Our spaces ───────────────────────────────────────── */}
        <section id="residences" aria-labelledby="residences-title" className="scroll-mt-20 max-w-[1120px] mx-auto px-4 lg:px-6 pt-16 sm:pt-24">
          <p className="text-[13px] font-semibold text-brand dark:text-[#6fd34f]">Modern co-living</p>
          <h2 id="residences-title" className="mt-1 text-[28px] sm:text-[40px] font-bold tracking-[-0.03em] leading-tight">Two spaces. One standard.</h2>
          <p className="mt-2 text-[16px] sm:text-[18px] text-ink-2 dark:text-[#aeaeb2] max-w-2xl">
            Clean, bright, fully furnished and run by a team that is always on site.
          </p>
          <div className="mt-6 grid md:grid-cols-2 gap-5">
            {[
              { p: PROPERTIES['financial-district'], img: 'waverock-view', alt: 'NestLife Financial District with WaveRock in the background', pos: 'object-[45%_62%]' },
              { p: PROPERTIES.gowlidoddi, img: 'room-triple-desk', alt: 'Bright triple sharing room at NestLife Gowlidoddi', pos: 'object-center' },
            ].map(({ p, img, alt, pos }) => (
              <a key={p.id} href={`/${p.slug}`} className="group relative block aspect-square sm:aspect-[5/4] md:aspect-[4/5] lg:aspect-[5/4] rounded-[28px] overflow-hidden shadow-[0_24px_50px_-26px_rgba(0,0,0,0.45)] ring-1 ring-black/5 bg-black/5">
                <HomeImg name={img} alt={alt} sizes="(min-width:768px) 540px, 100vw" className={`absolute inset-0 w-full h-full object-cover ${pos} transition-transform duration-700 group-hover:scale-[1.04]`} />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-white">
                  <p className="text-[12px] font-semibold uppercase tracking-wider text-white/80">{p.audience} · {p.locality}</p>
                  <h3 className="mt-1 text-[26px] sm:text-[30px] font-bold leading-tight">{p.name}</h3>
                  <p className="mt-1 text-[14px] text-white/85">{p.occupancies.map((o) => o.label.replace(' Occupancy', '')).join(' · ')}</p>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <p className="text-[15px]">
                      From <span className="text-[22px] font-bold">{formatINR(startingPrice(p))}</span>
                      <span className="text-white/75"> / month</span>
                    </p>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white text-ink text-[14px] font-semibold px-4 py-2 group-hover:bg-brand group-hover:text-white transition-colors">
                      Explore <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* ── Rooms gallery ────────────────────────────────────── */}
        <section aria-labelledby="rooms-title" className="pt-16 sm:pt-24">
          <div className="max-w-[1120px] mx-auto px-4 lg:px-6">
            <p className="text-[13px] font-semibold text-brand dark:text-[#6fd34f]">Inside the rooms</p>
            <h2 id="rooms-title" className="mt-1 text-[30px] sm:text-[46px] font-bold tracking-[-0.03em] leading-[1.05]">Rooms that feel like yours.</h2>
            <p className="mt-3 text-[16px] sm:text-[18px] text-ink-2 dark:text-[#aeaeb2] max-w-xl">Bright, clean and fully furnished. Swipe to look around.</p>
          </div>
          <ul className="mt-7 flex gap-4 sm:gap-5 overflow-x-auto snap-x snap-mandatory no-scrollbar px-4 scroll-px-4 lg:px-[max(1.5rem,calc((100vw_-_1120px)/2_+_1.5rem))] lg:scroll-px-[max(1.5rem,calc((100vw_-_1120px)/2_+_1.5rem))] pb-2">
            {ROOMS.map((r) => (
              <li key={r.img} className="snap-start shrink-0 w-[64vw] sm:w-[260px] lg:w-[290px]">
                <figure className="m-0">
                  <div className="aspect-[3/4] rounded-t-[999px] rounded-b-[22px] overflow-hidden bg-black/5 shadow-[0_20px_44px_-26px_rgba(0,0,0,0.5)] ring-1 ring-black/5">
                    <HomeImg name={r.img} alt={r.label} sizes="(min-width:1024px) 290px, (min-width:640px) 260px, 64vw" className="w-full h-full object-cover" />
                  </div>
                  <figcaption className="mt-3.5 px-1">
                    <p className="text-[16px] font-semibold">{r.label}</p>
                    <p className="text-[13.5px] text-ink-2 dark:text-[#aeaeb2]">{r.note}</p>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Around the space ─────────────────────────────────── */}
        <section aria-labelledby="around-title" className="max-w-[1120px] mx-auto px-4 lg:px-6 pt-16 sm:pt-24">
          <p className="text-[13px] font-semibold text-brand dark:text-[#6fd34f]">Around the space</p>
          <h2 id="around-title" className="mt-1 text-[28px] sm:text-[40px] font-bold tracking-[-0.03em] leading-tight">Close to work. Calm at home.</h2>
          <div className="mt-6 grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            <figure className="relative col-span-2 aspect-[16/10] lg:aspect-auto lg:row-span-2 lg:min-h-[420px] rounded-3xl overflow-hidden bg-black/5 ring-1 ring-black/5 m-0">
              <HomeImg name="waverock-view" alt="WaveRock business park seen from NestLife Financial District" sizes="(min-width:1024px) 720px, 100vw" className="absolute inset-0 w-full h-full object-cover" />
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/65 to-transparent" />
              <figcaption className="absolute left-4 bottom-4 right-4 text-white">
                <p className="text-[20px] sm:text-[24px] font-bold leading-tight">WaveRock is a 6-minute walk</p>
                <p className="text-[14px] text-white/85">Amazon, Microsoft and ICICI Towers nearby.</p>
              </figcaption>
            </figure>
            {[
              { img: 'lobby', label: 'Bright lobby and reception', alt: 'Reception and lobby at NestLife Financial District' },
              { img: 'corridor', label: 'Clean, well-lit corridors', alt: 'Private room wing corridor at NestLife Gowlidoddi' },
            ].map((t) => (
              <figure key={t.img} className="relative aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto lg:min-h-[200px] rounded-3xl overflow-hidden bg-black/5 ring-1 ring-black/5 m-0">
                <HomeImg name={t.img} alt={t.alt} sizes="(min-width:1024px) 360px, 50vw" className="absolute inset-0 w-full h-full object-cover" />
                <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />
                <figcaption className="absolute left-3 bottom-3 right-3 text-white text-[14px] sm:text-[15px] font-semibold leading-snug">{t.label}</figcaption>
              </figure>
            ))}
          </div>
          <p className="mt-3 text-[11.5px] text-ink-3">Some pictures on this page are brightened or illustrated. Rooms and common areas may look slightly different in person.</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {LANDMARKS.map((l) => (
              <li key={l.label}>
                <a href={`/${PROPERTIES[l.branch].slug}`} className="inline-flex items-center gap-1.5 rounded-full bg-white dark:bg-white/10 ring-1 ring-black/10 dark:ring-white/10 px-3.5 py-2 text-[13.5px] font-medium hover:ring-brand/60 transition">
                  <MapPin className="w-3.5 h-3.5 text-brand dark:text-[#6fd34f]" /> {l.label}
                  <span className="text-ink-3 font-normal">· {l.note}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Included ─────────────────────────────────────────── */}
        <section className="max-w-[1120px] mx-auto px-4 lg:px-6 pt-16 sm:pt-24">
          <h2 className="text-[28px] sm:text-[40px] font-bold tracking-[-0.03em] leading-tight">Included in every stay</h2>
          <ul className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {PERKS.map(({ Icon, color, title, text }) => (
              <li key={title} className="rounded-3xl bg-white dark:bg-panel-dark ring-1 ring-black/5 dark:ring-white/10 p-5 shadow-[0_10px_30px_-20px_rgba(0,0,0,0.3)]">
                <GlyphTile Icon={Icon} color={color} size={40} />
                <p className="mt-4 text-[17px] font-semibold">{title}</p>
                <p className="mt-1 text-[14px] text-ink-2 dark:text-[#aeaeb2]">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="max-w-[1120px] mx-auto px-4 lg:px-6 pt-16 sm:pt-24">
          <h2 className="text-[24px] sm:text-[32px] font-bold tracking-[-0.03em]">What our residents say</h2>
          <div className="mt-5"><Feedback /></div>
        </section>

        <section className="max-w-[1120px] mx-auto px-4 lg:px-6 pt-14 sm:pt-16">
          <h2 className="text-[20px] font-semibold mb-3">Find the right PG for you</h2>
          <ul className="flex flex-wrap gap-2">
            {GUIDES.map((g) => (
              <li key={g.slug}>
                <a href={`/${g.slug}`} className="mac-btn !h-9 !px-3.5 !text-[13px]">{g.label}</a>
              </li>
            ))}
          </ul>
        </section>

        {articles.length > 0 && (
          <section className="max-w-[1120px] mx-auto px-4 lg:px-6 pt-12">
            <div className="flex items-baseline justify-between mb-3">
              <h2 className="text-[20px] font-semibold">Latest articles</h2>
              <a href="/articles" className="text-[14px] font-medium text-brand dark:text-[#6fd34f]">All articles</a>
            </div>
            <ArticleList items={articles.slice(0, 3)} />
          </section>
        )}

        <section className="max-w-[1120px] mx-auto px-4 lg:px-6 pt-12">
          <h2 className="text-[20px] font-semibold mb-3">Frequently asked questions</h2>
          <FaqSection />
        </section>
      </main>

      <SiteFooter />
      <FloatingContact />
      <CallbackModal open={callbackOpen} onClose={() => setCallbackOpen(false)} />
    </div>
  );
}
