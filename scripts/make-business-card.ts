// Builds the printable business card as HTML: a two-sided card (front + back) and a one-sided card.
// Run:  npx tsx scripts/make-business-card.ts   → brand/business-card/business-card.html
// Open it in Chrome → Print → "Save as PDF" (margins: None, background graphics: on)
// to get a 2-page print-ready PDF at 96 × 60 mm (90 × 54 mm card + 3 mm bleed).
import fs from 'node:fs';
import { brandedQrSvg } from '../src/lib/qr.ts';
import { CONTACT_NUMBERS, INSTAGRAM_HANDLE, SITE_URL } from '../src/data/site.ts';

const OUT = 'brand/business-card';
const NAVY = '#0B3B8C';
const NAVY_DEEP = '#06224f';
const GREEN = '#2f7d1e';
const LIGHT_GREEN = '#7bd163';
const SKY = '#009CE5';

const logo = fs.readFileSync('public/images/logo.svg', 'utf8').replace(/<svg[^>]*>/, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">');
// "?utm_source=card" shows up in Google Analytics, so you can count visits that came from the cards.
// Kept short on purpose: a shorter link makes a simpler QR with bigger squares that scans more easily.
const qrUrl = `${SITE_URL}/?utm_source=card`;
const qr = brandedQrSvg(qrUrl, { quiet: 2 }).replace(/width="1024" height="1024"/, 'width="100%" height="100%"');
const pretty = (n: string) => `${n.slice(0, 5)} ${n.slice(5)}`;
const host = SITE_URL.replace(/^https?:\/\//, '');

const phoneIcon = `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>`;
const globeIcon = `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg>`;
const instaIcon = `<svg viewBox="0 0 24 24" width="100%" height="100%" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>`;

const css = `
<html lang="en"><head><meta charset="utf-8"><title>NestLife business card</title>
<style>
  @page { size: 96mm 60mm; margin: 0 }
  * { box-sizing: border-box; margin: 0; padding: 0 }
  html, body { background: #e9e9ed }
  body { font-family: -apple-system, "SF Pro Display", "Helvetica Neue", Helvetica, Arial, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact }
  /* One card = 96 x 60 mm including 3 mm bleed on every side. Keep text inside the 5 mm safe area (8 mm from the edge here). */
  .card { width: 96mm; height: 60mm; position: relative; overflow: hidden; page-break-after: always; break-after: page }
  .safe { position: absolute; inset: 8mm }
  @media screen { body { display: flex; flex-wrap: wrap; gap: 12mm; padding: 12mm; justify-content: center } .card { box-shadow: 0 2mm 8mm rgba(0,0,0,.25) } .page-break { display: none } }

  /* Front */
  .front { background: radial-gradient(120% 140% at 15% 0%, #1559c2 0%, ${NAVY} 38%, ${NAVY_DEEP} 100%); color: #fff }
  .front::before { content: ""; position: absolute; right: -14mm; bottom: -22mm; width: 62mm; height: 62mm; border-radius: 50%; background: ${GREEN}; opacity: .28 }
  .front::after { content: ""; position: absolute; right: 6mm; bottom: -30mm; width: 56mm; height: 56mm; border-radius: 50%; background: ${SKY}; opacity: .18 }
  .front .safe { display: flex; flex-direction: column; justify-content: center; z-index: 2 }
  .brand { display: flex; align-items: center; gap: 4.2mm }
  .brand .badge { width: 17mm; height: 17mm; flex: none; filter: drop-shadow(0 .6mm 1.2mm rgba(0,0,0,.35)) }
  .word { font-size: 9.2mm; font-weight: 800; letter-spacing: -.02em; line-height: 1 }
  .word b { color: ${LIGHT_GREEN}; font-weight: 800 }
  .sub { margin-top: 1.2mm; font-size: 2.35mm; letter-spacing: .32em; font-weight: 600; color: #cfe0ff; text-transform: uppercase }
  .rule { width: 12mm; height: .5mm; background: ${LIGHT_GREEN}; margin: 5.2mm 0 3.4mm; border-radius: 1mm }
  .tag { font-size: 3.5mm; font-weight: 600; line-height: 1.35 }
  .where { margin-top: 1.4mm; font-size: 2.8mm; color: #cfe0ff; font-weight: 500 }

  /* Back */
  .back { background: #fff; color: #1d1d1f }
  .back::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 6mm; background: linear-gradient(${NAVY}, ${GREEN}) }
  .back .safe { display: grid; grid-template-columns: 1fr 31mm; gap: 5mm; align-items: center; left: 11.5mm }
  .who { font-size: 3.7mm; font-weight: 800; letter-spacing: -.01em; color: ${NAVY} }
  .who span { color: ${GREEN} }
  .lbl { margin-top: 2.6mm; font-size: 2.1mm; letter-spacing: .22em; text-transform: uppercase; color: #86868b; font-weight: 700 }
  .nums { margin-top: 1.3mm; display: grid; gap: 1.3mm }
  .num { display: flex; align-items: center; gap: 1.8mm; font-size: 4mm; font-weight: 700; letter-spacing: .01em; color: ${NAVY}; font-variant-numeric: tabular-nums }
  .num i { width: 4.2mm; height: 4.2mm; border-radius: 50%; background: ${GREEN}; color: #fff; display: inline-flex; align-items: center; justify-content: center; padding: .85mm; flex: none }
  .links { margin-top: 3mm; display: grid; gap: 1.2mm; font-size: 2.75mm; font-weight: 600; color: #3a3a3c }
  .links div { display: flex; align-items: center; gap: 1.6mm }
  .links i { width: 3.1mm; height: 3.1mm; color: ${SKY}; flex: none; display: inline-flex }
  .qrbox { text-align: center }
  .qr { width: 29mm; height: 29mm; margin: 0 auto; padding: 1.5mm; border-radius: 3mm; background: #fff; box-shadow: 0 0 0 .3mm rgba(11,59,140,.25), 0 .8mm 2.4mm rgba(11,59,140,.18) }
  .scan { margin-top: 1.8mm; font-size: 2.35mm; font-weight: 700; color: ${NAVY}; line-height: 1.25 }
  .scan small { display: block; font-weight: 500; color: #6e6e73; font-size: 2.1mm }

  /* One-sided: brand, numbers and QR on a single navy face */
  .one { background: radial-gradient(120% 140% at 15% 0%, #1559c2 0%, ${NAVY} 38%, ${NAVY_DEEP} 100%); color: #fff }
  .one::before { content: ""; position: absolute; right: -16mm; bottom: -26mm; width: 60mm; height: 60mm; border-radius: 50%; background: ${GREEN}; opacity: .26 }
  .one .safe { display: grid; grid-template-columns: 1fr 31mm; gap: 4.5mm; align-items: center; z-index: 2 }
  .one .brand .badge { width: 11.5mm; height: 11.5mm }
  .one .brand { gap: 3mm }
  .one .word { font-size: 6.4mm }
  .one .sub { font-size: 1.8mm; margin-top: .8mm; letter-spacing: .17em; white-space: nowrap }
  .one .lbl { color: #9fc0f5; margin-top: 3.6mm }
  .one .num { color: #fff; font-size: 3.75mm }
  .one .num i { background: ${LIGHT_GREEN}; color: ${NAVY_DEEP} }
  .one .links { color: #e6eefc; margin-top: 2.6mm }
  .one .links i { color: ${LIGHT_GREEN} }
  .one .scan { color: #fff }
  .one .scan small { color: #bcd2f7 }
  .one .qr { box-shadow: 0 .8mm 3mm rgba(0,0,0,.35) }
`;

const frontSection = `
  <section class="card front" aria-label="Front">
    <div class="safe">
      <div class="brand">
        <div class="badge">${logo}</div>
        <div><div class="word">Nest<b>Life</b></div><div class="sub">Co-Living · Hyderabad</div></div>
      </div>
      <div class="rule"></div>
      <div class="tag">Fully furnished PG for<br>working men &amp; women</div>
      <div class="where">Gowlidoddi &nbsp;·&nbsp; Financial District</div>
    </div>
  </section>`;

const nums = CONTACT_NUMBERS.map((n) => `<div class="num"><i>${phoneIcon}</i>+91 ${pretty(n)}</div>`).join('');
const links = `<div class="links"><div><i>${globeIcon}</i>${host}</div><div><i>${instaIcon}</i>@${INSTAGRAM_HANDLE}</div></div>`;
const qrBlock = `<div class="qrbox"><div class="qr">${qr}</div><div class="scan">Scan for rooms, photos<small>&amp; to book a visit</small></div></div>`;

const backSection = `
  <section class="card back" aria-label="Back">
    <div class="safe">
      <div>
        <div class="who">Nest<span>Life</span> Co-Living</div>
        <div class="lbl">Call or WhatsApp</div>
        <div class="nums">${nums}</div>
        ${links}
      </div>
      ${qrBlock}
    </div>
  </section>`;

const oneSection = `
  <section class="card one" aria-label="One-sided card">
    <div class="safe">
      <div>
        <div class="brand">
          <div class="badge">${logo}</div>
          <div><div class="word">Nest<b>Life</b></div><div class="sub">Co-Living · Hyderabad</div></div>
        </div>
        <div class="lbl">Call or WhatsApp</div>
        <div class="nums">${nums}</div>
        ${links}
      </div>
      ${qrBlock}
    </div>
  </section>`;

const page = (title: string, body: string) =>
  `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>${title}</title>\n<style>${css}</style></head>\n<body>${body}\n</body></html>`;

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(`${OUT}/business-card.html`, page('NestLife business card (two-sided)', frontSection + backSection));
fs.writeFileSync(`${OUT}/business-card-one-sided.html`, page('NestLife business card (one-sided)', oneSection));
fs.writeFileSync(`${OUT}/qr-only.svg`, brandedQrSvg(qrUrl, { quiet: 4 }));
console.log(`Wrote ${OUT}/business-card.html and ${OUT}/business-card-one-sided.html`);
