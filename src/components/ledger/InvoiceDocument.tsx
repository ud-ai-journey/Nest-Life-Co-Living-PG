import { NestLifeLogoBadge } from '../NestLifeLogo';
import { BRANCH_INFO, type BranchId } from '../../data/branchInfo';
import { PROPERTY_LIST } from '../../data/nestlife';
import { fmtDate, inr, type Invoice } from '../../lib/ledger';

export type InvoiceView = Pick<
  Invoice,
  'number' | 'branch' | 'bill_name' | 'bill_phone' | 'room_number' | 'period_from' | 'period_to' | 'description' | 'amount' | 'status' | 'paid_on' | 'created_at'
>;

/** The printable invoice. White paper look in light and dark mode; A4-friendly. */
export function InvoiceDocument({ inv }: { inv: InvoiceView }) {
  const info = BRANCH_INFO[inv.branch as BranchId];
  const phone = PROPERTY_LIST.find((p) => p.id === inv.branch)?.phone;
  const issued = inv.created_at.slice(0, 10);
  const paid = inv.status === 'paid';
  return (
    <article className="invoice-paper bg-white text-[#1d1d1f] rounded-xl shadow-[0_0_0_0.5px_rgba(0,0,0,0.12),0_8px_30px_-12px_rgba(0,0,0,0.25)] p-6 sm:p-10 relative overflow-hidden">
      <header className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <NestLifeLogoBadge size={46} />
          <div className="leading-tight">
            <p className="text-[18px] font-bold tracking-tight">NestLife Co-Living</p>
            <p className="text-[13px] text-[#6e6e73]">{info.name}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[26px] font-bold tracking-tight text-brand leading-none">INVOICE</p>
          <p className="text-[13px] text-[#6e6e73] mt-1.5">{inv.number}</p>
          <p className="text-[13px] text-[#6e6e73]">Issued {fmtDate(issued)}</p>
        </div>
      </header>

      <div className="grid sm:grid-cols-2 gap-6 mt-9 text-[14px]">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#86868b] mb-1.5">Billed to</p>
          <p className="text-[16px] font-semibold">{inv.bill_name}</p>
          <p className="text-[#6e6e73]">+91 {inv.bill_phone}</p>
          <p className="text-[#6e6e73]">Room {inv.room_number}</p>
        </div>
        <div className="sm:text-right">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#86868b] mb-1.5">From</p>
          <p className="font-semibold">{info.name}</p>
          <p className="text-[#6e6e73] max-w-xs sm:ml-auto">{info.address}</p>
          {phone && <p className="text-[#6e6e73]">+91 {phone}</p>}
        </div>
      </div>

      <table className="w-full mt-9 text-[14px]">
        <thead>
          <tr className="text-left text-[11px] uppercase tracking-wider text-[#86868b] border-b border-black/10">
            <th className="py-2 font-semibold">Description</th>
            <th className="py-2 font-semibold hidden sm:table-cell">Period</th>
            <th className="py-2 font-semibold text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-black/10 align-top">
            <td className="py-3.5 pr-3">
              <p className="font-medium">{inv.description}</p>
              <p className="text-[12px] text-[#6e6e73] sm:hidden mt-0.5">{fmtDate(inv.period_from)} – {fmtDate(inv.period_to)}</p>
            </td>
            <td className="py-3.5 pr-3 text-[#6e6e73] hidden sm:table-cell whitespace-nowrap">{fmtDate(inv.period_from)} – {fmtDate(inv.period_to)}</td>
            <td className="py-3.5 text-right tabular-nums">{inr(inv.amount)}</td>
          </tr>
        </tbody>
      </table>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mt-5">
        {paid ? (
          <div className="self-start -rotate-6 border-[3px] border-brand text-brand rounded-lg px-4 py-1 text-[22px] font-extrabold tracking-widest opacity-85">
            PAID{inv.paid_on ? <span className="block text-[11px] tracking-normal font-semibold text-center">{fmtDate(inv.paid_on)}</span> : null}
          </div>
        ) : <span />}
        <div className="w-full sm:w-64 rounded-xl bg-[#f5f5f7] px-4 py-3.5 flex items-baseline justify-between">
          <span className="text-[13px] font-semibold text-[#6e6e73]">{paid ? 'Total paid' : 'Total due'}</span>
          <span className="text-[24px] font-bold tabular-nums tracking-tight">{inr(inv.amount)}</span>
        </div>
      </div>

      <footer className="mt-12 pt-5 border-t border-black/10 text-[12px] text-[#86868b] flex flex-wrap justify-between gap-2">
        <span>Thank you for staying with NestLife.</span>
        <span>This is a computer-generated invoice and needs no signature.</span>
      </footer>
    </article>
  );
}
