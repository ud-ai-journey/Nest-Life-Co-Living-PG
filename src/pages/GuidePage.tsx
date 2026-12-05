import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import CONTENT from 'virtual:nestlife-content';
import { PROPERTIES } from '../data/nestlife';
import { buildGuides, type Guide } from '../data/guides';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { FloatingContact } from '../components/FloatingContact';
import { CallbackModal } from '../components/CallbackModal';
import { PropertyCard } from '../components/PropertyCard';
import { FaqSection } from '../components/FaqSection';

export const GUIDES = buildGuides(CONTENT);

/** A search-intent landing page, e.g. "PG in Financial District, Hyderabad". */
export function GuidePage({ guide }: { guide: Guide }) {
  const [callbackOpen, setCallbackOpen] = useState(false);
  useEffect(() => {
    document.title = guide.title;
  }, [guide]);
  const related = guide.related.map((s) => GUIDES.find((g) => g.slug === s)).filter(Boolean) as Guide[];

  return (
    <div className="min-h-screen">
      <SiteHeader current="home" onRequestCallback={() => setCallbackOpen(true)} />
      <main className="max-w-[820px] mx-auto px-4 lg:px-6 pt-8 pb-6">
        <nav aria-label="Breadcrumb" className="text-[13px] text-ink-2 dark:text-[#aeaeb2] flex items-center gap-1.5 flex-wrap">
          <a href="/" className="hover:text-ink dark:hover:text-white">NestLife</a>
          <ChevronRight className="w-3.5 h-3.5" />
          <span>{guide.label}</span>
        </nav>
        <h1 className="mt-3 text-[30px] sm:text-[42px] font-bold leading-[1.08] tracking-[-0.025em]">{guide.h1}</h1>
        <p className="mt-4 text-[17px] leading-relaxed text-ink-2 dark:text-[#aeaeb2]">{guide.intro}</p>

        <div className="mt-6 grid sm:grid-cols-2 gap-4">
          {guide.branches.map((id) => (
            <PropertyCard key={id} property={PROPERTIES[id]} />
          ))}
        </div>

        {guide.sections.map((s) => (
          <section key={s.h2} className="mt-9">
            <h2 className="text-[21px] font-semibold">{s.h2}</h2>
            {s.p?.map((t) => (
              <p key={t} className="mt-2 text-[15px] leading-relaxed text-ink-2 dark:text-[#aeaeb2]">{t}</p>
            ))}
            {s.ul && (
              <ul className="mt-2 space-y-1.5 text-[15px] text-ink-2 dark:text-[#aeaeb2] list-disc pl-5">
                {s.ul.map((t) => <li key={t}>{t}</li>)}
              </ul>
            )}
          </section>
        ))}

        <section className="mt-9">
          <h2 className="text-[21px] font-semibold mb-3">Frequently asked questions</h2>
          <FaqSection faqs={guide.faqs} />
        </section>

        {related.length > 0 && (
          <section className="mt-9">
            <h2 className="text-[21px] font-semibold mb-3">Related</h2>
            <ul className="mac-panel overflow-hidden mac-rows">
              {related.map((g) => (
                <li key={g.slug}>
                  <a href={`/${g.slug}`} className="flex items-center gap-3 px-4 py-3 text-[15px] hover:bg-black/[0.03] dark:hover:bg-white/5">
                    <span className="flex-1">{g.h1}</span>
                    <ChevronRight className="w-4 h-4 text-ink-3" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <SiteFooter />
      <FloatingContact />
      <CallbackModal open={callbackOpen} onClose={() => setCallbackOpen(false)} />
    </div>
  );
}
