import { useState } from 'react';
import { Star } from 'lucide-react';
import { PROPERTIES, RESIDENT_REVIEWS, type BranchId, type ResidentReview } from '../data/nestlife';

const AVATAR_COLORS = ['#007aff', '#34c759', '#af52de', '#ff9500', '#ff2d55', '#5ac8fa'];

function FeedbackCard({ review, color }: { review: ResidentReview; color: string }) {
  return (
    <article className="mac-panel w-[290px] sm:w-[340px] shrink-0 p-4 flex flex-col">
      <div className="flex gap-0.5 text-[#ff9f0a]" aria-label={`${review.rating} out of 5 stars`}>
        {Array.from({ length: review.rating }).map((_, i) => (
          <Star key={i} className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
        ))}
      </div>
      <p className="mt-2.5 text-[14px] leading-relaxed text-ink dark:text-[#e5e5ea] line-clamp-5 flex-1">“{review.quote}”</p>
      <div className="mt-3.5 pt-3 border-t mac-hairline flex items-center gap-2.5 min-w-0">
        <span
          className="w-8 h-8 shrink-0 rounded-full text-white text-[13px] font-semibold inline-flex items-center justify-center"
          style={{ background: `linear-gradient(to bottom, ${color}cc, ${color})` }}
          aria-hidden="true"
        >
          {review.name.charAt(0)}
        </span>
        <div className="min-w-0">
          <p className="text-[13px] font-semibold truncate">{review.name}</p>
          <p className="text-[11px] text-ink-3 truncate">
            {review.role}, {review.company} · {PROPERTIES[review.branchId].locality}
          </p>
        </div>
      </div>
    </article>
  );
}

/**
 * "Feedback" — a continuously scrolling strip of resident quotes.
 * Pauses on hover/touch; static (scrollable) when the user prefers reduced motion.
 * When `branch` is given, that branch's quotes lead.
 */
export function Feedback({ branch }: { branch?: BranchId }) {
  const [paused, setPaused] = useState(false);
  const sorted = branch
    ? [...RESIDENT_REVIEWS].sort((a, b) => Number(b.branchId === branch) - Number(a.branchId === branch))
    : RESIDENT_REVIEWS;

  // Two identical runs side by side; the track slides left by exactly one run, then loops.
  const run = (copy: number) =>
    sorted.map((r, i) => (
      <div key={`${copy}-${r.id}`} aria-hidden={copy === 1 ? true : undefined} className="flex">
        <FeedbackCard review={r} color={AVATAR_COLORS[i % AVATAR_COLORS.length]} />
      </div>
    ));

  return (
    <div
      className="feedback-marquee -mx-4 sm:mx-0 overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <div
        className="feedback-track flex w-max gap-3 py-2"
        style={{ animationDuration: `${sorted.length * 9}s`, animationPlayState: paused ? 'paused' : 'running' }}
      >
        {run(0)}
        {run(1)}
      </div>
    </div>
  );
}
