import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Printer, Share } from 'lucide-react';
import { PROPERTY_LIST } from '../data/nestlife';
import { displayPhone } from '../lib/contact';
import { brandedQrSvg, svgToPngBlob } from '../lib/qr';
import { NestLifeLogoBadge } from '../components/NestLifeLogo';

const ORIGIN = typeof __SITE_ORIGIN__ === 'string' ? __SITE_ORIGIN__ : window.location.origin;

/** /qr: the lifetime QR code (with logo), a printable poster and share buttons. */
export function QrPage() {
  const [target, setTarget] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = 'NestLife QR code';
    const m = document.createElement('meta');
    m.name = 'robots';
    m.content = 'noindex';
    document.head.append(m);
    return () => m.remove();
  }, []);

  const url = `${ORIGIN}${target ? '/' + target : '/'}?utm_source=qr&utm_medium=offline`;
  const svg = useMemo(() => brandedQrSvg(url), [url]);
  const fileBase = `nestlife-qr${target ? '-' + target : ''}`;
  const label = PROPERTY_LIST.find((p) => p.slug === target)?.name ?? 'NestLife Co-Living';

  const save = (blob: Blob, name: string) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  const copy = async () => {
    await navigator.clipboard.writeText(url.split('?')[0]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  const share = async () => {
    const text = `${label}: ${url.split('?')[0]}`;
    if (navigator.share) {
      try {
        const png = new File([await svgToPngBlob(svg, 1024)], `${fileBase}.png`, { type: 'image/png' });
        if (navigator.canShare?.({ files: [png] })) return await navigator.share({ files: [png], text });
        return await navigator.share({ text, url: url.split('?')[0] });
      } catch (e) {
        if ((e as DOMException).name === 'AbortError') return;
      }
    }
    copy();
  };

  return (
    <div className="min-h-screen px-4 py-8 print:p-0">
      <div className="max-w-[560px] mx-auto">
        <div className="print:hidden mb-5">
          <a href="/" className="text-[13px] text-brand dark:text-[#6fd34f] font-semibold">← nestlifecoliving.com</a>
          <h1 className="mt-1 text-[26px] font-bold tracking-tight">NestLife QR code</h1>
          <p className="text-[14px] text-ink-2 dark:text-[#aeaeb2] mt-1">
            Scan opens the website. This code never expires and needs no app or subscription.
          </p>
          <div className="mac-segmented mt-4 w-full">
            {[{ slug: '', name: 'Both branches' }, ...PROPERTY_LIST.map((p) => ({ slug: p.slug, name: p.locality }))].map((o) => (
              <button key={o.slug} type="button" aria-pressed={target === o.slug} onClick={() => setTarget(o.slug)} className="mac-segment flex-1 px-3">
                {o.name}
              </button>
            ))}
          </div>
        </div>

        <div className="mac-panel p-6 sm:p-8 text-center print:border-0 print:shadow-none">
          <div className="flex justify-center"><NestLifeLogoBadge size={56} /></div>
          <h2 className="mt-3 text-[26px] font-bold tracking-tight">{label}</h2>
          <p className="text-[15px] text-ink-2">Scan to see rooms, prices and book a visit</p>
          <div className="mx-auto mt-5 w-full max-w-[340px]" dangerouslySetInnerHTML={{ __html: svg.replace(/width="1024" height="1024"/, 'width="100%" height="100%"') }} />
          <p className="mt-4 text-[15px] font-semibold">{ORIGIN.replace(/^https?:\/\//, '')}{target ? '/' + target : ''}</p>
          <p className="mt-1 text-[13px] text-ink-2 tabular-nums">
            {PROPERTY_LIST.filter((p) => !target || p.slug === target).map((p) => `${p.locality} ${displayPhone(p.phone)}`).join(' · ')}
          </p>
        </div>

        <div className="print:hidden mt-5 grid grid-cols-2 gap-2.5">
          <button type="button" className="mac-btn-primary !h-11" onClick={async () => save(await svgToPngBlob(svg), `${fileBase}.png`)}>
            <Download className="w-4 h-4" /> PNG (phone, print)
          </button>
          <button type="button" className="mac-btn !h-11" onClick={() => save(new Blob([svg], { type: 'image/svg+xml' }), `${fileBase}.svg`)}>
            <Download className="w-4 h-4" /> SVG (flex, banner)
          </button>
          <button type="button" className="mac-btn !h-11" onClick={() => window.print()}>
            <Printer className="w-4 h-4" /> Print poster
          </button>
          <button type="button" className="mac-btn !h-11" onClick={share}>
            <Share className="w-4 h-4" /> Share
          </button>
          <button type="button" className="mac-btn !h-11 col-span-2" onClick={copy}>
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {copied ? 'Link copied' : 'Copy website link'}
          </button>
        </div>
      </div>
    </div>
  );
}
