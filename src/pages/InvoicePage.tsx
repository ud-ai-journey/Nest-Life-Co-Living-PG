import { useEffect, useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { InvoiceDocument, type InvoiceView } from '../components/ledger/InvoiceDocument';
import { api } from '../lib/ledger';

/** Public invoice page: /invoice/<private-token>. This is the link residents get on WhatsApp. */
export function InvoicePage({ token }: { token: string }) {
  const [inv, setInv] = useState<InvoiceView | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Invoice · NestLife';
    const m = document.createElement('meta');
    m.name = 'robots';
    m.content = 'noindex, nofollow';
    document.head.append(m);
    api<{ invoice: InvoiceView }>('invoice.public', { token })
      .then((r) => {
        setInv(r.invoice);
        document.title = `Invoice ${r.invoice.number} · NestLife`;
        if (new URLSearchParams(window.location.search).has('print')) setTimeout(() => window.print(), 600);
      })
      .catch(() => setError('This invoice link is not valid.'));
    return () => m.remove();
  }, [token]);

  return (
    <div className="min-h-screen py-6 px-4">
      <style>{`@media print { body { background: #fff !important; } .no-print { display: none !important; } .invoice-paper { box-shadow: none !important; border-radius: 0 !important; padding: 0 !important; } @page { margin: 16mm; } }`}</style>
      <div className="max-w-[760px] mx-auto">
        {inv ? (
          <>
            <div className="no-print flex justify-end mb-3">
              <button type="button" className="mac-btn-primary" onClick={() => window.print()}><Download className="w-4 h-4" /> Download PDF</button>
            </div>
            <InvoiceDocument inv={inv} />
            <p className="no-print text-center text-[12px] text-ink-3 mt-3">Tip: choose “Save as PDF” in the print window.</p>
          </>
        ) : error ? (
          <p className="text-center text-ink-2 py-24">{error}</p>
        ) : (
          <p className="text-center py-24"><Loader2 className="w-5 h-5 animate-spin inline text-ink-3" /></p>
        )}
      </div>
    </div>
  );
}
