/** Display helpers for articles. No heavy imports, so pages can use them freely. */
export const humanizeSlug = (slug: string) => {
  const s = slug.replace(/-/g, ' ');
  return s.charAt(0).toUpperCase() + s.slice(1);
};

/** Cover pictures are republished as JPEG at /article-images/. */
export const articleImageUrl = (image: string) => '/article-images/' + encodeURIComponent(image.replace(/\.(jpe?g|png|webp)$/i, '.jpg'));
export const fmtArticleDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
