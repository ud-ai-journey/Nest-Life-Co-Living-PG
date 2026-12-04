/** Photo file names: "08-Double-sharing-room-with-balcony.jpg" = position 8 + caption. Mirrors content-plugin.ts. */
export const IMAGE_EXT = /\.(jpe?g|png|webp)$/i;

export function parsePhotoName(file: string): { order: number; caption: string } {
  const stem = file.replace(IMAGE_EXT, '');
  const m = stem.match(/^(\d+)[\s._-]*(.*)$/);
  const order = m ? Number(m[1]) : Number.MAX_SAFE_INTEGER;
  const caption = (m ? m[2] : stem).replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
  return { order, caption };
}

/** Caption → safe file-name part ("Double sharing room!" → "Double-sharing-room"). */
export function slugCaption(caption: string): string {
  return caption
    .normalize('NFKD')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60)
    .replace(/^-|-$/g, '');
}

export function buildPhotoName(order: number, caption: string, ext = 'jpg'): string {
  const slug = slugCaption(caption);
  return `${String(order).padStart(2, '0')}${slug ? '-' + slug : ''}.${ext}`;
}
