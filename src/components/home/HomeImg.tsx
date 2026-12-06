/**
 * Home-page pictures are bright, polished copies of our own photos (scripts/make-home-images.mjs).
 * To change one, replace /public/images/home/<name>.jpg (1200 px wide) and <name>-sm.jpg (640 px wide).
 */
export function HomeImg({ name, alt, sizes, className = '', priority }: { name: string; alt: string; sizes: string; className?: string; priority?: boolean }) {
  return (
    <img
      src={`/images/home/${name}.jpg`}
      srcSet={`/images/home/${name}-sm.jpg 640w, /images/home/${name}.jpg 1200w`}
      sizes={sizes}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      {...(priority ? { fetchPriority: 'high' as const } : {})}
      className={className}
    />
  );
}
