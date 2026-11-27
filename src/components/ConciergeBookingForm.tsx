import { FormEvent, RefObject, useMemo, useState } from 'react';
import { ArrowUpRight, Calendar, Check, MapPin, MessageSquare, Phone } from 'lucide-react';
import { BRANCHES, TARIFF_PLANS, type BranchId } from '../data/nestlife';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

interface ConciergeBookingFormProps {
  sectionRef: RefObject<HTMLElement | null>;
  selectedBranch: BranchId;
  onBranchChange: (branchId: BranchId) => void;
  sharing: string;
  onSharingChange: (sharingValue: string) => void;
  whatsappTarget: string;
  onWhatsappTargetChange: (target: string) => void;
}

const RESIDENT_CATEGORIES = ['Men', 'Women', 'Couple / Co-living'] as const;
const CLIMATE_OPTIONS = ['AC Room', 'Non-AC Room'] as const;
const STAY_PLANS = ['Monthly', 'Weekly', 'Daily'] as const;

export function ConciergeBookingForm({
  sectionRef,
  selectedBranch,
  onBranchChange,
  sharing,
  onSharingChange,
  whatsappTarget,
  onWhatsappTargetChange,
}: ConciergeBookingFormProps) {
  const todayIso = useMemo(() => new Date().toISOString().split('T')[0], []);

  const [gender, setGender] = useState<string>('Men');
  const [cooling, setCooling] = useState<string>('AC Room');
  const [duration, setDuration] = useState<string>('Monthly');
  const [moveInDate, setMoveInDate] = useState<string>(todayIso);
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedWhatsappUrl, setSubmittedWhatsappUrl] = useState<string | null>(null);

  const activeBranch = BRANCHES[selectedBranch];
  const activePlan = useMemo(
    () => TARIFF_PLANS.find((p) => p.sharingValue === sharing) ?? TARIFF_PLANS[1],
    [sharing]
  );

  const liveTariffLabel = useMemo(() => {
    if (selectedBranch === 'gowlidoddi' && sharing !== 'Single / Private Room') {
      return 'From ₹11,000 / mo';
    }
    return `${activePlan.priceRange} / mo`;
  }, [selectedBranch, sharing, activePlan.priceRange]);

  const propertyPreviewSrc = useMemo(() => {
    if (selectedBranch === 'gowlidoddi') {
      return '/images/residence-collage.png';
    }
    if (sharing === 'Triple Sharing') {
      return '/images/suite-triple-desk.jpg';
    }
    if (sharing === 'Single / Private Room') {
      return '/images/corridor-led.jpg';
    }
    return activeBranch.previewImage;
  }, [selectedBranch, sharing, activeBranch.previewImage]);

  const formattedMoveIn = useMemo(() => {
    if (!moveInDate) return 'Flexible';
    const parsed = new Date(`${moveInDate}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return moveInDate;
    return parsed.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }, [moveInDate]);

  const clearConfirmation = () => {
    if (submittedWhatsappUrl) setSubmittedWhatsappUrl(null);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanedName = name.trim();
    const digitsOnly = phone.replace(/\D/g, '');

    if (cleanedName.length < 2) {
      setFormError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (digitsOnly.length < 10) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!moveInDate) {
      setFormError('Please select your expected move-in date.');
      return;
    }

    setFormError(null);
    const message = [
      'Hello NestLife Co-Living Team, I would like to schedule a tour / reserve a suite.',
      '',
      `*Branch:* ${activeBranch.name}`,
      `*Name:* ${cleanedName}`,
      `*Phone:* ${phone.trim()}`,
      `*Resident Type:* ${gender}`,
      `*Suite / Sharing:* ${sharing} (${cooling})`,
      `*Stay Plan:* ${duration}`,
      `*Estimated Tariff:* ${liveTariffLabel}`,
      `*Expected Move-in:* ${formattedMoveIn}`,
      notes.trim() ? `*Notes:* ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    setSubmittedWhatsappUrl(
      `https://wa.me/${whatsappTarget}?text=${encodeURIComponent(message)}`
    );
  };

  return (
    <section
      ref={sectionRef}
      id="book"
      aria-labelledby="concierge-booking-heading"
      className="py-10 sm:py-16 lg:py-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <Reveal>
        <div className="bg-white dark:bg-[#0F192D] rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden grid lg:grid-cols-12 shadow-sm dark:shadow-black/30">
          {/* Blue Concierge Panel: compact visual header on mobile, full summary folio on desktop */}
          <div className="lg:col-span-5 min-w-0 bg-midnight dark:bg-[#081226] text-white flex flex-col justify-between">
            <div>
              {/* Live Selected Property Photo */}
              <div className="relative aspect-[16/9] lg:aspect-[16/10] w-full overflow-hidden bg-slate-900">
                <ResilientImage
                  key={`${selectedBranch}-${propertyPreviewSrc}`}
                  src={propertyPreviewSrc}
                  alt={activeBranch.previewCaption}
                  loading="eager"
                  className="w-full h-full object-cover transition-opacity duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/45 dark:from-[#081226] dark:via-[#081226]/50 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 sm:bottom-3.5 sm:left-7 sm:right-7 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-nest-gold tracking-wide truncate">
                      {activeBranch.kicker}
                    </p>
                    <p className="font-display font-bold text-sm sm:text-base text-white mt-0.5 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-nest-gold shrink-0" aria-hidden="true" />
                      <span className="truncate">{activeBranch.landmarkLine}</span>
                    </p>
                  </div>
                  <p className="lg:hidden font-mono text-xs font-semibold text-nest-gold tabular-nums shrink-0">
                    {liveTariffLabel}
                  </p>
                </div>
              </div>

              <div className="px-4 pt-3.5 pb-4 sm:px-8 sm:pt-6 sm:pb-6 lg:px-10">
                <h2
                  id="concierge-booking-heading"
                  className="font-display font-extrabold text-xl sm:text-2xl lg:text-3xl leading-tight text-balance"
                >
                  Reserve Your Suite or Book a Private Tour
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-1.5 sm:mt-2 leading-relaxed">
                  Zero brokerage and transparent tariffs. Switch residence or suite below to
                  preview your stay.
                </p>

                {/* Desktop Live Reservation Ledger */}
                <dl className="hidden lg:block mt-6 border-t border-white/15 divide-y divide-white/10 text-sm">
                  <div className="py-3 flex items-baseline justify-between gap-4">
                    <dt className="text-xs text-slate-400 shrink-0">Residence</dt>
                    <dd className="font-semibold text-white text-right">
                      {activeBranch.shortName}
                    </dd>
                  </div>
                  <div className="py-3 flex items-baseline justify-between gap-4">
                    <dt className="text-xs text-slate-400 shrink-0">Suite Tier</dt>
                    <dd className="font-semibold text-white text-right">{sharing}</dd>
                  </div>
                  <div className="py-3 flex items-baseline justify-between gap-4">
                    <dt className="text-xs text-slate-400 shrink-0">Tariff Range</dt>
                    <dd className="font-mono font-semibold text-nest-gold tabular-nums text-right">
                      {liveTariffLabel}
                    </dd>
                  </div>
                  <div className="py-3 flex items-baseline justify-between gap-4">
                    <dt className="text-xs text-slate-400 shrink-0">Stay Profile</dt>
                    <dd className="text-slate-200 text-right">
                      {gender} · {cooling} · {duration}
                    </dd>
                  </div>
                  <div className="py-3 flex items-baseline justify-between gap-4">
                    <dt className="text-xs text-slate-400 shrink-0">Move-in Date</dt>
                    <dd className="font-mono text-slate-200 tabular-nums text-right">
                      {formattedMoveIn}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="hidden lg:block px-10 pb-9 pt-5 border-t border-white/15 space-y-2.5">
              <p className="text-xs text-slate-400">
                Includes 3 daily meals · Fibre Wi-Fi · Daily cleaning · 24×7 CCTV
              </p>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-mono text-slate-200 tabular-nums">
                <a
                  href="tel:+918341905059"
                  className="inline-flex items-center gap-1.5 py-1 hover:text-white transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-nest-gold" aria-hidden="true" />
                  <span>+91 83419 05059</span>
                </a>
                <a
                  href="tel:+917989405059"
                  className="inline-flex items-center gap-1.5 py-1 hover:text-white transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-nest-gold" aria-hidden="true" />
                  <span>+91 79894 05059</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Interactive Reservation Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 min-w-0 p-4 sm:p-8 lg:p-10 space-y-5 sm:space-y-6"
          >
            {/* Step 01: Residence & Suite */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                <h3 className="font-display font-bold text-sm text-midnight dark:text-slate-100">
                  01. Residence &amp; Suite
                </h3>
                <span className="text-[11px] sm:text-xs text-slate-400">Updates photo above</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-3" role="group" aria-label="Select branch">
                {Object.values(BRANCHES).map((branch) => {
                  const isSelected = selectedBranch === branch.id;
                  return (
                    <button
                      key={branch.id}
                      type="button"
                      onClick={() => {
                        onBranchChange(branch.id);
                        clearConfirmation();
                      }}
                      className={`min-w-0 text-left min-h-[54px] p-3 sm:p-4 rounded-xl border transition-colors ${
                        isSelected
                          ? 'border-midnight bg-slate-50 ring-1 ring-midnight dark:border-sky-400 dark:bg-[#142544] dark:ring-sky-400'
                          : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700/80 dark:bg-[#0B1528] dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="font-display font-bold text-xs sm:text-sm text-midnight dark:text-slate-100 truncate">
                          {branch.id === 'financial-district' ? 'Financial District' : 'Gowlidoddi'}
                        </span>
                        {isSelected && (
                          <Check
                            className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-midnight dark:text-sky-400 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {branch.id === 'financial-district' ? 'WaveRock SEZ' : 'Q-City & Wipro'}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div
                className="grid grid-cols-3 gap-2 sm:gap-3"
                role="group"
                aria-label="Select suite configuration"
              >
                {TARIFF_PLANS.map((plan) => {
                  const isSelected = sharing === plan.sharingValue;
                  const shortTitle =
                    plan.id === 'triple' ? 'Triple' : plan.id === 'double' ? 'Double' : 'Private';
                  const shortPrice =
                    plan.id === 'triple'
                      ? '₹8k–₹10k'
                      : plan.id === 'double'
                        ? '₹14k–₹16k'
                        : '₹24k–₹26k';
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => {
                        onSharingChange(plan.sharingValue);
                        clearConfirmation();
                      }}
                      className={`min-w-0 text-left min-h-[56px] p-2.5 sm:p-3.5 rounded-xl border transition-colors ${
                        isSelected
                          ? 'border-midnight bg-slate-50 ring-1 ring-midnight dark:border-sky-400 dark:bg-[#142544] dark:ring-sky-400'
                          : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700/80 dark:bg-[#0B1528] dark:hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display font-bold text-xs sm:text-[13px] text-midnight dark:text-slate-100 truncate">
                          <span className="sm:hidden">{shortTitle}</span>
                          <span className="hidden sm:inline">{plan.title}</span>
                        </span>
                        {isSelected && (
                          <Check
                            className="w-3.5 h-3.5 text-midnight dark:text-sky-400 shrink-0 hidden sm:block"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <p className="font-mono text-[11px] sm:text-xs font-semibold text-nest-green-dark dark:text-lime-400 tabular-nums mt-1 truncate">
                        <span className="sm:hidden">{shortPrice}</span>
                        <span className="hidden sm:inline">{plan.priceRange}</span>
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 02: Stay Preferences */}
            <div className="space-y-3.5">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-2">
                <h3 className="font-display font-bold text-sm text-midnight dark:text-slate-100">
                  02. Stay Preferences &amp; Move-in
                </h3>
              </div>

              <div className="space-y-3 sm:space-y-0 sm:grid sm:grid-cols-2 sm:gap-4">
                <div className="min-w-0">
                  <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Resident Category
                  </span>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#14223B]">
                    {RESIDENT_CATEGORIES.map((cat) => {
                      const label = cat === 'Couple / Co-living' ? 'Couple' : cat;
                      const active = gender === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setGender(cat);
                            clearConfirmation();
                          }}
                          className={`min-h-[42px] px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                            active
                              ? 'bg-white text-midnight shadow-sm dark:bg-[#0B1323] dark:text-white dark:ring-1 dark:ring-white/10'
                              : 'text-slate-600 hover:text-midnight dark:text-slate-300 dark:hover:text-white'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:gap-3 min-w-0">
                  <div className="min-w-0">
                    <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      Climate
                    </span>
                    <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#14223B]">
                      {CLIMATE_OPTIONS.map((opt) => {
                        const shortLabel = opt === 'AC Room' ? 'AC' : 'Non-AC';
                        const active = cooling === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setCooling(opt);
                              clearConfirmation();
                            }}
                            className={`min-h-[42px] px-1 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                              active
                                ? 'bg-white text-midnight shadow-sm dark:bg-[#0B1323] dark:text-white dark:ring-1 dark:ring-white/10'
                                : 'text-slate-600 hover:text-midnight dark:text-slate-300 dark:hover:text-white'
                            }`}
                          >
                            {shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="min-w-0">
                    <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                      Stay Plan
                    </span>
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#14223B]">
                      {STAY_PLANS.map((plan) => {
                        const shortLabel =
                          plan === 'Monthly' ? 'Mo' : plan === 'Weekly' ? 'Wk' : 'Day';
                        const active = duration === plan;
                        return (
                          <button
                            key={plan}
                            type="button"
                            onClick={() => {
                              setDuration(plan);
                              clearConfirmation();
                            }}
                            title={plan}
                            className={`min-h-[42px] px-1 rounded-lg text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
                              active
                                ? 'bg-white text-midnight shadow-sm dark:bg-[#0B1323] dark:text-white dark:ring-1 dark:ring-white/10'
                                : 'text-slate-600 hover:text-midnight dark:text-slate-300 dark:hover:text-white'
                            }`}
                          >
                            {shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div className="min-w-0">
                  <label
                    htmlFor="moveInDate"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Expected Move-in Date *
                  </label>
                  <div className="relative min-w-0">
                    <Calendar
                      className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="moveInDate"
                      type="date"
                      min={todayIso}
                      required
                      value={moveInDate}
                      onChange={(e) => {
                        setMoveInDate(e.target.value);
                        clearConfirmation();
                      }}
                      className="w-full min-w-0 max-w-full min-h-[46px] rounded-xl border border-slate-300 bg-alabaster/60 focus:bg-white dark:border-slate-700 dark:bg-[#091120] dark:focus:bg-[#0B1528] dark:text-slate-100 dark:[color-scheme:dark] pl-10 pr-3.5 py-2.5 text-base sm:text-sm font-mono tabular-nums focus:border-midnight focus:ring-1 focus:ring-midnight dark:focus:border-sky-400 dark:focus:ring-sky-400 outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="whatsapp-target"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Preferred WhatsApp Desk
                  </label>
                  <select
                    id="whatsapp-target"
                    value={whatsappTarget}
                    onChange={(e) => {
                      onWhatsappTargetChange(e.target.value);
                      clearConfirmation();
                    }}
                    className="w-full min-w-0 max-w-full min-h-[46px] rounded-xl border border-slate-300 bg-alabaster/60 focus:bg-white dark:border-slate-700 dark:bg-[#091120] dark:focus:bg-[#0B1528] dark:text-slate-100 dark:[color-scheme:dark] px-3.5 py-2.5 text-base sm:text-sm font-medium focus:border-midnight focus:ring-1 focus:ring-midnight dark:focus:border-sky-400 dark:focus:ring-sky-400 outline-none transition-colors"
                  >
                    <option value="918341905059">+91 83419 05059 (Primary Desk)</option>
                    <option value="917989405059">+91 79894 05059 (Branch Desk)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Step 03: Resident Contact */}
            <div className="space-y-3.5">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-2">
                <h3 className="font-display font-bold text-sm text-midnight dark:text-slate-100">
                  03. Your Contact Details
                </h3>
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div className="min-w-0">
                  <label
                    htmlFor="name"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      clearConfirmation();
                    }}
                    placeholder="Rohan Kulkarni"
                    className="w-full min-w-0 min-h-[46px] rounded-xl border border-slate-300 bg-alabaster/60 focus:bg-white dark:border-slate-700 dark:bg-[#091120] dark:focus:bg-[#0B1528] dark:text-slate-100 dark:placeholder:text-slate-500 px-3.5 py-2.5 text-base sm:text-sm focus:border-midnight focus:ring-1 focus:ring-midnight dark:focus:border-sky-400 dark:focus:ring-sky-400 outline-none transition-colors"
                  />
                </div>

                <div className="min-w-0">
                  <label
                    htmlFor="phone"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                  >
                    Mobile Number *
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    required
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      clearConfirmation();
                    }}
                    placeholder="10-digit mobile number"
                    className="w-full min-w-0 min-h-[46px] rounded-xl border border-slate-300 bg-alabaster/60 focus:bg-white dark:border-slate-700 dark:bg-[#091120] dark:focus:bg-[#0B1528] dark:text-slate-100 dark:placeholder:text-slate-500 px-3.5 py-2.5 text-base sm:text-sm font-mono tabular-nums focus:border-midnight focus:ring-1 focus:ring-midnight dark:focus:border-sky-400 dark:focus:ring-sky-400 outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="notes"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Workplace or Visit Time (Optional)
                </label>
                <textarea
                  id="notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => {
                    setNotes(e.target.value);
                    clearConfirmation();
                  }}
                  placeholder="Visiting today at 6:30 PM after work near WaveRock"
                  className="w-full rounded-xl border border-slate-300 bg-alabaster/60 focus:bg-white dark:border-slate-700 dark:bg-[#091120] dark:focus:bg-[#0B1528] dark:text-slate-100 dark:placeholder:text-slate-500 px-3.5 py-2.5 text-base sm:text-sm focus:border-midnight focus:ring-1 focus:ring-midnight dark:focus:border-sky-400 dark:focus:ring-sky-400 outline-none transition-colors"
                />
              </div>
            </div>

            {/* Compact Mobile Summary Strip directly above Submit */}
            <div className="lg:hidden border-t border-b border-slate-100 dark:border-slate-800 py-3 flex items-center justify-between gap-3 text-xs">
              <div className="min-w-0">
                <p className="font-semibold text-midnight dark:text-slate-100 truncate">
                  {activeBranch.id === 'financial-district' ? 'Financial District' : 'Gowlidoddi'} ·{' '}
                  {sharing}
                </p>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  {gender} · {cooling} · {duration} · {formattedMoveIn}
                </p>
              </div>
              <p className="font-mono font-semibold text-nest-green-dark dark:text-lime-400 tabular-nums shrink-0">
                {liveTariffLabel}
              </p>
            </div>

            {formError && (
              <p role="alert" className="text-xs font-semibold text-red-700 dark:text-red-400">
                {formError}
              </p>
            )}

            {!submittedWhatsappUrl ? (
              <button
                type="submit"
                className="w-full min-h-[48px] py-3.5 px-4 sm:px-5 rounded-xl bg-midnight hover:bg-nest-navy dark:bg-nest-green dark:hover:bg-nest-green-dark text-white font-semibold text-sm flex items-center justify-center gap-2 text-center transition-colors"
              >
                <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Reserve on WhatsApp</span>
              </button>
            ) : (
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-display font-bold text-midnight dark:text-slate-50">
                    Reservation Pass Ready
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                    {activeBranch.shortName} · {sharing} ({cooling}) · Move-in {formattedMoveIn}
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSubmittedWhatsappUrl(null)}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:hover:bg-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap"
                  >
                    Edit
                  </button>
                  <a
                    href={submittedWhatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-nest-green hover:bg-nest-green-dark text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    <span>Send on WhatsApp</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            )}
          </form>
        </div>
      </Reveal>
    </section>
  );
}
