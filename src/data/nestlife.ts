export type BranchId = 'financial-district' | 'gowlidoddi';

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

const PHOTOS = {
  doubleWfh: {
    src: '/images/suite-double-wfh.jpg',
    alt: 'Double-sharing room with twin beds, study desk and wardrobe',
    caption: 'Double sharing room with WFH desk',
    category: 'Rooms',
  },
  tripleDesk: {
    src: '/images/suite-triple-desk.jpg',
    alt: 'Triple-sharing room with folding study desk and blackout curtains',
    caption: 'Triple sharing room with study desk',
    category: 'Rooms',
  },
  triplePlum: {
    src: '/images/suite-triple-plum.jpg',
    alt: 'Triple-sharing room with corner windows and individual power outlets',
    caption: 'Triple sharing room',
    category: 'Rooms',
  },
  tripleOchre: {
    src: '/images/suite-triple-ochre.jpg',
    alt: 'Triple-sharing room with bedside sockets',
    caption: 'Triple sharing room',
    category: 'Rooms',
  },
  corridor: {
    src: '/images/corridor-led.jpg',
    alt: 'Residence corridor with marble walls and LED lighting',
    caption: 'Private room wing corridor',
    category: 'Common areas',
  },
  collage: {
    src: '/images/residence-collage.jpg',
    alt: 'Private rooms, steel wardrobes and balcony corridor at Gowlidoddi',
    caption: 'Private rooms & balcony corridor',
    category: 'Rooms',
  },
  dining: {
    src: '/images/dining-hall-led.jpg',
    alt: 'Dining hall with LED ceiling, dining tables and open kitchen counter',
    caption: 'Dining hall',
    category: 'Common areas',
  },
} satisfies Record<string, Photo>;

const fd = (file: string, caption: string, alt: string, category: Photo['category'] = 'Rooms'): Photo => ({
  src: `/images/fd/${file}.jpg`,
  alt,
  caption,
  category,
});

const FD_PHOTOS = {
  double1: fd('double-room-grey-wardrobe', 'Double sharing room', 'Double sharing room with wooden bed and steel wardrobe'),
  double2: fd('double-room-geometric', 'Double sharing room', 'Double sharing room with twin mattresses and wardrobe'),
  double3: fd('double-room-ac', 'Double sharing room with AC', 'Air-conditioned double sharing room'),
  double4: fd('double-room-blue-wall', 'Double sharing room', 'Double sharing room with accent wall'),
  double5: fd('double-room-yellow', 'Double sharing room', 'Double sharing room with wardrobe'),
  double6: fd('double-room-ceiling', 'Double sharing room', 'Double sharing room with false ceiling and attached washroom'),
  single1: fd('single-room-yellow', 'Double sharing room', 'Double sharing room with twin beds and wardrobe'),
  single2: fd('single-room-ac', 'Single room with AC', 'Air-conditioned private single room'),
  lobby: fd('reception-lobby', 'Reception & lobby', 'Reception lobby with granite flooring', 'Common areas'),
  view: fd('view-waverock', 'View towards WaveRock', 'View of the WaveRock and Accenture campus from the residence', 'Common areas'),
  lift: fd('lift-lobby', 'Lift lobby', 'Lift lobby with marble cladding', 'Common areas'),
  corridor: fd('corridor', 'Corridor', 'Residence corridor with granite flooring', 'Common areas'),
  dining: fd('dining-hall', 'Dining hall', 'Dining hall with tables and refrigerators', 'Common areas'),
  laundry: fd('laundry', 'Laundry area', 'Laundry area with washing machines', 'Common areas'),
  exterior: fd('building-exterior', 'Building', 'NestLife Financial District building exterior', 'Common areas'),
};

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

export const PROPERTIES: Record<BranchId, Property> = {
  gowlidoddi: {
    id: 'gowlidoddi',
    slug: 'gowlidoddi',
    name: 'NestLife Gowlidoddi',
    locality: 'Gowlidoddi',
    breadcrumbLabel: 'Co-living in Gowlidoddi',
    audience: 'Men & Women',
    address:
      'Plot No. 62, Padmasree Gardens, Gowlidoddi, Near Q-City & Wipro Circle Road, Hyderabad 500032',
    phone: '8341905059',
    mapsLink: 'https://www.google.com/maps/search/?api=1&query=NestLife+Coliving+Gowlidoddi+Hyderabad',
    mapsEmbed:
      'https://maps.google.com/maps?q=Gowlidoddy%2C%20Hyderabad%2C%20Telangana&t=&z=15&ie=UTF8&iwloc=&output=embed',
    badges: ['Preferred by working professionals', 'Zero brokerage'],
    photos: [
      PHOTOS.tripleDesk,
      PHOTOS.collage,
      PHOTOS.doubleWfh,
      PHOTOS.corridor,
      PHOTOS.triplePlum,
      PHOTOS.tripleOchre,
      PHOTOS.dining,
    ],
    occupancies: [
      {
        id: 'single',
        beds: 1,
        label: 'Single Occupancy',
        price: 25000,
        note: 'Couple-friendly private room',
        photos: [PHOTOS.collage],
        features: ['Private furnished room', 'Split AC', 'Attached washroom', '3 daily meals'],
      },
      {
        id: 'double',
        beds: 2,
        label: 'Double Occupancy',
        price: 13000,
        photos: [PHOTOS.doubleWfh],
        features: ['Twin beds with study desk', 'AC / Non-AC', 'Attached washroom', '3 daily meals'],
      },
      {
        id: 'triple',
        beds: 3,
        label: 'Triple Occupancy',
        price: 10000,
        photos: [PHOTOS.tripleDesk, PHOTOS.triplePlum, PHOTOS.tripleOchre],
        features: ['Individual bed & storage', 'AC / Non-AC', 'Attached washroom', '3 daily meals'],
      },
    ],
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
    foodMenu: {
      timings: {
        breakfast: '7:30 – 9:00 AM',
        lunch: '12:30 – 2:00 PM',
        dinner: '7:30 – 9:00 PM',
      },
      days: [
        {
          day: 'Mon',
          breakfast: ['Idly', 'Sambar', '2 Chutneys'],
          lunch: ['White Rice', 'Aakukura Pappu', 'Veg Fry', 'Sambar', 'Curd'],
          dinner: ['Roti', 'Rice', 'Boiled Egg', 'Veg Curry', 'Sambar', 'Curd'],
        },
        {
          day: 'Tue',
          breakfast: ['Carrot Idly & Punugulu', '2 Chutneys'],
          lunch: ['White Rice', 'Tomato Pappu', 'Rasam', 'Veg Fry', 'Curd'],
          dinner: ['Roti', 'Rice', 'Egg Burji', 'Mushroom Curry', 'Sambar', 'Curd'],
        },
        {
          day: 'Wed',
          breakfast: ['Dosa & Upma', '2 Chutneys'],
          lunch: ['White Rice', 'Flavoured Rice', 'Pachi Pulusu', 'Veg Fry', 'Curd'],
          dinner: [
            'Jeera Rice',
            'Chicken Curry / Gongura Chicken / Chicken Fry',
            'Palak Paneer / Matar Paneer Curry',
            'Raitha',
          ],
        },
        {
          day: 'Thu',
          breakfast: ['Chapathi', 'Green Peas Kurma'],
          lunch: ['White Rice', 'Sambar', 'Veg Fry', 'Chutney', 'Curd'],
          dinner: ['Roti', 'Veg Curry', 'Flavoured Rice', 'White Rice', 'Tomato Egg Curry', 'Fryums', 'Curd'],
        },
        {
          day: 'Fri',
          breakfast: ['Uthappa / Set Dosa', '2 Chutneys'],
          lunch: ['White Rice', 'Dosakay Pappu', 'Veg Fry', 'Majjiga Pulusu'],
          dinner: ['Chicken Fried Rice', 'Paneer Fried Rice', 'Veg Manchurian', 'Raitha'],
        },
        {
          day: 'Sat',
          breakfast: ['Poori & Uggani', 'Aloo Curry', 'Podi'],
          lunch: ['White Rice', 'Flavoured Rice', 'Pappu', 'Rasam', 'Veg Pakoda', 'Chutney', 'Curd'],
          dinner: ['Aloo Parota', 'Chutney', 'Sweet', 'Curd'],
        },
        {
          day: 'Sun',
          breakfast: ['Tomato Bath & Poha', 'Chutney', 'Podi'],
          lunch: ['Chicken Biryani', 'Veg Biryani', 'Kurma', 'Raitha'],
          dinner: ['Veg Macaroni Pasta', 'Ketchup', 'Flavoured Rice', 'Pickle', 'Sweet', 'Curd'],
        },
      ],
    },
    cardImage: '/images/suite-triple-desk.jpg',
  },
  'financial-district': {
    id: 'financial-district',
    slug: 'financial-district',
    name: 'NestLife Financial District',
    locality: 'Financial District',
    breadcrumbLabel: 'Co-living in Financial District',
    audience: 'Men & Women',
    address:
      'Plot No. 22, Road No. 2A, Sai Signature Lane, behind WaveRock Building, Financial District, Nanakramguda, Hyderabad 500032',
    phone: '7989405059',
    mapsLink:
      'https://www.google.com/maps/search/?api=1&query=NestLife+Co-living+PG+Men+%26+Women+Plot+no+22+Sai+Signature+Lane+Nanakramguda+Hyderabad',
    mapsEmbed:
      'https://maps.google.com/maps?q=Plot%20no%2022%2C%20Sai%20Signature%20Lane%2C%20behind%20waverock%20building%2C%20Financial%20District%2C%20Nanakramguda%2C%20Hyderabad&t=&z=15&ie=UTF8&iwloc=&output=embed',
    badges: ['Preferred by working professionals', 'Zero brokerage'],
    ratingText: '4.9 ★ · 309 reviews',
    photos: [
      FD_PHOTOS.single1,
      FD_PHOTOS.lobby,
      FD_PHOTOS.double2,
      FD_PHOTOS.view,
      FD_PHOTOS.double1,
      FD_PHOTOS.double3,
      FD_PHOTOS.lift,
      FD_PHOTOS.double5,
      FD_PHOTOS.corridor,
      FD_PHOTOS.dining,
      FD_PHOTOS.laundry,
      FD_PHOTOS.exterior,
    ],
    occupancies: [
      {
        id: 'single',
        beds: 1,
        label: 'Single Occupancy',
        price: 25000,
        note: 'Ideal for tech leads & couples',
        photos: [FD_PHOTOS.single2],
        features: ['Private furnished room', 'Split AC', 'Two-wheeler parking', '3 daily meals'],
      },
      {
        id: 'double',
        beds: 2,
        label: 'Double Occupancy',
        price: 13000,
        note: 'Most popular',
        photos: [
          FD_PHOTOS.single1,
          FD_PHOTOS.double5,
          FD_PHOTOS.double2,
          FD_PHOTOS.double1,
          FD_PHOTOS.double3,
          FD_PHOTOS.double4,
          FD_PHOTOS.double6,
        ],
        features: ['Twin beds & wardrobe', 'AC / Non-AC', 'Attached washroom', '3 daily meals'],
      },
      // Triple sharing is not offered at Nanakramguda.
    ],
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
    cardImage: '/images/fd/single-room-yellow.jpg',
  },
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
    suiteType: 'Triple Sharing AC',
    stayDuration: '10 months',
    rating: 5,
    quote:
      'Safety and hygiene were my non-negotiables when moving to Hyderabad. With 24/7 CCTV, biometric entry, geysers, and spotless daily mopping, it genuinely feels like a boutique apartment.',
  },
];
