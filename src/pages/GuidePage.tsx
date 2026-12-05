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
import { ResilientImage } from '../components/ResilientImage';
import { FaqSection } from '../components/FaqSection';

export const GUIDES = buildGuides(CONTENT);

/** A search-intent landing page, e.g. "PG in Financial District, Hyderabad". */
export function GuidePage({ guide }: { guide: Guide }) {
  const [callbackOpen, setCallbackOpen] = useState(false);
  useEffect(() => {
    document.title = guide.title;
  }, [guide]);
  const photos = guide.branches.flatMap((id) => PROPERTIES[id].photos.slice(0, guide.branches.length > 1 ? 3 : 6));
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
        <p className="mt-2 text-[12px] text-ink-3">Last updated {new Date(__BUILD_DATE__).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>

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
            {s.table && (
              <div className="mt-3 mac-panel overflow-x-auto">
                <table className="w-full text-left text-[14px]">
                  <thead>
                    <tr className="border-b mac-hairline">
                      {s.table.head.map((h) => (
                        <th key={h} className="px-3 py-2 font-semibold whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="text-ink-2 dark:text-[#aeaeb2]">
                    {s.table.rows.map((r) => (
                      <tr key={r.join('|')} className="border-b last:border-0 mac-hairline align-top">
                        {r.map((cell, i) => (
                          <td key={i} className={`px-3 py-2 ${i === 0 ? 'font-medium text-ink dark:text-white whitespace-nowrap' : ''}`}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {s.links && (
              <ul className="mt-3 space-y-1 text-[13px]">
                {s.links.map((l) => (
                  <li key={l.url}>
                    <a href={l.url} target="_blank" rel="noopener" className="text-brand dark:text-[#6fd34f] underline underline-offset-2">{l.label}</a>
                  </li>
                ))}
              </ul>
            )}
            {s.ul && (
              <ul className="mt-2 space-y-1.5 text-[15px] text-ink-2 dark:text-[#aeaeb2] list-disc pl-5">
                {s.ul.map((t) => <li key={t}>{t}</li>)}
              </ul>
            )}
          </section>
        ))}

        {photos.length > 0 && (
          <section className="mt-9">
            <h2 className="text-[21px] font-semibold mb-3">Photos</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {photos.map((p) => (
                <figure key={p.src} className="m-0">
                  <ResilientImage src={p.src} alt={p.alt} sizes="(min-width:640px) 260px, 50vw" className="w-full aspect-[4/3] object-cover rounded-lg bg-black/5" />
                  <figcaption className="mt-1 text-[12px] text-ink-3 leading-snug">{p.caption}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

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
