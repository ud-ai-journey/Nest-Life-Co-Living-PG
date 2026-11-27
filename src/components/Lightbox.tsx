import { useEffect } from 'react';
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

  return (
    <div
      className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={photo.title}
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close photo viewer"
        className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-white"
      >
        <X className="w-5 h-5" />
      </button>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onStep(-1);
        }}
        aria-label="Previous photo"
        className="absolute left-3 sm:left-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-white"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      <div
        className="max-w-4xl w-full flex flex-col items-center text-center"
        onClick={(e) => e.stopPropagation()}
      >
        <ResilientImage
          src={photo.src}
          alt={photo.title}
          loading="eager"
          className="max-h-[76vh] w-auto rounded-2xl object-contain shadow-2xl"
        />
        <div className="mt-4 space-y-1">
          <p className="text-white font-display font-semibold text-base">
            {photo.title}{' '}
            <span className="font-mono text-xs text-slate-400 tabular-nums ml-2">
              {activeIndex + 1} / {photos.length}
            </span>
          </p>
          <p className="text-slate-300 text-sm max-w-xl">{photo.subtitle}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onStep(1);
        }}
        aria-label="Next photo"
        className="absolute right-3 sm:right-6 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-white"
      >
        <ChevronRight className="w-5 h-5" />
      </button>
    </div>
  );
}
