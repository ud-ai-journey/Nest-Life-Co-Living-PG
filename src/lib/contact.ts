import { formatINR, startingPrice, type Property } from '../data/nestlife';

export function telHref(phone: string): string {
  return `tel:+91${phone}`;
}

export function displayPhone(phone: string): string {
  return `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;
}

export function whatsappHref(phone: string, message: string): string {
  return `https://wa.me/91${phone}?text=${encodeURIComponent(message)}`;
}

export function propertyUrl(p: Property): string {
  return `${window.location.origin}/${p.slug}`;
}

/** Text used for every share channel: name, price, address and a maps link. */
export function shareText(p: Property): string {
  const price = startingPrice(p);
  return [
    `${p.name} — Co-living for ${p.audience}`,
    Number.isFinite(price) ? `Starts from ${formatINR(price)}/mo` : '',
    `📍 ${p.address}`,
    `Directions: ${p.mapsLink}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function formatDate(iso: string): string {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function todayISO(offsetDays = 0): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const tz = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tz).toISOString().slice(0, 10);
}

export function cleanMobile(v: string): string {
  return v.replace(/\D/g, '').slice(-10);
}

export function isValidMobile(v: string): boolean {
  return /^[6-9]\d{9}$/.test(cleanMobile(v));
}
