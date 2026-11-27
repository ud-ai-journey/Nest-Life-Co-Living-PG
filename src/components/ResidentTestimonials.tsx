import { useMemo, useState } from 'react';
import { Pause, Play, Star } from 'lucide-react';
import { RESIDENT_REVIEWS, type BranchId, type ResidentReview } from '../data/nestlife';
import { Reveal } from './Reveal';

type ReviewFilter = 'all' | BranchId;

const FILTER_OPTIONS: { id: ReviewFilter; label: string }[] = [
  { id: 'all', label: 'All Residences' },
  { id: 'financial-district', label: 'Financial District' },
  { id: 'gowlidoddi', label: 'Gowlidoddi' },
];

function ReviewCard({ review }: { review: ResidentReview }) {
  return (
    <article className="w-[min(82vw,320px)] sm:w-[400px] lg:w-[430px] shrink-0 bg-alabaster rounded-2xl border border-slate-200 p-5 sm:p-7 flex flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200/80">
          <div
            className="flex items-center gap-1.5"
            aria-label={`Rated ${review.rating} out of 5 stars`}
          >
            <div className="flex items-center gap-0.5 text-nest-gold">
              {Array.from({ length: review.rating }).map((_, idx) => (
                <Star key={idx} className="w-4 h-4 fill-current" aria-hidden="true" />
              ))}
            </div>
            <span className="font-mono text-xs font-semibold text-midnight tabular-nums ml-1">
              {review.rating.toFixed(1)}
            </span>
          </div>

          <p className="text-xs text-slate-500">
            {review.branchLabel}
            <span className="mx-1.5 text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="tabular-nums">{review.stayDuration}</span>
          </p>
        </div>

        <blockquote className="mt-4 text-slate-700 text-sm sm:text-[15px] leading-relaxed">
          &ldquo;{review.quote}&rdquo;
        </blockquote>
      </div>

      <footer className="mt-5 sm:mt-6 pt-4 border-t border-slate-200/80">
        <p className="font-display font-bold text-sm sm:text-base text-midnight">
          {review.name}
        </p>
        <p className="text-xs text-slate-500 mt-1 truncate">
          {review.role} · {review.company} · {review.suiteType}
        </p>
      </footer>
    </article>
  );
}

export function ResidentTestimonials() {
  const [filter, setFilter] = useState<ReviewFilter>('all');
  const [isPaused, setIsPaused] = useState(false);

  const filteredReviews = useMemo(() => {
    if (filter === 'all') return RESIDENT_REVIEWS;
    return RESIDENT_REVIEWS.filter((r) => r.branchId === filter);
  }, [filter]);

  const baseTrack = useMemo(() => {
    const items: ResidentReview[] = [];
    while (items.length < 5) {
      items.push(...filteredReviews);
    }
    return items;
  }, [filteredReviews]);

  const durationSeconds = baseTrack.length * 8;

  return (
    <section
      id="reviews"
      aria-labelledby="resident-testimonials-heading"
      className="py-14 sm:py-16 lg:py-20 bg-white border-y border-slate-200 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-nest-navy tracking-wide">
              Verified Resident Reviews
            </p>
            <h2
              id="resident-testimonials-heading"
              className="font-display font-extrabold text-2xl sm:text-3xl text-midnight mt-1 tracking-tight text-balance"
            >
              Trusted by 309+ IT professionals across both campuses
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              <span className="font-mono font-semibold text-midnight tabular-nums">4.9 / 5.0</span>{' '}
              average rating
              <span className="mx-2 text-slate-300" aria-hidden="true">
                ·
              </span>
              Hover or tap pause to read closely
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 sm:gap-3">
            <div
              className="flex flex-wrap sm:inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 max-w-full"
              role="group"
              aria-label="Filter reviews by residence"
            >
              {FILTER_OPTIONS.map((option) => {
                const isActive = filter === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setFilter(option.id)}
                    className={`min-h-[38px] px-3 sm:px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-white text-midnight shadow-sm'
                        : 'text-slate-600 hover:text-midnight'
                    }`}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-pressed={isPaused}
              aria-label={isPaused ? 'Resume scrolling reviews' : 'Pause scrolling reviews'}
              className="w-11 h-11 rounded-xl border border-slate-200 bg-white hover:border-midnight text-midnight flex items-center justify-center transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-midnight"
            >
              {isPaused ? (
                <Play className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Pause className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </Reveal>
      </div>

      {/* Continuous Seamless Marquee Track */}
      <Reveal delayMs={100} className="w-full overflow-hidden">
        <div
          className="group relative w-full max-w-[1600px] mx-auto marquee-mask overflow-hidden"
          role="region"
          aria-label="Continuously scrolling resident reviews"
        >
          <div
            key={filter}
            className="flex w-max animate-marquee group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]"
            style={{
              animationDuration: `${durationSeconds}s`,
              animationPlayState: isPaused ? 'paused' : undefined,
            }}
          >
            <div className="flex items-stretch gap-4 sm:gap-6 pr-4 sm:pr-6">
              {baseTrack.map((review, idx) => (
                <ReviewCard key={`a-${review.id}-${idx}`} review={review} />
              ))}
            </div>
            <div className="flex items-stretch gap-4 sm:gap-6 pr-4 sm:pr-6" aria-hidden="true">
              {baseTrack.map((review, idx) => (
                <ReviewCard key={`b-${review.id}-${idx}`} review={review} />
              ))}
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
