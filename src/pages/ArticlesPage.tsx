import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { articles } from 'virtual:nestlife-content';
import { ArticleList } from '../components/ArticleList';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { FloatingContact } from '../components/FloatingContact';
import { CallbackModal } from '../components/CallbackModal';

/** All articles, newest first. */
export function ArticlesPage() {
  const [callbackOpen, setCallbackOpen] = useState(false);
  useEffect(() => {
    document.title = 'Articles: living and working in Hyderabad | NestLife';
  }, []);
  return (
    <div className="min-h-screen">
      <SiteHeader current="home" onRequestCallback={() => setCallbackOpen(true)} />
      <main className="max-w-[760px] mx-auto px-4 lg:px-6 pt-8 pb-6">
        <nav aria-label="Breadcrumb" className="text-[13px] text-ink-2 dark:text-[#aeaeb2] flex items-center gap-1.5">
          <a href="/" className="hover:text-ink dark:hover:text-white">NestLife</a>
          <ChevronRight className="w-3.5 h-3.5" />
          <span>Articles</span>
        </nav>
        <h1 className="mt-3 text-[30px] sm:text-[40px] font-bold leading-[1.1] tracking-[-0.025em]">Articles</h1>
        <p className="mt-3 text-[17px] leading-relaxed text-ink-2 dark:text-[#aeaeb2]">
          Practical guides on PGs, co-living, rent and daily life around Financial District, Gowlidoddi and the Hyderabad IT corridor.
        </p>
        <div className="mt-6">
          {articles.length ? <ArticleList items={articles} /> : <p className="mac-panel p-6 text-ink-2">New articles are on the way.</p>}
        </div>
      </main>
      <SiteFooter />
      <FloatingContact />
      <CallbackModal open={callbackOpen} onClose={() => setCallbackOpen(false)} />
    </div>
  );
}
