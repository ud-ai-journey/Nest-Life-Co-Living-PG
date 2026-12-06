import { useEffect, useState } from 'react';
import { ArrowRight, BadgeCheck, Footprints, MapPin, Search, Sparkles, Star, UtensilsCrossed, Wifi } from 'lucide-react';
import { articles } from 'virtual:nestlife-content';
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

export function HomePage() {
  const lowestPrice = Math.min(...PROPERTY_LIST.map(startingPrice));
  const [callbackOpen, setCallbackOpen] = useState(false);
  const [pick, setPick] = useState('');
  const fd = PROPERTIES['financial-district'];

  useEffect(() => {
    document.title = 'NestLife Co-Living PG in Hyderabad – Financial District & Gowlidoddi';
    // The browser tries to jump to #anchors before React has rendered them;
    // scroll once the page exists (e.g. breadcrumb "Hyderabad" → /#residences).
    const id = window.location.hash.slice(1);
    if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }, []);

  const chosen = LANDMARKS.find((l) => l.label === pick);
  const go = () => {
    if (chosen) window.location.href = `/${PROPERTIES[chosen.branch].slug}`;
  };

  return (
    <div className="min-h-screen">
      <SiteHeader current="home" onRequestCallback={() => setCallbackOpen(true)} />

      <main>
        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="relative overflow-hidden bg-gradient-to-b from-[#e8f4e2] via-[#f3f9f0] to-[#f5f5f7] dark:from-[#1b2a18] dark:via-[#171d16] dark:to-[#161617]">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 w-[420px] h-[420px] rounded-full bg-[#bfe3b2]/50 blur-3xl dark:bg-brand/20" />
          <div className="relative max-w-[1120px] mx-auto px-4 lg:px-6 pt-6 pb-16 sm:pt-10 lg:pt-14 lg:pb-24 lg:grid lg:grid-cols-[1.05fr_1fr] lg:items-center lg:gap-14">
            {/* Picture first on phones, on the right on large screens */}
            <div className="relative lg:order-2">
              <div className="relative aspect-[5/4] sm:aspect-[16/10] lg:aspect-[4/5] rounded-[28px] lg:rounded-[36px] overflow-hidden shadow-[0_30px_60px_-24px_rgba(20,60,10,0.45)] ring-1 ring-black/5 bg-black/5">
                <HomeImg
                  name="building"
                  alt="NestLife Financial District building, bright and freshly painted"
                  sizes="(min-width:1024px) 520px, (min-width:640px) 640px, 100vw"
                  priority
                  className="absolute inset-0 w-full h-full object-cover object-top"
                />
                <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/35 to-transparent" />
                <span className="absolute left-3 bottom-3 sm:left-4 sm:bottom-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 text-ink text-[13px] font-semibold pl-2.5 pr-3.5 py-2 shadow-lg">
                  <Footprints className="w-4 h-4 text-brand" /> 6 min walk to WaveRock
                </span>
              </div>
              {fd.ratingText && (
                <span className="absolute -top-3 right-3 sm:right-6 lg:-left-5 lg:right-auto lg:top-8 inline-flex items-center gap-1.5 rounded-2xl bg-white dark:bg-[#2c2c2e] text-ink dark:text-white shadow-xl px-3.5 py-2.5 text-[13px] font-semibold ring-1 ring-black/5">
                  <Star className="w-4 h-4 fill-[#ff9f0a] text-[#ff9f0a]" /> {fd.ratingText.replace(' · ', ' · ')}
                </span>
              )}
            </div>

            <div className="mt-6 lg:mt-0 lg:order-1">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-white/80 dark:bg-white/10 ring-1 ring-black/5 px-3 py-1.5 text-[12.5px] font-semibold text-brand dark:text-[#6fd34f]">
                <MapPin className="w-3.5 h-3.5" /> Co-living for working professionals · Hyderabad
              </p>
              <h1 className="mt-4 text-[38px] sm:text-[56px] lg:text-[64px] font-bold leading-[1.02] tracking-[-0.035em]">
                Your second home,
                <br />
                <span className="text-brand dark:text-[#6fd34f]">minutes from work.</span>
              </h1>
              <p className="mt-4 text-[17px] sm:text-[19px] leading-relaxed text-ink-2 dark:text-[#aeaeb2] max-w-xl">
                Professionally managed co-living near WaveRock, Q-City and Wipro Circle. Furnished rooms, three home-cooked meals,
                fast Wi-Fi and daily housekeeping, from {formatINR(lowestPrice)} a month.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <a href="#residences" className="mac-btn-primary !h-12 !px-6 !text-[16px]">
                  Explore residences <ArrowRight className="w-4 h-4" />
                </a>
                <button type="button" onClick={() => setCallbackOpen(true)} className="mac-btn !h-12 !px-6 !text-[16px]">
                  Request a Callback
                </button>
              </div>
              <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-ink-2 dark:text-[#aeaeb2]">
                {['Zero brokerage', '3 meals a day', 'Men & women'].map((t) => (
                  <li key={t} className="inline-flex items-center gap-1.5">
                    <BadgeCheck className="w-4 h-4 text-brand dark:text-[#6fd34f]" /> {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* ── Find a space near your office ─────────────────────── */}
        <section aria-labelledby="finder-title" className="relative z-10 -mt-10 sm:-mt-12 max-w-[1120px] mx-auto px-4 lg:px-6">
          <div className="mac-panel !rounded-3xl p-4 sm:p-5 shadow-[0_24px_50px_-20px_rgba(0,0,0,0.25)]">
            <h2 id="finder-title" className="text-[17px] sm:text-[19px] font-semibold">Find a space near your office</h2>
            <p className="text-[13px] sm:text-[14px] text-ink-2 dark:text-[#aeaeb2] mt-0.5">Pick where you work. We will show the closest NestLife.</p>
            <div className="mt-3.5 flex flex-col sm:flex-row gap-2.5">
              <label className="mac-field flex items-center gap-2.5 flex-1 !h-12">
                <Search className="w-4 h-4 text-ink-3 shrink-0" />
                <select
                  value={pick}
                  onChange={(e) => setPick(e.target.value)}
                  aria-label="Where do you work?"
                  className="flex-1 bg-transparent outline-none min-w-0 text-[15px] appearance-none"
                >
                  <option value="">Where do you work?</option>
                  {PROPERTY_LIST.map((p) => (
                    <optgroup key={p.id} label={`Near ${p.name.replace('NestLife ', '')}`}>
                      {LANDMARKS.filter((l) => l.branch === p.id).map((l) => (
                        <option key={l.label} value={l.label}>{l.label}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
              <button type="button" onClick={go} disabled={!chosen} className="mac-btn-primary !h-12 sm:!px-7 !text-[15px] disabled:opacity-50">
                {chosen ? `Show ${PROPERTIES[chosen.branch].locality}` : 'Show spaces'} <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            {chosen && (
              <p className="mt-2.5 text-[13px] text-ink-2 dark:text-[#aeaeb2]">
                {chosen.label} is closest to <b className="text-ink dark:text-white">{PROPERTIES[chosen.branch].name}</b> ({chosen.note}).
              </p>
            )}
          </div>
        </section>

        {/* ── Our spaces ───────────────────────────────────────── */}
        <section id="residences" aria-labelledby="residences-title" className="scroll-mt-20 max-w-[1120px] mx-auto px-4 lg:px-6 pt-14 sm:pt-20">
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
        <section aria-labelledby="rooms-title" className="pt-14 sm:pt-20">
          <div className="max-w-[1120px] mx-auto px-4 lg:px-6">
            <p className="text-[13px] font-semibold text-brand dark:text-[#6fd34f]">Inside the rooms</p>
            <h2 id="rooms-title" className="mt-1 text-[28px] sm:text-[40px] font-bold tracking-[-0.03em] leading-tight">Bright, clean and ready to move in.</h2>
          </div>
          <ul className="mt-6 flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar px-4 scroll-px-4 lg:px-[max(1.5rem,calc((100vw_-_1120px)/2_+_1.5rem))] lg:scroll-px-[max(1.5rem,calc((100vw_-_1120px)/2_+_1.5rem))] pb-2">
            {ROOMS.map((r) => (
              <li key={r.img} className="snap-start shrink-0 w-[74vw] sm:w-[300px] lg:w-[340px]">
                <figure className="m-0">
                  <div className="aspect-[4/5] rounded-3xl overflow-hidden bg-black/5 shadow-[0_18px_40px_-24px_rgba(0,0,0,0.45)] ring-1 ring-black/5">
                    <HomeImg name={r.img} alt={r.label} sizes="(min-width:1024px) 340px, (min-width:640px) 300px, 74vw" className="w-full h-full object-cover" />
                  </div>
                  <figcaption className="mt-3">
                    <p className="text-[16px] font-semibold">{r.label}</p>
                    <p className="text-[13.5px] text-ink-2 dark:text-[#aeaeb2]">{r.note}</p>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Around the space ─────────────────────────────────── */}
        <section aria-labelledby="around-title" className="max-w-[1120px] mx-auto px-4 lg:px-6 pt-14 sm:pt-20">
          <p className="text-[13px] font-semibold text-brand dark:text-[#6fd34f]">Around the space</p>
          <h2 id="around-title" className="mt-1 text-[28px] sm:text-[40px] font-bold tracking-[-0.03em] leading-tight">Walk to work. Come home to comfort.</h2>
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
        <section className="max-w-[1120px] mx-auto px-4 lg:px-6 pt-14 sm:pt-20">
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

        <section className="max-w-[1120px] mx-auto px-4 lg:px-6 pt-14 sm:pt-20">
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
