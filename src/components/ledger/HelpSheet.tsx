import { CheckCircle2, Eye, MessageCircle } from 'lucide-react';
import { Modal } from '../Modal';
import { muted } from './ui';
import { inr, whatsappLink, type Invoice } from '../../lib/ledger';

const ITEMS: [string, string][] = [
  ['Rooms', 'A map of every room. White = free, light green = some beds taken, dark green = full. Tap a free room to check someone in. Tap a taken room to see who is inside; hover with a mouse to peek at the names.'],
  ['Check in', 'The big green button. Pick the room type (1, 2 or 3 sharing), enter each guest’s name, mobile and Aadhaar, the days they stay and the amount, then pick a room. Rates fill in automatically; you can change them.'],
  ['Residents', '“Staying” are people in rooms now, “Past” have left. Tap a person to edit details, move them to another room, check them out, or make an invoice. Orange and red tags tell you whose stay is ending or has ended.'],
  ['Invoices', 'Everything you have billed. Open one to Download the PDF, copy its link, or Send on WhatsApp. Mark it paid when money arrives.'],
  ['Pricing', 'Your daily and monthly rate per room type, separately for AC and non-AC rooms. Under 30 days uses the daily rate, 30 days or more uses the monthly rate. Change them any time; old invoices do not change.'],
  ['Check out', 'In the room, tap “Out” next to the person. Or open the person and choose a different leaving date.'],
  ['Privacy', 'Aadhaar numbers show as XXXX XXXX 1234 in lists. Open a person and tap the eye to see the full number. Never share screenshots of that screen.'],
];

export function HelpSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="How this works" subtitle="A one-minute guide to every tab.">
      <div className="space-y-3">
        {ITEMS.map(([t, b]) => (
          <div key={t} className="mac-panel p-3.5">
            <p className="text-[14px] font-semibold">{t}</p>
            <p className={`text-[13px] mt-0.5 ${muted}`}>{b}</p>
          </div>
        ))}
      </div>
    </Modal>
  );
}

/** Shown right after a check-in: the invoices that were created, one tap to send each. */
export function CheckInDone({ done, onClose, onView }: { done: { room: string; invoices: Invoice[] } | null; onClose: () => void; onView: (i: Invoice) => void }) {
  if (!done) return null;
  return (
    <Modal open onClose={onClose} title={`Checked in to room ${done.room}`} subtitle={done.invoices.length ? 'Invoices are ready to send.' : undefined}
      footer={<button type="button" className="mac-btn-primary !h-11" onClick={onClose}>Done</button>}>
      <div className="flex items-center gap-2 text-brand mb-3"><CheckCircle2 className="w-5 h-5" /><span className="text-[14px] font-medium">All set. The room map is updated.</span></div>
      {done.invoices.length > 0 ? (
        <div className="mac-panel mac-rows overflow-hidden">
          {done.invoices.map((i) => (
            <div key={i.id} className="flex items-center gap-2 px-4 py-3">
              <span className="flex-1 min-w-0">
                <span className="block text-[15px] font-medium truncate">{i.bill_name}</span>
                <span className={`block text-[12px] ${muted}`}>{i.number} · {inr(i.amount)}</span>
              </span>
              <button type="button" className="mac-btn !h-9 !px-3 !text-[13px]" onClick={() => onView(i)}><Eye className="w-3.5 h-3.5" /> View</button>
              <button type="button" className="mac-btn-primary !h-9 !px-3 !text-[13px]" onClick={() => window.open(whatsappLink(i), '_blank')}><MessageCircle className="w-3.5 h-3.5" /> Send</button>
            </div>
          ))}
        </div>
      ) : (
        <p className={`text-[13px] ${muted}`}>No invoice was created. You can make one any time from the person’s record.</p>
      )}
    </Modal>
  );
}
