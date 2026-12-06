import { PROPERTY_LIST } from '../data/nestlife';
import { BRANCH_INFO, type BranchId } from '../data/branchInfo';

// ── types ────────────────────────────────────────────────────────────────
export type Diet = 'veg' | 'non-veg';
export const DIETS: { id: Diet; label: string }[] = [{ id: 'veg', label: 'Veg' }, { id: 'non-veg', label: 'Non-veg' }];
export interface Guest { id: number; name: string; phone: string; diet: Diet | ''; check_in: string; days: number; amount: number }
export interface Room { id: number; branch: BranchId; number: string; capacity: number; ac: 0 | 1; residents: Guest[] }
export interface Resident {
  id: number; branch: BranchId; room_id: number; room_number: string; room_capacity: number;
  name: string; phone: string; aadhaar: string; diet: Diet | ''; check_in: string; days: number; amount: number;
  status: 'active' | 'ended'; checked_out_on: string | null; notes: string | null;
  invoice_count?: number; unpaid?: number;
}
export interface Invoice {
  id: number; number: string; token: string; resident_id: number; branch: BranchId;
  bill_name: string; bill_phone: string; room_number: string; period_from: string; period_to: string;
  description: string; amount: number; status: 'unpaid' | 'paid'; paid_on: string | null; created_at: string;
}
export type RoomType = 'single' | 'double' | 'triple';
export type Plan = 'monthly' | 'daily';
export type Pricing = Record<BranchId, Record<Plan, Record<RoomType, number>>>;

export const TYPES: { id: RoomType; cap: number; label: string; short: string }[] = [
  { id: 'single', cap: 1, label: 'Single', short: '1 person' },
  { id: 'double', cap: 2, label: 'Double sharing', short: '2 people' },
  { id: 'triple', cap: 3, label: 'Triple sharing', short: '3 people' },
];
export const roomKind = (r: { capacity: number; ac: number }) => `${typeOf(r.capacity).label} · ${r.ac ? 'AC' : 'Non-AC'}`;
export const typeOf = (cap: number) => TYPES.find((t) => t.cap === cap) ?? TYPES[0];

// ── api ──────────────────────────────────────────────────────────────────
const TOKEN_KEY = 'nestlife-ledger-token';
export class SessionError extends Error {}

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t: string | null) => (t ? localStorage.setItem(TOKEN_KEY, t) : localStorage.removeItem(TOKEN_KEY));

export async function api<T = Record<string, never>>(action: string, args: object = {}): Promise<T> {
  let resp: Response;
  try {
    resp = await fetch('/api/ledger', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}) },
      body: JSON.stringify({ action, ...args }),
    });
  } catch {
    throw new Error('No internet connection. Please try again.');
  }
  const data = await resp.json().catch(() => ({}));
  if (resp.status === 401 && action !== 'login') throw new SessionError(data.error || 'Please sign in again.');
  if (!resp.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data as T;
}

// ── dates & money ────────────────────────────────────────────────────────
const pad = (n: number) => String(n).padStart(2, '0');
const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (iso: string) => new Date(`${iso}T00:00:00`);
export const todayISO = () => toISO(new Date());
export const addDays = (iso: string, n: number) => { const d = parse(iso); d.setDate(d.getDate() + n); return toISO(d); };
export function addMonths(iso: string, n: number) {
  const d = parse(iso);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + n);
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return toISO(d);
}
export const daysBetween = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / 86_400_000);
export const fmtDate = (iso: string) => parse(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
export const fmtShort = (iso: string) => parse(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
export const stayEnd = (r: { check_in: string; days: number }) => addDays(r.check_in, r.days - 1);

// ── pricing ──────────────────────────────────────────────────────────────
const round50 = (n: number) => Math.max(50, Math.round(n / 50) * 50);

/** Starting point until the owner saves their own: website rent, daily ≈ 1.4× the per-day share. */
export function defaultPricing(): Pricing {
  const out = {} as Pricing;
  for (const b of Object.keys(BRANCH_INFO) as BranchId[]) {
    const prop = PROPERTY_LIST.find((p) => p.id === b);
    const monthly = { single: 0, double: 0, triple: 0 } as Record<RoomType, number>;
    for (const o of prop?.occupancies ?? []) if (o.price) monthly[o.id] = o.price;
    const daily = { single: 0, double: 0, triple: 0 } as Record<RoomType, number>;
    for (const t of TYPES) daily[t.id] = monthly[t.id] ? round50((monthly[t.id] / 30) * 1.4) : 0;
    out[b] = { monthly, daily };
  }
  return out;
}

/** Suggested per-person price for a stay: daily rate under a month, otherwise pro-rata monthly. */
export function suggestAmount(p: Pricing, branch: BranchId, type: RoomType, days: number): number {
  const rates = p[branch];
  return days < 30 ? rates.daily[type] * days : Math.round((rates.monthly[type] * days) / 30);
}

// ── invoices ─────────────────────────────────────────────────────────────
export function whatsappLink(inv: Pick<Invoice, 'bill_name' | 'bill_phone' | 'number' | 'amount' | 'description' | 'token' | 'branch'>) {
  const link = `${window.location.origin}/invoice/${inv.token}`;
  const msg =
    `Hi ${inv.bill_name.split(' ')[0]}, your NestLife ${BRANCH_INFO[inv.branch].locality} invoice ${inv.number} ` +
    `for ${inv.amount ? inr(inv.amount) : ''} (${inv.description}) is ready.\nView / download: ${link}`;
  return `https://wa.me/91${inv.bill_phone}?text=${encodeURIComponent(msg)}`;
}
export const invoiceLink = (token: string) => `${window.location.origin}/invoice/${token}`;
