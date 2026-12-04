import { useState } from 'react';
import { Building2 } from 'lucide-react';
import { photoSrcSet } from '../lib/photoSrc';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  /** Tells the browser how wide the image is shown, so phones fetch the small copy. */
  sizes?: string;
  /** The first image on the page: fetch before everything else. */
  priority?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
  sizes = '100vw',
  priority,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-black/[0.03] to-black/[0.06] dark:from-white/5 dark:to-white/10 text-ink-3 p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Building2 className="w-8 h-8 mb-2 text-ink-3" aria-hidden="true" />
        <span className="text-xs font-medium text-ink-2 max-w-[20ch]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      srcSet={photoSrcSet(src)}
      sizes={photoSrcSet(src) ? sizes : undefined}
      loading={priority ? 'eager' : loading}
      fetchPriority={priority ? 'high' : undefined}
      decoding={priority ? 'sync' : 'async'}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
