/**
 * Fixed facts about each branch. Kept free of build-time imports so
 * vite.config.ts (SEO files, link previews) and the app can share one source.
 */
export type BranchId = 'financial-district' | 'gowlidoddi';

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
  | 'worktable'
  | 'tv'
  | 'water'
  | 'fridge'
  | 'gym'
  | 'other';

/** Icons the owner can pick from for an amenity, with the names shown in the admin. */
export const AMENITY_ICON_CHOICES: { id: AmenityIcon; label: string }[] = [
  { id: 'ac', label: 'AC' },
  { id: 'washroom', label: 'Washroom' },
  { id: 'desk', label: 'Desk / lamp' },
  { id: 'wardrobe', label: 'Wardrobe' },
  { id: 'meals', label: 'Meals' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'housekeeping', label: 'Housekeeping' },
  { id: 'laundry', label: 'Washing machine' },
  { id: 'power', label: 'Power backup' },
  { id: 'cctv', label: 'CCTV' },
  { id: 'lift', label: 'Lift' },
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'parking', label: 'Parking' },
  { id: 'game', label: 'Games' },
  { id: 'worktable', label: 'Work table' },
  { id: 'tv', label: 'TV' },
  { id: 'water', label: 'Drinking water' },
  { id: 'fridge', label: 'Fridge' },
  { id: 'gym', label: 'Gym' },
  { id: 'other', label: 'Other (star)' },
];

export interface Amenity {
  icon: AmenityIcon;
  label: string;
}

/** Owner-edited amenities (content/<branch>.yaml). When absent, the built-in lists below are used. */
export interface AmenityOverride {
  room: Amenity[];
  services: Amenity[];
}
export const amenityLists = (b: { roomAmenities: Amenity[]; services: Amenity[] }, c?: { amenities?: AmenityOverride }): AmenityOverride => ({
  room: c?.amenities?.room ?? b.roomAmenities,
  services: c?.amenities?.services ?? b.services,
});

export interface NearbyPlace {
  name: string;
  distance?: string;
}

export interface BranchInfo {
  id: BranchId;
  slug: string;
  name: string;
  locality: string;
  audience: string;
  address: string;
  /** Postal address parts, for structured data. */
  area: string;
  postalCode: string;
  lat: number;
  lng: number;
  breadcrumbLabel: string;
  mapsLink: string;
  mapsEmbed: string;
  badges: string[];
  ratingText?: string;
  rating?: { value: number; count: number };
  roomAmenities: Amenity[];
  services: Amenity[];
  nearby: NearbyPlace[];
  description: string[];
}

export const ROOM_AMENITIES: Amenity[] = [
  { icon: 'ac', label: 'AC & Non-AC Rooms' },
  { icon: 'washroom', label: 'Attached Washroom with Geyser' },
  { icon: 'desk', label: 'Study / WFH Desk' },
  { icon: 'wardrobe', label: 'Personal Wardrobe' },
];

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

export const BRANCH_INFO: Record<BranchId, BranchInfo> = {
  gowlidoddi: {
    id: 'gowlidoddi',
    slug: 'gowlidoddi',
    name: 'NestLife Gowlidoddi',
    locality: 'Gowlidoddi',
    audience: 'Men & Women',
    address: 'Plot No. 62, Padmasree Gardens, Gowlidoddi, Near Q-City & Wipro Circle Road, Hyderabad 500032',
    area: 'Gowlidoddi, Hyderabad',
    postalCode: '500032',
    lat: 17.4260465,
    lng: 78.3246936,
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
  },
  'financial-district': {
    id: 'financial-district',
    slug: 'financial-district',
    name: 'NestLife Financial District',
    locality: 'Financial District',
    audience: 'Men & Women',
    address:
      'Plot No. 22, Road No. 2A, Sai Signature Lane, behind WaveRock Building, Financial District, Nanakramguda, Hyderabad 500032',
    area: 'Nanakramguda, Hyderabad',
    postalCode: '500032',
    lat: 17.4180421,
    lng: 78.3493651,
    breadcrumbLabel: 'Co-living in Financial District',
    mapsLink: 'https://maps.app.goo.gl/aGN8YNHTGeWSMcim8',
    mapsEmbed: 'https://maps.google.com/maps?q=17.4180421,78.3493651&z=16&output=embed',
    badges: ['Preferred by working professionals', 'Zero brokerage'],
    ratingText: '4.9 ★ · 309 reviews',
    rating: { value: 4.9, count: 309 },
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
  },
};
