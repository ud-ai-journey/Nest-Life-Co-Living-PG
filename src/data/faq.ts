/**
 * Plain-language answers, written the way people ask AI assistants.
 * Pure functions (no build-time imports) so the page and the SEO files
 * (seo.ts) show exactly the same text.
 */
import { BRANCH_INFO, amenityLists, type AmenityOverride, type BranchId, type BranchInfo } from './branchInfo';

export interface BranchPrices {
  phone: string;
  prices: Partial<Record<'single' | 'double' | 'triple', number>>;
  /** AC rent where it differs from `prices` (the non-AC rent). */
  acPrices?: Partial<Record<'single' | 'double' | 'triple', number>>;
  mealTimings?: { breakfast: string; lunch: string; dinner: string };
  amenities?: AmenityOverride;
}
type Content = Record<BranchId, BranchPrices>;

export const ROOM_LABELS = { single: 'Single occupancy', double: 'Double sharing', triple: 'Triple sharing' } as const;
export const inr = (n: number) => '₹' + n.toLocaleString('en-IN');
export const phoneShow = (p: string) => `+91 ${p.slice(0, 5)} ${p.slice(5)}`;
export const lowest = (c: BranchPrices) => Math.min(...Object.values(c.prices).map(Number));
/** "₹13,000" or, when AC costs differently, "₹13,000 non-AC / ₹15,000 AC". */
export const rentText = (c: BranchPrices, k: keyof typeof ROOM_LABELS) => {
  const non = c.prices[k]!;
  const ac = c.acPrices?.[k];
  return ac != null && ac !== non ? `${inr(non)} non-AC / ${inr(ac)} AC` : inr(non);
};
export const roomLines = (c: BranchPrices) =>
  (Object.keys(ROOM_LABELS) as (keyof typeof ROOM_LABELS)[])
    .filter((k) => c.prices[k] != null)
    .map((k) => `${ROOM_LABELS[k]} ${rentText(c, k)} per month`);
const BRANCHES = (): BranchInfo[] => [BRANCH_INFO.gowlidoddi, BRANCH_INFO['financial-district']];

export interface Faq {
  q: string;
  a: string;
}

export function homeFaqs(content: Content): Faq[] {
  const min = Math.min(...BRANCHES().map((b) => lowest(content[b.id])));
  return [
    {
      q: 'What is NestLife Co-Living?',
      a: 'NestLife Co-Living (also written Nest Life or Nestlife Co-living PG) offers fully furnished co-living (PG) residences for working professionals, men and women, in Hyderabad. There are two branches: Financial District (Nanakramguda, behind WaveRock) and Gowlidoddi (near Q-City and Wipro Circle).',
    },
    {
      q: 'How much does co-living at NestLife cost?',
      a:
        `Rent starts from ${inr(min)} per month. ` +
        BRANCHES()
          .map((b) => `${b.name}: ${roomLines(content[b.id]).join(', ')}`)
          .join('. ') +
        '. Final rent varies with occupancy and AC / Non-AC choice.',
    },
    {
      q: 'What is included in the rent?',
      a: 'Three home-style meals a day, high-speed Wi-Fi, daily housekeeping, a fully furnished room with study desk and wardrobe, attached washroom with geyser, power backup, 24×7 CCTV and lift access. There is zero brokerage.',
    },
    {
      q: 'Which NestLife branch is closer to my office?',
      a: 'NestLife Financial District is a 6-minute walk from WaveRock SEZ in Nanakramguda, close to Amazon, Microsoft and ICICI Towers. NestLife Gowlidoddi is about 5 minutes from Q-City and Wipro Circle, near Gachibowli and the Outer Ring Road.',
    },
    {
      q: 'Is NestLife open to both men and women?',
      a: 'Yes. Both branches welcome men and women working professionals.',
    },
    {
      q: 'Are couples allowed?',
      a: 'Private single-occupancy rooms are designed for tech leads and couples. Please call the branch to confirm details before visiting.',
    },
    {
      q: 'How can I visit or book a room?',
      a:
        'Schedule a visit on the website, or call or WhatsApp the branch: ' +
        BRANCHES()
          .map((b) => `${b.locality} ${phoneShow(content[b.id].phone)}`)
          .join(', ') +
        '.',
    },
  ];
}

export function branchFaqs(b: BranchInfo, c: BranchPrices): Faq[] {
  const near = b.nearby.map((n) => (n.distance ? `${n.name} (${n.distance})` : n.name)).join(', ');
  const faqs: Faq[] = [
    {
      q: `How much is rent at ${b.name}?`,
      a: `${roomLines(c).join(', ')}. Meals, Wi-Fi and housekeeping are included and there is zero brokerage. Final rent varies with AC / Non-AC choice.`,
    },
    { q: `Where is ${b.name} located?`, a: `${b.address}. Nearby: ${near}.` },
    {
      q: `What facilities does ${b.name} offer?`,
      a: `${(({ services, room }) => [...services, ...room])(amenityLists(b, c)).map((s) => s.label).join(', ')}.`,
    },
    {
      q: `Does ${b.name} provide food?`,
      a: c.mealTimings
        ? `Yes, three meals a day: breakfast ${c.mealTimings.breakfast}, lunch ${c.mealTimings.lunch}, dinner ${c.mealTimings.dinner}. The weekly menu is on the branch page.`
        : 'Yes, three home-style meals a day are included in the rent.',
    },
    {
      q: `How do I schedule a visit to ${b.name}?`,
      a: `Use the Schedule a visit form on this page, or call or WhatsApp ${phoneShow(c.phone)}.`,
    },
  ];
  return faqs;
}

