import { useState } from 'react';
import { Phone, X } from 'lucide-react';
import { PROPERTY_LIST, type Property } from '../data/nestlife';
import { displayPhone, telHref, whatsappHref } from '../lib/contact';
import { WhatsAppIcon } from './Icons';

type Mode = 'whatsapp' | 'call';

function href(mode: Mode, p: Property) {
  return mode === 'call'
    ? telHref(p.phone)
    : whatsappHref(p.phone, `Hi NestLife, I'm interested in ${p.name}. Please share availability.`);
}

/**
 * Floating WhatsApp + Call capsule (translucent, macOS-style). On a property
 * page it goes straight to that branch; on the home page it asks which branch.
 * `raised` lifts it above the phone booking bar.
 */
export function FloatingContact({ property, raised, round }: { property?: Property; raised?: boolean; round?: boolean }) {
  const [picker, setPicker] = useState<Mode | null>(null);

  const item = round
    ? 'w-[52px] h-[52px] rounded-full bg-[#5cb94a] hover:bg-[#4fae3f] shadow-[0_10px_24px_-6px_rgba(47,125,30,0.55)] inline-flex items-center justify-center transition-colors'
    : 'w-12 h-12 inline-flex items-center justify-center transition-colors hover:bg-black/[0.05] dark:hover:bg-white/10';
  const icon = (mode: Mode) =>
    mode === 'call' ? (
      <Phone className={`w-[21px] h-[21px] ${round ? 'text-white' : 'text-brand dark:text-[#6fd34f]'}`} />
    ) : (
      <WhatsAppIcon className={`w-[24px] h-[24px] ${round ? 'text-white' : 'text-[#25D366]'}`} />
    );
  const label = (mode: Mode) => (mode === 'call' ? 'Call us' : 'Chat on WhatsApp');

  return (
    <div
      className={`fixed right-4 lg:right-6 z-40 flex flex-col items-end gap-2 ${
        raised ? 'bottom-[92px] lg:bottom-6' : 'bottom-5 lg:bottom-6'
      }`}
    >
      {picker && !property && (
        <div className="w-64 mac-panel p-1.5">
          <div className="flex items-center justify-between px-2.5 pt-1.5 pb-1">
            <p className="mac-label">{picker === 'call' ? 'Call which residence?' : 'Chat with which residence?'}</p>
            <button type="button" onClick={() => setPicker(null)} aria-label="Close" className="text-ink-3">
              <X className="w-4 h-4" />
            </button>
          </div>
          {PROPERTY_LIST.map((p) => (
            <a
              key={p.id}
              href={href(picker, p)}
              target={picker === 'whatsapp' ? '_blank' : undefined}
              rel="noopener"
              className="flex items-center justify-between rounded-lg px-2.5 py-2 hover:bg-brand hover:text-white group"
            >
              <span className="text-[14px] font-medium">{p.locality}</span>
              <span className="text-[12px] text-ink-3 group-hover:text-white/80 tabular-nums">{displayPhone(p.phone)}</span>
            </a>
          ))}
        </div>
      )}

      <div className={round ? 'flex flex-col gap-3' : 'mac-material rounded-2xl overflow-hidden flex flex-col shadow-[0_0_0_0.5px_rgba(0,0,0,0.12),0_8px_24px_-6px_rgba(0,0,0,0.25)] dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.12),0_8px_24px_-6px_rgba(0,0,0,0.6)] mac-rows'}>
        {(['whatsapp', 'call'] as Mode[]).map((mode) =>
          property ? (
            <a
              key={mode}
              href={href(mode, property)}
              target={mode === 'whatsapp' ? '_blank' : undefined}
              rel="noopener"
              aria-label={`${label(mode)} — ${property.name}`}
              title={label(mode)}
              className={item}
            >
              {icon(mode)}
            </a>
          ) : (
            <button
              key={mode}
              type="button"
              onClick={() => setPicker(picker === mode ? null : mode)}
              aria-label={label(mode)}
              title={label(mode)}
              className={item}
            >
              {icon(mode)}
            </button>
          )
        )}
      </div>
    </div>
  );
}
