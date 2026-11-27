import { TouchEvent, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { CuratedPhoto } from '../data/nestlife';
import { ResilientImage } from './ResilientImage';

interface LightboxProps {
  photos: CuratedPhoto[];
  activeIndex: number | null;
  onClose: () => void;
  onStep: (delta: number) => void;
}

export function Lightbox({ photos, activeIndex, onClose, onStep }: LightboxProps) {
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onStep(1);
      if (e.key === 'ArrowLeft') onStep(-1);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeIndex, onClose, onStep]);

  if (activeIndex === null || !photos[activeIndex]) return null;

  const photo = photos[activeIndex];

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const deltaX = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(deltaX) > 45) {
      onStep(deltaX < 0 ? 1 : -1);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
      onClick={onClose}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3 w-full max-w-5xl mx-auto">
        <span className="font-mono text-xs text-slate-300 tabular-nums">
          {activeIndex + 1} / {photos.length}
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close photo viewer"
          className="w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Frame */}
      <div
        className="relative flex-1 flex items-center justify-center my-3 sm:my-4 min-h-0"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onStep(-1)}
          aria-label="Previous photo"
          className="hidden sm:flex absolute left-2 lg:left-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-white"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="max-w-4xl w-full h-full flex flex-col items-center justify-center text-center">
          <ResilientImage
            src={photo.src}
            alt={photo.title}
            loading="eager"
            className="max-h-[64vh] sm:max-h-[72vh] w-auto max-w-full rounded-2xl object-contain shadow-2xl"
          />
          <div className="mt-4 space-y-1 px-2">
            <p className="text-white font-display font-semibold text-base">{photo.title}</p>
            <p className="text-slate-300 text-xs sm:text-sm max-w-xl">{photo.subtitle}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onStep(1)}
          aria-label="Next photo"
          className="hidden sm:flex absolute right-2 lg:right-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-white"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile Bottom Ergonomic Stepper */}
      <div
        className="sm:hidden flex items-center justify-between gap-3 w-full max-w-xs mx-auto pb-1"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onStep(-1)}
          className="min-h-[44px] flex-1 px-4 rounded-xl bg-white/10 active:bg-white/20 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          <span>Previous</span>
        </button>
        <button
          type="button"
          onClick={() => onStep(1)}
          className="min-h-[44px] flex-1 px-4 rounded-xl bg-white/10 active:bg-white/20 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
