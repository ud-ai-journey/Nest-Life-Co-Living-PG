/** Photos are published at full size (1800px) and as an 800px copy for cards and phones. */
export const smallSrc = (src: string) => src.replace(/^\/photos\//, '/photos/w800/');
export const photoSrcSet = (src: string) =>
  src.startsWith('/photos/') ? `${smallSrc(src)} 800w, ${src} 1800w` : undefined;
