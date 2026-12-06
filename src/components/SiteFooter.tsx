import { ArrowUpRight, Facebook, Instagram, Linkedin, Youtube, Star, type LucideIcon } from 'lucide-react';
import CONTENT, { articles, site } from 'virtual:nestlife-content';
import { buildGuides } from '../data/guides';
import { PROPERTY_LIST } from '../data/nestlife';
import { displayPhone, telHref, whatsappHref } from '../lib/contact';
import { WhatsAppIcon } from './Icons';
import { CONTACT_NUMBERS } from '../data/site';

const DESIGNER_PHONE = '9392837729';
const DESIGNER_SITE = 'https://udayboya.com';
import { NestLifeLogoBadge } from './NestLifeLogo';

const GUIDE_LINKS = buildGuides(CONTENT);

/** X logo (lucide has none). */
function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const SOCIALS: { key: keyof typeof site.socials; label: string; Icon: LucideIcon | typeof XIcon }[] = [
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
  { key: 'facebook', label: 'Facebook', Icon: Facebook },
  { key: 'youtube', label: 'YouTube', Icon: Youtube },
  { key: 'x', label: 'X', Icon: XIcon },
  { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin },
];

export function SiteFooter() {
  const socials = SOCIALS.filter((s) => site.socials[s.key]);
  const wa = site.socials['whatsapp-channel'];
  const reviews = PROPERTY_LIST.filter((p) => site.reviews[p.id]);
  return (
    <footer className="border-t mac-hairline mt-10 pt-8 pb-28 lg:pb-10 text-[13px] text-ink-2 dark:text-[#aeaeb2]">
      <div className="max-w-[1320px] mx-auto px-4 lg:px-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-start gap-3.5">
          <NestLifeLogoBadge size={64} />
          <div>
            <p className="text-[24px] font-bold tracking-tight leading-tight text-ink dark:text-white">
              Nest<span className="text-brand dark:text-[#6fd34f]">Life</span> <span className="font-semibold">Co-Living</span>
            </p>
            <p className="text-[12px] font-medium text-ink-2 dark:text-[#aeaeb2]">Spaces in Hyderabad</p>
            <p className="mt-2 max-w-xs">Fully furnished co-living for working professionals in Hyderabad.</p>
            {(socials.length > 0 || wa) && (
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="NestLife on social media">
                {socials.map(({ key, label, Icon }) => (
                  <li key={key}>
                    <a href={site.socials[key]} target="_blank" rel="noopener me" aria-label={`NestLife on ${label}`} title={label} className="mac-icon-btn">
                      <Icon className="w-[18px] h-[18px]" />
                    </a>
                  </li>
                ))}
                {wa && (
                  <li>
                    <a href={wa} target="_blank" rel="noopener me" aria-label="NestLife WhatsApp channel" title="WhatsApp channel" className="mac-icon-btn">
                      <WhatsAppIcon className="w-[18px] h-[18px]" />
                    </a>
                  </li>
                )}
              </ul>
            )}
          </div>
        </div>
        <div>
          <p className="mac-label mb-2">Residences</p>
          <ul className="space-y-1.5">
            {PROPERTY_LIST.map((p) => (
              <li key={p.id}>
                <a href={`/${p.slug}`} className="hover:text-ink dark:hover:text-white">
                  {p.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mac-label mb-2">Popular searches</p>
          <ul className="space-y-1.5">
            {GUIDE_LINKS.map((g) => (
              <li key={g.slug}>
                <a href={`/${g.slug}`} className="hover:text-ink dark:hover:text-white">{g.label}</a>
              </li>
            ))}
          </ul>
          {articles.length > 0 && (
            <>
              <p className="mac-label mt-4 mb-2">Latest articles</p>
              <ul className="space-y-1.5">
                {articles.slice(0, 3).map((a) => (
                  <li key={a.slug}>
                    <a href={`/articles/${a.slug}`} className="hover:text-ink dark:hover:text-white line-clamp-2">{a.title}</a>
                  </li>
                ))}
                <li>
                  <a href="/articles" className="font-medium text-ink dark:text-white hover:underline">All articles →</a>
                </li>
              </ul>
            </>
          )}
        </div>
        <div>
          <p className="mac-label mb-2">Contact</p>
          <ul className="space-y-1.5 tabular-nums">
            {CONTACT_NUMBERS.map((n) => (
              <li key={n}>
                <a href={telHref(n)} className="hover:text-ink dark:hover:text-white">
                  {displayPhone(n)}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-1.5 text-[12px] text-ink-3">Call or WhatsApp, any time.</p>
          {reviews.length > 0 && (
            <ul className="mt-3 space-y-1.5">
              {reviews.map((p) => (
                <li key={p.id}>
                  <a href={site.reviews[p.id]} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 hover:text-ink dark:hover:text-white">
                    <Star className="w-3.5 h-3.5 text-[#ff9f0a]" /> Review {p.locality} on Google
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="max-w-[1320px] mx-auto px-4 lg:px-6 mt-8 pt-5 border-t mac-hairline flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[12px] text-ink-3 max-w-xl">
          © {new Date().getFullYear()} NestLife Co-Living, Hyderabad. Prices are starting rents; final rent varies by
          occupancy and AC / Non-AC choice.
        </p>
        {/* Designer credit: site link + one-tap WhatsApp. */}
        <div className="inline-flex items-center self-start sm:self-auto sm:mr-20 rounded-full border mac-hairline bg-white/70 dark:bg-white/5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden">
          <a
            href={DESIGNER_SITE}
            target="_blank"
            rel="noopener"
            className="group inline-flex items-center gap-1.5 pl-3.5 pr-3 h-9 text-[12px] text-ink-3 hover:text-ink dark:hover:text-white transition-colors"
          >
            <span className="tracking-wide">Designed by</span>
            <span className="font-semibold text-ink dark:text-white">Uday</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:-translate-y-px group-hover:translate-x-px" />
          </a>
          <span className="w-px h-5 bg-black/10 dark:bg-white/15" aria-hidden />
          <a
            href={whatsappHref(DESIGNER_PHONE, 'Hi Uday, I saw the NestLife website and would like to talk about a website.')}
            target="_blank"
            rel="noopener"
            aria-label="WhatsApp Uday"
            title="WhatsApp Uday"
            className="inline-flex items-center gap-1.5 px-3 h-9 text-[12px] font-medium text-[#1f9d55] hover:bg-[#25D366]/10 transition-colors"
          >
            <WhatsAppIcon className="w-3.5 h-3.5" />
            <span>Chat</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
