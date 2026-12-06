import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CircleHelp, Loader2, LogOut, UserPlus, X } from 'lucide-react';
import { NestLifeLogoBadge } from '../components/NestLifeLogo';
import { BRANCH_INFO, type BranchId } from '../data/branchInfo';
import { RoomsView } from '../components/ledger/RoomsView';
import { CheckInSheet } from '../components/ledger/CheckInSheet';
import { ResidentSheet, ResidentsView } from '../components/ledger/ResidentsView';
import { InvoicesView } from '../components/ledger/InvoicesView';
import { InvoiceModal } from '../components/ledger/InvoiceModal';
import { PricingView } from '../components/ledger/PricingView';
import { CheckInDone, HelpSheet } from '../components/ledger/HelpSheet';
import { muted, type Notify } from '../components/ledger/ui';
import { SessionError, api, defaultPricing, getToken, normalizePricing, setToken, type Invoice, type Pricing, type Room } from '../lib/ledger';

const BRANCHES = Object.values(BRANCH_INFO);
type Tab = 'rooms' | 'residents' | 'invoices' | 'pricing';
const TABS: [Tab, string][] = [['rooms', 'Rooms'], ['residents', 'Residents'], ['invoices', 'Invoices'], ['pricing', 'Pricing']];

export function ResidentsPage() {
  const [authed, setAuthed] = useState(() => !!getToken());
  const [help, setHelp] = useState(false);
  useEffect(() => {
    document.title = 'NestLife Residents';
    const m = document.createElement('meta');
    m.name = 'robots';
    m.content = 'noindex, nofollow';
    document.head.append(m);
    return () => m.remove();
  }, []);
  const signOut = () => { setToken(null); setAuthed(false); };

  return (
    <div className="min-h-screen pb-24">
      <header className="mac-material border-b mac-hairline sticky top-0 z-40">
        <div className="max-w-[1100px] mx-auto px-4 h-16 flex items-center gap-3">
          <NestLifeLogoBadge size={40} />
          <div className="flex-1 leading-tight">
            <p className="text-[17px] font-bold tracking-tight whitespace-nowrap">NestLife Residents</p>
            <p className={`text-[12px] hidden sm:block ${muted}`}>Rooms, check-ins and invoices</p>
          </div>
          <a href="/admin" className="text-[13px] font-medium text-brand px-2 whitespace-nowrap">Website admin</a>
          {authed && (
            <button type="button" onClick={() => setHelp(true)} className="mac-icon-btn" aria-label="Help" title="How this works">
              <CircleHelp className="w-[18px] h-[18px]" />
            </button>
          )}
          {authed && (
            <button type="button" onClick={signOut} className="mac-icon-btn" aria-label="Sign out" title="Sign out">
              <LogOut className="w-[18px] h-[18px]" />
            </button>
          )}
        </div>
      </header>
      <main className="max-w-[1100px] mx-auto px-4 pt-5">
        {authed ? <Dashboard onSignOut={signOut} /> : <Login onDone={() => setAuthed(true)} />}
      </main>
      <HelpSheet open={help} onClose={() => setHelp(false)} />
    </div>
  );
}

function Login({ onDone }: { onDone: () => void }) {
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  return (
    <form
      className="mac-panel p-5 space-y-4 max-w-md mx-auto mt-6"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setErr('');
        try {
          const r = await api<{ token: string }>('login', { password: pw });
          setToken(r.token);
          onDone();
        } catch (x) {
          setErr(x instanceof Error ? x.message : 'Could not sign in.');
        } finally {
          setBusy(false);
        }
      }}
    >
      <div>
        <h1 className="text-[20px] font-semibold">Sign in</h1>
        <p className={`text-[14px] mt-1 ${muted}`}>Resident details are private. Enter the admin password.</p>
      </div>
      <input className="mac-field" type="password" autoComplete="current-password" placeholder="Admin password" value={pw} onChange={(e) => setPw(e.target.value)} aria-label="Admin password" autoFocus />
      {err && <p role="alert" className="text-[14px] text-[#d70015]">{err}</p>}
      <button type="submit" className="mac-btn-primary !h-11 w-full" disabled={!pw || busy}>
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign in'}
      </button>
    </form>
  );
}

function Dashboard({ onSignOut }: { onSignOut: () => void }) {
  const [branch, setBranch] = useState<BranchId>('gowlidoddi');
  const [tab, setTab] = useState<Tab>('rooms');
  const [rooms, setRooms] = useState<Room[] | null>(null);
  const [saved, setSaved] = useState<Pricing | null>(null);
  const [unpaid, setUnpaid] = useState<Record<string, { n: number; total: number }>>({});
  const [done, setDone] = useState<{ room: string; invoices: Invoice[] } | null>(null);
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);
  const [toast, setToast] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null);
  const timer = useRef(0);

  const notify: Notify = useCallback((kind, text) => {
    setToast({ kind, text });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), kind === 'ok' ? 4500 : 9000);
  }, []);

  const reload = useCallback(async () => {
    try {
      const d = await api<{ rooms: Room[]; pricing: Pricing | null; unpaid: Record<string, { n: number; total: number }> }>('load');
      setRooms(d.rooms);
      setUnpaid(d.unpaid ?? {});
      setSaved(d.pricing);
      setTick((t) => t + 1);
      setError('');
    } catch (e) {
      if (e instanceof SessionError) onSignOut();
      else setError(e instanceof Error ? e.message : 'Could not load.');
    }
  }, [onSignOut]);
  useEffect(() => { reload(); }, [reload]);

  const pricing = useMemo(() => (saved ? normalizePricing(saved) : defaultPricing()), [saved]);
  const branchRooms = useMemo(() => (rooms ?? []).filter((r) => r.branch === branch), [rooms, branch]);

  const [checkIn, setCheckIn] = useState<{ open: boolean; room: Room | null }>({ open: false, room: null });
  const [addRooms, setAddRooms] = useState(false);
  const [residentId, setResidentId] = useState<number | null>(null);
  const [invoice, setInvoice] = useState<Invoice | null>(null);

  if (error) return <p role="alert" className="mac-panel p-5 text-[#d70015] text-[14px]">{error}</p>;
  if (!rooms) return <p className="text-center py-20"><Loader2 className="w-5 h-5 animate-spin inline text-ink-3" /></p>;

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
        <div className="mac-segmented sm:w-80">
          {BRANCHES.map((b) => (
            <button key={b.id} type="button" aria-pressed={branch === b.id} onClick={() => setBranch(b.id)} className="mac-segment px-3">{b.locality}</button>
          ))}
        </div>
        <div className="mac-segmented sm:w-auto sm:ml-2">
          {TABS.map(([id, l]) => (
            <button key={id} type="button" aria-pressed={tab === id} onClick={() => setTab(id)} className="mac-segment px-3.5 whitespace-nowrap">
              {l}
              {id === 'invoices' && unpaid[branch]?.n ? <span className="ml-1.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff9f0a] text-white text-[11px] font-bold leading-none">{unpaid[branch].n}</span> : null}
            </button>
          ))}
        </div>
        <button type="button" className="mac-btn-primary sm:ml-auto !h-11 sm:!h-10" onClick={() => setCheckIn({ open: true, room: null })}>
          <UserPlus className="w-4 h-4" /> Check in
        </button>
      </div>

      <div className="mt-5">
        {tab === 'rooms' && (
          <RoomsView key={branch} branch={branch} rooms={branchRooms} pricingSaved={!!saved} onGoPricing={() => setTab('pricing')} onChanged={reload} onOpenResident={setResidentId} notify={notify} addOpen={addRooms} setAddOpen={setAddRooms}
            onCheckIn={(room) => setCheckIn({ open: true, room: room ?? null })} />
        )}
        {tab === 'residents' && <ResidentsView branch={branch} refreshKey={tick} onOpen={setResidentId} />}
        {tab === 'invoices' && <InvoicesView branch={branch} refreshKey={tick} onOpen={setInvoice} />}
        {tab === 'pricing' && <PricingView branch={branch} pricing={pricing} saved={!!saved} onSaved={reload} notify={notify} />}
      </div>

      <CheckInSheet open={checkIn.open} presetRoom={checkIn.room} onClose={() => setCheckIn({ open: false, room: null })} branch={branch} rooms={branchRooms} pricing={pricing}
        onDone={(r) => { reload(); setDone(r); }} notify={notify} onAddRooms={() => { setTab('rooms'); setAddRooms(true); }} />
      <ResidentSheet id={residentId} onClose={() => setResidentId(null)} rooms={rooms} pricing={pricing} onChanged={reload} onInvoice={setInvoice} notify={notify} />
      <CheckInDone done={done} onClose={() => setDone(null)} onView={(i) => { setDone(null); setInvoice(i); }} />
      <InvoiceModal invoice={invoice} onClose={() => setInvoice(null)} onChanged={reload} notify={notify} />

      {toast && (
        <div role="status" className={`fixed left-4 right-4 bottom-5 max-w-md mx-auto z-[120] rounded-2xl px-4 py-3 text-[14px] shadow-lg flex items-start gap-3 ${toast.kind === 'ok' ? 'bg-[#1d7a36] text-white' : 'bg-[#d70015] text-white'}`}>
          <span className="flex-1">{toast.text}</span>
          <button type="button" aria-label="Dismiss" onClick={() => setToast(null)}><X className="w-4 h-4" /></button>
        </div>
      )}
    </>
  );
}
