import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BedDouble,
  CalendarCheck,
  Check,
  Compass,
  Expand,
  Images,
  MapPin,
  Moon,
  Phone,
  Sun,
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
import { MobileBookingSheet } from './components/MobileBookingSheet';
import { NestLifeLogo } from './components/NestLifeLogo';
import { Reveal } from './components/Reveal';

const GALLERY_FILTERS: { id: GalleryCategory; label: string; mobileLabel: string }[] = [
  { id: 'all', label: 'All Curated (6)', mobileLabel: 'All (6)' },
  { id: 'suites', label: 'Double & Private', mobileLabel: 'Double' },
  { id: 'triple', label: 'Triple Suites', mobileLabel: 'Triple' },
  { id: 'architecture', label: 'Corridors', mobileLabel: 'Corridors' },
];

type MobileDockSection = 'rooms' | 'gallery' | 'branches' | 'book';

export default function App() {
  const [selectedBranch, setSelectedBranch] = useState<BranchId>('financial-district');
  const [mobilePlanIdx, setMobilePlanIdx] = useState<number>(1);
  const [isMobileMapInteractive, setIsMobileMapInteractive] = useState<boolean>(false);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState<boolean>(false);
  const [activeDockSection, setActiveDockSection] = useState<MobileDockSection>('rooms');
  const [galleryFilter, setGalleryFilter] = useState<GalleryCategory>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof document === 'undefined') return true;
    return document.documentElement.classList.contains('dark');
  });

  const toggleTheme = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', nextDark);
      const themeMeta = document.querySelector('meta[name="theme-color"]');
      if (themeMeta) {
        themeMeta.setAttribute('content', nextDark ? '#070D19' : '#FAFBFD');
      }
    }
    try {
      localStorage.setItem('nestlife-theme', nextDark ? 'dark' : 'light');
    } catch {
      // Ignore storage access errors in restricted iframes
    }
  };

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

  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    const sectionIds: MobileDockSection[] = ['rooms', 'gallery', 'branches', 'book'];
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
    setIsMobileMapInteractive(false);
    setWhatsappTarget(BRANCHES[branchId].defaultWhatsapp);
    if (scrollToBooking) {
      bookSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenMobileSheet = (branchId?: BranchId, sharingOption?: string) => {
    if (branchId) {
      setSelectedBranch(branchId);
      setWhatsappTarget(BRANCHES[branchId].defaultWhatsapp);
    }
    if (sharingOption) {
      setSharing(sharingOption);
    }
    setIsMobileSheetOpen(true);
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
  const activeMobileBranch = BRANCHES[selectedBranch];
  const activeMobilePlanPrice =
    selectedBranch === 'gowlidoddi' && activeMobilePlan.gowlidoddiPriceRange
      ? activeMobilePlan.gowlidoddiPriceRange
      : activeMobilePlan.priceRange;
  const activeMobilePlanPhoto =
    selectedBranch === 'gowlidoddi' && activeMobilePlan.id !== 'single'
      ? '/images/residence-collage.png'
      : activeMobilePlan.image;

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-alabaster dark:bg-[#070D19] text-slate-800 dark:text-slate-100 pb-[52px] md:pb-0 transition-colors duration-200">
      {/* Top Bar Contract: compact 52px on mobile, 64px on desktop */}
      <header className="sticky top-0 z-50 bg-alabaster/95 dark:bg-[#070D19]/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[52px] sm:h-16 flex items-center justify-between gap-2 sm:gap-8">
          <a
            href="#"
            className="inline-flex items-center gap-2 sm:gap-2.5 font-display font-extrabold text-[15px] sm:text-lg tracking-tight text-midnight dark:text-slate-50 whitespace-nowrap min-w-0"
          >
            <NestLifeLogo className="w-7 h-7 sm:w-9 sm:h-9 shrink-0" />
            <span className="truncate">NestLife Co-Living</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a
              href="#rooms"
              className="hover:text-midnight dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Suites &amp; Tariffs
            </a>
            <a
              href="#branches"
              className="hover:text-midnight dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Locations
            </a>
            <a
              href="#gallery"
              className="hover:text-midnight dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Gallery
            </a>
            <a
              href="#reviews"
              className="hover:text-midnight dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Reviews
            </a>
            <a
              href="#amenities"
              className="hover:text-midnight dark:hover:text-white hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Amenities
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
              title={isDark ? 'Light mode' : 'Dark mode'}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F192D] hover:bg-slate-50 dark:hover:bg-[#142544] text-midnight dark:text-amber-300 inline-flex items-center justify-center transition-colors shrink-0"
            >
              {isDark ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
            <a
              href="tel:+918341905059"
              className="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0F192D] text-midnight dark:text-slate-100 text-xs font-semibold whitespace-nowrap shrink-0"
            >
              <Phone
                className="w-3.5 h-3.5 text-nest-green-dark dark:text-lime-400"
                aria-hidden="true"
              />
              <span>Call Desk</span>
            </a>
            <a
              href="#book"
              className="hidden md:inline-flex px-4 py-2 rounded-lg bg-midnight hover:bg-nest-navy dark:bg-nest-green dark:hover:bg-nest-green-dark text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Book Private Tour
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-3 pb-7 sm:pt-8 sm:pb-14 lg:pt-12 lg:pb-16 overflow-x-clip">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-6 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 min-w-0 flex flex-col justify-center space-y-3.5 sm:space-y-6">
            {/* Mobile-First Visual Hero Card (synced to active campus) */}
            <div className="lg:hidden space-y-2.5">
              <button
                type="button"
                onClick={() =>
                  handleOpenGalleryLightbox(
                    selectedBranch === 'gowlidoddi' ? 'residence-collage' : 'double-wfh'
                  )
                }
                className="w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 relative text-left aspect-[4/3] bg-slate-900 block shadow-sm"
              >
                <ResilientImage
                  key={activeMobileBranch.id}
                  src={activeMobileBranch.previewImage}
                  alt={activeMobileBranch.previewCaption}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/15" />

                <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/35 backdrop-blur-md flex items-center justify-center text-white">
                  <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                </span>

                <div className="absolute bottom-3.5 left-4 right-4 text-white space-y-1.5">
                  <p className="text-[11px] font-medium text-slate-200 tracking-wide">
                    <span className="font-semibold text-white tabular-nums">4.9 ★</span> ·{' '}
                    <span className="tabular-nums">309+</span> residents · Zero brokerage
                  </p>
                  <h1 className="font-display font-extrabold text-[1.55rem] leading-[1.1] tracking-tight text-balance">
                    A city for your ambition. A home for your heart.
                  </h1>
                  <p className="font-mono text-[11px] font-semibold text-nest-gold tabular-nums">
                    {activeMobileBranch.commuteHighlight} · {activeMobileBranch.pricingSummary}
                  </p>
                </div>
              </button>

              {/* Global Mobile Campus Switcher */}
              <div
                className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-[#14223B]"
                role="tablist"
                aria-label="Choose Hyderabad campus"
              >
                {Object.values(BRANCHES).map((branch) => {
                  const isSelected = selectedBranch === branch.id;
                  return (
                    <button
                      key={branch.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => handleBranchSelect(branch.id, false)}
                      className={`min-h-[46px] px-3 py-1.5 rounded-lg text-left transition-colors ${
                        isSelected
                          ? 'bg-white dark:bg-[#0B1323] text-midnight dark:text-white shadow-sm'
                          : 'text-slate-600 dark:text-slate-400 hover:text-midnight dark:hover:text-slate-200'
                      }`}
                    >
                      <span className="block font-display font-bold text-xs truncate">
                        {branch.id === 'financial-district' ? 'Financial District' : 'Gowlidoddi'}
                      </span>
                      <span className="block text-[10.5px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {branch.id === 'financial-district'
                          ? '6 min to WaveRock'
                          : '5 min to Q-City'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <p className="text-slate-600 dark:text-slate-300 text-[13.5px] leading-relaxed">
                Three daily homely meals, sunlit work desks, fibre Wi-Fi &amp; full power backup.
              </p>

              <button
                type="button"
                onClick={() => handleOpenMobileSheet(selectedBranch, sharing)}
                className="w-full min-h-[48px] px-5 py-3.5 rounded-xl bg-midnight hover:bg-nest-navy dark:bg-nest-green dark:hover:bg-nest-green-dark text-white font-semibold text-sm flex items-center justify-center transition-colors"
              >
                Check Availability on WhatsApp
              </button>
            </div>

            {/* Desktop Hero Content */}
            <p className="hidden lg:block text-xs font-medium text-slate-500 dark:text-slate-400 tracking-wide">
              <span className="font-semibold text-midnight dark:text-slate-100 tabular-nums">
                4.9 ★
              </span>{' '}
              · <span className="tabular-nums">309+</span> residents · Zero brokerage
            </p>

            <h1 className="hidden lg:block font-display font-extrabold text-[clamp(1.85rem,4vw,3.35rem)] text-midnight dark:text-slate-50 leading-[1.08] tracking-tight text-balance">
              A city for your ambition.{' '}
              <span className="text-nest-navy dark:text-sky-400">A home for your heart.</span>
            </h1>

            <p className="hidden lg:block text-slate-600 dark:text-slate-300 text-base leading-relaxed max-w-prose">
              Leave cramped hostels and lonely commutes behind. Walk to WaveRock &amp; Q-City from{' '}
              <strong className="font-semibold text-midnight dark:text-white">
                Financial District
              </strong>{' '}
              &amp;{' '}
              <strong className="font-semibold text-midnight dark:text-white">Gowlidoddi</strong> to
              fresh homely meals, sunlit desks, and people who feel like family.
            </p>

            <div className="hidden lg:flex flex-wrap items-center gap-4 pt-0.5">
              <a
                href="#book"
                className="min-h-[48px] px-6 py-3.5 rounded-xl bg-midnight hover:bg-nest-navy dark:bg-nest-green dark:hover:bg-nest-green-dark text-white font-semibold text-sm inline-flex items-center justify-center transition-colors whitespace-nowrap shrink-0"
              >
                Reserve Your Suite on WhatsApp
              </a>
              <button
                type="button"
                onClick={() => gallerySectionRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="inline-flex min-h-[48px] px-5 py-3.5 rounded-xl bg-white dark:bg-[#0F192D] hover:bg-slate-50 dark:hover:bg-[#142544] border border-slate-200 dark:border-slate-700 text-midnight dark:text-slate-100 font-semibold text-sm items-center justify-center transition-colors whitespace-nowrap shrink-0"
              >
                Explore Curated Gallery
              </button>
            </div>

            <div className="hidden sm:grid pt-5 border-t border-slate-200 dark:border-slate-800 grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => handleBranchSelect('financial-district', true)}
                className="group text-left min-h-[76px] p-4 rounded-2xl bg-white dark:bg-[#0F192D] border border-slate-200 dark:border-slate-800 hover:border-midnight dark:hover:border-sky-400 transition-colors"
              >
                <div className="flex items-center justify-between gap-1.5 text-xs">
                  <span className="font-semibold text-nest-navy dark:text-sky-400">Flagship</span>
                  <span className="font-mono font-semibold text-nest-green-dark dark:text-lime-400 tabular-nums">
                    ₹8k–₹26k
                  </span>
                </div>
                <p className="font-display font-bold text-sm text-midnight dark:text-slate-50 mt-1.5 group-hover:underline">
                  Financial District
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  Behind WaveRock SEZ
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleBranchSelect('gowlidoddi', true)}
                className="group text-left min-h-[76px] p-4 rounded-2xl bg-white dark:bg-[#0F192D] border border-slate-200 dark:border-slate-800 hover:border-midnight dark:hover:border-sky-400 transition-colors"
              >
                <div className="flex items-center justify-between gap-1.5 text-xs">
                  <span className="font-semibold text-nest-green-dark dark:text-lime-400">
                    Branch 02
                  </span>
                  <span className="font-mono font-semibold text-nest-green-dark dark:text-lime-400 tabular-nums">
                    From ₹11k
                  </span>
                </div>
                <p className="font-display font-bold text-sm text-midnight dark:text-slate-50 mt-1.5 group-hover:underline">
                  Gowlidoddi
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  Near Q-City &amp; Wipro
                </p>
              </button>
            </div>
          </div>

          {/* Desktop Architectural 3-Frame Showcase */}
          <div className="hidden lg:grid lg:col-span-7 min-w-0 grid-cols-12 gap-4 min-h-[520px]">
            <button
              type="button"
              onClick={() => handleOpenGalleryLightbox('double-wfh')}
              className="col-span-8 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 relative group text-left h-full cursor-zoom-in focus-visible:outline-2 focus-visible:outline-midnight dark:focus-visible:outline-sky-400"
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
                className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 relative group cursor-zoom-in focus-visible:outline-2 focus-visible:outline-midnight dark:focus-visible:outline-sky-400"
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
                className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 relative group cursor-zoom-in focus-visible:outline-2 focus-visible:outline-midnight dark:focus-visible:outline-sky-400"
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
      <section
        id="amenities"
        className="bg-midnight dark:bg-[#0B162C] text-white py-7 sm:py-12 border-y border-white/10 dark:border-slate-800"
      >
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
            <p className="text-xs font-semibold text-nest-navy dark:text-sky-400 tracking-wide">
              Transparent Monthly Tariffs
            </p>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-midnight dark:text-slate-50 mt-1 tracking-tight text-balance">
              Suites &amp; Sharing Configurations
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-md">
            All-inclusive monthly, weekly, and daily stays with three daily meals, fibre Wi-Fi,
            and housekeeping included.
          </p>
        </Reveal>

        {/* Mobile Photo-Backed Segmented Tier Switcher + Single Focused Card */}
        <div className="md:hidden space-y-3.5">
          <div
            className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-200/75 dark:bg-[#14223B]"
            role="tablist"
            aria-label="Choose suite tier"
          >
            {TARIFF_PLANS.map((plan, idx) => {
              const isSelected = mobilePlanIdx === idx;
              const shortLabel =
                plan.id === 'triple' ? 'Triple' : plan.id === 'double' ? 'Double' : 'Private';
              const tabPrice =
                selectedBranch === 'gowlidoddi' && plan.id !== 'single'
                  ? 'From ₹11k'
                  : plan.id === 'triple'
                    ? '₹8k–10k'
                    : plan.id === 'double'
                      ? '₹14k–16k'
                      : '₹24k–26k';
              return (
                <button
                  key={plan.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setMobilePlanIdx(idx)}
                  className={`min-h-[46px] px-2 py-1.5 rounded-lg text-center transition-colors ${
                    isSelected
                      ? 'bg-white dark:bg-[#0B1323] text-midnight dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-midnight dark:hover:text-slate-200'
                  }`}
                >
                  <span className="block font-display font-bold text-xs">{shortLabel}</span>
                  <span className="block font-mono text-[10px] font-semibold text-nest-green-dark dark:text-lime-400 tabular-nums mt-0.5">
                    {tabPrice}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            className={`rounded-2xl overflow-hidden flex flex-col justify-between ${
              activeMobilePlan.featured
                ? 'bg-midnight dark:bg-[#102447] text-white border border-midnight dark:border-sky-500/35 shadow-lg'
                : 'bg-white dark:bg-[#0F192D] text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800'
            }`}
          >
            {/* Actual Room Photo Embedded at Top of Mobile Card */}
            <div className="relative aspect-[16/10] w-full bg-slate-900 overflow-hidden">
              <ResilientImage
                key={`${selectedBranch}-${activeMobilePlan.id}`}
                src={activeMobilePlanPhoto}
                alt={activeMobilePlan.imageAlt}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2 text-white">
                <span className="text-[11px] font-semibold text-nest-gold">
                  {activeMobilePlan.kicker}
                </span>
                <span className="font-mono text-[10px] text-slate-200 tabular-nums">
                  {selectedBranch === 'financial-district' ? 'Financial District' : 'Gowlidoddi'}
                </span>
              </div>
            </div>

            <div className="p-5">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display font-bold text-xl">{activeMobilePlan.title}</h3>
                <p className="font-mono font-semibold text-lg tabular-nums shrink-0">
                  {activeMobilePlanPrice}
                  <span
                    className={`text-[11px] font-sans font-normal ml-1 ${
                      activeMobilePlan.featured
                        ? 'text-slate-300'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    /mo
                  </span>
                </p>
              </div>
              <p
                className={`text-xs mt-1 ${
                  activeMobilePlan.featured
                    ? 'text-slate-300'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {activeMobileBranch.commuteHighlight} · {activeMobileBranch.landmarkLine}
              </p>

              <ul
                className={`mt-4 pt-4 border-t space-y-2 text-[13.5px] ${
                  activeMobilePlan.featured
                    ? 'border-white/15 text-slate-200'
                    : 'border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {activeMobilePlan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check
                      className={`w-4 h-4 mt-0.5 shrink-0 ${
                        activeMobilePlan.featured
                          ? 'text-nest-gold'
                          : 'text-nest-green dark:text-lime-400'
                      }`}
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              {/* Claim-to-Proof Micro Quote Adjacent to Booking CTA */}
              <div
                className={`mt-4 rounded-xl p-3 text-xs leading-relaxed ${
                  activeMobilePlan.featured
                    ? 'bg-white/10 text-slate-200'
                    : 'bg-alabaster dark:bg-[#091120] text-slate-600 dark:text-slate-300 border border-slate-200/70 dark:border-slate-800'
                }`}
              >
                &ldquo;{activeMobileBranch.microQuote.text}&rdquo;
                <span
                  className={`block font-semibold mt-1 ${
                    activeMobilePlan.featured
                      ? 'text-nest-gold'
                      : 'text-midnight dark:text-sky-300'
                  }`}
                >
                  — {activeMobileBranch.microQuote.author}
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  handleOpenMobileSheet(selectedBranch, activeMobilePlan.sharingValue)
                }
                className={`mt-4 w-full min-h-[48px] py-3 px-4 rounded-xl font-semibold text-sm transition-colors ${
                  activeMobilePlan.featured
                    ? 'bg-nest-green hover:bg-nest-green-dark text-white'
                    : 'bg-midnight hover:bg-nest-navy dark:bg-nest-green dark:hover:bg-nest-green-dark text-white'
                }`}
              >
                Book {activeMobilePlan.title}
              </button>
            </div>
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
                      ? 'bg-midnight dark:bg-[#102447] text-white border border-midnight dark:border-sky-500/35 shadow-lg'
                      : 'bg-white dark:bg-[#0F192D] text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div>
                    <p
                      className={`text-xs font-semibold ${
                        isFeatured ? 'text-nest-gold' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {plan.kicker}
                    </p>
                    <h3 className="font-display font-bold text-2xl mt-1.5">{plan.title}</h3>
                    <p
                      className={`text-xs mt-1 ${
                        isFeatured ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {plan.subtitle}
                    </p>

                    <div
                      className={`mt-5 pb-5 border-b ${
                        isFeatured ? 'border-white/15' : 'border-slate-100 dark:border-slate-800'
                      }`}
                    >
                      <span className="font-mono font-semibold text-3xl tabular-nums">
                        {plan.priceRange}
                      </span>
                      <span
                        className={`text-xs font-medium ml-1.5 ${
                          isFeatured ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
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
                        isFeatured ? 'text-slate-200' : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5">
                          <Check
                            className={`w-4 h-4 mt-0.5 shrink-0 ${
                              isFeatured
                                ? 'text-nest-gold'
                                : 'text-nest-green dark:text-lime-400'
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
                        : 'border border-midnight dark:border-sky-400 text-midnight dark:text-sky-300 hover:bg-midnight dark:hover:bg-sky-500 hover:text-white dark:hover:text-slate-950'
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
        className="py-10 sm:py-16 lg:py-20 bg-white dark:bg-[#0B1323] border-y border-slate-200 dark:border-slate-800 overflow-x-clip"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-5 sm:mb-10">
            <div>
              <p className="text-xs font-semibold text-nest-green-dark dark:text-lime-400 tracking-wide">
                Curated Property Photography
              </p>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-midnight dark:text-slate-50 mt-1 tracking-tight">
                Inside NestLife Residences
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5">
                Hand-verified interior views. Tap any photo to inspect full screen.
              </p>
            </div>

            <div
              className="grid grid-cols-4 sm:inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#14223B] w-full sm:w-auto self-start"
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
                        ? 'bg-white dark:bg-[#0B1323] text-midnight dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-midnight dark:hover:text-slate-200'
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
                  className="w-full group text-left rounded-xl sm:rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-alabaster dark:bg-[#0F192D] transition-transform duration-200 hover:-translate-y-0.5 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-midnight dark:focus-visible:outline-sky-400 flex flex-col relative"
                >
                  <div
                    className={`w-full overflow-hidden bg-slate-100 dark:bg-slate-900 aspect-[4/5] ${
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
                  <div className="hidden sm:block p-5 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-[#0F192D] flex-1 w-full min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display font-bold text-base text-midnight dark:text-slate-100 truncate">
                        {photo.title}
                      </h3>
                      <Expand
                        className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-midnight dark:group-hover:text-white shrink-0 transition-colors"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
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
          <p className="text-xs font-semibold text-nest-navy dark:text-sky-400 tracking-wide">
            Two Strategic Hyderabad Addresses
          </p>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-midnight dark:text-slate-50 mt-1 tracking-tight text-balance">
            Financial District &amp; Gowlidoddi
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
            Both residences share the same NestLife housekeeping standards, high-speed internet,
            and daily dining program.
          </p>
        </Reveal>

        {/* Mobile Branch Tabbed Map Card */}
        <div className="md:hidden space-y-4">
          <div
            className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-200/70 dark:bg-[#14223B]"
            role="tablist"
            aria-label="Choose residence location"
          >
            {Object.values(BRANCHES).map((b) => {
              const isSelected = selectedBranch === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleBranchSelect(b.id, false)}
                  className={`min-h-[42px] px-3 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-white dark:bg-[#0B1323] text-midnight dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-midnight dark:hover:text-slate-200'
                  }`}
                >
                  {b.id === 'financial-district' ? 'Financial District' : 'Gowlidoddi'}
                </button>
              );
            })}
          </div>

          <div className="bg-white dark:bg-[#0F192D] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="relative aspect-[16/10] w-full bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
              <iframe
                key={activeMobileBranch.id}
                src={activeMobileBranch.mapsEmbed}
                className={`w-full h-full border-0 dark:invert-[0.9] dark:hue-rotate-180 dark:contrast-[0.92] ${
                  isMobileMapInteractive ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={`${activeMobileBranch.name} Location Map`}
              />
              <button
                type="button"
                onClick={() => setIsMobileMapInteractive((prev) => !prev)}
                className="absolute bottom-2.5 right-2.5 min-h-[36px] px-3 py-1.5 rounded-lg bg-midnight/90 backdrop-blur-sm text-white text-[11px] font-semibold inline-flex items-center gap-1.5 shadow-sm border border-white/10"
              >
                <Compass className="w-3.5 h-3.5 text-nest-gold" aria-hidden="true" />
                <span>{isMobileMapInteractive ? 'Lock Scroll' : 'Explore Map'}</span>
              </button>
            </div>

            <div className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-nest-navy dark:text-sky-400">
                  {activeMobileBranch.kicker}
                </span>
                <span className="font-medium text-slate-500 dark:text-slate-400">
                  {activeMobileBranch.ratingText}
                </span>
              </div>

              <h3 className="font-display font-bold text-lg text-midnight dark:text-slate-50 mt-2">
                {activeMobileBranch.name}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 flex items-start gap-1.5 leading-relaxed">
                <MapPin
                  className="w-4 h-4 shrink-0 mt-0.5 text-slate-400 dark:text-slate-500"
                  aria-hidden="true"
                />
                <span>{activeMobileBranch.address}</span>
              </p>

              <ul className="mt-4 space-y-2 text-sm text-slate-700 dark:text-slate-200">
                {activeMobileBranch.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-2.5">
                    <Check
                      className="w-4 h-4 text-nest-green dark:text-lime-400 mt-0.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="px-4 sm:px-5 py-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  Monthly Tariff
                </p>
                <p className="font-mono font-semibold text-sm text-midnight dark:text-slate-50 tabular-nums mt-0.5">
                  {activeMobileBranch.pricingSummary}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleOpenMobileSheet(activeMobileBranch.id, sharing)}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-midnight hover:bg-nest-navy dark:bg-nest-green dark:hover:bg-nest-green-dark text-white text-xs font-semibold whitespace-nowrap transition-colors"
                >
                  Book Branch
                </button>
                <a
                  href={activeMobileBranch.mapsLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-midnight dark:text-slate-100 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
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
              <div className="w-full bg-white dark:bg-[#0F192D] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="aspect-[16/9] w-full bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                    <iframe
                      src={branch.mapsEmbed}
                      className="w-full h-full border-0 dark:invert-[0.9] dark:hue-rotate-180 dark:contrast-[0.92]"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      title={`${branch.name} Location Map`}
                    />
                  </div>

                  <div className="p-7">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-nest-navy dark:text-sky-400">
                        {branch.kicker}
                      </span>
                      <span className="font-medium text-slate-500 dark:text-slate-400">
                        {branch.ratingText}
                      </span>
                    </div>

                    <h3 className="font-display font-bold text-xl text-midnight dark:text-slate-50 mt-2">
                      {branch.name}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 flex items-start gap-1.5 leading-relaxed">
                      <MapPin
                        className="w-4 h-4 shrink-0 mt-0.5 text-slate-400 dark:text-slate-500"
                        aria-hidden="true"
                      />
                      <span>{branch.address}</span>
                    </p>

                    <ul className="mt-5 space-y-2.5 text-sm text-slate-700 dark:text-slate-200">
                      {branch.highlights.map((highlight) => (
                        <li key={highlight} className="flex items-start gap-2.5">
                          <Check
                            className="w-4 h-4 text-nest-green dark:text-lime-400 mt-0.5 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="px-7 py-5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Monthly Tariff
                    </p>
                    <p className="font-mono font-semibold text-base text-midnight dark:text-slate-50 tabular-nums mt-0.5">
                      {branch.pricingSummary}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleBranchSelect(branch.id, true)}
                      className="min-h-[44px] px-4 py-2.5 rounded-xl bg-midnight hover:bg-nest-navy dark:bg-nest-green dark:hover:bg-nest-green-dark text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      Book Branch
                    </button>
                    <a
                      href={branch.mapsLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-[#142544] text-midnight dark:text-slate-100 text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors whitespace-nowrap shrink-0"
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
      <footer className="bg-midnight dark:bg-[#060B16] text-slate-400 py-10 text-sm border-t border-white/10 dark:border-slate-800">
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
        className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-white/95 dark:bg-[#0B1323]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 h-[52px] px-2 grid grid-cols-4 items-center transition-colors duration-200"
      >
        <a
          href="#rooms"
          className={`flex flex-col items-center justify-center h-full transition-colors ${
            activeDockSection === 'rooms'
              ? 'text-midnight dark:text-white font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <BedDouble className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="text-[10px] mt-0.5 tracking-tight">Suites</span>
        </a>
        <a
          href="#gallery"
          className={`flex flex-col items-center justify-center h-full transition-colors ${
            activeDockSection === 'gallery'
              ? 'text-midnight dark:text-white font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Images className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="text-[10px] mt-0.5 tracking-tight">Gallery</span>
        </a>
        <a
          href="#branches"
          className={`flex flex-col items-center justify-center h-full transition-colors ${
            activeDockSection === 'branches'
              ? 'text-midnight dark:text-white font-bold'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <MapPin className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="text-[10px] mt-0.5 tracking-tight">Map</span>
        </a>
        <button
          type="button"
          onClick={() => handleOpenMobileSheet(selectedBranch, sharing)}
          className="flex flex-col items-center justify-center h-full text-nest-green-dark dark:text-lime-400 font-bold"
        >
          <CalendarCheck className="w-[18px] h-[18px]" aria-hidden="true" />
          <span className="text-[10px] mt-0.5 tracking-tight">Book</span>
        </button>
      </nav>

      {/* Mobile Native 2-Step Slide-Up Booking Sheet */}
      <MobileBookingSheet
        isOpen={isMobileSheetOpen}
        onClose={() => setIsMobileSheetOpen(false)}
        selectedBranch={selectedBranch}
        onBranchChange={(branchId) => handleBranchSelect(branchId, false)}
        sharing={sharing}
        onSharingChange={setSharing}
        whatsappTarget={whatsappTarget}
        onWhatsappTargetChange={setWhatsappTarget}
      />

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
