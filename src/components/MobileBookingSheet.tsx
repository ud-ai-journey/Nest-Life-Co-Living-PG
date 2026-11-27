import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  MessageSquare,
  X,
} from 'lucide-react';
import { BRANCHES, TARIFF_PLANS, type BranchId } from '../data/nestlife';
import { ResilientImage } from './ResilientImage';

interface MobileBookingSheetProps {
  isOpen: boolean;
  onClose: () => void;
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

export function MobileBookingSheet({
  isOpen,
  onClose,
  selectedBranch,
  onBranchChange,
  sharing,
  onSharingChange,
  whatsappTarget,
  onWhatsappTargetChange,
}: MobileBookingSheetProps) {
  const todayIso = useMemo(() => new Date().toISOString().split('T')[0], []);

  const [step, setStep] = useState<1 | 2>(1);
  const [gender, setGender] = useState<string>('Men');
  const [cooling, setCooling] = useState<string>('AC Room');
  const [duration, setDuration] = useState<string>('Monthly');
  const [moveInDate, setMoveInDate] = useState<string>(todayIso);
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    setStep(1);
    setFormError(null);
    setWhatsappUrl(null);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const activeBranch = BRANCHES[selectedBranch];
  const activePlan = useMemo(
    () => TARIFF_PLANS.find((p) => p.sharingValue === sharing) ?? TARIFF_PLANS[1],
    [sharing]
  );

  const liveTariffLabel = useMemo(() => {
    if (selectedBranch === 'gowlidoddi' && activePlan.gowlidoddiPriceRange) {
      return `${activePlan.gowlidoddiPriceRange} / mo`;
    }
    return `${activePlan.priceRange} / mo`;
  }, [selectedBranch, activePlan]);

  const previewSrc = useMemo(() => {
    if (selectedBranch === 'gowlidoddi') return '/images/residence-collage.png';
    return activePlan.image;
  }, [selectedBranch, activePlan.image]);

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

  if (!isOpen) return null;

  const handleNextStep = () => {
    if (!moveInDate) {
      setFormError('Please select your expected move-in date.');
      return;
    }
    setFormError(null);
    setStep(2);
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

    setWhatsappUrl(`https://wa.me/${whatsappTarget}?text=${encodeURIComponent(message)}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 md:hidden bg-black/65 backdrop-blur-sm flex items-end"
      role="dialog"
      aria-modal="true"
      aria-label="Quick Mobile Suite Reservation"
      onClick={onClose}
    >
      <div
        className="w-full max-h-[90dvh] bg-white dark:bg-[#0F192D] dark:border-t dark:border-slate-800 rounded-t-3xl flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle + Sheet Header */}
        <div className="pt-2.5 pb-3 px-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div
            className="w-10 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto mb-2.5"
            aria-hidden="true"
          />
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700">
                <ResilientImage
                  src={previewSrc}
                  alt={activeBranch.shortName}
                  loading="eager"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-semibold text-nest-navy dark:text-sky-400 uppercase tracking-wider">
                  Step {step} of 2 · {liveTariffLabel}
                </p>
                <h2 className="font-display font-bold text-sm text-midnight dark:text-slate-50 truncate">
                  {activeBranch.id === 'financial-district' ? 'Financial District' : 'Gowlidoddi'} ·{' '}
                  {sharing}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking sheet"
              className="w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Sheet Body */}
        {step === 1 ? (
          <>
            <div className="p-4 space-y-4 overflow-y-auto flex-1">
              {/* Branch */}
              <div>
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Campus Location
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {Object.values(BRANCHES).map((branch) => {
                    const selected = selectedBranch === branch.id;
                    return (
                      <button
                        key={branch.id}
                        type="button"
                        onClick={() => {
                          onBranchChange(branch.id);
                          setWhatsappUrl(null);
                        }}
                        className={`min-h-[52px] p-3 rounded-xl border text-left transition-colors ${
                          selected
                            ? 'border-midnight bg-slate-50 ring-1 ring-midnight dark:border-sky-400 dark:bg-[#142544] dark:ring-sky-400'
                            : 'border-slate-200 bg-white dark:border-slate-700/80 dark:bg-[#0B1528]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-display font-bold text-xs text-midnight dark:text-slate-100 truncate">
                            {branch.id === 'financial-district' ? 'Financial District' : 'Gowlidoddi'}
                          </span>
                          {selected && (
                            <Check className="w-3.5 h-3.5 text-midnight dark:text-sky-400 shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {branch.commuteHighlight}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Suite Tier */}
              <div>
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Suite Configuration
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {TARIFF_PLANS.map((plan) => {
                    const selected = sharing === plan.sharingValue;
                    const label =
                      plan.id === 'triple' ? 'Triple' : plan.id === 'double' ? 'Double' : 'Private';
                    const price =
                      selectedBranch === 'gowlidoddi' && plan.id !== 'single'
                        ? 'From ₹11k'
                        : plan.id === 'triple'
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
                          setWhatsappUrl(null);
                        }}
                        className={`min-h-[54px] p-2.5 rounded-xl border text-left transition-colors ${
                          selected
                            ? 'border-midnight bg-slate-50 ring-1 ring-midnight dark:border-sky-400 dark:bg-[#142544] dark:ring-sky-400'
                            : 'border-slate-200 bg-white dark:border-slate-700/80 dark:bg-[#0B1528]'
                        }`}
                      >
                        <p className="font-display font-bold text-xs text-midnight dark:text-slate-100 truncate">
                          {label}
                        </p>
                        <p className="font-mono text-[11px] font-semibold text-nest-green-dark dark:text-lime-400 tabular-nums mt-0.5 truncate">
                          {price}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Resident Type */}
              <div>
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
                        onClick={() => setGender(cat)}
                        className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-white text-midnight shadow-sm dark:bg-[#0B1323] dark:text-white dark:ring-1 dark:ring-white/10'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Climate + Stay Plan */}
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Climate
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#14223B]">
                    {CLIMATE_OPTIONS.map((opt) => {
                      const active = cooling === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setCooling(opt)}
                          className={`min-h-[40px] rounded-lg text-xs font-semibold transition-colors ${
                            active
                              ? 'bg-white text-midnight shadow-sm dark:bg-[#0B1323] dark:text-white dark:ring-1 dark:ring-white/10'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {opt === 'AC Room' ? 'AC' : 'Non-AC'}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    Stay Plan
                  </span>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#14223B]">
                    {STAY_PLANS.map((plan) => {
                      const active = duration === plan;
                      return (
                        <button
                          key={plan}
                          type="button"
                          onClick={() => setDuration(plan)}
                          className={`min-h-[40px] rounded-lg text-[11px] font-semibold transition-colors ${
                            active
                              ? 'bg-white text-midnight shadow-sm dark:bg-[#0B1323] dark:text-white dark:ring-1 dark:ring-white/10'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {plan === 'Monthly' ? 'Mo' : plan === 'Weekly' ? 'Wk' : 'Day'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Move-in Date */}
              <div>
                <label
                  htmlFor="sheet-movein"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Expected Move-in Date
                </label>
                <div className="relative">
                  <Calendar
                    className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="sheet-movein"
                    type="date"
                    min={todayIso}
                    value={moveInDate}
                    onChange={(e) => setMoveInDate(e.target.value)}
                    className="w-full min-w-0 min-h-[44px] rounded-xl border border-slate-300 bg-alabaster/60 dark:border-slate-700 dark:bg-[#091120] dark:text-slate-100 dark:[color-scheme:dark] pl-10 pr-3.5 py-2 text-base font-mono tabular-nums focus:border-midnight dark:focus:border-sky-400 outline-none"
                  />
                </div>
              </div>

              {/* Micro-Proof Adjacent to CTA */}
              <p className="text-[11.5px] text-slate-600 dark:text-slate-300 bg-alabaster dark:bg-[#091120] rounded-xl p-3 border border-slate-200/80 dark:border-slate-800 leading-relaxed">
                &ldquo;{activeBranch.microQuote.text}&rdquo;{' '}
                <span className="font-semibold text-midnight dark:text-nest-gold">
                  — {activeBranch.microQuote.author}
                </span>
              </p>

              {formError && (
                <p role="alert" className="text-xs font-semibold text-red-700 dark:text-red-400">
                  {formError}
                </p>
              )}
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-[#0F192D] shrink-0">
              <button
                type="button"
                onClick={handleNextStep}
                className="w-full min-h-[48px] px-5 rounded-xl bg-midnight hover:bg-nest-navy dark:bg-nest-green dark:hover:bg-nest-green-dark text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <span>Next: Enter Contact Details</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
            <div className="p-4 space-y-4 overflow-y-auto flex-1">
              {/* Compact Summary Row */}
              <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-alabaster dark:bg-[#091120] border border-slate-200/80 dark:border-slate-800 text-xs">
                <div className="min-w-0">
                  <p className="font-semibold text-midnight dark:text-slate-100 truncate">
                    {activeBranch.id === 'financial-district' ? 'Financial District' : 'Gowlidoddi'}{' '}
                    · {sharing} ({cooling === 'AC Room' ? 'AC' : 'Non-AC'})
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {gender} · {duration} · Move-in {formattedMoveIn}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setWhatsappUrl(null);
                  }}
                  className="text-nest-navy dark:text-sky-400 font-semibold px-2 py-1 shrink-0"
                >
                  Change
                </button>
              </div>

              <div>
                <label
                  htmlFor="sheet-name"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Full Name *
                </label>
                <input
                  id="sheet-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setWhatsappUrl(null);
                  }}
                  placeholder="Rohan Kulkarni"
                  className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-alabaster/60 focus:bg-white dark:border-slate-700 dark:bg-[#091120] dark:focus:bg-[#0B1528] dark:text-slate-100 dark:placeholder:text-slate-500 px-3.5 py-2.5 text-base focus:border-midnight dark:focus:border-sky-400 outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="sheet-phone"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Mobile Number *
                </label>
                <input
                  id="sheet-phone"
                  type="tel"
                  inputMode="numeric"
                  required
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setWhatsappUrl(null);
                  }}
                  placeholder="10-digit mobile number"
                  className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-alabaster/60 focus:bg-white dark:border-slate-700 dark:bg-[#091120] dark:focus:bg-[#0B1528] dark:text-slate-100 dark:placeholder:text-slate-500 px-3.5 py-2.5 text-base font-mono tabular-nums focus:border-midnight dark:focus:border-sky-400 outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="sheet-desk"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Preferred WhatsApp Desk
                </label>
                <select
                  id="sheet-desk"
                  value={whatsappTarget}
                  onChange={(e) => {
                    onWhatsappTargetChange(e.target.value);
                    setWhatsappUrl(null);
                  }}
                  className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-alabaster/60 focus:bg-white dark:border-slate-700 dark:bg-[#091120] dark:focus:bg-[#0B1528] dark:text-slate-100 dark:[color-scheme:dark] px-3.5 py-2.5 text-base font-medium focus:border-midnight dark:focus:border-sky-400 outline-none"
                >
                  <option value="918341905059">+91 83419 05059 (Primary Desk)</option>
                  <option value="917989405059">+91 79894 05059 (Branch Desk)</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="sheet-notes"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Workplace or Visit Time (Optional)
                </label>
                <input
                  id="sheet-notes"
                  type="text"
                  value={notes}
                  onChange={(e) => {
                    setNotes(e.target.value);
                    setWhatsappUrl(null);
                  }}
                  placeholder="Visiting today at 6:30 PM near WaveRock"
                  className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-alabaster/60 focus:bg-white dark:border-slate-700 dark:bg-[#091120] dark:focus:bg-[#0B1528] dark:text-slate-100 dark:placeholder:text-slate-500 px-3.5 py-2.5 text-base focus:border-midnight dark:focus:border-sky-400 outline-none"
                />
              </div>

              {formError && (
                <p role="alert" className="text-xs font-semibold text-red-700 dark:text-red-400">
                  {formError}
                </p>
              )}
            </div>

            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-[#0F192D] shrink-0">
              {!whatsappUrl ? (
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    aria-label="Back to step 1"
                    className="min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Back</span>
                  </button>
                  <button
                    type="submit"
                    className="flex-1 min-h-[48px] px-4 rounded-xl bg-midnight hover:bg-nest-navy dark:bg-nest-green dark:hover:bg-nest-green-dark text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Generate WhatsApp Pass</span>
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setWhatsappUrl(null)}
                    className="min-h-[48px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold shrink-0"
                  >
                    Edit
                  </button>
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-h-[48px] px-4 rounded-xl bg-nest-green hover:bg-nest-green-dark text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span>Send on WhatsApp</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
