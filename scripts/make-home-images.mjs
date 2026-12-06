// Makes the bright, polished copies of our own photos used on the home page.
// Run:  node scripts/make-home-images.mjs     (output: public/images/home/)
// Originals in content/photos are never changed. To use a better picture (for example one made
// with ChatGPT), save it as brand/home-source/<name>.jpg (or .png/.webp) using the names below
// and run the script again: it is used as it is, without the brightening step. Brightness, colour and contrast are
// lifted a little so rooms and buildings look clean and sunlit, not edited.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SRC = 'content/photos';
const OUT = 'public/images/home';
const FD = 'financial-district';
const GD = 'gowlidoddi';

const IMAGES = {
  'building': [FD, 'common-areas/12-Building.jpg'], // hero on phones and tablets (portrait)
  'hero-wide': [FD, 'common-areas/12-Building.jpg'], // hero on laptops (wide, 2:1); falls back to 'building'
  'waverock-view': [FD, 'common-areas/02-View-towards-WaveRock.jpg'],
  'lobby': [FD, 'common-areas/04-Reception-and-lobby.jpg'],
  'room-double-yellow': [FD, 'double-room/01-Double-sharing-room.jpg'],
  'room-double-bright': [FD, 'double-room/08-Double-sharing-room.jpg'],
  'room-double-pattern': [FD, 'double-room/14-Double-sharing-room.jpg'],
  'room-double-ac': [FD, 'double-room/06-Double-sharing-room-with-AC.jpg'],
  'room-triple-desk': [GD, 'triple-room/01-Triple-sharing-room-with-study-desk.jpg'],
  'room-double-desk': [GD, 'double-room/03-Double-sharing-room-with-WFH-desk.jpg'],
  'corridor': [GD, 'common-areas/04-Private-room-wing-corridor.jpg'],
  'dining-fd': [FD, 'common-areas/10-Dining-hall.jpg'],
  'dining-gd': [GD, 'common-areas/07-Dining-hall.jpg'],
  'laundry': [FD, 'common-areas/11-Laundry-area.jpg'],
};

fs.mkdirSync(OUT, { recursive: true });
const polish = (img) =>
  img.rotate().modulate({ brightness: 1.12, saturation: 1.15 }).linear(1.1, 2).gamma(1.12).sharpen({ sigma: 0.9 });

const OVERRIDES = 'brand/home-source';
const override = (name) => {
  if (!fs.existsSync(OVERRIDES)) return null;
  const f = fs.readdirSync(OVERRIDES).find((x) => x.replace(/\.(jpe?g|png|webp)$/i, '') === name && /\.(jpe?g|png|webp)$/i.test(x));
  return f ? path.join(OVERRIDES, f) : null;
};

const WIDTHS = { 'hero-wide': [2000, 1000] };

for (const [name, [branch, file]] of Object.entries(IMAGES)) {
  const custom = override(name) ?? (name === 'hero-wide' ? override('building') : null);
  const from = custom ?? path.join(SRC, branch, file);
  const [big, small] = WIDTHS[name] ?? [1200, 640];
  for (const [suffix, width] of [['', big], ['-sm', small]]) {
    await (custom ? sharp(from).rotate() : polish(sharp(from)))
      .resize({ width, withoutEnlargement: true })
      .jpeg({ quality: 80, mozjpeg: true })
      .toFile(path.join(OUT, `${name}${suffix}.jpg`));
  }
  console.log('made', name, custom ? '(from brand/home-source)' : '');
}
