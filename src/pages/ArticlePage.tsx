import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { articles } from 'virtual:nestlife-content';
import { PROPERTY_LIST } from '../data/nestlife';
import { articleImageUrl, fmtArticleDate } from '../lib/articleView';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { FloatingContact } from '../components/FloatingContact';
import { CallbackModal } from '../components/CallbackModal';
import { PropertyCard } from '../components/PropertyCard';
import { ArticleList } from '../components/ArticleList';

/** One SEO article. The text is loaded separately so it never weighs down the rest of the site. */
export function ArticlePage({ slug }: { slug: string }) {
  const meta = articles.find((a) => a.slug === slug);
  const [html, setHtml] = useState<string | null>(null);
  const [callbackOpen, setCallbackOpen] = useState(false);

  useEffect(() => {
    if (meta) document.title = `${meta.title} | NestLife`;
    import('virtual:nestlife-articles').then((m) => setHtml(m.default[slug] ?? ''));
  }, [meta, slug]);

  const more = articles.filter((a) => a.slug !== slug).slice(0, 3);

  return (
    <div className="min-h-screen">
      <SiteHeader current="home" onRequestCallback={() => setCallbackOpen(true)} />
      <main className="max-w-[760px] mx-auto px-4 lg:px-6 pt-8 pb-6">
        <nav aria-label="Breadcrumb" className="text-[13px] text-ink-2 dark:text-[#aeaeb2] flex items-center gap-1.5 flex-wrap">
          <a href="/" className="hover:text-ink dark:hover:text-white">NestLife</a>
          <ChevronRight className="w-3.5 h-3.5" />
          <a href="/articles" className="hover:text-ink dark:hover:text-white">Articles</a>
        </nav>
        {!meta ? (
          <div className="mt-10">
            <h1 className="text-[28px] font-bold">Article not found</h1>
            <p className="mt-2 text-ink-2">It may have been moved or removed. <a className="text-brand underline" href="/articles">See all articles</a>.</p>
          </div>
        ) : (
          <article>
            <h1 className="mt-3 text-[30px] sm:text-[40px] font-bold leading-[1.1] tracking-[-0.025em]">{meta.title}</h1>
            <p className="mt-3 text-[17px] leading-relaxed text-ink-2 dark:text-[#aeaeb2]">{meta.description}</p>
            <p className="mt-2 text-[13px] text-ink-3">
              {fmtArticleDate(meta.date)} · {meta.minutes} min read
            </p>
            {meta.image && (
              <img src={articleImageUrl(meta.image)} alt={meta.title} className="mt-6 w-full aspect-[16/9] object-cover rounded-xl bg-black/5" />
            )}
            {html === null ? (
              <p className="mt-8 text-ink-3">Loading…</p>
            ) : (
              <div className="article-body mt-7" dangerouslySetInnerHTML={{ __html: html }} />
            )}

            <section className="mt-12 mac-panel p-5">
              <h2 className="text-[19px] font-semibold">Looking for a PG in Hyderabad?</h2>
              <p className="mt-1 text-[14px] text-ink-2 dark:text-[#aeaeb2]">
                Furnished rooms with three meals, Wi-Fi and housekeeping included. Zero brokerage.
              </p>
              <div className="mt-4 grid sm:grid-cols-2 gap-4">
                {PROPERTY_LIST.map((p) => (
                  <PropertyCard key={p.id} property={p} />
                ))}
              </div>
              <button type="button" className="mac-btn-primary !h-11 mt-4" onClick={() => setCallbackOpen(true)}>
                Request a callback
              </button>
            </section>
          </article>
        )}

        {more.length > 0 && (
          <section className="mt-10">
            <h2 className="text-[20px] font-semibold mb-3">More articles</h2>
            <ArticleList items={more} />
          </section>
        )}
      </main>
      <SiteFooter />
      <FloatingContact />
      <CallbackModal open={callbackOpen} onClose={() => setCallbackOpen(false)} />
    </div>
  );
}
