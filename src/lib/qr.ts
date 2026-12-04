import QRCode from 'qrcode';

/** Inner artwork of public/images/logo.svg (64×64 viewBox), embedded so exported QR files are self-contained. */
const LOGO_INNER =
  '<circle cx="32" cy="32" r="30" fill="#fff" stroke="#0B3B8C" stroke-width="3"/><path d="M15 26.5L32 13L49 26.5" fill="none" stroke="#009CE5" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="20.5" y="26.5" width="9.5" height="9.5" rx="2" fill="#009CE5"/><rect x="34" y="26.5" width="9.5" height="9.5" rx="2" fill="#009CE5"/><rect x="20.5" y="39" width="9.5" height="9.5" rx="2" fill="#009CE5"/><rect x="34" y="39" width="9.5" height="9.5" rx="2" fill="#009CE5"/><circle cx="32" cy="23.5" r="3.2" fill="#D91E18"/><path d="M19 28.5C25.5 31 29.8 36.8 32 47.5C34.2 36.8 38.5 31 45 28.5C39 29.8 34.5 32 32 35.5C29.5 32 25 29.8 19 28.5Z" fill="#6EB425"/><path d="M21 29.5C24.5 31 27.5 33 29.2 35M43 29.5C39.5 31 36.5 33 34.8 35" fill="none" stroke="#D91E18" stroke-width="1.6" stroke-linecap="round"/>';

const INK = '#0B3B8C';

/**
 * Branded QR as a standalone SVG: rounded modules, rounded corner eyes and the
 * NestLife logo in the middle. Error correction is level H (30%), so the logo
 * (about 5% of the area) never affects scanning. Generated in the browser with
 * no third-party service, so it can never expire.
 */
export function brandedQrSvg(text: string, opts: { quiet?: number } = {}): string {
  const qr = QRCode.create(text, { errorCorrectionLevel: 'H' });
  const n = qr.modules.size;
  const data = qr.modules.data;
  const q = opts.quiet ?? 4;
  const total = n + q * 2;
  const logoBox = Math.round(n * 0.22);
  const lo = (n - logoBox) / 2;
  const hi = lo + logoBox;
  const inFinder = (x: number, y: number) => (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8);
  const inLogo = (x: number, y: number) => x >= lo - 0.5 && x < hi + 0.5 && y >= lo - 0.5 && y < hi + 0.5;

  let dots = '';
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!data[y * n + x] || inFinder(x, y) || inLogo(x, y)) continue;
      dots += `<rect x="${x + q - 0.02}" y="${y + q - 0.02}" width="1.04" height="1.04" rx="0.16"/>`;
    }
  }
  const eye = (ex: number, ey: number) => {
    const x = ex + q;
    const y = ey + q;
    return (
      `<rect x="${x}" y="${y}" width="7" height="7" rx="1.6" fill="${INK}"/>` +
      `<rect x="${x + 1}" y="${y + 1}" width="5" height="5" rx="1" fill="#fff"/>` +
      `<rect x="${x + 2}" y="${y + 2}" width="3" height="3" rx="0.7" fill="${INK}"/>`
    );
  };
  const logoSize = logoBox * 0.82;
  const logoPos = q + n / 2 - logoSize / 2;
  const plate = logoBox + 0.6;
  const platePos = q + n / 2 - plate / 2;

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="1024" height="1024" shape-rendering="geometricPrecision">` +
    `<rect width="${total}" height="${total}" fill="#fff"/>` +
    `<g fill="${INK}">${dots}</g>` +
    eye(0, 0) + eye(n - 7, 0) + eye(0, n - 7) +
    `<rect x="${platePos}" y="${platePos}" width="${plate}" height="${plate}" rx="${plate * 0.22}" fill="#fff"/>` +
    `<svg x="${logoPos}" y="${logoPos}" width="${logoSize}" height="${logoSize}" viewBox="0 0 64 64">${LOGO_INNER}</svg>` +
    `</svg>`
  );
}

export async function svgToPngBlob(svg: string, px = 2048): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = px;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, px, px);
    ctx.drawImage(img, 0, 0, px, px);
    return await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('png'))), 'image/png'));
  } finally {
    URL.revokeObjectURL(url);
  }
}
