import { ReactNode, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Images } from 'lucide-react';
import type { Photo } from '../data/nestlife';
import { ResilientImage } from './ResilientImage';

interface Props {
  photos: Photo[];
  onOpen?: (index: number) => void;
  overlay?: ReactNode;
  className?: string;
  compact?: boolean;
}

/** Swipeable (scroll-snap) photo slider with Photos-app style controls. */
export function PhotoCarousel({ photos, onOpen, overlay, className = 'aspect-[4/3] sm:aspect-[16/10]', compact }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const go = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const next = (i + photos.length) % photos.length;
    track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' });
  };

  const onScroll = () => {
    const track = trackRef.current;
    if (!track) return;
    setIndex(Math.round(track.scrollLeft / track.clientWidth));
  };

  const arrow = `absolute top-1/2 -translate-y-1/2 ${
    compact ? 'w-7 h-7' : 'w-9 h-9'
  } rounded-full mac-material text-ink dark:text-white inline-flex items-center justify-center shadow-[0_0_0_0.5px_rgba(0,0,0,0.1),0_2px_8px_rgba(0,0,0,0.15)] opacity-90 hover:opacity-100`;

  return (
    <div className={`relative overflow-hidden ${compact ? 'rounded-lg' : 'rounded-xl'} bg-black/5 dark:bg-white/5 ${className}`}>
      <div
        ref={trackRef}
        onScroll={onScroll}
        className="flex h-full overflow-x-auto snap-x snap-mandatory no-scrollbar overscroll-x-contain"
      >
        {photos.map((p, i) => (
          <button
            key={p.src + i}
            type="button"
            onClick={() => onOpen?.(i)}
            className={`relative shrink-0 w-full h-full snap-center ${onOpen ? 'cursor-zoom-in' : 'cursor-default'}`}
            aria-label={`View photo: ${p.caption}`}
            tabIndex={i === index ? 0 : -1}
          >
            <ResilientImage src={p.src} alt={p.alt} loading={i === 0 ? 'eager' : 'lazy'} priority={i === 0} sizes="(min-width:1024px) 760px, 100vw" className="w-full h-full object-cover" />
          </button>
        ))}
      </div>

      {overlay}

      {photos.length > 1 && (
        <>
          <button type="button" onClick={() => go(index - 1)} aria-label="Previous photo" className={`${arrow} left-2.5 hidden sm:inline-flex`}>
            <ChevronLeft className="w-4 h-4" strokeWidth={2.5} />
          </button>
          <button type="button" onClick={() => go(index + 1)} aria-label="Next photo" className={`${arrow} right-2.5`}>
            <ChevronRight className="w-4 h-4" strokeWidth={2.5} />
          </button>

          {/* Page indicator, iOS style */}
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5 rounded-full bg-black/30 backdrop-blur px-2 py-1.5">
            {photos.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                aria-label={`Go to photo ${i + 1}`}
                className={`w-1.5 h-1.5 rounded-full transition-colors ${i === index ? 'bg-white' : 'bg-white/45'}`}
              />
            ))}
          </div>
        </>
      )}

      {!compact && onOpen && (
        <button
          type="button"
          onClick={() => onOpen(index)}
          className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1.5 rounded-full mac-material text-ink dark:text-white text-[12px] font-medium px-2.5 py-1 shadow-[0_0_0_0.5px_rgba(0,0,0,0.1)]"
        >
          <Images className="w-3.5 h-3.5" /> {index + 1} of {photos.length}
        </button>
      )}
    </div>
  );
}
