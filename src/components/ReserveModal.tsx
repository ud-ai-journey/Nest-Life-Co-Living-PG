import { useEffect, useState } from 'react';
import { Check, MapPin } from 'lucide-react';
import { formatINR, type Occupancy, type Property } from '../data/nestlife';
import { cleanMobile, formatDate, isValidMobile, todayISO, whatsappHref } from '../lib/contact';
import { Modal } from './Modal';
import { PhotoCarousel } from './PhotoCarousel';
import { WhatsAppIcon, bedsLabel } from './Icons';
import { DateField, FieldError, MobileField, Segmented, TextField } from './FormFields';

type Step = 1 | 2 | 3;
type Stay = '3-6' | '6-12' | '12+';
type AcPref = 'ac' | 'non-ac' | 'either';

const STAY_LABEL: Record<Stay, string> = { '3-6': '3–6 months', '6-12': '6–12 months', '12+': '12+ months' };
const AC_LABEL: Record<AcPref, string> = { ac: 'AC', 'non-ac': 'Non-AC', either: 'Either' };

export function priceLabel(o: Occupancy): string {
  if (o.price === null) return 'Price on request';
  if (o.acPrice) return `${formatINR(o.price)} non-AC · ${formatINR(o.acPrice)} AC`;
  return o.priceTo ? `${formatINR(o.price)} – ${formatINR(o.priceTo)}` : formatINR(o.price);
}

interface Props {
  open: boolean;
  onClose: () => void;
  property: Property;
  initialRoom?: Occupancy['id'];
  /** Skip straight to the details step (used when the room was already chosen). */
  skipRoomStep?: boolean;
}

export function ReserveModal({ open, onClose, property, initialRoom, skipRoomStep }: Props) {
  const [step, setStep] = useState<Step>(1);
  const [roomId, setRoomId] = useState<Occupancy['id'] | undefined>(initialRoom);
  const [moveIn, setMoveIn] = useState(todayISO(7));
  const [stay, setStay] = useState<Stay>('6-12');
  const [ac, setAc] = useState<AcPref>('either');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setRoomId(initialRoom);
      setStep(initialRoom && skipRoomStep ? 2 : 1);
      setError('');
    }
  }, [open, initialRoom, skipRoomStep]);

  const room = property.occupancies.find((o) => o.id === roomId);
  const hasAcChoice = room?.id !== 'single';

  const next = () => {
    if (step === 1) {
      if (!room) return setError('Please choose a room type.');
      setError('');
      return setStep(2);
    }
    if (step === 2) {
      if (!moveIn) return setError('Please choose a move-in date.');
      if (!name.trim()) return setError('Please enter your name.');
      if (!isValidMobile(mobile)) return setError('Please enter a valid 10-digit mobile number.');
      setError('');
      return setStep(3);
    }
    if (!room) return;
    const msg = [
      `Hi NestLife, I'd like to reserve a bed at ${property.name}.`,
      '',
      `Room: ${room.label} (${priceLabel(room)}${room.price !== null ? '/mo' : ''})`,
      hasAcChoice ? `AC preference: ${AC_LABEL[ac]}` : '',
      `Move-in: ${formatDate(moveIn)}`,
      `Stay: ${STAY_LABEL[stay]}`,
      `Name: ${name.trim()}`,
      `Mobile: +91 ${cleanMobile(mobile)}`,
    ]
      .filter(Boolean)
      .join('\n');
    window.open(whatsappHref(property.phone, msg), '_blank', 'noopener');
    onClose();
  };

  const footer = (
    <>
      <button type="button" onClick={() => (step === 1 ? onClose() : setStep((step - 1) as Step))} className="mac-btn sm:min-w-[96px]">
        {step === 1 ? 'Cancel' : 'Back'}
      </button>
      <button type="button" onClick={next} className="mac-btn-primary sm:min-w-[160px]">
        {step === 3 ? (
          <>
            <WhatsAppIcon className="w-4 h-4" /> Confirm on WhatsApp
          </>
        ) : step === 1 ? (
          'Continue'
        ) : (
          'Review'
        )}
      </button>
    </>
  );

  const steps = ['Room', 'Details', 'Review'] as const;

  return (
    <Modal open={open} onClose={onClose} title="Reserve a Bed" subtitle={property.name} wide footer={footer}>
      {/* Progress */}
      <ol className="flex items-center gap-1.5 mb-4" aria-label="Progress">
        {steps.map((label, i) => {
          const n = (i + 1) as Step;
          const state = step > n ? 'done' : step === n ? 'active' : 'todo';
          return (
            <li key={label} className="flex-1">
              <div className={`h-1 rounded-full ${state === 'todo' ? 'bg-black/10 dark:bg-white/15' : 'bg-brand'}`} />
              <p
                className={`mt-1.5 text-[12px] font-medium ${
                  state === 'active' ? 'text-ink dark:text-white' : 'text-ink-3'
                }`}
              >
                {n}. {label}
              </p>
            </li>
          );
        })}
      </ol>

      {step === 1 && (
        <div role="radiogroup" aria-label="Room type" className="space-y-2.5">
          {property.occupancies.map((o) => {
            const selected = o.id === roomId;
            return (
              <div
                key={o.id}
                role="radio"
                aria-checked={selected}
                tabIndex={0}
                onClick={() => {
                  setRoomId(o.id);
                  setError('');
                }}
                onKeyDown={(e) => (e.key === ' ' || e.key === 'Enter') && setRoomId(o.id)}
                className={`mac-panel p-3 cursor-pointer outline-none transition-shadow ${
                  selected ? '!shadow-[0_0_0_2px_var(--color-brand),0_6px_20px_-8px_rgba(0,0,0,0.15)]' : ''
                }`}
              >
                <div className="grid grid-cols-[112px_1fr] sm:grid-cols-[200px_1fr] gap-3.5">
                  <div onClick={(e) => e.stopPropagation()}>
                    <PhotoCarousel photos={o.photos} compact className="aspect-[4/3]" />
                  </div>
                  <div className="min-w-0 flex flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-[15px] font-semibold text-ink dark:text-white">{o.label}</h3>
                        <p className="text-[12px] text-ink-3">{bedsLabel(o.beds)}</p>
                      </div>
                      <span
                        className={`w-5 h-5 shrink-0 rounded-full inline-flex items-center justify-center ${
                          selected ? 'bg-brand text-white' : 'border border-black/20 dark:border-white/25'
                        }`}
                        aria-hidden="true"
                      >
                        {selected && <Check className="w-3 h-3" strokeWidth={3} />}
                      </span>
                    </div>
                    <p className="mt-1 text-[15px] font-semibold text-ink dark:text-white">
                      {priceLabel(o)}
                      {o.price !== null && <span className="text-[13px] font-normal text-ink-3"> / month</span>}
                    </p>
                    {o.note && <p className="text-[12px] text-brand dark:text-[#6fd34f] font-medium">{o.note}</p>}
                    <ul className="hidden sm:flex flex-wrap gap-x-3 gap-y-1 mt-2 text-[12px] text-ink-2 dark:text-[#aeaeb2]">
                      {o.features.map((f) => (
                        <li key={f} className="inline-flex items-center gap-1">
                          <Check className="w-3 h-3 text-brand" strokeWidth={3} /> {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
          {error && <FieldError>{error}</FieldError>}
        </div>
      )}

      {step === 2 && room && (
        <div className="space-y-4">
          <div className="mac-panel flex items-center gap-3 p-2.5">
            <img src={room.photos[0]?.src} alt="" className="w-14 h-11 rounded-md object-cover" />
            <span className="flex-1 min-w-0">
              <span className="block text-[14px] font-semibold">{room.label}</span>
              <span className="block text-[12px] text-ink-3">
                {priceLabel(room)}
                {room.price !== null && ' / month'}
              </span>
            </span>
            <button type="button" onClick={() => setStep(1)} className="text-[13px] font-medium text-brand dark:text-[#6fd34f] px-2">
              Change
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <DateField label="Move-in date" value={moveIn} min={todayISO()} onChange={setMoveIn} />
            <Segmented
              label="Stay"
              value={stay}
              onChange={setStay}
              options={(Object.keys(STAY_LABEL) as Stay[]).map((id) => ({ id, label: STAY_LABEL[id] }))}
            />
          </div>
          {hasAcChoice && (
            <Segmented
              label="Room preference"
              value={ac}
              onChange={setAc}
              options={(Object.keys(AC_LABEL) as AcPref[]).map((id) => ({ id, label: AC_LABEL[id] }))}
            />
          )}
          <div className="grid sm:grid-cols-2 gap-2">
            <TextField label="Full name" value={name} onChange={setName} placeholder="Full name" autoComplete="name" />
            <MobileField value={mobile} onChange={setMobile} />
          </div>
          {error && <FieldError>{error}</FieldError>}
        </div>
      )}

      {step === 3 && room && (
        <div className="space-y-3">
          <div className="mac-panel overflow-hidden">
            <img src={room.photos[0]?.src} alt={room.photos[0]?.alt} className="w-full h-36 sm:h-44 object-cover" />
            <div className="px-4 pt-3 pb-1">
              <p className="text-[15px] font-semibold">{property.name}</p>
              <p className="flex items-start gap-1 text-[12px] text-ink-3 mt-0.5">
                <MapPin className="w-3 h-3 mt-0.5 shrink-0" /> {property.address}
              </p>
            </div>
            <dl className="mac-rows mt-2">
              {[
                ['Room', room.label],
                ['Rent', `${priceLabel(room)}${room.price !== null ? ' / month' : ''}`],
                ['Move-in', formatDate(moveIn)],
                ['Stay', STAY_LABEL[stay]],
                ...(hasAcChoice ? [['Preference', AC_LABEL[ac]]] : []),
                ['Name', name.trim()],
                ['Mobile', `+91 ${cleanMobile(mobile)}`],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 px-4 py-2.5 text-[14px]">
                  <dt className="text-ink-2 dark:text-[#aeaeb2]">{k}</dt>
                  <dd className="font-medium text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <p className="text-[12px] text-ink-3 text-center">
            No online payment. Our team confirms availability and next steps on WhatsApp.
          </p>
        </div>
      )}
    </Modal>
  );
}
