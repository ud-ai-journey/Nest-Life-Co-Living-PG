import CONTENT from 'virtual:nestlife-content';
import { BRANCH_INFO, type BranchId, type BranchInfo } from './branchInfo';

export type { BranchId };

export interface Photo {
  src: string;
  alt: string;
  caption: string;
  category: 'Rooms' | 'Common areas';
}

export interface Occupancy {
  id: 'single' | 'double' | 'triple';
  beds: number;
  label: string;
  /** Monthly starting price in ₹. `null` = shown as "Price on request". */
  price: number | null;
  /** Optional upper bound, shown as a range in the reserve flow. */
  priceTo?: number;
  note?: string;
  photos: Photo[];
  features: string[];
}

export interface Amenity {
  icon: AmenityIcon;
  label: string;
}

export type AmenityIcon =
  | 'ac'
  | 'washroom'
  | 'desk'
  | 'wardrobe'
  | 'meals'
  | 'wifi'
  | 'housekeeping'
  | 'laundry'
  | 'power'
  | 'cctv'
  | 'lift'
  | 'kitchen'
  | 'parking'
  | 'game'
  | 'worktable';

export interface NearbyPlace {
  name: string;
  distance?: string;
}

export interface FoodMenuDay {
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
  breakfast: string[];
  lunch: string[];
  dinner: string[];
}

export interface FoodMenu {
  timings: { breakfast: string; lunch: string; dinner: string };
  days: FoodMenuDay[];
}

export interface Property {
  id: BranchId;
  slug: string;
  name: string;
  locality: string;
  breadcrumbLabel: string;
  audience: string;
  address: string;
  /** 10-digit Indian mobile number, used for both calls and WhatsApp. */
  phone: string;
  mapsLink: string;
  mapsEmbed: string;
  badges: string[];
  ratingText?: string;
  photos: Photo[];
  occupancies: Occupancy[];
  roomAmenities: Amenity[];
  services: Amenity[];
  nearby: NearbyPlace[];
  description: string[];
  foodMenu?: FoodMenu;
  cardImage: string;
}

// ─── Owner-editable content ───────────────────────────────────────────────
// Prices, phone numbers, the food menu and every photo come from the
// `content/` folder (see content/README.md and content-plugin.ts).
// Everything below is the fixed copy around them.

type RoomId = Occupancy['id'];

const ROOM_COPY: Record<BranchId, Record<RoomId, { note?: string; features: string[] }>> = {
  gowlidoddi: {
    single: {
      note: 'Couple-friendly private room',
      features: ['Private furnished room', 'Split AC', 'Attached washroom', '3 daily meals'],
    },
    double: { features: ['Twin beds with study desk', 'AC / Non-AC', 'Attached washroom', '3 daily meals'] },
    triple: { features: ['Individual bed & storage', 'AC / Non-AC', 'Attached washroom', '3 daily meals'] },
  },
  'financial-district': {
    single: {
      note: 'Ideal for tech leads & couples',
      features: ['Private furnished room', 'Split AC', 'Two-wheeler parking', '3 daily meals'],
    },
    double: { note: 'Most popular', features: ['Twin beds & wardrobe', 'AC / Non-AC', 'Attached washroom', '3 daily meals'] },
    triple: { features: ['Individual bed & storage', 'AC / Non-AC', 'Attached washroom', '3 daily meals'] },
  },
};

const ROOM_META: Record<RoomId, { beds: number; label: string; folder: string }> = {
  single: { beds: 1, label: 'Single Occupancy', folder: 'single-room' },
  double: { beds: 2, label: 'Double Occupancy', folder: 'double-room' },
  triple: { beds: 3, label: 'Triple Occupancy', folder: 'triple-room' },
};

function photosFor(id: BranchId): Photo[] {
  const name = BRANCH_INFO[id].name;
  return CONTENT[id].photos.map((p) => ({
    src: p.src,
    caption: p.caption,
    alt: `${p.caption} at ${name}`,
    category: p.folder === 'common-areas' ? 'Common areas' : 'Rooms',
  }));
}

function occupanciesFor(id: BranchId): Occupancy[] {
  const all = photosFor(id);
  const raw = CONTENT[id].photos;
  return (Object.keys(ROOM_META) as RoomId[])
    .filter((room) => CONTENT[id].prices[room] != null)
    .map((room) => {
      const meta = ROOM_META[room];
      const own = all.filter((_, i) => raw[i].folder === meta.folder);
      return {
        id: room,
        beds: meta.beds,
        label: meta.label,
        price: CONTENT[id].prices[room] ?? null,
        ...ROOM_COPY[id][room],
        // A room with no photos of its own falls back to the branch's first photo.
        photos: own.length ? own : all.slice(0, 1),
      };
    });
}

function foodMenuFor(id: BranchId): FoodMenu | undefined {
  const c = CONTENT[id];
  if (!c.menu?.length || !c.mealTimings) return undefined;
  return { timings: c.mealTimings, days: c.menu };
}

const SHARED_SERVICES: Amenity[] = [
  { icon: 'meals', label: '3 Daily Meals' },
  { icon: 'wifi', label: 'High-Speed Wi-Fi' },
  { icon: 'housekeeping', label: 'Daily Housekeeping' },
  { icon: 'laundry', label: 'Washing Machine' },
  { icon: 'power', label: 'Power Backup' },
  { icon: 'cctv', label: '24×7 CCTV Security' },
  { icon: 'lift', label: 'Lift Access' },
  { icon: 'kitchen', label: 'Self-Cooking Kitchen' },
];

const ROOM_AMENITIES: Amenity[] = [
  { icon: 'ac', label: 'AC & Non-AC Rooms' },
  { icon: 'washroom', label: 'Attached Washroom with Geyser' },
  { icon: 'desk', label: 'Study / WFH Desk' },
  { icon: 'wardrobe', label: 'Personal Wardrobe' },
];

function build(id: BranchId, rest: Omit<Property, keyof BranchInfo | 'phone' | 'photos' | 'occupancies' | 'foodMenu' | 'cardImage'>): Property {
  const photos = photosFor(id);
  return {
    ...BRANCH_INFO[id],
    ...rest,
    phone: CONTENT[id].phone,
    photos,
    occupancies: occupanciesFor(id),
    foodMenu: foodMenuFor(id),
    cardImage: photos[0].src,
  };
}

export const PROPERTIES: Record<BranchId, Property> = {
  gowlidoddi: build('gowlidoddi', {
    breadcrumbLabel: 'Co-living in Gowlidoddi',
    mapsLink: 'https://maps.app.goo.gl/MAxwq6qDgBYmaPs38',
    mapsEmbed: 'https://maps.google.com/maps?q=17.4260465,78.3246936&z=16&output=embed',
    badges: ['Preferred by working professionals', 'Zero brokerage'],
    roomAmenities: ROOM_AMENITIES,
    services: [
      ...SHARED_SERVICES,
      { icon: 'worktable', label: 'Work Tables' },
      { icon: 'game', label: 'Game Zone' },
      { icon: 'parking', label: 'Two-Wheeler Parking' },
    ],
    nearby: [
      { name: 'Q-City', distance: '5 min' },
      { name: 'Wipro Circle', distance: '5 min' },
      { name: 'Gachibowli' },
      { name: 'Outer Ring Road' },
      { name: 'Supermarkets & cafés on Gowlidoddi Road' },
    ],
    description: [
      'NestLife Gowlidoddi is a fully furnished co-living residence for working professionals, minutes from Q-City and Wipro Circle.',
      'Every stay includes three home-style North & South Indian meals a day, high-speed Wi-Fi, daily housekeeping and a self-cooking kitchen. Pricing is transparent with zero brokerage.',
    ],
  }),
  'financial-district': build('financial-district', {
    breadcrumbLabel: 'Co-living in Financial District',
    mapsLink: 'https://maps.app.goo.gl/aGN8YNHTGeWSMcim8',
    mapsEmbed: 'https://maps.google.com/maps?q=17.4180421,78.3493651&z=16&output=embed',
    badges: ['Preferred by working professionals', 'Zero brokerage'],
    ratingText: '4.9 ★ · 309 reviews',
    roomAmenities: ROOM_AMENITIES,
    services: SHARED_SERVICES,
    nearby: [
      { name: 'WaveRock SEZ', distance: '6 min walk' },
      { name: 'Amazon' },
      { name: 'Microsoft' },
      { name: 'ICICI Towers' },
      { name: 'Infosys & Wipro' },
      { name: 'The Shri Ram Universal School' },
    ],
    description: [
      'NestLife Financial District is a fully furnished co-living residence right behind the WaveRock building in Nanakramguda — a short walk from the offices of Amazon, Microsoft and ICICI.',
      'Every stay includes three home-style meals a day, high-speed Wi-Fi with power backup, daily housekeeping and 24×7 CCTV security. Pricing is transparent with zero brokerage.',
    ],
  }),
};

export const PROPERTY_LIST: Property[] = [PROPERTIES.gowlidoddi, PROPERTIES['financial-district']];

export function startingPrice(p: Property): number {
  return Math.min(...p.occupancies.map((o) => o.price ?? Infinity));
}

export function formatINR(n: number): string {
  return '₹' + n.toLocaleString('en-IN');
}

export const WHATSAPP_ICON_PATH =
  'M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.08 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.04 21.5h-.01a9.43 9.43 0 0 1-4.8-1.31l-.35-.2-3.57.93.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.24-9.43 9.45-9.43a9.4 9.4 0 0 1 6.68 2.77 9.38 9.38 0 0 1 2.76 6.68c0 5.2-4.24 9.43-9.45 9.43zm8.04-17.47A11.3 11.3 0 0 0 12.04.7C5.77.7.67 5.8.67 12.06c0 2 .52 3.96 1.52 5.68L.57 23.7l6.1-1.6a11.33 11.33 0 0 0 5.37 1.37h.01c6.26 0 11.36-5.1 11.37-11.36 0-3.04-1.18-5.89-3.34-8.04z';

export interface ResidentReview {
  id: string;
  name: string;
  role: string;
  company: string;
  branchId: BranchId;
  suiteType: string;
  stayDuration: string;
  rating: number;
  quote: string;
}

export const RESIDENT_REVIEWS: ResidentReview[] = [
  {
    id: 'rev-1',
    name: 'Ananya Deshmukh',
    role: 'SDE II',
    company: 'Amazon Development Centre',
    branchId: 'financial-district',
    suiteType: 'Private Single Suite',
    stayDuration: '14 months',
    rating: 5,
    quote:
      'Before moving here I spent over an hour daily stuck at Gachibowli signals. Now I walk to WaveRock in six minutes, my room is cleaned every morning, and the fibre Wi-Fi never drops during on-call shifts.',
  },
  {
    id: 'rev-2',
    name: 'Karthikeya Reddy',
    role: 'Data Engineer',
    company: 'Microsoft India',
    branchId: 'financial-district',
    suiteType: 'Double Sharing AC',
    stayDuration: '11 months',
    rating: 5,
    quote:
      'Most PGs around Nanakramguda pack beds tightly with no desk space. My double-sharing room here has a dedicated folding workstation, cross-ventilation, and reliable power backup for late US standups.',
  },
  {
    id: 'rev-3',
    name: 'Sneha & Vivek Nair',
    role: 'Product Manager & Tech Lead',
    company: 'Infosys & Capgemini',
    branchId: 'gowlidoddi',
    suiteType: 'Couple Private Suite',
    stayDuration: '9 months',
    rating: 5,
    quote:
      'Finding a genuinely well-maintained couple-friendly co-living near Q-City without brokerage was tough. NestLife gave us transparent pricing, home-style South and North Indian meals, and a self-kitchen.',
  },
  {
    id: 'rev-4',
    name: 'Pranav Kulkarni',
    role: 'Cloud Consultant',
    company: 'Deloitte USI',
    branchId: 'gowlidoddi',
    suiteType: 'Double Sharing AC',
    stayDuration: '8 months',
    rating: 5,
    quote:
      'Shifted from Kondapur to cut my commute to Wipro Circle down to ten minutes. Zero hidden electricity surprises, responsive branch managers on WhatsApp, and peaceful corridors even on weekends.',
  },
  {
    id: 'rev-5',
    name: 'Meghana Rao',
    role: 'UI/UX Designer',
    company: 'ServiceNow',
    branchId: 'financial-district',
    suiteType: 'Double Sharing AC',
    stayDuration: '10 months',
    rating: 5,
    quote:
      'Safety and hygiene were my non-negotiables when moving to Hyderabad. With 24/7 CCTV, biometric entry, geysers, and spotless daily mopping, it genuinely feels like a boutique apartment.',
  },
];
