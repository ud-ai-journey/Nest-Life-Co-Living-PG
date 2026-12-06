import { useEffect, useMemo, useState } from 'react';
import { Loader2, MessageCircle } from 'lucide-react';
import { Empty, StatusPill, muted } from './ui';
import { api, fmtShort, inr, whatsappLink, type Invoice } from '../../lib/ledger';
import type { BranchId } from '../../data/branchInfo';

export function InvoicesView({ branch, refreshKey, onOpen }: { branch: BranchId; refreshKey: number; onOpen: (i: Invoice) => void }) {
  const [rows, setRows] = useState<Invoice[] | null>(null);
  const [filter, setFilter] = useState<'unpaid' | 'paid' | 'all'>('unpaid');

  useEffect(() => {
    let live = true;
    setRows(null);
    api<{ invoices: Invoice[] }>('invoice.list', { branch }).then((r) => live && setRows(r.invoices)).catch(() => live && setRows([]));
    return () => { live = false; };
  }, [branch, refreshKey]);

  const shown = useMemo(() => (rows ?? []).filter((i) => filter === 'all' || i.status === filter), [rows, filter]);
  const due = (rows ?? []).filter((i) => i.status === 'unpaid').reduce((n, i) => n + i.amount, 0);
  const got = (rows ?? []).filter((i) => i.status === 'paid').reduce((n, i) => n + i.amount, 0);

  return (
    <>
      <div className="grid grid-cols-2 gap-2.5">
        <div className="mac-panel px-4 py-3"><p className={`text-[12px] ${muted}`}>To collect</p><p className="text-[24px] font-semibold tabular-nums tracking-tight">{inr(due)}</p></div>
        <div className="mac-panel px-4 py-3"><p className={`text-[12px] ${muted}`}>Collected</p><p className="text-[24px] font-semibold tabular-nums tracking-tight text-brand">{inr(got)}</p></div>
      </div>
      <div className="mac-segmented mt-4">
        {([['unpaid', 'Unpaid'], ['paid', 'Paid'], ['all', 'All']] as const).map(([id, l]) => (
          <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)} className="mac-segment px-4">{l}</button>
        ))}
      </div>
      <div className="mt-4">
        {rows === null ? (
          <p className="text-center py-14"><Loader2 className="w-5 h-5 animate-spin inline text-ink-3" /></p>
        ) : shown.length === 0 ? (
          <Empty title="No invoices here" body="Open a resident and tap Generate to make one." />
        ) : (
          <div className="mac-panel mac-rows overflow-hidden">
            {shown.map((i) => (
              <div key={i.id} className="flex items-center gap-2 pr-3 hover:bg-black/[0.03] dark:hover:bg-white/5">
                <button type="button" onClick={() => onOpen(i)} className="flex-1 min-w-0 text-left px-4 py-3">
                  <span className="block text-[15px] font-medium truncate">{i.bill_name} <span className={`font-normal ${muted}`}>· Room {i.room_number}</span></span>
                  <span className={`block text-[12px] truncate ${muted}`}>{i.number} · {i.description} · {fmtShort(i.period_from)} – {fmtShort(i.period_to)}</span>
                </button>
                <span className="text-[14px] tabular-nums">{inr(i.amount)}</span>
                <StatusPill tone={i.status === 'paid' ? 'green' : 'amber'}>{i.status === 'paid' ? 'Paid' : 'Unpaid'}</StatusPill>
                <button type="button" className="mac-icon-btn" aria-label={`Send ${i.number} on WhatsApp`} title="Send on WhatsApp" onClick={() => window.open(whatsappLink(i), '_blank')}>
                  <MessageCircle className="w-[18px] h-[18px]" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
