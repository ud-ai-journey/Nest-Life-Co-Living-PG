import { useEffect, useState } from 'react';
import { Loader2, Snowflake } from 'lucide-react';
import { muted, type Notify } from './ui';
import { TYPES, api, type Pricing, type RoomType } from '../../lib/ledger';
import { BRANCH_INFO, type BranchId } from '../../data/branchInfo';

export function PricingView({ branch, pricing, saved, onSaved, notify }: { branch: BranchId; pricing: Pricing; saved: boolean; onSaved: () => void; notify: Notify }) {
  const [p, setP] = useState<Pricing>(pricing);
  const [busy, setBusy] = useState(false);
  useEffect(() => setP(pricing), [pricing]);

  const set = (plan: 'monthly' | 'daily', t: string, kind: 'ac' | 'non', v: string) =>
    setP((cur) => ({
      ...cur,
      [branch]: { ...cur[branch], [plan]: { ...cur[branch][plan], [t]: { ...cur[branch][plan][t as RoomType], [kind]: Number(v.replace(/\D/g, '')) || 0 } } },
    }));

  const save = async () => {
    setBusy(true);
    try {
      await api('settings.save', { pricing: p });
      notify('ok', 'Rates saved.');
      onSaved();
    } catch (e) {
      notify('error', e instanceof Error ? e.message : 'Could not save.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-xl">
      <p className={`text-[14px] mb-4 ${muted}`}>
        These rates fill in the amount when you check someone in or make an invoice: the <b>daily</b> rate for stays under 30 days, the <b>monthly</b> rate for longer ones. AC and non-AC rooms have their own rates, picked from the room.
        You can still change the amount each time.
        {!saved && <> <span className="text-[#9a5b00] dark:text-[#ffb340] font-medium">These are starting values from the website. Save to make them yours.</span></>}
      </p>
      <div className="mac-panel overflow-hidden">
        <div className="grid grid-cols-[4.5rem_1fr_1fr] gap-3 px-4 py-2.5 text-[12px] font-semibold text-ink-3 border-b mac-hairline">
          <span>{BRANCH_INFO[branch].locality}</span><span>Per month ₹</span><span>Per day ₹</span>
        </div>
        <div className="mac-rows">
          {TYPES.map((t) => (
            <div key={t.id} className="px-4 py-3">
              <p className="text-[15px] font-medium">{t.label} <span className={`text-[12px] font-normal ${muted}`}>· per person</span></p>
              {([['non', 'Non-AC'], ['ac', 'AC']] as const).map(([kind, label]) => (
                <div key={kind} className="grid grid-cols-[4.5rem_1fr_1fr] gap-3 items-center mt-2">
                  <span className={`text-[13px] font-medium inline-flex items-center gap-1 ${kind === 'ac' ? 'text-[#0a84ff]' : muted}`}>
                    {kind === 'ac' && <Snowflake className="w-3.5 h-3.5" aria-hidden="true" />}{label}
                  </span>
                  <input className="mac-field tabular-nums !h-10" inputMode="numeric" value={p[branch].monthly[t.id][kind] || ''} onChange={(e) => set('monthly', t.id, kind, e.target.value)} aria-label={`${t.label} ${label} monthly rate`} />
                  <input className="mac-field tabular-nums !h-10" inputMode="numeric" value={p[branch].daily[t.id][kind] || ''} onChange={(e) => set('daily', t.id, kind, e.target.value)} aria-label={`${t.label} ${label} daily rate`} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <button type="button" className="mac-btn-primary !h-11 mt-4 w-full sm:w-auto sm:px-8" onClick={save} disabled={busy}>
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save rates'}
      </button>
    </div>
  );
}
