import { createHmac, timingSafeEqual, createHash } from 'node:crypto';

const DAY = 24 * 60 * 60 * 1000;
const secret = () => process.env.LEDGER_SECRET || process.env.ADMIN_PASSWORD || '';
const b64 = (s) => Buffer.from(s).toString('base64url');
const sign = (body) => createHmac('sha256', secret()).update(body).digest('base64url');
const sha = (s) => createHash('sha256').update(String(s)).digest();

export const passwordOk = (given) =>
  !!process.env.ADMIN_PASSWORD && timingSafeEqual(sha(given), sha(process.env.ADMIN_PASSWORD));

/** A signed, expiring session token. The password itself is never stored in the browser. */
export function issueToken(days = 30) {
  const body = b64(JSON.stringify({ exp: Date.now() + days * DAY }));
  return `${body}.${sign(body)}`;
}

export function tokenOk(header) {
  const m = /^Bearer (.+)$/.exec(header || '');
  if (!m || !secret()) return false;
  const [body, sig] = m[1].split('.');
  if (!body || !sig) return false;
  const want = sign(body);
  if (sig.length !== want.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return false;
  try {
    return JSON.parse(Buffer.from(body, 'base64url').toString()).exp > Date.now();
  } catch {
    return false;
  }
}
