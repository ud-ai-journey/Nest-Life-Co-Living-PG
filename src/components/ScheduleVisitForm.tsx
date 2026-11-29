import { useState } from 'react';
import type { Property } from '../data/nestlife';
import { cleanMobile, formatDate, isValidMobile, todayISO, whatsappHref } from '../lib/contact';
import { DateField, FieldError, FormNote, MobileField, PrimaryButton, Segmented, TextField } from './FormFields';
import { WhatsAppIcon } from './Icons';

type DayOpt = 'today' | 'tomorrow' | 'pick';
type Slot = 'morning' | 'afternoon' | 'evening';

const SLOTS: Record<Slot, { label: string; hint: string }> = {
  morning: { label: 'Morning', hint: '10 AM – 12 PM' },
  afternoon: { label: 'Afternoon', hint: '12 – 4 PM' },
  evening: { label: 'Evening', hint: '4 – 7 PM' },
};

export function ScheduleVisitForm({ property, onDone }: { property: Property; onDone?: () => void }) {
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [day, setDay] = useState<DayOpt>('today');
  const [date, setDate] = useState(todayISO(2));
  const [slot, setSlot] = useState<Slot>('evening');
  const [error, setError] = useState('');

  const visitDate = day === 'today' ? todayISO() : day === 'tomorrow' ? todayISO(1) : date;

  const submit = () => {
    if (!name.trim()) return setError('Please enter your name.');
    if (!isValidMobile(mobile)) return setError('Please enter a valid 10-digit mobile number.');
    if (!visitDate) return setError('Please pick a visit date.');
    setError('');
    const s = SLOTS[slot];
    const msg = [
      `Hi NestLife, I'd like to schedule a visit to ${property.name}.`,
      '',
      `Name: ${name.trim()}`,
      `Mobile: +91 ${cleanMobile(mobile)}`,
      `Visit: ${formatDate(visitDate)}, ${s.label} (${s.hint})`,
    ].join('\n');
    window.open(whatsappHref(property.phone, msg), '_blank', 'noopener');
    onDone?.();
  };

  return (
    <div className="space-y-3.5">
      <div className="space-y-2">
        <TextField label="Name" value={name} onChange={setName} placeholder="Full name" autoComplete="name" />
        <MobileField value={mobile} onChange={setMobile} />
      </div>
      <Segmented
        label="Day"
        value={day}
        onChange={setDay}
        options={[
          { id: 'today', label: 'Today' },
          { id: 'tomorrow', label: 'Tomorrow' },
          { id: 'pick', label: 'Pick date' },
        ]}
      />
      {day === 'pick' && <DateField label="Visit date" value={date} min={todayISO()} onChange={setDate} />}
      <div>
        <Segmented
          label="Time"
          value={slot}
          onChange={setSlot}
          options={(Object.keys(SLOTS) as Slot[]).map((id) => ({ id, label: SLOTS[id].label }))}
        />
        <p className="mt-1.5 text-[12px] text-ink-3">{SLOTS[slot].hint}</p>
      </div>
      {error && <FieldError>{error}</FieldError>}
      <PrimaryButton onClick={submit}>
        <WhatsAppIcon className="w-4 h-4" /> Schedule Visit
      </PrimaryButton>
      <FormNote>Free visit · No brokerage · We confirm your slot on WhatsApp</FormNote>
    </div>
  );
}
