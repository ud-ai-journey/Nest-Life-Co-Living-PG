// Patches the main link-preview image (public/images/og-share.jpg): replaces the old price pill
// ("from Rs. 8,000/mo") and review count with claims that cannot go stale or be wrong.
// Input: the original design, kept at brand/og-share-original.jpg. Run: node scripts/make-og-images.mjs
import sharp from 'sharp';

const SRC = 'brand/og-share-original.jpg';
const FONT = "'Helvetica Neue',Helvetica,Arial,sans-serif";

const img = sharp(SRC);
// Sample the flat navy of the left panel, below the old pill, so the patch blends in.
const { data } = await sharp(SRC).extract({ left: 20, top: 560, width: 1, height: 1 }).raw().toBuffer({ resolveWithObject: true });
const navy = `rgb(${data[0]},${data[1]},${data[2]})`;

const patch = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <rect x="50" y="440" width="520" height="100" fill="${navy}"/>
  <rect x="64" y="458" width="262" height="60" rx="14" fill="#4a8a14"/>
  <text x="195" y="496" text-anchor="middle" font-family="${FONT}" font-size="25" font-weight="700" fill="#fff">Book a visit</text>
  <text x="346" y="496" font-family="${FONT}" font-size="22" fill="#d9b36a">See rooms before you decide</text>
</svg>`);

await img.composite([{ input: patch }]).jpeg({ quality: 90 }).toFile('public/images/og-share.jpg');
console.log('done, navy =', navy);
