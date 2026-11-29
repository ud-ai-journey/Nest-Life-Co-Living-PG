import { useState } from 'react';
import { Check, ChevronRight, Copy, MapPin, Share } from 'lucide-react';
import type { Property } from '../data/nestlife';
import { propertyUrl, shareText } from '../lib/contact';
import { Modal } from './Modal';
import { GlyphTile, WhatsAppIcon } from './Icons';

/**
 * Shares the listing *with its location*: name, starting price, address and a
 * Google Maps link, plus the page URL (which unfurls with the branch photo).
 * Uses the native share sheet on phones; otherwise shows a share sheet here.
 */
export function ShareButton({ property, withLabel }: { property: Property; withLabel?: boolean }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const url = propertyUrl(property);
  const text = shareText(property);
  const full = `${text}\n\n${url}`;

  const onShare = async () => {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (isTouch && navigator.share) {
      try {
        await navigator.share({ title: property.name, text, url });
        return;
      } catch (e) {
        if ((e as DOMException)?.name === 'AbortError') return;
      }
    }
    setOpen(true);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(full);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this:', full);
    }
  };

  const row = 'flex items-center gap-3 w-full px-3 py-2.5 text-[15px] text-left hover:bg-black/[0.03] dark:hover:bg-white/5';

  return (
    <>
      {withLabel ? (
        <button type="button" onClick={onShare} className="mac-btn !h-8 !px-3 !text-[13px]">
          <Share className="w-3.5 h-3.5" /> Share
        </button>
      ) : (
        <button type="button" onClick={onShare} aria-label={`Share ${property.name}`} className="mac-icon-btn">
          <Share className="w-[18px] h-[18px]" />
        </button>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Share" subtitle={property.name}>
        <div className="mac-panel p-3 mb-4">
          <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-ink-2 dark:text-[#aeaeb2] break-words">{full}</p>
        </div>
        <div className="mac-panel overflow-hidden mac-rows">
          <a href={`https://wa.me/?text=${encodeURIComponent(full)}`} target="_blank" rel="noopener" className={row}>
            <span className="w-7 h-7 rounded-[7px] bg-[#25D366] text-white inline-flex items-center justify-center">
              <WhatsAppIcon className="w-4 h-4" />
            </span>
            <span className="flex-1">WhatsApp</span>
            <ChevronRight className="w-4 h-4 text-ink-3" />
          </a>
          <button type="button" onClick={copy} className={row}>
            <GlyphTile Icon={copied ? Check : Copy} color={copied ? '#34c759' : '#8e8e93'} />
            <span className="flex-1">{copied ? 'Copied with address & map link' : 'Copy link with address'}</span>
          </button>
          <a href={property.mapsLink} target="_blank" rel="noopener" className={row}>
            <GlyphTile Icon={MapPin} color="#ff3b30" />
            <span className="flex-1">Open in Google Maps</span>
            <ChevronRight className="w-4 h-4 text-ink-3" />
          </a>
        </div>
      </Modal>
    </>
  );
}
