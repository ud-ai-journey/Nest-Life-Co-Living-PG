import { ChevronRight } from 'lucide-react';
import type { ArticleMeta } from '../../content-plugin';
import { articleImageUrl, fmtArticleDate } from '../lib/articleView';

export function ArticleList({ items }: { items: ArticleMeta[] }) {
  return (
    <ul className="mac-panel overflow-hidden mac-rows">
      {items.map((a) => (
        <li key={a.slug}>
          <a href={`/articles/${a.slug}`} className="flex items-center gap-3.5 px-4 py-3.5 hover:bg-black/[0.03] dark:hover:bg-white/5">
            {a.image && <img src={articleImageUrl(a.image)} alt="" loading="lazy" className="w-[84px] h-[56px] rounded-lg object-cover shrink-0 bg-black/5" />}
            <span className="flex-1 min-w-0">
              <span className="block text-[16px] font-semibold leading-snug">{a.title}</span>
              <span className="block text-[13px] text-ink-2 dark:text-[#aeaeb2] mt-0.5 line-clamp-2">{a.description}</span>
              <span className="block text-[12px] text-ink-3 mt-1">{fmtArticleDate(a.date)} · {a.minutes} min read</span>
            </span>
            <ChevronRight className="w-4 h-4 text-ink-3 shrink-0" />
          </a>
        </li>
      ))}
    </ul>
  );
}
