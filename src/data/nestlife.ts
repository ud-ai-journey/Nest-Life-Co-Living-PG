export type BranchId = 'financial-district' | 'gowlidoddi';

export type GalleryCategory = 'all' | 'suites' | 'triple' | 'architecture';

export interface CuratedPhoto {
  id: string;
  src: string;
  title: string;
  subtitle: string;
  category: Exclude<GalleryCategory, 'all'>;
  branch: BranchId | 'both';
  orientation: 'portrait' | 'landscape';
}

export interface BranchInfo {
  id: BranchId;
  kicker: string;
  name: string;
  shortName: string;
  address: string;
  defaultWhatsapp: string;
  ratingText: string;
  highlights: string[];
  pricingSummary: string;
  mapsLink: string;
  mapsEmbed: string;
  previewImage: string;
  previewCaption: string;
  landmarkLine: string;
  commuteHighlight: string;
  microQuote: { text: string; author: string };
}

export interface TariffPlan {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  priceRange: string;
  gowlidoddiPriceRange?: string;
  subNote?: string;
  image: string;
  imageAlt: string;
  features: string[];
  featured?: boolean;
  sharingValue: string;
  defaultBranch: BranchId;
}

export const CURATED_PHOTOS: CuratedPhoto[] = [
  {
    id: 'double-wfh',
    src: '/images/suite-double-wfh.jpg',
    title: 'Sunlit Double-Sharing Suite',
    subtitle: 'Twin hardwood beds, dedicated WFH laptop desk, wardrobe & dual-aspect greenery views',
    category: 'suites',
    branch: 'both',
    orientation: 'portrait',
  },
  {
    id: 'triple-desk',
    src: '/images/suite-triple-desk.jpg',
    title: 'Executive Triple Suite with Study Desk',
    subtitle: 'Wall-mounted folding workstation, blackout drapery & polished vitrified flooring',
    category: 'triple',
    branch: 'both',
    orientation: 'portrait',
  },
  {
    id: 'corridor-led',
    src: '/images/corridor-led.jpg',
    title: 'Recessed LED Residence Corridor',
    subtitle: 'Full-height marble wall cladding, linear architectural ceiling lighting & solid timber doors',
    category: 'architecture',
    branch: 'financial-district',
    orientation: 'portrait',
  },
  {
    id: 'triple-plum',
    src: '/images/suite-triple-plum.jpg',
    title: 'Triple Suite in Deep Plum',
    subtitle: 'Cross-ventilated corner windows, solid teak-finish bedframes & individual power outlets',
    category: 'triple',
    branch: 'both',
    orientation: 'portrait',
  },
  {
    id: 'triple-ochre',
    src: '/images/suite-triple-ochre.jpg',
    title: 'Triple Suite in Warm Ochre',
    subtitle: 'Ergonomic spacing, individual bedside sockets & daily housekeeping finish',
    category: 'triple',
    branch: 'both',
    orientation: 'portrait',
  },
  {
    id: 'residence-collage',
    src: '/images/residence-collage.png',
    title: 'Private Suites & Balcony Promenade',
    subtitle: 'Couple-friendly private bedrooms, steel wardrobes & daylight-lit balcony corridor',
    category: 'suites',
    branch: 'gowlidoddi',
    orientation: 'landscape',
  },
];

export const BRANCHES: Record<BranchId, BranchInfo> = {
  'financial-district': {
    id: 'financial-district',
    kicker: 'Branch 01 · Flagship Residence',
    name: 'NestLife Co-Living — Financial District',
    shortName: 'Financial District (Nanakramguda)',
    address:
      'Plot No. 22, Road No. 2A, Sai Signature Lane, behind WaveRock Building, Financial District, Nanakramguda, Hyderabad 500032',
    defaultWhatsapp: '917989405059',
    ratingText: '4.9 ★ · 309 Resident Reviews',
    highlights: [
      'Behind WaveRock Building & near The Shri Ram Universal School',
      'Minutes from Amazon, Microsoft, Infosys, Wipro & ICICI Towers',
      'Single (₹24k–₹26k), Double (₹14k–₹16k) & Triple (₹8k–₹10k)',
    ],
    pricingSummary: '₹8,000 – ₹26,000 / mo',
    mapsLink:
      'https://www.google.com/maps/search/?api=1&query=NestLife+Co-living+PG+Men+%26+Women+Plot+no+22+Sai+Signature+Lane+Nanakramguda+Hyderabad',
    mapsEmbed:
      'https://maps.google.com/maps?q=Plot%20no%2022%2C%20Sai%20Signature%20Lane%2C%20behind%20waverock%20building%2C%20Financial%20District%2C%20Nanakramguda%2C%20Hyderabad&t=&z=15&ie=UTF8&iwloc=&output=embed',
    previewImage: '/images/suite-double-wfh.jpg',
    previewCaption: 'Financial District Flagship · Sunlit WFH Suites & Marble Corridors',
    landmarkLine: 'Behind WaveRock SEZ · Nanakramguda',
    commuteHighlight: '6 min walk to WaveRock SEZ',
    microQuote: {
      text: 'Walk to WaveRock in 6 mins, room cleaned every morning & zero Wi-Fi drops.',
      author: 'Ananya D. · Amazon SDE II',
    },
  },
  gowlidoddi: {
    id: 'gowlidoddi',
    kicker: 'Branch 02 · Gowlidoddi Hub',
    name: 'NestLife Co-Living — Gowlidoddi',
    shortName: 'Gowlidoddi Residence',
    address:
      'Plot No. 62, Padmasree Gardens, Gowlidoddi, Near Q-City & Wipro Circle Road, Hyderabad 500032',
    defaultWhatsapp: '918341905059',
    ratingText: 'Men, Women & Co-Living',
    highlights: [
      'Rapid access to Q-City, Wipro Circle, Gachibowli & Outer Ring Road',
      'Walkable to supermarkets, cafés & transit along Gowlidoddi Road',
      'Shared residences with all 3 daily meals included (from ₹11,000/mo)',
    ],
    pricingSummary: 'From ₹11,000 / mo',
    mapsLink:
      'https://www.google.com/maps/search/?api=1&query=NestLife+Coliving+Gowlidoddi+Hyderabad',
    mapsEmbed:
      'https://maps.google.com/maps?q=Gowlidoddy%2C%20Hyderabad%2C%20Telangana&t=&z=15&ie=UTF8&iwloc=&output=embed',
    previewImage: '/images/residence-collage.png',
    previewCaption: 'Gowlidoddi Residence · Private Suites & Balcony Promenade',
    landmarkLine: 'Plot 62, Padmasree Gardens · Near Q-City',
    commuteHighlight: '5 min to Q-City & Wipro Circle',
    microQuote: {
      text: 'Transparent pricing, home-style meals, and a self-kitchen near Q-City.',
      author: 'Sneha & Vivek · Infosys & Capgemini',
    },
  },
};

export const TARIFF_PLANS: TariffPlan[] = [
  {
    id: 'triple',
    kicker: '01. Smart Value',
    title: 'Triple Sharing',
    subtitle: 'Financial District · AC & Non-AC Options',
    priceRange: '₹8,000 – ₹10,000',
    gowlidoddiPriceRange: 'From ₹11,000',
    image: '/images/suite-triple-desk.jpg',
    imageAlt: 'Triple-sharing suite with folding study desk and blackout curtains',
    features: [
      'Individual hardwood bed, mattress & personal storage',
      'Attached washroom with geyser & daily sanitization',
      '3 daily meals, fibre Wi-Fi & daily housekeeping',
    ],
    sharingValue: 'Triple Sharing',
    defaultBranch: 'financial-district',
  },
  {
    id: 'double',
    kicker: '02. Most Popular for IT Pros',
    title: 'Double Sharing',
    subtitle: 'Financial District & Gowlidoddi',
    priceRange: '₹14,000 – ₹16,000',
    gowlidoddiPriceRange: 'From ₹11,000',
    subNote: 'Gowlidoddi shared options from ₹11,000/mo',
    image: '/images/suite-double-wfh.jpg',
    imageAlt: 'Sunlit double-sharing suite with WFH workstation and garden view',
    features: [
      'Spacious twin layout with wall-mounted WFH study desk',
      'AC or Non-AC configuration with attached bathroom',
      '3 daily meals, self-cooking kitchen & laundry access',
    ],
    featured: true,
    sharingValue: 'Double Sharing',
    defaultBranch: 'financial-district',
  },
  {
    id: 'single',
    kicker: '03. Complete Privacy',
    title: 'Private Single Suite',
    subtitle: 'Ideal for Tech Leads & Couples',
    priceRange: '₹24,000 – ₹26,000',
    gowlidoddiPriceRange: '₹24,000 – ₹26,000',
    image: '/images/corridor-led.jpg',
    imageAlt: 'Private suite wing with recessed LED lighting and solid timber doors',
    features: [
      'Private furnished room with split air-conditioning',
      'Quiet acoustic privacy for late US/EU standups',
      'Daily cleaning, 3 meals & covered two-wheeler parking',
    ],
    sharingValue: 'Single / Private Room',
    defaultBranch: 'financial-district',
  },
];

export const AMENITIES = [
  {
    index: '01',
    title: 'Steps from WaveRock & Q-City',
    description:
      'Positioned behind WaveRock SEZ in Financial District and near Wipro Circle in Gowlidoddi for effortless commutes.',
  },
  {
    index: '02',
    title: 'Fibre Wi-Fi & Power Backup',
    description:
      'High-speed broadband connectivity paired with full DG power backup so calls and deployments stay uninterrupted.',
  },
  {
    index: '03',
    title: '3 Daily Meals + Self-Kitchen',
    description:
      'Fresh North & South Indian meals prepared three times daily, plus a clean self-cooking kitchenette.',
  },
  {
    index: '04',
    title: 'Daily Housekeeping & 24×7 CCTV',
    description:
      'Room cleaning, attached washrooms with geysers, washing machines, elevator access, and round-the-clock security.',
  },
];

export interface ResidentReview {
  id: string;
  name: string;
  role: string;
  company: string;
  branchId: BranchId;
  branchLabel: string;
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
    branchLabel: 'Financial District',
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
    branchLabel: 'Financial District',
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
    branchLabel: 'Gowlidoddi',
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
    branchLabel: 'Gowlidoddi',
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
    branchLabel: 'Financial District',
    suiteType: 'Triple Sharing AC',
    stayDuration: '10 months',
    rating: 5,
    quote:
      'Safety and hygiene were my non-negotiables when moving to Hyderabad. With 24/7 CCTV, biometric entry, geysers, and spotless daily mopping, it genuinely feels like a boutique apartment.',
  },
];

