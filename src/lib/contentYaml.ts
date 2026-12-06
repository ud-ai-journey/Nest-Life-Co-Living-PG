/**
 * Reads and edits the owner's content/*.yaml files while keeping the
 * explanatory comments in them intact.
 */
import YAML from 'yaml';

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;
export const MEALS = ['breakfast', 'lunch', 'dinner'] as const;
export const ROOMS = [
  { key: 'single-room', label: 'Single room' },
  { key: 'double-room', label: 'Double sharing' },
  { key: 'triple-room', label: 'Triple sharing' },
] as const;

export interface BranchSettings {
  phone: string;
  /** Rent per room type as typed; empty = not offered. This is the non-AC (standard) rent. */
  prices: Record<string, string>;
  /** AC rent as typed; empty = same as the normal rent. */
  acPrices: Record<string, string>;
  timings: Record<(typeof MEALS)[number], string>;
  menu: Record<(typeof DAYS)[number], Record<(typeof MEALS)[number], string>>;
}

const str = (v: unknown) => (v == null ? '' : Array.isArray(v) ? v.join(', ') : String(v));
const emptyMenu = () =>
  Object.fromEntries(DAYS.map((d) => [d, { breakfast: '', lunch: '', dinner: '' }])) as BranchSettings['menu'];

export function readBranch(text: string): BranchSettings {
  const d = (YAML.parse(text) ?? {}) as Record<string, any>;
  const prices: Record<string, string> = {};
  const acPrices: Record<string, string> = {};
  for (const r of ROOMS) {
    prices[r.key] = str(d.prices?.[r.key]);
    acPrices[r.key] = str(d['ac-prices']?.[r.key]);
  }
  const timings = { breakfast: '', lunch: '', dinner: '' };
  for (const m of MEALS) timings[m] = str(d['meal-timings']?.[m]);
  const menu = emptyMenu();
  for (const [name, meals] of Object.entries<any>(d.menu ?? {})) {
    const day = DAYS.find((x) => name.trim().toLowerCase().startsWith(x.slice(0, 3).toLowerCase()));
    if (!day) continue;
    for (const m of MEALS) menu[day][m] = str(meals?.[m]);
  }
  return { phone: str(d.phone), prices, acPrices, timings, menu };
}

export function validateBranch(s: BranchSettings): string | null {
  if (!/^[6-9]\d{9}$/.test(s.phone.replace(/\D/g, '').slice(-10))) return 'Phone number should be 10 digits, like 9876543210.';
  let any = false;
  for (const r of ROOMS) {
    const v = s.prices[r.key].replace(/[₹,\s]/g, '');
    if (!v) continue;
    any = true;
    if (!/^\d+$/.test(v) || Number(v) <= 0) return `${r.label} rent should be a number like 13000.`;
  }
  if (!any) return 'Add at least one room rent.';
  for (const r of ROOMS) {
    const ac = s.acPrices[r.key].replace(/[₹,\s]/g, '');
    if (!ac) continue;
    if (!/^\d+$/.test(ac) || Number(ac) <= 0) return `${r.label} AC rent should be a number like 15000.`;
    if (!s.prices[r.key].replace(/[₹,\s]/g, '')) return `${r.label}: add the normal (non-AC) rent too, or clear the AC rent.`;
  }
  return null;
}

export function applyBranch(text: string, s: BranchSettings): string {
  const doc = YAML.parseDocument(text);
  doc.setIn(['phone'], Number(s.phone.replace(/\D/g, '').slice(-10)));
  for (const r of ROOMS) {
    const v = s.prices[r.key].replace(/[₹,\s]/g, '');
    if (v) doc.setIn(['prices', r.key], Number(v));
    else doc.deleteIn(['prices', r.key]);
    const ac = s.acPrices[r.key].replace(/[₹,\s]/g, '');
    if (ac && v) doc.setIn(['ac-prices', r.key], Number(ac));
    else if (doc.hasIn(['ac-prices', r.key])) doc.deleteIn(['ac-prices', r.key]);
  }
  // An empty ac-prices block would read as a mistake; remove it.
  const acMap = doc.get('ac-prices') as YAML.YAMLMap | null | undefined;
  if (acMap && 'items' in acMap && acMap.items.length === 0) doc.delete('ac-prices');
  const hasMenu = DAYS.some((d) => MEALS.some((m) => s.menu[d][m].trim()));
  if (hasMenu) {
    for (const m of MEALS) doc.setIn(['meal-timings', m], s.timings[m].trim());
    // Keep existing day keys (any spelling) and add the rest.
    const existing = (doc.get('menu') as YAML.YAMLMap | undefined)?.items?.map((p) => String((p.key as any).value ?? p.key)) ?? [];
    for (const d of DAYS) {
      const key = existing.find((k) => k.trim().toLowerCase().startsWith(d.slice(0, 3).toLowerCase())) ?? d;
      for (const m of MEALS) doc.setIn(['menu', key, m], s.menu[d][m].trim());
    }
  }
  return doc.toString({ lineWidth: 0 });
}

// ── amenities (per branch yaml) ────────────────────────────────────────

export interface AmenityRow { icon: string; label: string }
export interface AmenitySettings { room: AmenityRow[]; services: AmenityRow[] }

export function readAmenities(text: string, fallback: AmenitySettings): AmenitySettings {
  const d = (YAML.parse(text) ?? {}) as Record<string, any>;
  const list = (v: unknown, fb: AmenityRow[]) =>
    Array.isArray(v) ? v.map((x: any) => ({ icon: str(x?.icon) || 'other', label: str(x?.label) })) : fb;
  return { room: list(d.amenities?.room, fallback.room), services: list(d.amenities?.services, fallback.services) };
}

export function validateAmenities(s: AmenitySettings): string | null {
  for (const [name, rows] of [['In your room', s.room], ['Services', s.services]] as const) {
    if (rows.some((r) => !r.label.trim())) return `${name}: every item needs a name. Fill it in or remove the empty row.`;
    if (rows.some((r) => r.label.length > 60)) return `${name}: keep each name under 60 letters.`;
  }
  return null;
}

export function applyAmenities(text: string, s: AmenitySettings): string {
  const doc = YAML.parseDocument(text);
  const clean = (rows: AmenityRow[]) => rows.map((r) => ({ icon: r.icon, label: r.label.trim().replace(/\s+/g, ' ') }));
  doc.setIn(['amenities', 'room'], doc.createNode(clean(s.room)));
  doc.setIn(['amenities', 'services'], doc.createNode(clean(s.services)));
  return doc.toString({ lineWidth: 0 });
}

// ── site.yaml (socials + Google links) ──────────────────────────────────

export const SOCIAL_FIELDS = [
  { path: ['socials', 'instagram'], label: 'Instagram', placeholder: 'https://instagram.com/nestlife…' },
  { path: ['socials', 'facebook'], label: 'Facebook', placeholder: 'https://facebook.com/…' },
  { path: ['socials', 'youtube'], label: 'YouTube', placeholder: 'https://youtube.com/@…' },
  { path: ['socials', 'x'], label: 'X (Twitter)', placeholder: 'https://x.com/nestlife_hyd' },
  { path: ['socials', 'whatsapp-channel'], label: 'WhatsApp channel', placeholder: 'https://whatsapp.com/channel/…' },
  { path: ['socials', 'linkedin'], label: 'LinkedIn', placeholder: 'https://linkedin.com/company/…' },
  { path: ['analytics', 'google-id'], label: 'Google Analytics ID', placeholder: 'G-AB12CD34EF' },
  { path: ['google', 'gowlidoddi-reviews'], label: 'Google reviews: Gowlidoddi', placeholder: 'https://g.page/r/…/review' },
  { path: ['google', 'financial-district-reviews'], label: 'Google reviews: Financial District', placeholder: 'https://g.page/r/…/review' },
] as const;

export const fieldKey = (path: readonly string[]) => path.join('.');

export function readSite(text: string): Record<string, string> {
  const d = (YAML.parse(text) ?? {}) as Record<string, any>;
  return Object.fromEntries(SOCIAL_FIELDS.map((f) => [fieldKey(f.path), str(d[f.path[0]]?.[f.path[1]])]));
}

export function validateSite(v: Record<string, string>): string | null {
  for (const f of SOCIAL_FIELDS) {
    const x = v[fieldKey(f.path)].trim();
    if (f.path[0] === 'analytics') {
      if (x && !/^G-[A-Za-z0-9]{6,12}$/.test(x)) return `${f.label}: should look like G-AB12CD34EF`;
      continue;
    }
    if (x && !/^https?:\/\/[^\s]+\.[^\s]+$/i.test(x)) return `${f.label}: paste the full link starting with https://`;
  }
  return null;
}

export function applySite(text: string, v: Record<string, string>): string {
  // Line-by-line so the notes in site.yaml stay exactly where they are.
  let out = text;
  for (const f of SOCIAL_FIELDS) {
    const key = f.path[1];
    const value = v[fieldKey(f.path)].trim();
    const line = new RegExp(`^(\\s+)${key}:.*$`, 'm');
    out = out.replace(line, (_m, indent) => `${indent}${key}:${value ? ' ' + JSON.stringify(value) : ''}`);
  }
  return out;
}
