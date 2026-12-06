import { useEffect, useState } from 'react';
import { BadgeCheck, Sparkles, UtensilsCrossed, Wifi } from 'lucide-react';
import { PROPERTY_LIST, formatINR, startingPrice } from '../data/nestlife';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { FloatingContact } from '../components/FloatingContact';
import { CallbackModal } from '../components/CallbackModal';
import { PropertyCard } from '../components/PropertyCard';
import { Feedback } from '../components/Feedback';
import { FaqSection } from '../components/FaqSection';
import { articles } from 'virtual:nestlife-content';
import { GUIDES } from './GuidePage';
import { ArticleList } from '../components/ArticleList';
import { GlyphTile } from '../components/Icons';

const PERKS = [
  { Icon: UtensilsCrossed, color: '#ff9500', title: '3 meals a day', text: 'Home-style North & South Indian food' },
  { Icon: Wifi, color: '#007aff', title: 'High-speed Wi-Fi', text: 'With power backup for calls and deploys' },
  { Icon: Sparkles, color: '#af52de', title: 'Daily housekeeping', text: 'Rooms cleaned, washrooms sanitised' },
  { Icon: BadgeCheck, color: '#34c759', title: 'Zero brokerage', text: 'Transparent monthly rent' },
];

export function HomePage() {
  const lowestPrice = Math.min(...PROPERTY_LIST.map(startingPrice));
  const [callbackOpen, setCallbackOpen] = useState(false);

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

      <main className="max-w-[1120px] mx-auto px-4 lg:px-6">
        <section className="pt-10 sm:pt-16 pb-10">
          <p className="text-[13px] font-semibold text-brand dark:text-[#6fd34f]">
            Co-living in Gowlidoddi &amp; Financial District
          </p>
          <h1 className="mt-2 text-[31px] sm:text-[56px] font-bold leading-[1.03] tracking-[-0.03em] max-w-3xl">
            A city for your ambition.
            <br />
            <span className="text-ink-3">A home for your heart.</span>
          </h1>
          <p className="mt-4 text-[17px] sm:text-[19px] leading-relaxed text-ink-2 dark:text-[#aeaeb2] max-w-2xl">
            Furnished rooms near WaveRock, Q-City and Wipro Circle, with three home-cooked meals, fast Wi-Fi
            and daily housekeeping included. From {formatINR(lowestPrice)} a month, zero brokerage.
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <a href="#residences" className="mac-btn-primary !h-11 !px-5">
              Explore residences
            </a>
            <button type="button" onClick={() => setCallbackOpen(true)} className="mac-btn !h-11 !px-5">
              Request a Callback
            </button>
          </div>
        </section>

        <section id="residences" aria-labelledby="residences-title" className="scroll-mt-20">
          <h2 id="residences-title" className="text-[20px] font-semibold mb-3">
            Residences
          </h2>
          <div className="grid md:grid-cols-2 gap-5">
            {PROPERTY_LIST.map((p) => (
              <PropertyCard key={p.id} property={p} />
            ))}
          </div>
        </section>

        <section className="pt-10">
          <h2 className="text-[20px] font-semibold mb-3">Included in every stay</h2>
          <ul className="mac-panel grid sm:grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden bg-black/[0.06] dark:bg-white/[0.08]">
            {PERKS.map(({ Icon, color, title, text }) => (
              <li key={title} className="bg-white dark:bg-panel-dark p-4 flex gap-3">
                <GlyphTile Icon={Icon} color={color} size={32} />
                <div>
                  <p className="text-[15px] font-semibold">{title}</p>
                  <p className="text-[13px] text-ink-2 dark:text-[#aeaeb2] mt-0.5">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="pt-10">
          <h2 className="text-[20px] font-semibold">Feedback</h2>
          <p className="text-[14px] text-ink-2 dark:text-[#aeaeb2] mt-0.5 mb-3">What our residents say</p>
          <Feedback />
        </section>

        <section className="pt-10">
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
          <section className="pt-10">
            <div className="flex items-baseline justify-between mb-3">
              <h2 className="text-[20px] font-semibold">Latest articles</h2>
              <a href="/articles" className="text-[14px] font-medium text-brand dark:text-[#6fd34f]">All articles</a>
            </div>
            <ArticleList items={articles.slice(0, 3)} />
          </section>
        )}

        <section className="pt-10">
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
