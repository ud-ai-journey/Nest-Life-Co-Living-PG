// Password login for /admin. The GitHub key stays in Vercel's private
// environment settings; the owner types a password instead of pasting it.
//
// Vercel env vars (Project → Settings → Environment Variables):
//   ADMIN_PASSWORD      the password the owner types
//   ADMIN_GITHUB_TOKEN  the fine-grained GitHub key (Contents: Read and write)
import { timingSafeEqual, createHash } from 'node:crypto';

const MAX_FAILS = 5;
const WINDOW_MS = 10 * 60 * 1000;
const fails = new Map(); // ip -> { n, first } (best effort; resets on cold start)

const sha = (s) => createHash('sha256').update(String(s)).digest();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const password = process.env.ADMIN_PASSWORD;
  const token = process.env.ADMIN_GITHUB_TOKEN;
  if (!password || !token) {
    return res.status(503).json({ error: 'Password login is not set up yet.' });
  }

  const ip = String(req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  const now = Date.now();
  const rec = fails.get(ip);
  if (rec && now - rec.first > WINDOW_MS) fails.delete(ip);
  const cur = fails.get(ip);
  if (cur && cur.n >= MAX_FAILS) {
    return res.status(429).json({ error: 'Too many wrong attempts. Try again in 10 minutes.' });
  }

  let given = '';
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    given = String((body && body.password) || '');
  } catch {
    return res.status(400).json({ error: 'Bad request' });
  }

  if (timingSafeEqual(sha(given), sha(password))) {
    fails.delete(ip);
    return res.status(200).json({ token });
  }

  fails.set(ip, { n: (cur ? cur.n : 0) + 1, first: cur ? cur.first : now });
  await sleep(1200);
  return res.status(401).json({ error: 'Wrong password.' });
}
