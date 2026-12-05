import { ChevronDown } from 'lucide-react';
import CONTENT from 'virtual:nestlife-content';
import { BRANCH_INFO, type BranchId } from '../data/branchInfo';
import { branchFaqs, homeFaqs, type Faq } from '../data/faq';

/** Visible FAQ. The same answers are in the page's structured data (see seo.ts). */
export function FaqSection({ branch, faqs: given }: { branch?: BranchId; faqs?: Faq[] }) {
  const faqs = given ?? (branch ? branchFaqs(BRANCH_INFO[branch], CONTENT[branch]) : homeFaqs(CONTENT));
  return (
    <div className="mac-panel overflow-hidden mac-rows">
      {faqs.map((f) => (
        <details key={f.q} className="group">
          <summary className="flex items-center gap-3 px-4 py-3.5 cursor-pointer list-none text-[15px] font-medium [&::-webkit-details-marker]:hidden">
            <span className="flex-1">{f.q}</span>
            <ChevronDown className="w-4 h-4 text-ink-3 transition-transform group-open:rotate-180" />
          </summary>
          <p className="px-4 pb-4 -mt-1 text-[14px] leading-relaxed text-ink-2 dark:text-[#aeaeb2]">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
