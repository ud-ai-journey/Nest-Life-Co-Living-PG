import { useEffect, useState, type ReactNode } from 'react';
import {
  BedDouble,
  ChevronRight,
  Gamepad2,
  Info,
  MapPin,
  MessageSquareQuote,
  Navigation,
  Sparkles,
  Star,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react';
import { PROPERTY_LIST, formatINR, startingPrice, type Occupancy, type Property } from '../data/nestlife';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { FloatingContact } from '../components/FloatingContact';
import { CallbackModal } from '../components/CallbackModal';
import { PhotoCarousel } from '../components/PhotoCarousel';
import { Lightbox } from '../components/Lightbox';
import { ShareButton } from '../components/ShareButton';
import { BookingPanel, type BookingTab } from '../components/BookingPanel';
import { ReserveModal, priceLabel } from '../components/ReserveModal';
import { ScheduleVisitForm } from '../components/ScheduleVisitForm';
import { Modal } from '../components/Modal';
import { FoodMenuSection } from '../components/FoodMenuSection';
import { Feedback } from '../components/Feedback';
import { FaqSection } from '../components/FaqSection';
import { PropertyCard } from '../components/PropertyCard';
import { AmenityTile, GlyphTile, bedsLabel } from '../components/Icons';
import { smallSrc } from '../lib/photoSrc';

interface SectionDef {
  id: string;
  label: string;
  Icon: LucideIcon;
  color: string;
}

function Section({ id, title, subtitle, children }: { id?: string; title: string; subtitle?: string; children: ReactNode }) {
  return (
    <section id={id} className="pt-9 scroll-mt-28 lg:scroll-mt-20">
      <div className="mb-3">
        <h2 className="text-[20px] font-semibold">{title}</h2>
        {subtitle && <p className="text-[14px] text-ink-2 dark:text-[#aeaeb2] mt-0.5">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

export function PropertyPage({ property }: { property: Property }) {
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [callbackOpen, setCallbackOpen] = useState(false);
  const [visitOpen, setVisitOpen] = useState(false);
  const [reserve, setReserve] = useState<{ open: boolean; room?: Occupancy['id']; skip?: boolean }>({ open: false });
  const [tab, setTab] = useState<BookingTab>('visit');
  const [descOpen, setDescOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('overview');

  const price = startingPrice(property);
  const gameZone = property.photos.map((p, index) => ({ p, index })).filter((x) => x.p.category === 'Game zone');
  const other = PROPERTY_LIST.find((p) => p.id !== property.id)!;

  const sections: SectionDef[] = [
    { id: 'overview', label: 'Overview', Icon: Info, color: '#8e8e93' },
    { id: 'rooms', label: 'Rooms & Prices', Icon: BedDouble, color: '#007aff' },
    { id: 'amenities', label: 'Amenities', Icon: Sparkles, color: '#af52de' },
    ...(gameZone.length ? [{ id: 'game-zone', label: 'Game zone', Icon: Gamepad2, color: '#5856d6' }] : []),
    ...(property.foodMenu ? [{ id: 'food', label: 'Food Menu', Icon: UtensilsCrossed, color: '#ff9500' }] : []),
    { id: 'location', label: 'Location', Icon: MapPin, color: '#ff3b30' },
    { id: 'feedback', label: 'Feedback', Icon: MessageSquareQuote, color: '#34c759' },
  ];

  useEffect(() => {
    document.title = `${property.name} PG – Rooms, Rent & Photos`;
  }, [property]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActiveSection(e.target.id)),
      { rootMargin: '-25% 0px -65% 0px' }
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [property.id]);

  const openReserve = (room?: Occupancy['id'], skip = false) => setReserve({ open: true, room, skip });

  const highlights: { label: string; Icon: LucideIcon; color: string }[] = [
    { label: '3 meals a day', Icon: UtensilsCrossed, color: '#ff9500' },
    { label: 'Fully furnished', Icon: BedDouble, color: '#007aff' },
    { label: 'Zero brokerage', Icon: Sparkles, color: '#34c759' },
  ];

  return (
    <div className="min-h-screen">
      <SiteHeader current={property.id} onRequestCallback={() => setCallbackOpen(true)} />

      <div className="max-w-[1320px] mx-auto px-4 lg:px-6 lg:grid lg:grid-cols-[208px_minmax(0,1fr)_340px] lg:gap-8">
        {/* ── Sidebar (desktop) ── */}
        <aside className="hidden lg:block">
          <div className="sticky top-[100px] pt-5 space-y-6">
            <nav aria-label="On this page">
              <p className="mac-label px-2 mb-1.5">On this page</p>
              <ul className="space-y-0.5">
                {sections.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      className={`flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[14px] transition-colors ${
                        activeSection === s.id
                          ? 'bg-black/[0.07] dark:bg-white/10 font-medium text-ink dark:text-white'
                          : 'text-ink-2 dark:text-[#aeaeb2] hover:bg-black/[0.04] dark:hover:bg-white/5'
                      }`}
                    >
                      <GlyphTile Icon={s.Icon} color={s.color} size={20} />
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <nav aria-label="Residences">
              <p className="mac-label px-2 mb-1.5">Residences</p>
              <ul className="space-y-0.5">
                {PROPERTY_LIST.map((p) => (
                  <li key={p.id}>
                    <a
                      href={`/${p.slug}`}
                      aria-current={p.id === property.id ? 'page' : undefined}
                      className={`flex items-center gap-2.5 rounded-md px-2 py-1.5 text-[14px] ${
                        p.id === property.id
                          ? 'bg-black/[0.07] dark:bg-white/10 font-medium'
                          : 'text-ink-2 dark:text-[#aeaeb2] hover:bg-black/[0.04] dark:hover:bg-white/5'
                      }`}
                    >
                      <img src={p.cardImage} alt="" className="w-5 h-5 rounded-[5px] object-cover" />
                      {p.locality}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </aside>

        {/* ── Content ── */}
        <main className="min-w-0 pb-6">
          {/* Path bar (Finder style) */}
          <nav aria-label="Breadcrumb" className="pt-5 text-[13px] text-ink-3 flex items-center gap-1 overflow-x-auto no-scrollbar whitespace-nowrap">
            <a href="/" className="hover:text-ink dark:hover:text-white">NestLife</a>
            <ChevronRight className="w-3 h-3 shrink-0" />
            <a href="/#residences" className="hover:text-ink dark:hover:text-white">Hyderabad</a>
            <ChevronRight className="w-3 h-3 shrink-0" />
            <a href={`/${property.slug}`} className="hover:text-ink dark:hover:text-white">{property.breadcrumbLabel}</a>
            <ChevronRight className="w-3 h-3 shrink-0" />
            <span aria-current="page" className="text-ink-2 dark:text-[#aeaeb2]">{property.name}</span>
          </nav>

          {/* Title */}
          <section id="overview" className="scroll-mt-28 lg:scroll-mt-20">
            <div className="mt-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h1 className="text-[24px] sm:text-[34px] font-bold leading-tight">{property.name}</h1>
                <p className="mt-1 text-[14px] text-ink-2 dark:text-[#aeaeb2]">
                  Co-living for {property.audience} · {property.locality}, Hyderabad
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0 pt-1">
                <ShareButton property={property} withLabel />
                <a href={property.mapsLink} target="_blank" rel="noopener" className="mac-btn !h-8 !px-3 !text-[13px] hidden sm:inline-flex">
                  <Navigation className="w-3.5 h-3.5" /> Directions
                </a>
              </div>
            </div>
            <p className="mt-2 text-[13px] text-ink-3 flex items-start gap-1">
              <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>
                {property.address}{' '}
                <a href={property.mapsLink} target="_blank" rel="noopener" className="sm:hidden text-brand dark:text-[#6fd34f] font-medium">
                  Directions
                </a>
              </span>
            </p>

            <div className="mt-4">
              <PhotoCarousel
                photos={property.photos}
                onOpen={setLightbox}
                overlay={
                  <span className="absolute left-2.5 top-2.5 rounded-full mac-material text-ink dark:text-white text-[12px] font-medium px-2.5 py-1 shadow-[0_0_0_0.5px_rgba(0,0,0,0.1)]">
                    {property.badges[0]}
                  </span>
                }
              />
            </div>

            {/* Price + highlights */}
            <div className="mt-4 mac-panel p-4 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="lg:hidden">
                <p className="mac-label">Starts from</p>
                <p className="text-[26px] font-semibold tracking-tight leading-tight">
                  {formatINR(price)}
                  <span className="text-[15px] font-normal text-ink-3"> / month</span>
                </p>
              </div>
              <ul className="flex flex-wrap gap-x-5 gap-y-2.5 sm:ml-auto lg:ml-0">
                {property.ratingText && (
                  <li className="flex items-center gap-2 text-[14px]">
                    <GlyphTile Icon={Star} color="#ff9f0a" size={22} /> {property.ratingText} on Google
                  </li>
                )}
                {highlights.map((h) => (
                  <li key={h.label} className="flex items-center gap-2 text-[14px]">
                    <GlyphTile Icon={h.Icon} color={h.color} size={22} /> {h.label}
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-2 text-[12px] text-ink-3">
              Starting rents shown; final rent varies by occupancy and AC / Non-AC choice.
            </p>
          </section>

          {/* Section switcher (phones) */}
          <div className="lg:hidden sticky top-0 z-30 -mx-4 mt-5 px-4 py-2 mac-material border-b mac-hairline">
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {sections.slice(1).map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors ${
                    activeSection === s.id
                      ? 'bg-ink text-white dark:bg-white dark:text-ink'
                      : 'bg-black/[0.05] dark:bg-white/10 text-ink-2 dark:text-[#aeaeb2]'
                  }`}
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>

          <Section id="rooms" title="Rooms & Prices" subtitle="Choose a room to see photos and reserve.">
            <div className="mac-panel overflow-hidden mac-rows">
              {property.occupancies.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => openReserve(o.id)}
                  className="w-full flex items-center gap-3.5 px-3.5 py-3 text-left hover:bg-black/[0.025] dark:hover:bg-white/[0.04] transition-colors"
                >
                  <span className="relative shrink-0">
                    <img src={o.photos[0]?.src} alt={o.photos[0]?.alt} loading="lazy" className="w-[72px] h-[54px] rounded-lg object-cover" />
                    {o.photos.length > 1 && (
                      <span className="absolute right-1 bottom-1 rounded bg-black/55 text-white text-[10px] px-1">{o.photos.length}</span>
                    )}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-[15px] font-semibold">{o.label}</span>
                    <span className="block text-[13px] text-ink-3">
                      {bedsLabel(o.beds)}
                      {o.note ? ` · ${o.note}` : ''}
                    </span>
                  </span>
                  <span className="text-right shrink-0">
                    {o.acPrice && o.price !== null ? (
                      <>
                        <span className="block text-[15px] font-semibold">{formatINR(o.price)} <span className="text-[12px] font-normal text-ink-3">non-AC</span></span>
                        <span className="block text-[15px] font-semibold text-[#0a84ff]">{formatINR(o.acPrice)} <span className="text-[12px] font-normal text-ink-3">AC</span></span>
                        <span className="block text-[12px] text-ink-3">per month</span>
                      </>
                    ) : (
                      <>
                        <span className="block text-[15px] font-semibold">{priceLabel(o)}</span>
                        {o.price !== null && <span className="block text-[12px] text-ink-3">per month</span>}
                      </>
                    )}
                  </span>
                  <ChevronRight className="w-4 h-4 text-ink-3 shrink-0" />
                </button>
              ))}
            </div>
          </Section>

          <Section id="amenities" title="Amenities">
            <div className="mac-panel p-4 space-y-5">
              {[
                { label: 'In your room', items: property.roomAmenities },
                { label: 'Services', items: property.services },
              ].map((g) => (
                <div key={g.label}>
                  <p className="mac-label mb-2.5">{g.label}</p>
                  <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3">
                    {g.items.map((a) => (
                      <li key={a.label} className="flex items-center gap-2.5 text-[14px] min-w-0">
                        <AmenityTile icon={a.icon} />
                        <span className="leading-snug">{a.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Section>

          {gameZone.length > 0 && (
            <Section id="game-zone" title="Game zone" subtitle="Unwind after work with the other residents.">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {gameZone.map(({ p, index }) => (
                  <button key={p.src} type="button" onClick={() => setLightbox(index)} className="group relative aspect-[4/3] rounded-xl overflow-hidden mac-panel">
                    <img src={smallSrc(p.src)} alt={p.alt} loading="lazy" className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-2.5 pb-2 pt-6 text-left text-[12px] text-white">{p.caption}</span>
                  </button>
                ))}
              </div>
            </Section>
          )}

          {property.foodMenu && (
            <Section id="food" title="Food Menu" subtitle="Three home-style meals, every day.">
              <FoodMenuSection menu={property.foodMenu} />
            </Section>
          )}

          <Section title="About">
            <div className="mac-panel p-4">
              <div className={`space-y-2.5 text-[15px] leading-relaxed text-ink-2 dark:text-[#c7c7cc] ${descOpen ? '' : 'line-clamp-3'}`}>
                {property.description.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              <button type="button" onClick={() => setDescOpen((v) => !v)} className="mt-1.5 text-[14px] font-medium text-brand dark:text-[#6fd34f]">
                {descOpen ? 'Show less' : 'More'}
              </button>
            </div>
          </Section>

          <Section id="location" title="Location" subtitle="Getting here and places nearby">
            <div className="mac-panel overflow-hidden">
              <div className="aspect-[16/10] sm:aspect-[16/7] bg-black/5">
                <iframe
                  title={`Map of ${property.name}`}
                  src={property.mapsEmbed}
                  loading="lazy"
                  className="w-full h-full border-0"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <ul className="mac-rows">
                {property.nearby.map((n) => (
                  <li key={n.name} className="flex items-center gap-3 px-3.5 py-2.5 text-[14px]">
                    <MapPin className="w-4 h-4 text-[#ff3b30] shrink-0" />
                    <span className="flex-1">{n.name}</span>
                    {n.distance && <span className="text-ink-3">{n.distance}</span>}
                  </li>
                ))}
                <li>
                  <a href={property.mapsLink} target="_blank" rel="noopener" className="flex items-center gap-3 px-3.5 py-2.5 text-[14px] text-brand dark:text-[#6fd34f] font-medium hover:bg-black/[0.025]">
                    <Navigation className="w-4 h-4 shrink-0" />
                    <span className="flex-1">Open in Google Maps</span>
                    <ChevronRight className="w-4 h-4 text-ink-3" />
                  </a>
                </li>
              </ul>
            </div>
          </Section>

          <Section id="feedback" title="Feedback" subtitle="What our residents say">
            <Feedback branch={property.id} />
          </Section>

          <Section title="Frequently asked questions">
            <FaqSection branch={property.id} />
          </Section>

          <Section title="Also by NestLife">
            <div className="max-w-md">
              <PropertyCard property={other} />
            </div>
          </Section>
        </main>

        {/* ── Inspector (desktop) ── */}
        <aside className="hidden lg:block">
          <div className="sticky top-[100px] pt-5">
            <BookingPanel property={property} tab={tab} onTabChange={setTab} onReserve={(room) => openReserve(room, true)} />
          </div>
        </aside>
      </div>

      <SiteFooter />

      {/* Phone action bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40 mac-material border-t mac-hairline px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-[11px] text-ink-3 leading-none">from</p>
          <p className="text-[17px] font-semibold leading-tight">
            {formatINR(price)}
            <span className="text-[12px] font-normal text-ink-3">/mo</span>
          </p>
        </div>
        <button type="button" onClick={() => openReserve()} className="mac-btn !h-10 !text-[14px]">
          Reserve
        </button>
        <button type="button" onClick={() => setVisitOpen(true)} className="mac-btn-primary !h-10 !text-[14px]">
          Schedule Visit
        </button>
      </div>

      <FloatingContact property={property} raised />

      <Modal open={visitOpen} onClose={() => setVisitOpen(false)} title="Schedule a Visit" subtitle={property.name}>
        <ScheduleVisitForm property={property} onDone={() => setVisitOpen(false)} />
      </Modal>

      <ReserveModal
        open={reserve.open}
        onClose={() => setReserve({ open: false })}
        property={property}
        initialRoom={reserve.room}
        skipRoomStep={reserve.skip}
      />

      <CallbackModal open={callbackOpen} onClose={() => setCallbackOpen(false)} defaultBranch={property.id} />

      <Lightbox
        photos={property.photos}
        activeIndex={lightbox}
        onClose={() => setLightbox(null)}
        onStep={(d) => setLightbox((i) => (i === null ? null : (i + d + property.photos.length) % property.photos.length))}
      />
    </div>
  );
}
