import { useEffect, useState } from 'react';
import '@fontsource-variable/figtree';
import { articles, site } from 'virtual:nestlife-content';
import { FloatingContact } from '../components/FloatingContact';
import { CallbackModal } from '../components/CallbackModal';
import { Feedback } from '../components/Feedback';
import { FaqSection } from '../components/FaqSection';
import { ArticleList } from '../components/ArticleList';
import { HomeHeader } from '../components/home/HomeHeader';
import { HomeHero } from '../components/home/HomeHero';
import { HomeFooter } from '../components/home/HomeFooter';
import { ACCENT, AppSection, DaySection, PeekSection, TrustStats } from '../components/home/HomeSections';
import { GUIDES } from './GuidePage';

export function HomePage() {
  const [callbackOpen, setCallbackOpen] = useState(false);

  useEffect(() => {
    document.title = 'NestLife Co-Living PG in Hyderabad – Financial District & Gowlidoddi';
    // The browser tries to jump to #anchors before React has rendered them;
    // scroll once the page exists (e.g. breadcrumb "Hyderabad" → /#residences).
    const id = window.location.hash.slice(1);
    if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }, []);

  const focusSearch = () => {
    const inputs = [...document.querySelectorAll<HTMLInputElement>('input[data-home-search]')];
    const visible = inputs.find((i) => i.offsetParent !== null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.setTimeout(() => visible?.focus(), 350);
  };

  const reviewLink = site.reviews['financial-district'] ?? site.reviews.gowlidoddi;

  return (
    <div className="home-v3 min-h-screen bg-[#f8fbf7] dark:bg-[#161617] text-ink dark:text-white" style={{ fontFamily: "'Figtree Variable', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" }}>
      <HomeHeader onRequestCallback={() => setCallbackOpen(true)} onSearch={focusSearch} />

      <main>
        <HomeHero onVisit={() => setCallbackOpen(true)} />
        <TrustStats />
        <DaySection />
        <AppSection />
        <PeekSection />

        <section aria-labelledby="voices-title" className="pt-16 lg:pt-28 max-w-[1160px] mx-auto px-5">
          <div className="text-center max-w-[640px] mx-auto">
            <h2 id="voices-title" className="text-[30px] leading-[38px] lg:text-[42px] lg:leading-[54px] font-bold tracking-[-0.01em]">
              Straight from our <span className={ACCENT}>residents</span>
            </h2>
            <p className="mt-3 text-[16px] leading-[22px] lg:text-[18px] lg:leading-7 text-[#4e5253] dark:text-[#aeaeb2]">Rated 4.9 by people who live and work around WaveRock and Q-City.</p>
          </div>
          <div className="mt-8"><Feedback /></div>
          {reviewLink && (
            <div className="mt-8 text-center">
              <a href={reviewLink} target="_blank" rel="noopener" className="inline-flex items-center justify-center h-12 px-8 rounded-xl bg-[#5cb94a] hover:bg-[#4fae3f] text-white text-[16px] font-medium">Read more on Google</a>
            </div>
          )}
        </section>

        <section className="max-w-[1160px] mx-auto px-5 pt-14 lg:pt-20">
          <h2 className="text-[20px] font-semibold mb-3">Find the right PG for you</h2>
          <ul className="flex flex-wrap gap-2">
            {GUIDES.map((g) => (
              <li key={g.slug}>
                <a href={`/${g.slug}`} className="inline-flex items-center h-10 px-4 rounded-full bg-white dark:bg-white/10 ring-1 ring-black/10 dark:ring-white/10 text-[13.5px] font-medium hover:ring-[#5cb94a]">{g.label}</a>
              </li>
            ))}
          </ul>
        </section>

        {articles.length > 0 && (
          <section className="max-w-[1160px] mx-auto px-5 pt-12">
            <div className="flex items-baseline justify-between mb-3">
              <h2 className="text-[20px] font-semibold">Latest articles</h2>
              <a href="/articles" className={`text-[14px] font-medium ${ACCENT}`}>All articles</a>
            </div>
            <ArticleList items={articles.slice(0, 3)} />
          </section>
        )}

        <section className="max-w-[1160px] mx-auto px-5 pt-12">
          <h2 className="text-[20px] font-semibold mb-3">Frequently asked questions</h2>
          <FaqSection />
        </section>
      </main>

      <HomeFooter />
      <FloatingContact round />
      <CallbackModal open={callbackOpen} onClose={() => setCallbackOpen(false)} />
    </div>
  );
}
