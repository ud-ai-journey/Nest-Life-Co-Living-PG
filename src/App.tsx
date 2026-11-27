import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BedDouble,
  CalendarCheck,
  Check,
  ChevronRight,
  Compass,
  Expand,
  Images,
  MapPin,
  Phone,
  Star,
} from 'lucide-react';
import {
  AMENITIES,
  BRANCHES,
  CURATED_PHOTOS,
  TARIFF_PLANS,
  type BranchId,
  type GalleryCategory,
} from './data/nestlife';
import { ResilientImage } from './components/ResilientImage';
import { Lightbox } from './components/Lightbox';
import { ResidentTestimonials } from './components/ResidentTestimonials';
import { ConciergeBookingForm } from './components/ConciergeBookingForm';
import { NestLifeLogo } from './components/NestLifeLogo';
import { Reveal } from './components/Reveal';

const GALLERY_FILTERS: { id: GalleryCategory; label: string; mobileLabel: string }[] = [
  { id: 'all', label: 'All Curated (6)', mobileLabel: 'All (6)' },
  { id: 'suites', label: 'Double & Private', mobileLabel: 'Double' },
  { id: 'triple', label: 'Triple Suites', mobileLabel: 'Triple' },
  { id: 'architecture', label: 'Corridors', mobileLabel: 'Corridors' },
];

const HERO_PREVIEW_ITEMS: { id: string; tabLabel: string }[] = [
  { id: 'double-wfh', tabLabel: 'Double Suite' },
  { id: 'triple-desk', tabLabel: 'Study Desk' },
  { id: 'corridor-led', tabLabel: 'LED Corridor' },
];

type MobileDockSection = 'rooms' | 'gallery' | 'reviews' | 'book';

export default function App() {
  const [selectedBranch, setSelectedBranch] = useState<BranchId>('financial-district');
  const [mobileBranchTab, setMobileBranchTab] = useState<BranchId>('financial-district');
  const [mobilePlanIdx, setMobilePlanIdx] = useState<number>(1);
  const [mobileHeroIdx, setMobileHeroIdx] = useState<number>(0);
  const [isMobileMapInteractive, setIsMobileMapInteractive] = useState<boolean>(false);
  const [activeDockSection, setActiveDockSection] = useState<MobileDockSection>('rooms');
  const [galleryFilter, setGalleryFilter] = useState<GalleryCategory>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const [whatsappTarget, setWhatsappTarget] = useState<string>(
    BRANCHES['financial-district'].defaultWhatsapp
  );
  const [sharing, setSharing] = useState('Double Sharing');

  const bookSectionRef = useRef<HTMLElement>(null);
  const gallerySectionRef = useRef<HTMLElement>(null);

  const filteredPhotos = useMemo(() => {
    if (galleryFilter === 'all') return CURATED_PHOTOS;
    return CURATED_PHOTOS.filter((photo) => photo.category === galleryFilter);
  }, [galleryFilter]);

  const heroPreviewFrames = useMemo(
    () =>
      HERO_PREVIEW_ITEMS.map((item) => {
        const photo = CURATED_PHOTOS.find((p) => p.id === item.id);
        return photo ? { ...photo, tabLabel: item.tabLabel } : null;
      }).filter((p): p is NonNullable<typeof p> => Boolean(p)),
    []
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    const sectionIds: MobileDockSection[] = ['rooms', 'gallery', 'reviews', 'book'];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id as MobileDockSection;
            if (sectionIds.includes(id)) {
              setActiveDockSection(id);
            }
          }
        }
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0.05 }
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const handleBranchSelect = (branchId: BranchId, scrollToBooking = false) => {
    setSelectedBranch(branchId);
    setMobileBranchTab(branchId);
    setWhatsappTarget(BRANCHES[branchId].defaultWhatsapp);
    if (scrollToBooking) {
      bookSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handlePlanSelect = (branchId: BranchId, sharingOption: string) => {
    setSelectedBranch(branchId);
    setWhatsappTarget(BRANCHES[branchId].defaultWhatsapp);
    setSharing(sharingOption);
    bookSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOpenGalleryLightbox = (photoId: string) => {
    const idx = filteredPhotos.findIndex((p) => p.id === photoId);
    if (idx >= 0) {
      setLightboxIndex(idx);
      return;
    }
    setGalleryFilter('all');
    const allIdx = CURATED_PHOTOS.findIndex((p) => p.id === photoId);
    setLightboxIndex(allIdx >= 0 ? allIdx : 0);
  };

  const handleStepLightbox = (delta: number) => {
    setLightboxIndex((prev) => {
      if (prev === null || filteredPhotos.length === 0) return null;
      return (prev + delta + filteredPhotos.length) % filteredPhotos.length;
    });
  };

  const activeMobilePlan = TARIFF_PLANS[mobilePlanIdx] ?? TARIFF_PLANS[1];
  const activeMobileBranch = BRANCHES[mobileBranchTab];
  const activeHeroPhoto = heroPreviewFrames[mobileHeroIdx] ?? heroPreviewFrames[0];

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-alabaster text-slate-800 pb-[52px] md:pb-0">
      {/* Top Bar Contract: compact 52px on mobile, 64px on desktop */}
      <header className="sticky top-0 z-50 bg-alabaster/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[52px] sm:h-16 flex items-center justify-between gap-2 sm:gap-8">
          <a
            href="#"
            className="inline-flex items-center gap-2 sm:gap-2.5 font-display font-extrabold text-[15px] sm:text-lg tracking-tight text-midnight whitespace-nowrap min-w-0"
          >
            <NestLifeLogo className="w-7 h-7 sm:w-9 sm:h-9 shrink-0" />
            <span className="truncate">NestLife Co-Living</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#rooms"
              className="hover:text-midnight hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Suites &amp; Tariffs
            </a>
            <a
              href="#branches"
              className="hover:text-midnight hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Locations
            </a>
            <a
              href="#gallery"
              className="hover:text-midnight hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Gallery
            </a>
            <a
              href="#reviews"
              className="hover:text-midnight hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Reviews
            </a>
            <a
              href="#amenities"
              className="hover:text-midnight hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Amenities
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <a
              href="tel:+918341905059"
              className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-midnight text-xs font-semibold whitespace-nowrap shrink-0"
            >
              <Phone className="w-3.5 h-3.5 text-nest-green-dark" aria-hidden="true" />
              <span>Call Desk</span>
            </a>
            <a
              href="#book"
              className="hidden md:inline-flex px-4 py-2 rounded-lg bg-midnight hover:bg-nest-navy text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Book Private Tour
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-4 pb-8 sm:pt-8 sm:pb-14 lg:pt-12 lg:pb-16 overflow-x-clip">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-6 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 min-w-0 flex flex-col justify-center space-y-4 sm:space-y-6">
            {/* Mobile-First Visual Showcase at top of mobile hero for immediate immersion */}
            {activeHeroPhoto && (
              <div className="lg:hidden space-y-2">
                <button
                  type="button"
                  onClick={() => handleOpenGalleryLightbox(activeHeroPhoto.id)}
                  className="w-full rounded-2xl overflow-hidden border border-slate-200 relative text-left aspect-[16/10] bg-slate-100 block"
                >
                  <ResilientImage
                    key={activeHeroPhoto.id}
                    src={activeHeroPhoto.src}
                    alt={activeHeroPhoto.title}
                    loading="eager"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2 text-white">
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] text-slate-200 tabular-nums">
                        0{mobileHeroIdx + 1} / 0{heroPreviewFrames.length} · Verified Interior
                      </p>
                      <p className="font-display font-bold text-sm mt-0.5 truncate">
                        {activeHeroPhoto.title}
                      </p>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center shrink-0">
                      <Expand className="w-3.5 h-3.5 text-white" aria-hidden="true" />
                    </span>
                  </div>
                </button>

                <div
                  className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-200/70"
                  role="tablist"
                  aria-label="Preview residence spaces"
                >
                  {heroPreviewFrames.map((frame, idx) => {
                    const isSelected = mobileHeroIdx === idx;
                    return (
                      <button
                        key={frame.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setMobileHeroIdx(idx)}
                        className={`min-h-[36px] px-2 py-1.5 rounded-lg text-[11px] font-semibold transition-colors whitespace-nowrap truncate ${
                          isSelected
                            ? 'bg-white text-midnight shadow-sm'
                            : 'text-slate-600 hover:text-midnight'
                        }`}
                      >
                        {frame.tabLabel}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <p className="text-[11px] sm:text-xs font-medium text-slate-500 tracking-wide">
              <span className="font-semibold text-midnight tabular-nums">4.9 ★</span> ·{' '}
              <span className="tabular-nums">309+</span> residents · Zero brokerage
            </p>

            <h1 className="font-display font-extrabold text-[clamp(1.78rem,4vw,3.35rem)] text-midnight leading-[1.08] tracking-tight text-balance">
              A city for your ambition.{' '}
              <span className="text-nest-navy">A home for your heart.</span>
            </h1>

            <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-prose">
              Walk to WaveRock &amp; Q-City from{' '}
              <strong className="font-semibold text-midnight">Financial District</strong> &amp;{' '}
              <strong className="font-semibold text-midnight">Gowlidoddi</strong>—with 3 homely
              meals, sunlit work desks, and zero brokerage.
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-0.5">
              <a
                href="#book"
                className="min-h-[48px] px-6 py-3.5 rounded-xl bg-midnight hover:bg-nest-navy text-white font-semibold text-sm inline-flex items-center justify-center transition-colors whitespace-nowrap shrink-0"
              >
                Reserve Your Suite on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => gallerySectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="hidden sm:inline-flex min-h-[48px] px-5 py-3.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-midnight font-semibold text-sm items-center justify-center transition-colors whitespace-nowrap shrink-0"
              >
                Explore Curated Gallery
              </button>
            </div>

            {/* Mobile: clean single-container list rows; Desktop: 2-column quick cards */}
            <div className="sm:hidden rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100 overflow-hidden">
              {Object.values(BRANCHES).map((branch) => (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => handleBranchSelect(branch.id, true)}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left active:bg-slate-50 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="font-display font-bold text-sm text-midnight truncate">
                      {branch.id === 'financial-district' ? 'Financial District' : 'Gowlidoddi'}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {branch.id === 'financial-district'
                        ? 'Behind WaveRock SEZ'
                        : 'Near Q-City & Wipro Circle'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-xs font-semibold text-nest-green-dark tabular-nums">
                      {branch.id === 'financial-district' ? '₹8k–₹26k' : 'From ₹11k'}
                    </span>
                    <ChevronRight className="w-4 h-4 text-slate-400" aria-hidden="true" />
                  </div>
                </button>
              ))}
            </div>

            <div className="hidden sm:grid pt-5 border-t border-slate-200 grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleBranchSelect('financial-district', true)}
                className="group text-left min-h-[76px] p-4 rounded-2xl bg-white border border-slate-200 hover:border-midnight transition-colors"
              >
                <div className="flex items-center justify-between gap-1.5 text-xs">
                  <span className="font-semibold text-nest-navy">Flagship</span>
                  <span className="font-mono font-semibold text-nest-green-dark tabular-nums">
                    ₹8k–₹26k
                  </span>
                </div>
                <p className="font-display font-bold text-sm text-midnight mt-1.5 group-hover:underline">
                  Financial District
                </p>
                <p className="text-xs text-slate-500 truncate mt-0.5">Behind WaveRock SEZ</p>
              </button>

              <button
                type="button"
                onClick={() => handleBranchSelect('gowlidoddi', true)}
                className="group text-left min-h-[76px] p-4 rounded-2xl bg-white border border-slate-200 hover:border-midnight transition-colors"
              >
                <div className="flex items-center justify-between gap-1.5 text-xs">
                  <span className="font-semibold text-nest-green-dark">Branch 02</span>
                  <span className="font-mono font-semibold text-nest-green-dark tabular-nums">
                    From ₹11k
                  </span>
                </div>
                <p className="font-display font-bold text-sm text-midnight mt-1.5 group-hover:underline">
                  Gowlidoddi
                </p>
                <p className="text-xs text-slate-500 truncate mt-0.5">Near Q-City &amp; Wipro</p>
              </button>
            </div>
          </div>

          {/* Desktop Architectural 3-Frame Showcase */}
          <div className="hidden lg:grid lg:col-span-7 min-w-0 grid-cols-12 gap-4 min-h-[520px]">
            <button
              type="button"
              onClick={() => handleOpenGalleryLightbox('double-wfh')}
              className="col-span-8 rounded-2xl overflow-hidden border border-slate-200 relative group text-left h-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-midnight"
            >
              <ResilientImage
                src="/images/suite-double-wfh.jpg"
                alt="Sunlit Double-Sharing Suite with WFH desk and greenery view"
                loading="eager"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between text-white gap-4">
                <div>
                  <p className="text-xs font-medium text-slate-200">
                    Double Sharing · WFH Workstation
                  </p>
                  <p className="font-display font-bold text-lg mt-0.5">
                    Sunlit Corner Residence Suite
                  </p>
                </div>
                <span className="w-9 h-9 rounded-full bg-white/15 backdrop-blur-md flex items-center justify-center shrink-0">
                  <Expand className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
            </button>

            <div className="col-span-4 grid grid-rows-2 gap-4 h-full">
              <button
                type="button"
                onClick={() => handleOpenGalleryLightbox('triple-desk')}
                className="rounded-2xl overflow-hidden border border-slate-200 relative group cursor-zoom-in focus-visible:outline-2 focus-visible:outline-midnight"
              >
                <ResilientImage
                  src="/images/suite-triple-desk.jpg"
                  alt="Triple-Sharing Suite with folding study desk"
                  loading="eager"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3.5">
                  <span className="text-xs font-semibold text-white">Triple Study Suite</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleOpenGalleryLightbox('corridor-led')}
                className="rounded-2xl overflow-hidden border border-slate-200 relative group cursor-zoom-in focus-visible:outline-2 focus-visible:outline-midnight"
              >
                <ResilientImage
                  src="/images/corridor-led.jpg"
                  alt="Recessed LED linear-lit marble residence corridor"
                  loading="eager"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3.5">
                  <span className="text-xs font-semibold text-white">Marble LED Corridor</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width Infrastructure Strip: crisp 2x2 architectural spec grid on mobile, 4-col on desktop */}
      <section id="amenities" className="bg-midnight text-white py-7 sm:py-12 border-y border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-5 sm:gap-8">
            {AMENITIES.map((item, idx) => (
              <Reveal
                key={item.index}
                delayMs={idx * 70}
                className="min-w-0 space-y-1.5 sm:space-y-2"
              >
                <p className="font-mono text-[11px] sm:text-xs font-semibold text-nest-gold tabular-nums">
                  {item.index}.
                </p>
                <h2 className="font-display font-bold text-[13px] sm:text-base text-white tracking-wide leading-snug">
                  {item.title}
                </h2>
                <p className="text-[11.5px] sm:text-sm text-slate-300 leading-relaxed">
                  {item.description}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Suites & Tariff Section: Mobile Segmented Tier Switcher + Desktop 3-Column Grid */}
      <section id="rooms" className="py-12 sm:py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-6 sm:mb-10">
          <div>
            <p className="text-xs font-semibold text-nest-navy tracking-wide">
              Transparent Monthly Tariffs
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-midnight mt-1 tracking-tight text-balance">
              Suites &amp; Sharing Configurations
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            All-inclusive monthly, weekly, and daily stays with three daily meals, fibre Wi-Fi,
            and housekeeping included.
          </p>
        </Reveal>

        {/* Mobile Segmented Tier Switcher + Single Focused Card */}
        <div className="md:hidden space-y-4">
          <div
            className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-200/70"
            role="tablist"
            aria-label="Choose suite tier"
          >
            {TARIFF_PLANS.map((plan, idx) => {
              const isSelected = mobilePlanIdx === idx;
              const shortLabel =
                plan.id === 'triple' ? 'Triple' : plan.id === 'double' ? 'Double' : 'Private';
              return (
                <button
                  key={plan.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setMobilePlanIdx(idx)}
                  className={`min-h-[42px] px-2 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-white text-midnight shadow-sm'
                      : 'text-slate-600 hover:text-midnight'
                  }`}
                >
                  {shortLabel}
                </button>
              );
            })}
          </div>

          <div
            className={`rounded-2xl p-6 flex flex-col justify-between ${
              activeMobilePlan.featured
                ? 'bg-midnight text-white border border-midnight shadow-lg'
                : 'bg-white text-slate-800 border border-slate-200'
            }`}
          >
            <div>
              <p
                className={`text-xs font-semibold ${
                  activeMobilePlan.featured ? 'text-nest-gold' : 'text-slate-500'
                }`}
              >
                {activeMobilePlan.kicker}
              </p>
              <h3 className="font-display font-bold text-xl mt-1">{activeMobilePlan.title}</h3>
              <p
                className={`text-xs mt-1 ${
                  activeMobilePlan.featured ? 'text-slate-300' : 'text-slate-500'
                }`}
              >
                {activeMobilePlan.subtitle}
              </p>

              <div
                className={`mt-4 pb-4 border-b ${
                  activeMobilePlan.featured ? 'border-white/15' : 'border-slate-100'
                }`}
              >
                <span className="font-mono font-semibold text-2xl tabular-nums">
                  {activeMobilePlan.priceRange}
                </span>
                <span
                  className={`text-xs font-medium ml-1.5 ${
                    activeMobilePlan.featured ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  / month
                </span>
                {activeMobilePlan.subNote && (
                  <p className="text-xs text-slate-300 mt-1">{activeMobilePlan.subNote}</p>
                )}
              </div>

              <ul
                className={`mt-4 space-y-2.5 text-sm ${
                  activeMobilePlan.featured ? 'text-slate-200' : 'text-slate-600'
                }`}
              >
                {activeMobilePlan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        activeMobilePlan.featured ? 'text-nest-gold' : 'text-nest-green'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() =>
                handlePlanSelect(activeMobilePlan.defaultBranch, activeMobilePlan.sharingValue)
              }
              className={`mt-6 w-full min-h-[46px] py-3 px-4 rounded-xl font-semibold text-sm transition-colors ${
                activeMobilePlan.featured
                  ? 'bg-nest-green hover:bg-nest-green-dark text-white'
                  : 'bg-midnight hover:bg-nest-navy text-white'
              }`}
            >
              Reserve {activeMobilePlan.title}
            </button>
          </div>
        </div>

        {/* Desktop 3-Column Comparison Grid */}
        <div className="hidden md:grid md:grid-cols-3 gap-6">
          {TARIFF_PLANS.map((plan, idx) => {
            const isFeatured = Boolean(plan.featured);
            return (
              <Reveal key={plan.id} delayMs={idx * 90} className="flex">
                <div
                  className={`w-full rounded-2xl p-7 flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5 ${
                    isFeatured
                      ? 'bg-midnight text-white border border-midnight shadow-lg'
                      : 'bg-white text-slate-800 border border-slate-200'
                  }`}
                >
                  <div>
                    <p
                      className={`text-xs font-semibold ${
                        isFeatured ? 'text-nest-gold' : 'text-slate-500'
                      }`}
                    >
                      {plan.kicker}
                    </p>
                    <h3 className="font-display font-bold text-2xl mt-1.5">{plan.title}</h3>
                    <p
                      className={`text-xs mt-1 ${
                        isFeatured ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {plan.subtitle}
                    </p>

                    <div
                      className={`mt-5 pb-5 border-b ${
                        isFeatured ? 'border-white/15' : 'border-slate-100'
                      }`}
                    >
                      <span className="font-mono font-semibold text-3xl tabular-nums">
                        {plan.priceRange}
                      </span>
                      <span
                        className={`text-xs font-medium ml-1.5 ${
                          isFeatured ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        / month
                      </span>
                      {plan.subNote && (
                        <p className="text-xs text-slate-300 mt-1.5">{plan.subNote}</p>
                      )}
                    </div>

                    <ul
                      className={`mt-5 space-y-3 text-sm ${
                        isFeatured ? 'text-slate-200' : 'text-slate-600'
                      }`}
                    >
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <Check
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              isFeatured ? 'text-nest-gold' : 'text-nest-green'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handlePlanSelect(plan.defaultBranch, plan.sharingValue)}
                    className={`mt-8 w-full min-h-[44px] py-3 px-4 rounded-xl font-semibold text-sm transition-colors whitespace-nowrap shrink-0 ${
                      isFeatured
                        ? 'bg-nest-green hover:bg-nest-green-dark text-white'
                        : 'border border-midnight text-midnight hover:bg-midnight hover:text-white'
                    }`}
                  >
                    Select {plan.title}
                  </button>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* Curated Architectural Gallery: 2-Column Mosaic on Mobile, 3-Column Grid on Desktop */}
      <section
        ref={gallerySectionRef}
        id="gallery"
        className="py-10 sm:py-16 lg:py-20 bg-white border-y border-slate-200 overflow-x-clip"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-5 sm:mb-10">
            <div>
              <p className="text-xs font-semibold text-nest-green-dark tracking-wide">
                Curated Property Photography
              </p>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-midnight mt-1 tracking-tight">
                Inside NestLife Residences
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5">
                Hand-verified interior views. Tap any photo to inspect full screen.
              </p>
            </div>

            <div
              className="grid grid-cols-4 sm:inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 w-full sm:w-auto self-start"
              role="group"
              aria-label="Filter gallery by space category"
            >
              {GALLERY_FILTERS.map((filter) => {
                const isActive = galleryFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setGalleryFilter(filter.id)}
                    className={`min-h-[38px] px-2 sm:px-3.5 py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap text-center ${
                      isActive
                        ? 'bg-white text-midnight shadow-sm'
                        : 'text-slate-600 hover:text-midnight'
                    }`}
                  >
                    <span className="sm:hidden">{filter.mobileLabel}</span>
                    <span className="hidden sm:inline">{filter.label}</span>
                  </button>
                );
              })}
            </div>
          </Reveal>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6">
            {filteredPhotos.map((photo, idx) => (
              <Reveal key={photo.id} delayMs={Math.min(idx * 60, 240)} className="flex min-w-0">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="w-full group text-left rounded-xl sm:rounded-2xl overflow-hidden border border-slate-200 bg-alabaster transition-transform duration-200 hover:-translate-y-0.5 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-midnight flex flex-col relative"
                >
                  <div
                    className={`w-full overflow-hidden bg-slate-100 aspect-[4/5] ${
                      photo.orientation === 'landscape' ? 'sm:aspect-[4/3]' : 'sm:aspect-[3/4]'
                    }`}
                  >
                    <ResilientImage
                      src={photo.src}
                      alt={photo.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>

                  {/* Mobile Compact Scrim Overlay */}
                  <div className="sm:hidden absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/85 via-black/45 to-transparent text-white">
                    <div className="flex items-end justify-between gap-1.5">
                      <h3 className="font-display font-bold text-xs leading-snug line-clamp-2">
                        {photo.title}
                      </h3>
                      <Expand className="w-3.5 h-3.5 text-white/80 shrink-0" aria-hidden="true" />
                    </div>
                  </div>

                  {/* Desktop Caption Block */}
                  <div className="hidden sm:block p-5 border-t border-slate-200/80 bg-white flex-1 w-full min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display font-bold text-base text-midnight truncate">
                        {photo.title}
                      </h3>
                      <Expand
                        className="w-4 h-4 text-slate-400 group-hover:text-midnight shrink-0 transition-colors"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {photo.subtitle}
                    </p>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Branch Differentiation & Live Maps: Tabbed on Mobile, Dual Side-by-Side on Desktop */}
      <section id="branches" className="py-12 sm:py-16 lg:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl mb-6 sm:mb-10">
          <p className="text-xs font-semibold text-nest-navy tracking-wide">
            Two Strategic Hyderabad Addresses
          </p>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-midnight mt-1 tracking-tight text-balance">
            Financial District &amp; Gowlidoddi
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Both residences share the same NestLife housekeeping standards, high-speed internet,
            and daily dining program.
          </p>
        </Reveal>

        {/* Mobile Branch Tabbed Map Card */}
        <div className="md:hidden space-y-4">
          <div
            className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-200/70"
            role="tablist"
            aria-label="Choose residence location"
          >
            {Object.values(BRANCHES).map((b) => {
              const isSelected = mobileBranchTab === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setMobileBranchTab(b.id);
                    setIsMobileMapInteractive(false);
                  }}
                  className={`min-h-[42px] px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-white text-midnight shadow-sm'
                      : 'text-slate-600 hover:text-midnight'
                  }`}
                >
                  {b.id === 'financial-district' ? 'Financial District' : 'Gowlidoddi'}
                </button>
              );
            })}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
            <div className="relative aspect-[16/10] w-full bg-slate-100 border-b border-slate-200">
              <iframe
                key={activeMobileBranch.id}
                src={activeMobileBranch.mapsEmbed}
                className={`w-full h-full border-0 ${
                  isMobileMapInteractive ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={`${activeMobileBranch.name} Location Map`}
              />
              <button
                type="button"
                onClick={() => setIsMobileMapInteractive((prev) => !prev)}
                className="absolute bottom-2.5 right-2.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-midnight/90 backdrop-blur-sm text-white text-[11px] font-semibold inline-flex items-center gap-1.5 shadow-sm"
              >
                <Compass className="w-3.5 h-3.5 text-nest-gold" aria-hidden="true" />
                <span>{isMobileMapInteractive ? 'Lock Scroll' : 'Explore Map'}</span>
              </button>
            </div>

            <div className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-nest-navy">{activeMobileBranch.kicker}</span>
                <span className="font-medium text-slate-500">{activeMobileBranch.ratingText}</span>
              </div>

              <h3 className="font-display font-bold text-lg text-midnight mt-2">
                {activeMobileBranch.name}
              </h3>
              <p className="text-xs text-slate-500 mt-1.5 flex items-start gap-1.5 leading-relaxed">
                <MapPin className="w-4 h-4 shrink-0 mt-0.5 text-slate-400" aria-hidden="true" />
                <span>{activeMobileBranch.address}</span>
              </p>

              <ul className="mt-4 space-y-2 text-sm text-slate-700">
                {activeMobileBranch.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2.5">
                    <Check
                      className="w-4 h-4 text-nest-green mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="px-4 sm:px-5 py-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-500">Monthly Tariff</p>
                <p className="font-mono font-semibold text-sm text-midnight tabular-nums mt-0.5">
                  {activeMobileBranch.pricingSummary}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleBranchSelect(activeMobileBranch.id, true)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-midnight text-white text-xs font-semibold whitespace-nowrap"
                >
                  Book Branch
                </button>
                <a
                  href={activeMobileBranch.mapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 text-midnight text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <span>Map</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Side-by-Side Location Cards */}
        <div className="hidden md:grid md:grid-cols-2 gap-8">
          {Object.values(BRANCHES).map((branch, idx) => (
            <Reveal key={branch.id} delayMs={idx * 100} className="flex">
              <div className="w-full bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="aspect-[16/9] w-full bg-slate-100 border-b border-slate-200">
                    <iframe
                      src={branch.mapsEmbed}
                      className="w-full h-full border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title={`${branch.name} Location Map`}
                    />
                  </div>

                  <div className="p-7">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-nest-navy">{branch.kicker}</span>
                      <span className="font-medium text-slate-500">{branch.ratingText}</span>
                    </div>

                    <h3 className="font-display font-bold text-xl text-midnight mt-2">
                      {branch.name}
                    </h3>
                    <p className="text-sm text-slate-500 mt-1.5 flex items-start gap-1.5 leading-relaxed">
                      <MapPin
                        className="w-4 h-4 shrink-0 mt-0.5 text-slate-400"
                        aria-hidden="true"
                      />
                      <span>{branch.address}</span>
                    </p>

                    <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                      {branch.highlights.map((highlight) => (
                        <li key={highlight} className="flex items-start gap-2.5">
                          <Check
                            className="w-4 h-4 text-nest-green mt-0.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-7 py-5 border-t border-slate-100 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Monthly Tariff</p>
                    <p className="font-mono font-semibold text-base text-midnight tabular-nums mt-0.5">
                      {branch.pricingSummary}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleBranchSelect(branch.id, true)}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-midnight hover:bg-nest-navy text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      Book Branch
                    </button>
                    <a
                      href={branch.mapsLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-midnight text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Directions</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Resident Testimonials Marquee */}
      <ResidentTestimonials />

      {/* Premium Concierge Booking Form */}
      <ConciergeBookingForm
        sectionRef={bookSectionRef}
        selectedBranch={selectedBranch}
        onBranchChange={(branchId) => handleBranchSelect(branchId, false)}
        sharing={sharing}
        onSharingChange={setSharing}
        whatsappTarget={whatsappTarget}
        onWhatsappTargetChange={setWhatsappTarget}
      />

      {/* Quiet Footer */}
      <footer className="bg-midnight text-slate-400 py-10 text-sm border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3 text-center sm:text-left">
            <NestLifeLogo className="w-8 h-8 shrink-0" />
            <p>
              <span className="font-display font-bold text-white mr-2">NestLife Co-Living</span>·
              Financial District &amp; Gowlidoddi, Hyderabad · © {new Date().getFullYear()}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-mono text-xs text-slate-200 tabular-nums">
            <a href="tel:+918341905059" className="py-1 hover:text-white transition-colors">
              +91 83419 05059
            </a>
            <a href="tel:+917989405059" className="py-1 hover:text-white transition-colors">
              +91 79894 05059
            </a>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Thumb Navigation Dock (52px, total sticky height 104px < 15% cap) */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-white/95 backdrop-blur-md border-t border-slate-200 h-[52px] px-2 grid grid-cols-4 items-center"
      >
        <a
          href="#rooms"
          className={`flex flex-col items-center justify-center h-full transition-colors ${
            activeDockSection === 'rooms' ? 'text-midnight font-bold' : 'text-slate-500'
          }`}
        >
          <BedDouble className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="text-[10px] mt-0.5 tracking-tight">Suites</span>
        </a>
        <a
          href="#gallery"
          className={`flex flex-col items-center justify-center h-full transition-colors ${
            activeDockSection === 'gallery' ? 'text-midnight font-bold' : 'text-slate-500'
          }`}
        >
          <Images className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="text-[10px] mt-0.5 tracking-tight">Gallery</span>
        </a>
        <a
          href="#reviews"
          className={`flex flex-col items-center justify-center h-full transition-colors ${
            activeDockSection === 'reviews' ? 'text-midnight font-bold' : 'text-slate-500'
          }`}
        >
          <Star className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="text-[10px] mt-0.5 tracking-tight">Reviews</span>
        </a>
        <a
          href="#book"
          className={`flex flex-col items-center justify-center h-full transition-colors ${
            activeDockSection === 'book'
              ? 'text-nest-green-dark font-bold'
              : 'text-nest-green-dark/85 font-semibold'
          }`}
        >
          <CalendarCheck className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="text-[10px] mt-0.5 tracking-tight">Reserve</span>
        </a>
      </nav>

      {/* Lightbox Modal */}
      <Lightbox
        photos={filteredPhotos}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onStep={handleStepLightbox}
      />
    </div>
  );
}
