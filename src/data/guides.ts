/**
 * Search-intent landing pages ("PG in Financial District", "PG under ₹15,000"…).
 *
 * Each page answers one thing people actually search for, using only facts the
 * site already holds (rent, meals, location, amenities), so prices update with
 * content/*.yaml. Pure data + functions (no build-time imports) so the page and
 * the SEO files (seo.ts) always show the same text.
 */
import { BRANCH_INFO, type BranchId } from './branchInfo';
import { ROOM_LABELS, inr, lowest, phoneShow, rentText, roomLines, type BranchPrices, type Faq } from './faq';

export interface GuideTable {
  head: string[];
  rows: string[][];
}

export interface GuideSection {
  h2: string;
  p?: string[];
  ul?: string[];
  table?: GuideTable;
  /** Outbound citations shown under the section. */
  links?: { label: string; url: string }[];
}

export interface Guide {
  slug: string;
  /** <title>, kept short enough to show fully in results. */
  title: string;
  description: string;
  h1: string;
  intro: string;
  /** Short label used in breadcrumbs and "popular searches" links. */
  label: string;
  sections: GuideSection[];
  faqs: Faq[];
  branches: BranchId[];
  related: string[];
}

export interface GuideContent extends BranchPrices {
  menu?: { day: string; breakfast: string[]; lunch: string[]; dinner: string[] }[];
}
type Content = Record<BranchId, GuideContent>;

const FD = BRANCH_INFO['financial-district'];
const GD = BRANCH_INFO.gowlidoddi;
const INCLUDED =
  'Rent includes three home-style meals a day, high-speed Wi-Fi, daily housekeeping, a fully furnished room with study desk and wardrobe, attached washroom with geyser, power backup, 24×7 CCTV security and lift access. There is zero brokerage.';
const near = (b: typeof FD) => b.nearby.map((n) => (n.distance ? `${n.name} (${n.distance})` : n.name));
const visit = (c: Content) =>
  `Schedule a visit on this website, or call or WhatsApp: Gowlidoddi ${phoneShow(c.gowlidoddi.phone)}, Financial District ${phoneShow(c['financial-district'].phone)}.`;


const ROOM_FEATURES: Record<BranchId, Record<'single' | 'double' | 'triple', string>> = {
  gowlidoddi: {
    single: 'Private furnished room, split AC, attached washroom, couple-friendly',
    double: 'Twin beds with study desk, AC / Non-AC, attached washroom',
    triple: 'Individual bed and storage, AC / Non-AC, attached washroom',
  },
  'financial-district': {
    single: 'Private furnished room, split AC, two-wheeler parking, ideal for tech leads and couples',
    double: 'Twin beds and wardrobe, AC / Non-AC, attached washroom',
    triple: 'Individual bed and storage, AC / Non-AC, attached washroom',
  },
};

const roomTable = (id: BranchId, c: Content): GuideTable => ({
  head: ['Room', 'Rent per person / month', 'What the room has'],
  rows: (Object.keys(ROOM_LABELS) as (keyof typeof ROOM_LABELS)[])
    .filter((k) => c[id].prices[k] != null)
    .map((k) => [ROOM_LABELS[k], rentText(c[id], k), ROOM_FEATURES[id][k]]),
});

const menuTable = (c: Content): GuideTable | undefined =>
  c.gowlidoddi.menu?.length
    ? {
        head: ['Day', 'Breakfast', 'Lunch', 'Dinner'],
        rows: c.gowlidoddi.menu.map((d) => [d.day, d.breakfast.join(', '), d.lunch.join(', '), d.dinner.join(', ')]),
      }
    : undefined;

const HOW_TO_VISIT = [
  'Call or WhatsApp the branch and tell them your office location and move-in date.',
  'Schedule a visit on this website, or just walk in during the day.',
  'See the room type you want, the dining hall and the common areas. Ask for the weekly menu.',
  'Ask about deposit, notice period and electricity billing before you decide.',
  'Talk to a current resident if you can.',
];

export function buildGuides(c: Content): Guide[] {
  const fd = c['financial-district'];
  const gd = c.gowlidoddi;
  const min = Math.min(lowest(fd), lowest(gd));
  const under15 = (['gowlidoddi', 'financial-district'] as BranchId[]).flatMap((id) =>
    (Object.keys(ROOM_LABELS) as (keyof typeof ROOM_LABELS)[])
      .filter((k) => (c[id].prices[k] ?? Infinity) <= 15000)
      .map((k) => `${BRANCH_INFO[id].name}: ${ROOM_LABELS[k]} ${inr(c[id].prices[k]!)}/month`)
  );
  const mon = gd.menu?.[0];

  const guides: Guide[] = [
    {
      slug: 'pg-in-financial-district-hyderabad',
      label: 'PG in Financial District',
      title: 'PG in Financial District, Hyderabad | NestLife Co-Living',
      description: `Furnished PG / co-living behind WaveRock, Financial District (Nanakramguda) for men & women. ${roomLines(fd).join(', ')}. 3 meals, Wi-Fi, housekeeping included.`,
      h1: 'PG in Financial District, Hyderabad',
      intro: `NestLife Financial District is a fully furnished co-living residence for working professionals, right behind the WaveRock building in Nanakramguda. Rent starts from ${inr(lowest(fd))} a month with meals, Wi-Fi and housekeeping included.`,
      sections: [
        {
          h2: 'Location and nearby offices',
          p: [`${FD.address}.`],
          ul: near(FD),
        },
        { h2: 'Rooms and monthly rent', p: ['Rent is per person per month. Final rent varies with AC / Non-AC choice.'], ul: roomLines(fd) },
        { h2: 'What is included', p: [INCLUDED] },
        {
          h2: 'Who stays here',
          p: ['Working professionals, men and women, who want to live close to the Financial District offices instead of commuting through ORR traffic. Private single rooms suit tech leads and couples; please confirm details with the branch before visiting.'],
        },
        { h2: 'Visit before you decide', p: [visit(c)] },
      ],
      faqs: [
        { q: 'Is there a PG near WaveRock in Financial District?', a: `Yes. NestLife Financial District is right behind the WaveRock building in Nanakramguda, about a 6-minute walk from WaveRock SEZ.` },
        { q: 'How much is a PG in Financial District, Hyderabad?', a: `At NestLife Financial District: ${roomLines(fd).join(', ')}. Meals, Wi-Fi and housekeeping are included and there is no brokerage.` },
        { q: 'Does the rent include food?', a: 'Yes. Three home-style meals a day are included in the rent.' },
        { q: 'Is it open to women as well as men?', a: 'Yes, NestLife welcomes both men and women working professionals.' },
        { q: 'How do I book a visit?', a: visit(c) },
      ],
      branches: ['financial-district'],
      related: ['pg-near-waverock-amazon-microsoft-hyderabad', 'pg-with-food-in-hyderabad', 'pg-under-15000-hyderabad'],
    },
    {
      slug: 'pg-in-gowlidoddi-hyderabad',
      label: 'PG in Gowlidoddi',
      title: 'PG in Gowlidoddi, Hyderabad | NestLife Co-Living',
      description: `Furnished PG / co-living in Gowlidoddi near Q-City & Wipro Circle for men & women. ${roomLines(gd).join(', ')}. 3 meals, Wi-Fi, housekeeping included.`,
      h1: 'PG in Gowlidoddi, Hyderabad',
      intro: `NestLife Gowlidoddi is a fully furnished co-living residence for working professionals, about 5 minutes from Q-City and Wipro Circle. Rent starts from ${inr(lowest(gd))} a month with meals, Wi-Fi and housekeeping included.`,
      sections: [
        { h2: 'Location and nearby', p: [`${GD.address}.`], ul: near(GD) },
        { h2: 'Rooms and monthly rent', p: ['Rent is per person per month. Final rent varies with AC / Non-AC choice.'], ul: roomLines(gd) },
        { h2: 'What is included', p: [INCLUDED] },
        {
          h2: 'Extras at Gowlidoddi',
          ul: ['Work tables', 'Game zone', 'Self-cooking kitchen', 'Two-wheeler parking', 'Weekly rotating menu with North & South Indian meals'],
        },
        { h2: 'Visit before you decide', p: [visit(c)] },
      ],
      faqs: [
        { q: 'Is there a PG near Q-City and Wipro Circle?', a: 'Yes. NestLife Gowlidoddi is about 5 minutes from both Q-City and Wipro Circle.' },
        { q: 'How much is a PG in Gowlidoddi?', a: `At NestLife Gowlidoddi: ${roomLines(gd).join(', ')}. Meals, Wi-Fi and housekeeping are included and there is no brokerage.` },
        { q: 'Is there a kitchen for self-cooking?', a: 'Yes, there is a self-cooking kitchen in addition to the three daily meals.' },
        { q: 'Is there two-wheeler parking?', a: 'Yes, two-wheeler parking is available.' },
        { q: 'How do I book a visit?', a: visit(c) },
      ],
      branches: ['gowlidoddi'],
      related: ['pg-near-q-city-wipro-circle-gachibowli-hyderabad', 'pg-with-food-in-hyderabad', 'pg-under-15000-hyderabad'],
    },
    {
      slug: 'pg-near-q-city-wipro-circle-gachibowli-hyderabad',
      label: 'PG near Q-City & Gachibowli',
      title: 'PG near Q-City, Wipro Circle & Gachibowli | NestLife',
      description: `Co-living PG about 5 min from Q-City and Wipro Circle, near Gachibowli and ORR. Men & women, from ${inr(lowest(gd))}/month with food, Wi-Fi and housekeeping.`,
      h1: 'PG near Q-City, Wipro Circle and Gachibowli, Hyderabad',
      intro: `If you work around Q-City, Wipro Circle or Gachibowli, NestLife Gowlidoddi keeps the commute short: about 5 minutes to Q-City and Wipro Circle, with Gachibowli and the Outer Ring Road close by.`,
      sections: [
        { h2: 'Why Gowlidoddi for the Gachibowli corridor', p: ['Gowlidoddi sits beside Gachibowli and Wipro Circle Road, so you can reach the western IT corridor without the long cross-city drive.'], ul: near(GD) },
        { h2: 'Rent', ul: roomLines(gd) },
        { h2: 'What is included', p: [INCLUDED] },
        { h2: 'Visit', p: [visit(c)] },
      ],
      faqs: [
        { q: 'Which NestLife branch is closest to Q-City?', a: 'NestLife Gowlidoddi, about 5 minutes from Q-City and Wipro Circle.' },
        { q: 'Is there a PG near Wipro Circle?', a: 'Yes. NestLife Gowlidoddi is about 5 minutes from Wipro Circle, near Gachibowli and the Outer Ring Road.' },
        { q: 'What does it cost?', a: `${roomLines(gd).join(', ')}. Meals, Wi-Fi and housekeeping are included.` },
      ],
      branches: ['gowlidoddi'],
      related: ['pg-in-gowlidoddi-hyderabad', 'coliving-for-working-professionals-hyderabad'],
    },
    {
      slug: 'pg-near-waverock-amazon-microsoft-hyderabad',
      label: 'PG near WaveRock, Amazon & Microsoft',
      title: 'PG near WaveRock, Amazon & Microsoft, Hyderabad | NestLife',
      description: `Co-living PG a 6-minute walk from WaveRock SEZ, close to Amazon, Microsoft and ICICI Towers in Nanakramguda. From ${inr(lowest(fd))}/month, food & Wi-Fi included.`,
      h1: 'PG near WaveRock, Amazon and Microsoft in Hyderabad',
      intro: 'NestLife Financial District is right behind the WaveRock building in Nanakramguda, a short walk from the offices of Amazon, Microsoft and ICICI, so you can skip the daily ORR commute.',
      sections: [
        { h2: 'Nearby workplaces', ul: near(FD) },
        { h2: 'Rent', ul: roomLines(fd) },
        { h2: 'What is included', p: [INCLUDED] },
        { h2: 'Visit', p: [visit(c)] },
      ],
      faqs: [
        { q: 'Is there a PG near Amazon and Microsoft in Nanakramguda?', a: 'Yes. NestLife Financial District is behind WaveRock, a short walk from the offices of Amazon, Microsoft and ICICI.' },
        { q: 'How far is WaveRock?', a: 'WaveRock SEZ is about a 6-minute walk from NestLife Financial District.' },
        { q: 'What does it cost?', a: `${roomLines(fd).join(', ')}. Meals, Wi-Fi and housekeeping are included.` },
      ],
      branches: ['financial-district'],
      related: ['pg-in-financial-district-hyderabad', 'coliving-for-working-professionals-hyderabad'],
    },
    {
      slug: 'coliving-for-working-professionals-hyderabad',
      label: 'Co-living for working professionals',
      title: 'Co-living for Working Professionals in Hyderabad | NestLife',
      description: `Furnished co-living for men & women working in Hyderabad's IT corridor. Two branches near WaveRock and Q-City, from ${inr(min)}/month, zero brokerage.`,
      h1: 'Co-living for working professionals in Hyderabad',
      intro: `NestLife is built for people who work long days in Hyderabad's IT corridor: furnished rooms near the office, home-style meals, fast Wi-Fi with power backup, and daily housekeeping, from ${inr(min)} a month with zero brokerage.`,
      sections: [
        { h2: 'Two branches', ul: [`${FD.name}: behind WaveRock, Nanakramguda. ${roomLines(fd).join(', ')}.`, `${GD.name}: near Q-City and Wipro Circle. ${roomLines(gd).join(', ')}.`] },
        { h2: 'Built for work-from-anywhere days', p: ['Study / WFH desk in the room, high-speed Wi-Fi with power backup for calls and deployments.'] },
        { h2: 'What is included', p: [INCLUDED] },
        { h2: 'Visit', p: [visit(c)] },
      ],
      faqs: [
        { q: 'Is NestLife suitable for people who work from home?', a: 'Yes. Rooms have a study / WFH desk, and the building has high-speed Wi-Fi with power backup.' },
        { q: 'Do I pay brokerage?', a: 'No. NestLife has zero brokerage and transparent monthly rent.' },
      ],
      branches: ['gowlidoddi', 'financial-district'],
      related: ['coliving-vs-pg-hyderabad', 'pg-under-15000-hyderabad', 'pg-with-food-in-hyderabad'],
    },
    {
      slug: 'pg-with-food-in-hyderabad',
      label: 'PG with food',
      title: 'PG with Food (3 Meals) in Hyderabad | NestLife Co-Living',
      description: 'PG with three home-style North & South Indian meals a day included in rent. See the weekly menu and meal timings at NestLife Gowlidoddi and Financial District.',
      h1: 'PG with food in Hyderabad: 3 meals a day included',
      intro: 'At NestLife, breakfast, lunch and dinner are part of the monthly rent. Meals are home-style, with a mix of North and South Indian dishes that changes through the week.',
      sections: [
        {
          h2: 'Meal timings at Gowlidoddi',
          ul: gd.mealTimings ? [`Breakfast ${gd.mealTimings.breakfast}`, `Lunch ${gd.mealTimings.lunch}`, `Dinner ${gd.mealTimings.dinner}`] : ['Three meals a day'],
        },
        ...(mon
          ? [{ h2: `Sample day: ${mon.day}`, ul: [`Breakfast: ${mon.breakfast.join(', ')}`, `Lunch: ${mon.lunch.join(', ')}`, `Dinner: ${mon.dinner.join(', ')}`] }]
          : []),
        { h2: 'Self-cooking', p: ['Gowlidoddi also has a self-cooking kitchen if you want to make your own food.'] },
        { h2: 'Rent with food', ul: [`${GD.name}: ${roomLines(gd).join(', ')}`, `${FD.name}: ${roomLines(fd).join(', ')}`] },
      ],
      faqs: [
        { q: 'Is food included in the rent at NestLife?', a: 'Yes. Three home-style meals a day are included in the monthly rent.' },
        { q: 'What are the meal timings?', a: gd.mealTimings ? `At Gowlidoddi: breakfast ${gd.mealTimings.breakfast}, lunch ${gd.mealTimings.lunch}, dinner ${gd.mealTimings.dinner}.` : 'Three meals a day are served.' },
        { q: 'Is the menu the same every day?', a: 'No. The weekly menu rotates, with North and South Indian dishes. See the Food Menu on the branch page.' },
      ],
      branches: ['gowlidoddi', 'financial-district'],
      related: ['pg-in-gowlidoddi-hyderabad', 'pg-in-financial-district-hyderabad'],
    },
    {
      slug: 'pg-under-15000-hyderabad',
      label: 'PG under ₹15,000',
      title: 'PG under ₹15,000 in Hyderabad with Food | NestLife',
      description: `Rooms under ₹15,000 a month at NestLife, with 3 meals, Wi-Fi and housekeeping included: ${under15.slice(0, 2).join('; ')}.`,
      h1: 'PG under ₹15,000 a month in Hyderabad',
      intro: 'These NestLife rooms cost ₹15,000 or less per person per month, and the rent already includes meals, Wi-Fi and housekeeping, so there are no add-on bills for the basics.',
      sections: [
        { h2: 'Rooms at or under ₹15,000', ul: under15 },
        { h2: 'What the rent covers', p: [INCLUDED] },
        { h2: 'Good to know', p: ['Final rent varies with AC / Non-AC choice. Single occupancy rooms are priced higher than shared rooms.'] },
        { h2: 'Visit', p: [visit(c)] },
      ],
      faqs: [
        { q: 'Which NestLife rooms are under ₹15,000?', a: `${under15.join('; ')}.` },
        { q: 'Are there hidden charges?', a: 'Rent includes meals, Wi-Fi and housekeeping and there is zero brokerage. Ask the branch about electricity and any deposit before you decide.' },
      ],
      branches: ['gowlidoddi', 'financial-district'],
      related: ['coliving-for-working-professionals-hyderabad', 'pg-with-food-in-hyderabad'],
    },
    {
      slug: 'coliving-vs-pg-hyderabad',
      label: 'Co-living vs PG',
      title: 'Co-living vs PG in Hyderabad: What to Check | NestLife',
      description: 'Co-living vs PG in Hyderabad: what is included, how rent works, and the questions to ask before you pay a deposit. A practical checklist.',
      h1: 'Co-living vs PG in Hyderabad: what is the difference?',
      intro: 'Both give you a bed in a shared home, but "PG" and "co-living" are not formally defined, so what you get depends on the operator. Compare what is included, not the label.',
      sections: [
        {
          h2: 'How people usually use the words',
          p: ['A PG (paying guest) is typically a room in a building run by an owner, often with meals. Co-living usually means a managed, furnished residence with fixed services such as housekeeping and Wi-Fi. Many places sit in between.'],
        },
        {
          h2: 'Questions to ask any PG or co-living',
          ul: [
            'Is rent per person, and are meals, Wi-Fi and housekeeping included?',
            'Is there a deposit, and when is it refunded?',
            'Is there brokerage?',
            'How is electricity billed?',
            'What is the notice period?',
            'Is there power backup and 24×7 security?',
            'What are the real commute and food timings?',
          ],
        },
        {
          h2: 'How NestLife answers',
          p: [INCLUDED, 'Ask the branch about deposit, notice period and electricity before you decide.'],
        },
      ],
      faqs: [
        { q: 'Is co-living the same as a PG?', a: 'Not exactly. Both are shared homes, but there is no formal definition. Compare what is included: meals, Wi-Fi, housekeeping, security and billing.' },
        { q: 'What should I ask before paying a deposit?', a: 'Ask what the rent includes, the deposit amount and refund terms, notice period, electricity billing, and whether there is brokerage.' },
      ],
      branches: ['gowlidoddi', 'financial-district'],
      related: ['coliving-for-working-professionals-hyderabad', 'pg-under-15000-hyderabad'],
    },
    {
      slug: 'pg-rent-hyderabad-it-corridor',
      label: 'PG rent in the IT corridor',
      title: 'PG Rent in Hyderabad IT Corridor 2026: What You Pay',
      description: 'What PG and co-living rooms cost in Gachibowli, HITEC City, Financial District and Gowlidoddi in 2026, what is usually included, and the extras to ask about. With sources.',
      h1: 'PG rent in Hyderabad\'s IT corridor in 2026: what you pay and what is included',
      intro: 'Rents for PG and co-living in Gachibowli, HITEC City, the Financial District and Gowlidoddi vary a lot, mostly because operators include different things. These are the ranges published by other operators and listing sites in December 2026, with our own for comparison. Always confirm current rent with the place.',
      sections: [
        {
          h2: 'Published rent ranges (December 2026)',
          p: ['Figures are as published on the linked pages and may have changed. They are monthly, per person.'],
          table: {
            head: ['Area', 'Type', 'Published rent', 'Source'],
            rows: [
              ['Gachibowli', 'Sharing rooms', '₹7,000 to ₹12,000', 'Colive 2026 guide'],
              ['Gachibowli', 'Single rooms', '₹14,000 to ₹22,000', 'Colive 2026 guide'],
              ['Gachibowli', 'Co-living (3 properties)', '₹6,676 to ₹16,195', 'Zolostays'],
              ['HITEC City', 'Co-living (2 properties)', '₹6,320 to ₹15,760', 'Zolostays'],
              ['Nanakramguda / Financial District', 'Furnished co-ed PG listings', '₹16,000 and ₹17,000', 'Houssed listings'],
              ['Financial District (NestLife)', 'Double / single', `${inr(fd.prices.double ?? 0)} / ${inr(fd.prices.single ?? 0)}`, 'NestLife'],
              ['Gowlidoddi (NestLife)', 'Triple / double / single', `${inr(gd.prices.triple ?? 0)} / ${inr(gd.prices.double ?? 0)} / ${inr(gd.prices.single ?? 0)}`, 'NestLife'],
            ],
          },
          links: [
            { label: 'Colive: PG in Gachibowli and HITEC City (2026)', url: 'https://www.colive.com/blog/?p=7117' },
            { label: 'Zolostays: PGs in Gachibowli', url: 'https://zolostays.com/pgs-in-gachibowli-hyderabad' },
            { label: 'Zolostays: PGs in HITEC City', url: 'https://zolostays.com/pgs-in-hitec_city-hyderabad' },
            { label: 'Houssed: PG listings in Nanakramguda', url: 'https://houssed.com/rent/pg/listing/hyderabad-nanakramguda' },
          ],
        },
        {
          h2: 'Why the same area can cost so differently',
          ul: [
            'Sharing: single rooms cost roughly double a shared bed.',
            'AC or non-AC rooms.',
            'Whether meals are included, and how many.',
            'Whether Wi-Fi, housekeeping and laundry are in the rent or billed separately.',
            'How electricity is billed (included, metered or a fixed slab).',
            'Deposit size, and whether brokerage is charged.',
          ],
        },
        {
          h2: 'How to compare two PGs fairly',
          p: ['Ask each place for the monthly total in writing: rent plus food plus electricity plus any maintenance fee, and the deposit separately. A lower headline rent with food and electricity extra is often more expensive than a higher all-inclusive rent.'],
        },
        { h2: 'What NestLife includes in the rent', p: [INCLUDED] },
        { h2: 'Visit', p: [visit(c)] },
      ],
      faqs: [
        { q: 'How much does a PG cost near Gachibowli and HITEC City?', a: 'Published ranges in December 2026 are about ₹7,000 to ₹12,000 for a shared bed and ₹14,000 to ₹22,000 for a single room, depending on the operator and what is included. Always confirm the current rent.' },
        { q: 'How much does a PG cost in Financial District, Hyderabad?', a: `Listing pages show furnished co-ed PGs around ₹16,000 to ₹17,000. NestLife Financial District: ${roomLines(fd).join(', ')}, with meals, Wi-Fi and housekeeping included.` },
        { q: 'Is food included in PG rent?', a: 'It depends on the place. At NestLife three meals a day are included. Some operators bill food separately, so ask.' },
        { q: 'What extra costs should I ask about?', a: 'Deposit and refund terms, electricity billing, food if it is separate, maintenance fees, and brokerage.' },
      ],
      branches: ['gowlidoddi', 'financial-district'],
      related: ['pg-under-15000-hyderabad', 'coliving-vs-pg-hyderabad', 'pg-with-food-in-hyderabad'],
    },
  ];

  const byId = (slug: string) => guides.find((g) => g.slug === slug)!;
  const extend = (slug: string, fn: (g: Guide) => void) => fn(byId(slug));
  const swapRooms = (g: Guide, id: BranchId) => {
    const i = g.sections.findIndex((x) => x.h2 === 'Rooms and monthly rent' || x.h2 === 'Rent');
    const sec: GuideSection = { h2: 'Rooms and monthly rent', p: ['Rent is per person per month. Final rent varies with AC / Non-AC choice and sharing.'], table: roomTable(id, c) };
    if (i >= 0) g.sections[i] = sec;
    else g.sections.splice(1, 0, sec);
  };
  const visitSteps: GuideSection = { h2: 'How to visit and book', ul: HOW_TO_VISIT };

  extend('pg-in-gowlidoddi-hyderabad', (g) => {
    swapRooms(g, 'gowlidoddi');
    const menu = menuTable(c);
    if (menu) {
      g.sections.splice(g.sections.findIndex((x) => x.h2 === 'Extras at Gowlidoddi') + 1, 0, {
        h2: 'Weekly food menu',
        p: [gd.mealTimings ? `Breakfast ${gd.mealTimings.breakfast}, lunch ${gd.mealTimings.lunch}, dinner ${gd.mealTimings.dinner}. The menu rotates; this is the current week.` : 'The menu rotates through the week.'],
        table: menu,
      });
    }
    g.sections.splice(g.sections.findIndex((x) => x.h2 === 'Visit before you decide'), 1, visitSteps, { h2: 'Contact', p: [visit(c)] });
    g.faqs.push(
      { q: 'Is Wi-Fi included at NestLife Gowlidoddi?', a: 'Yes. High-speed Wi-Fi is included in the rent, with power backup.' },
      { q: 'Is there a washing machine?', a: 'Yes, a washing machine is available.' },
      { q: 'What security is there?', a: '24×7 CCTV security and lift access.' },
      { q: 'Can I work from my room?', a: 'Yes. Rooms have a study / WFH desk, and there are common work tables.' },
      { q: 'Is it open to both men and women?', a: 'Yes, NestLife welcomes both men and women working professionals.' }
    );
  });
  extend('pg-in-financial-district-hyderabad', (g) => {
    swapRooms(g, 'financial-district');
    g.sections.splice(g.sections.findIndex((x) => x.h2 === 'Visit before you decide'), 1, visitSteps, { h2: 'Contact', p: [visit(c)] });
    g.faqs.push(
      { q: 'Is Wi-Fi included at NestLife Financial District?', a: 'Yes. High-speed Wi-Fi with power backup is included in the rent.' },
      { q: 'Is there a washing machine and a kitchen?', a: 'Yes. A washing machine and a self-cooking kitchen are available.' },
      { q: 'What security is there?', a: '24×7 CCTV security and lift access.' },
      { q: 'Is parking available?', a: 'Two-wheeler parking is offered with the single rooms. Ask the branch for current availability.' },
      { q: 'Can I work from my room?', a: 'Yes. Rooms have a study / WFH desk and the building has Wi-Fi with power backup.' }
    );
  });
  extend('pg-near-q-city-wipro-circle-gachibowli-hyderabad', (g) => {
    swapRooms(g, 'gowlidoddi');
    g.sections.push(visitSteps);
    g.faqs.push({ q: 'Is food included?', a: 'Yes. Three home-style meals a day are included in the rent.' }, { q: 'Is there parking?', a: 'Yes, two-wheeler parking is available.' });
  });
  extend('pg-near-waverock-amazon-microsoft-hyderabad', (g) => {
    swapRooms(g, 'financial-district');
    g.sections.push(visitSteps);
    g.faqs.push({ q: 'Is food included?', a: 'Yes. Three home-style meals a day are included in the rent.' });
  });
  extend('pg-with-food-in-hyderabad', (g) => {
    const menu = menuTable(c);
    if (menu) {
      const i = g.sections.findIndex((x) => x.h2.startsWith('Sample day'));
      const sec: GuideSection = { h2: 'Weekly menu at Gowlidoddi', p: ['Home-style North and South Indian meals. The menu rotates; this is the current week.'], table: menu };
      if (i >= 0) g.sections[i] = sec;
      else g.sections.splice(1, 0, sec);
    }
  });
  // cross-link the new rent guide
  for (const slug of ['pg-under-15000-hyderabad', 'coliving-for-working-professionals-hyderabad']) {
    if (!byId(slug).related.includes('pg-rent-hyderabad-it-corridor')) byId(slug).related.push('pg-rent-hyderabad-it-corridor');
  }
  return guides;
}

export const GUIDE_SLUGS = [
  'pg-in-financial-district-hyderabad',
  'pg-in-gowlidoddi-hyderabad',
  'pg-near-q-city-wipro-circle-gachibowli-hyderabad',
  'pg-near-waverock-amazon-microsoft-hyderabad',
  'coliving-for-working-professionals-hyderabad',
  'pg-with-food-in-hyderabad',
  'pg-under-15000-hyderabad',
  'coliving-vs-pg-hyderabad',
  'pg-rent-hyderabad-it-corridor',
];
