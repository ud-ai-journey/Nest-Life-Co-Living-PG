import { useState } from 'react';
import { Check, Copy, Download, Loader2, MessageCircle } from 'lucide-react';
import { Modal } from '../Modal';
import { InvoiceDocument } from './InvoiceDocument';
import type { Notify } from './ui';
import { api, invoiceLink, todayISO, whatsappLink, type Invoice } from '../../lib/ledger';

/** Opens one invoice with Download, WhatsApp and paid/unpaid actions. */
export function InvoiceModal({ invoice, onClose, onChanged, notify }: { invoice: Invoice | null; onClose: () => void; onChanged: () => void; notify: Notify }) {
  const [busy, setBusy] = useState(false);
  const [inv, setInv] = useState<Invoice | null>(null);
  const cur = inv && invoice && inv.id === invoice.id ? inv : invoice;
  if (!cur) return null;

  const toggle = async () => {
    setBusy(true);
    try {
      const status = cur.status === 'paid' ? 'unpaid' : 'paid';
      await api('invoice.setStatus', { id: cur.id, status, paid_on: todayISO() });
      setInv({ ...cur, status, paid_on: status === 'paid' ? todayISO() : null });
      onChanged();
    } catch (e) {
      notify('error', e instanceof Error ? e.message : 'Could not update.');
    } finally {
      setBusy(false);
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(invoiceLink(cur.token));
      notify('ok', 'Invoice link copied.');
    } catch {
      notify('error', invoiceLink(cur.token));
    }
  };

  return (
    <Modal
      open
      wide
      onClose={() => { setInv(null); onClose(); }}
      title="Invoice"
      subtitle={cur.number}
      footer={
        <>
          <button type="button" className="mac-btn" onClick={toggle} disabled={busy}>
            {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
            {cur.status === 'paid' ? 'Mark unpaid' : 'Mark paid'}
          </button>
          <button type="button" className="mac-btn" onClick={copy}><Copy className="w-4 h-4" /> Copy link</button>
          <button type="button" className="mac-btn" onClick={() => window.open(`/invoice/${cur.token}?print=1`, '_blank')}>
            <Download className="w-4 h-4" /> Download PDF
          </button>
          <button type="button" className="mac-btn-primary" onClick={() => window.open(whatsappLink(cur), '_blank')}>
            <MessageCircle className="w-4 h-4" /> Send on WhatsApp
          </button>
        </>
      }
    >
      <InvoiceDocument inv={cur} />
    </Modal>
  );
}
