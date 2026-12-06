/**
 * Reads the owner-editable `content/` folder (branch .yaml files + photo
 * folders) and exposes it to the app as `virtual:nestlife-content`.
 *
 * - Mistakes in the .yaml files fail the build with a plain-English message,
 *   so Vercel keeps serving the previous working version of the site.
 * - Photos are served from /photos/... in dev and, on build, copied to
 *   dist/photos resized (max 1800px), auto-rotated and stripped of metadata
 *   (GPS etc.), so owners can upload straight from a phone.
 */
import fs from 'fs';
import path from 'path';
import type { Plugin, ViteDevServer } from 'vite';
import YAML from 'yaml';
import { AMENITY_ICON_CHOICES, type AmenityOverride } from './src/data/branchInfo';
import { parseArticleFile, splitFrontMatter } from './src/lib/articles';
import { countWords, plainText, renderMarkdown } from './src/lib/markdown';

export const CONTENT_DIR = path.resolve(__dirname, 'content');
const PHOTO_DIR = path.join(CONTENT_DIR, 'photos');
const VIRTUAL_ID = 'virtual:nestlife-content';
const RESOLVED_ID = '\0' + VIRTUAL_ID;
// Article bodies live in their own lazily loaded module so they never weigh down the main page.
const BODIES_ID = 'virtual:nestlife-articles';
const RESOLVED_BODIES_ID = '\0' + BODIES_ID;
const ARTICLE_DIR = path.join(CONTENT_DIR, 'articles');
const ARTICLE_IMG_DIR = path.join(ARTICLE_DIR, 'images');

export const BRANCH_IDS = ['gowlidoddi', 'financial-district'] as const;
export type ContentBranchId = (typeof BRANCH_IDS)[number];

const ROOM_KEYS = { 'single-room': 'single', 'double-room': 'double', 'triple-room': 'triple' } as const;
type RoomFolder = keyof typeof ROOM_KEYS;
const PHOTO_FOLDERS = [...Object.keys(ROOM_KEYS), 'common-areas', 'game-zone'] as const;
type PhotoFolder = (typeof PHOTO_FOLDERS)[number];

const IMAGE_EXT = /\.(jpe?g|png|webp)$/i;
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as const;
const MEALS = ['breakfast', 'lunch', 'dinner'] as const;

export interface ContentPhoto {
  src: string;
  caption: string;
  folder: PhotoFolder;
}

export interface BranchContent {
  phone: string;
  /** Rent per person per month. Non-AC / standard rent. */
  prices: Partial<Record<'single' | 'double' | 'triple', number>>;
  /** AC rent, only for room types whose AC rent differs. */
  acPrices?: Partial<Record<'single' | 'double' | 'triple', number>>;
  mealTimings?: { breakfast: string; lunch: string; dinner: string };
  menu?: { day: (typeof DAYS)[number]; breakfast: string[]; lunch: string[]; dinner: string[] }[];
  /** Owner-edited amenities; absent = the built-in lists. */
  amenities?: AmenityOverride;
  photos: ContentPhoto[];
}

export interface ArticleMeta {
  slug: string;
  title: string;
  description: string;
  /** YYYY-MM-DD, from the file name. */
  date: string;
  /** File name of the optional cover picture (served from /article-images/). */
  image?: string;
  words: number;
  minutes: number;
}
export interface Article extends ArticleMeta {
  html: string;
  text: string;
}

export interface SiteContent {
  socials: Partial<Record<(typeof SOCIAL_KEYS)[number], string>>;
  reviews: Partial<Record<ContentBranchId, string>>;
  /** GA4 measurement id, e.g. G-AB12CD34EF. Empty = no tracking. */
  analyticsId?: string;
}

const SOCIAL_KEYS = ['instagram', 'facebook', 'youtube', 'x', 'whatsapp-channel', 'linkedin'] as const;

class ContentError extends Error {}

function fail(file: string, msg: string): never {
  throw new ContentError(`\n\n  ✗ Problem in content/${file}\n    ${msg}\n`);
}

const DEFAULT_CAPTION: Record<PhotoFolder, string> = {
  'single-room': 'Single room',
  'double-room': 'Double sharing room',
  'triple-room': 'Triple sharing room',
  'common-areas': 'Common area',
  'game-zone': 'Game zone',
};

/** "03-Double-sharing-room-with-WFH-desk.jpg" → order 3, "Double sharing room with WFH desk". */
function parsePhotoName(file: string, folder: PhotoFolder) {
  const stem = file.replace(IMAGE_EXT, '');
  const m = stem.match(/^(\d+)[\s._-]*(.*)$/);
  const order = m ? Number(m[1]) : Number.MAX_SAFE_INTEGER;
  let caption = (m ? m[2] : stem).replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
  // Camera / WhatsApp file names make poor captions; fall back to the room type.
  if (!caption || /^(img|dsc|pxl|photo|image|whatsapp|screenshot|\d{4})/i.test(caption)) {
    caption = DEFAULT_CAPTION[folder];
  }
  caption = caption.charAt(0).toUpperCase() + caption.slice(1);
  return { order, caption };
}

function readPhotos(branch: ContentBranchId, warn: (m: string) => void): ContentPhoto[] {
  const out: (ContentPhoto & { order: number; file: string })[] = [];
  for (const folder of PHOTO_FOLDERS) {
    const dir = path.join(PHOTO_DIR, branch, folder);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir)) {
      if (file.startsWith('.')) continue;
      if (!IMAGE_EXT.test(file)) {
        warn(
          `content/photos/${branch}/${folder}/${file} was skipped: only .jpg, .jpeg, .png and .webp photos are shown ` +
            `(iPhone .heic photos need converting to JPG first).`
        );
        continue;
      }
      const { order, caption } = parsePhotoName(file, folder);
      const src = '/photos/' + [branch, folder, file].map(encodeURIComponent).join('/');
      out.push({ src, caption, folder, order, file });
    }
  }
  out.sort((a, b) => a.order - b.order || a.file.localeCompare(b.file));
  return out.map(({ src, caption, folder }) => ({ src, caption, folder }));
}

function toPrice(file: string, key: string, v: unknown): number {
  const n = typeof v === 'number' ? v : Number(String(v ?? '').replace(/[₹,\s]|\/-|rs\.?/gi, ''));
  if (!Number.isFinite(n) || n <= 0) {
    fail(file, `The price for "${key}" should be a number like 13000, but it says "${v}".`);
  }
  return Math.round(n);
}

function toList(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(String).map((s) => s.trim()).filter(Boolean);
  return String(v ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function loadBranch(branch: ContentBranchId, warn: (m: string) => void = console.warn): BranchContent {
  const file = `${branch}.yaml`;
  const full = path.join(CONTENT_DIR, file);
  if (!fs.existsSync(full)) fail(file, 'This file is missing. It must exist for the website to build.');

  let data: Record<string, unknown>;
  try {
    data = YAML.parse(fs.readFileSync(full, 'utf8')) ?? {};
  } catch (e) {
    fail(
      file,
      `The file could not be read: ${(e as Error).message.split('\n')[0]}\n` +
        `    Usually this is a missing space after a colon, a colon inside a dish name, or changed indentation.`
    );
  }

  const phone = String(data.phone ?? '').replace(/\D/g, '').slice(-10);
  if (!/^[6-9]\d{9}$/.test(phone)) fail(file, `"phone" should be a 10-digit mobile number, but it says "${data.phone}".`);

  const rawPrices = (data.prices ?? {}) as Record<string, unknown>;
  if (typeof rawPrices !== 'object') fail(file, '"prices" should list single-room, double-room and/or triple-room.');
  const prices: BranchContent['prices'] = {};
  for (const [key, value] of Object.entries(rawPrices)) {
    const room = ROOM_KEYS[key.trim().toLowerCase() as RoomFolder];
    if (!room) fail(file, `Unknown room type "${key}" under prices. Use single-room, double-room or triple-room.`);
    prices[room] = toPrice(file, key, value);
  }
  if (Object.keys(prices).length === 0) fail(file, 'At least one price is needed under "prices".');

  let acPrices: BranchContent['acPrices'];
  if (data['ac-prices']) {
    const rawAc = data['ac-prices'] as Record<string, unknown>;
    if (typeof rawAc !== 'object') fail(file, '"ac-prices" should list single-room, double-room and/or triple-room.');
    acPrices = {};
    for (const [key, value] of Object.entries(rawAc)) {
      if (value == null || String(value).trim() === '') continue;
      const room = ROOM_KEYS[key.trim().toLowerCase() as RoomFolder];
      if (!room) fail(file, `Unknown room type "${key}" under ac-prices. Use single-room, double-room or triple-room.`);
      if (prices[room] == null) fail(file, `"${key}" has an AC rent but no normal rent under "prices". Add the normal rent too.`);
      acPrices[room] = toPrice(file, key, value);
    }
    if (Object.keys(acPrices).length === 0) acPrices = undefined;
  }

  let menu: BranchContent['menu'];
  let mealTimings: BranchContent['mealTimings'];
  if (data.menu) {
    const rawMenu = data.menu as Record<string, Record<string, unknown>>;
    menu = [];
    for (const [dayName, meals] of Object.entries(rawMenu)) {
      const day = DAYS.find((d) => dayName.trim().toLowerCase().startsWith(d.toLowerCase()));
      if (!day) fail(file, `"${dayName}" under menu is not a day of the week.`);
      const m = (meals ?? {}) as Record<string, unknown>;
      const lower = Object.fromEntries(Object.entries(m).map(([k, v]) => [k.trim().toLowerCase(), v]));
      menu.push({ day, breakfast: toList(lower.breakfast), lunch: toList(lower.lunch), dinner: toList(lower.dinner) });
    }
    menu.sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day));
    const t = (data['meal-timings'] ?? {}) as Record<string, unknown>;
    mealTimings = Object.fromEntries(MEALS.map((k) => [k, String(t[k] ?? '').trim()])) as BranchContent['mealTimings'];
  }

  let amenities: BranchContent['amenities'];
  if (data.amenities) {
    const raw = data.amenities as Record<string, unknown>;
    const read = (key: 'room' | 'services') => {
      const list = raw[key];
      if (!Array.isArray(list)) fail(file, `"amenities" needs a "${key}:" list. Each item has an icon and a label.`);
      return list.map((item, i) => {
        const o = (item ?? {}) as Record<string, unknown>;
        const label = String(o.label ?? '').trim();
        const icon = String(o.icon ?? 'other').trim().toLowerCase();
        if (!label) fail(file, `Amenity number ${i + 1} under "${key}" has no label.`);
        if (!AMENITY_ICON_CHOICES.some((c) => c.id === icon)) {
          fail(file, `"${icon}" is not a known icon for "${label}". Use one of: ${AMENITY_ICON_CHOICES.map((c) => c.id).join(', ')}.`);
        }
        return { icon: icon as AmenityOverride['room'][number]['icon'], label };
      });
    };
    amenities = { room: read('room'), services: read('services') };
  }

  const photos = readPhotos(branch, warn);
  if (photos.length === 0) fail(`photos/${branch}`, 'There are no photos for this branch. At least one is needed.');

  return { phone, prices, acPrices, mealTimings, menu, amenities, photos };
}

function toUrl(file: string, key: string, v: unknown): string | undefined {
  const raw = String(v ?? '').trim();
  if (!raw) return undefined;
  if (!/^https?:\/\/[^\s]+\.[^\s]+$/i.test(raw)) {
    fail(file, `"${key}" should be a full link starting with https://, but it says "${raw}".`);
  }
  return raw;
}

export function loadSite(): SiteContent {
  const file = 'site.yaml';
  const full = path.join(CONTENT_DIR, file);
  const site: SiteContent = { socials: {}, reviews: {} };
  if (!fs.existsSync(full)) return site;
  let data: Record<string, any>;
  try {
    data = YAML.parse(fs.readFileSync(full, 'utf8')) ?? {};
  } catch (e) {
    fail(file, `The file could not be read: ${(e as Error).message.split('\n')[0]}`);
  }
  for (const k of SOCIAL_KEYS) {
    const u = toUrl(file, k, data.socials?.[k]);
    if (u) site.socials[k] = u;
  }
  for (const b of BRANCH_IDS) {
    const u = toUrl(file, `${b}-reviews`, data.google?.[`${b}-reviews`]);
    if (u) site.reviews[b] = u;
  }
  const gid = String(data.analytics?.['google-id'] ?? '').trim();
  if (gid) {
    if (!/^G-[A-Z0-9]{6,12}$/i.test(gid)) fail(file, `"google-id" should look like G-AB12CD34EF, but it says "${gid}".`);
    site.analyticsId = gid.toUpperCase();
  }
  return site;
}

/** All articles, newest first. A mistake in one fails the build with a plain-English message. */
export function loadArticles(warn: (m: string) => void = console.warn): Article[] {
  if (!fs.existsSync(ARTICLE_DIR)) return [];
  const out: Article[] = [];
  const seen = new Set<string>();
  for (const name of fs.readdirSync(ARTICLE_DIR)) {
    if (name.startsWith('.') || !fs.statSync(path.join(ARTICLE_DIR, name)).isFile()) continue;
    const file = `articles/${name}`;
    if (!name.endsWith('.md')) continue;
    const parsed = parseArticleFile(name);
    if (!parsed) fail(file, 'Name articles like 2026-12-07-my-article-title.md (date, then lowercase words joined by dashes).');
    if (seen.has(parsed.slug)) fail(file, `Another article already uses the web address "${parsed.slug}".`);
    seen.add(parsed.slug);
    const { front, body } = splitFrontMatter(fs.readFileSync(path.join(ARTICLE_DIR, name), 'utf8'));
    const title = String(front.title ?? '').trim();
    const description = String(front.description ?? '').trim();
    if (!title) fail(file, 'The article has no "title:" at the top.');
    if (!description) fail(file, 'The article has no "description:" at the top (the short text shown in Google).');
    if (!body.trim()) fail(file, 'The article has no text.');
    let image = String(front.image ?? '').trim() || undefined;
    if (image && !fs.existsSync(path.join(ARTICLE_IMG_DIR, image))) {
      warn(`content/${file}: the cover image "${image}" was not found in content/articles/images, so it was left out.`);
      image = undefined;
    }
    const html = renderMarkdown(body);
    const text = plainText(html);
    const words = countWords(text);
    out.push({ slug: parsed.slug, title, description, date: parsed.date, image, words, minutes: Math.max(1, Math.round(words / 200)), html, text });
  }
  return out.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export function loadAllContent(warn?: (m: string) => void): Record<ContentBranchId, BranchContent> {
  return Object.fromEntries(BRANCH_IDS.map((b) => [b, loadBranch(b, warn)])) as Record<ContentBranchId, BranchContent>;
}

const MIME: Record<string, string> = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

export function nestlifeContent(): Plugin {
  let server: ViteDevServer | undefined;
  return {
    name: 'nestlife-content',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
      if (id === BODIES_ID) return RESOLVED_BODIES_ID;
    },
    load(id) {
      if (id === RESOLVED_BODIES_ID) {
        const bodies = Object.fromEntries(loadArticles((m) => this.warn(m)).map((a) => [a.slug, a.html]));
        return `export default ${JSON.stringify(bodies)};`;
      }
      if (id !== RESOLVED_ID) return;
      const data = loadAllContent((m) => this.warn(m));
      const index = loadArticles((m) => this.warn(m)).map(({ html: _h, text: _t, ...meta }) => meta);
      return `export default ${JSON.stringify(data)};\nexport const site = ${JSON.stringify(loadSite())};\nexport const articles = ${JSON.stringify(index)};`;
    },
    configureServer(s) {
      server = s;
      s.watcher.add(CONTENT_DIR);
      const reload = (file: string) => {
        if (!file.startsWith(CONTENT_DIR)) return;
        for (const rid of [RESOLVED_ID, RESOLVED_BODIES_ID]) {
          const mod = s.moduleGraph.getModuleById(rid);
          if (mod) s.moduleGraph.invalidateModule(mod);
        }
        s.ws.send({ type: 'full-reload' });
      };
      s.watcher.on('change', reload).on('add', reload).on('unlink', reload);
      s.middlewares.use('/article-images', (req, res, next) => {
        const rel = decodeURIComponent((req.url ?? '').split('?')[0]);
        const file = path.join(ARTICLE_IMG_DIR, rel);
        if (!file.startsWith(ARTICLE_IMG_DIR) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return next();
        res.setHeader('Content-Type', MIME[path.extname(file).toLowerCase()] ?? 'application/octet-stream');
        fs.createReadStream(file).pipe(res);
      });
      // Serve /photos/... straight from content/photos in dev.
      s.middlewares.use('/photos', (req, res, next) => {
        // /photos/w800/... is the small copy; in dev it is just the original.
        const rel = decodeURIComponent((req.url ?? '').split('?')[0]).replace(/^\/w800\//, '/');
        const file = path.join(PHOTO_DIR, rel);
        if (!file.startsWith(PHOTO_DIR) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return next();
        res.setHeader('Content-Type', MIME[path.extname(file).toLowerCase()] ?? 'application/octet-stream');
        fs.createReadStream(file).pipe(res);
      });
    },
    async closeBundle() {
      if (server) return;
      const outRoot = path.resolve(__dirname, 'dist', 'photos');
      if (!fs.existsSync(path.resolve(__dirname, 'dist'))) return;
      const sharp = (await import('sharp')).default;
      if (fs.existsSync(ARTICLE_IMG_DIR)) {
        const outDir = path.resolve(__dirname, 'dist', 'article-images');
        fs.mkdirSync(outDir, { recursive: true });
        for (const file of fs.readdirSync(ARTICLE_IMG_DIR)) {
          if (!IMAGE_EXT.test(file)) continue;
          await sharp(path.join(ARTICLE_IMG_DIR, file)).rotate().resize({ width: 1600, withoutEnlargement: true }).jpeg({ quality: 80, mozjpeg: true }).toFile(path.join(outDir, file.replace(IMAGE_EXT, '.jpg')));
        }
      }
      for (const branch of BRANCH_IDS) {
        for (const folder of PHOTO_FOLDERS) {
          const dir = path.join(PHOTO_DIR, branch, folder);
          if (!fs.existsSync(dir)) continue;
          for (const file of fs.readdirSync(dir)) {
            if (!IMAGE_EXT.test(file)) continue;
            const outDir = path.join(outRoot, branch, folder);
            fs.mkdirSync(outDir, { recursive: true });
            const img = sharp(path.join(dir, file)).rotate().resize({ width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true });
            const ext = path.extname(file).toLowerCase();
            const out = ext === '.png' ? img.png({ compressionLevel: 9 }) : ext === '.webp' ? img.webp({ quality: 80 }) : img.jpeg({ quality: 80, mozjpeg: true });
            await out.toFile(path.join(outDir, file));
            // Small copy for cards and phones (about a quarter of the bytes).
            const smallDir = path.join(outRoot, 'w800', branch, folder);
            fs.mkdirSync(smallDir, { recursive: true });
            const small = sharp(path.join(dir, file)).rotate().resize({ width: 800, withoutEnlargement: true });
            await (ext === '.png' ? small.png({ compressionLevel: 9 }) : ext === '.webp' ? small.webp({ quality: 75 }) : small.jpeg({ quality: 75, mozjpeg: true })).toFile(path.join(smallDir, file));
          }
        }
      }
    },
  };
}
