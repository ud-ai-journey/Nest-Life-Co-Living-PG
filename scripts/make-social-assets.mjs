// Generates profile pictures and banners from the logo and real photos.
// Run:  node scripts/make-social-assets.mjs   (outputs to brand/social/)
import sharp from 'sharp';
import fs from 'fs';

const OUT = 'brand/social';
const LOGO = 'public/images/logo.png';
const PHOTO_FD = 'content/photos/financial-district/common-areas/12-Building.jpg';
const PHOTO_GD = 'content/photos/gowlidoddi/common-areas/07-Dining-hall.jpg';
const NAVY = '#0B3B8C';

// Profile picture: logo centred on white, with safe margin for circular crops.
async function profile(size, name) {
  const logo = await sharp(LOGO).resize(Math.round(size * 0.72)).toBuffer();
  await sharp({ create: { width: size, height: size, channels: 3, background: '#ffffff' } })
    .composite([{ input: logo, gravity: 'centre' }])
    .png()
    .toFile(`${OUT}/${name}`);
}

// Banners carry text only: the platform's profile picture already shows the logo
// and covers the bottom-left corner. textX is the left edge of the text (fraction of width),
// or 'centre' for YouTube's centred safe area.
async function banner(w, h, name, photo, { title, sub, fontTitle, fontSub, textX = 0.26 }) {
  const bg = await sharp(photo).resize(w, h, { fit: 'cover', position: 'attention' }).toBuffer();
  const overlay = Buffer.from(`<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#06224f" stop-opacity="0.82"/><stop offset="0.7" stop-opacity="0.5" stop-color="#06224f"/><stop offset="1" stop-color="#06224f" stop-opacity="0.28"/></linearGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#g)"/></svg>`);
  const centre = textX === 'centre';
  const x = centre ? w / 2 : Math.round(w * textX);
  const anchor = centre ? 'middle' : 'start';
  const text = Buffer.from(`<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <style>.t{font:700 ${fontTitle}px 'Helvetica Neue',Helvetica,Arial,sans-serif;fill:#fff}.s{font:400 ${fontSub}px 'Helvetica Neue',Helvetica,Arial,sans-serif;fill:#e6eefc}</style>
    <text x="${x}" y="${Math.round(h / 2 - fontSub * 0.1)}" text-anchor="${anchor}" class="t">${title}</text>
    <text x="${x}" y="${Math.round(h / 2 + fontSub * 1.3)}" text-anchor="${anchor}" class="s">${sub}</text></svg>`);
  await sharp(bg).composite([{ input: overlay }, { input: text }]).jpeg({ quality: 90 }).toFile(`${OUT}/${name}`);
}

fs.mkdirSync(OUT, { recursive: true });
await profile(1080, 'profile-picture-1080.png');
await profile(400, 'profile-picture-400.png');
const common = { title: 'NestLife Co-Living', sub: 'PG for men &amp; women · Financial District &amp; Gowlidoddi' };
await banner(1640, 624, 'facebook-cover-1640x624.jpg', PHOTO_FD, { ...common, fontTitle: 88, fontSub: 38, textX: 0.2 });
await banner(1500, 500, 'x-header-1500x500.jpg', PHOTO_GD, { ...common, fontTitle: 72, fontSub: 31, textX: 0.26 });
await banner(1584, 396, 'linkedin-banner-1584x396.jpg', PHOTO_FD, { ...common, fontTitle: 60, fontSub: 26, textX: 0.3 });
await banner(2560, 1440, 'youtube-banner-2560x1440.jpg', PHOTO_GD, { ...common, fontTitle: 120, fontSub: 52, textX: 'centre' });
console.log('done');
