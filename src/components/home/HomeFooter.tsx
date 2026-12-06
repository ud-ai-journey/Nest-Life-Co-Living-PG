import { useState, type ReactNode } from 'react';
import { ArrowUpRight, ChevronDown, Facebook, Instagram, Linkedin, Youtube } from 'lucide-react';
import CONTENT, { articles, site } from 'virtual:nestlife-content';
import { buildGuides } from '../../data/guides';
import { PROPERTY_LIST } from '../../data/nestlife';
import { CONTACT_NUMBERS } from '../../data/site';
import { displayPhone, telHref, whatsappHref } from '../../lib/contact';
import { WhatsAppIcon } from '../Icons';
import { NestLifeLogoBadge } from '../NestLifeLogo';

const GUIDE_LINKS = buildGuides(CONTENT);
const DESIGNER_PHONE = '9392837729';
const DESIGNER_SITE = 'https://udayboya.com';

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

const SOCIALS = [
  { key: 'instagram', label: 'Instagram', Icon: Instagram },
  { key: 'facebook', label: 'Facebook', Icon: Facebook },
  { key: 'youtube', label: 'YouTube', Icon: Youtube },
  { key: 'x', label: 'X', Icon: XIcon },
  { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin },
] as const;

/** One link group: an accordion on phones, a column on laptops. */
function Group({ title, bold, children, open: initial = false }: { title: string; bold: string; children: ReactNode; open?: boolean }) {
  const [open, setOpen] = useState(initial);
  return (
    <div className="border-b border-white/10 lg:border-0 py-4 lg:py-0">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="w-full flex items-center justify-between text-left lg:cursor-default lg:pointer-events-none">
        <span className="text-[17px] lg:text-[16px] font-medium">{title} <b className="font-bold">{bold}</b></span>
        <ChevronDown className={`w-5 h-5 lg:hidden transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <div className={`${open ? 'block' : 'hidden'} lg:block mt-3 lg:mt-4`}>{children}</div>
    </div>
  );
}

const link = 'block py-1.5 text-[14.5px] text-white/75 hover:text-white';

/** Dark footer, laid out like the home page's reference: grouped links, then the small print. */
export function HomeFooter() {
  const socials = SOCIALS.filter((s) => site.socials[s.key]);
  const wa = site.socials['whatsapp-channel'];
  return (
    <footer className="mt-16 lg:mt-24 bg-[#232728] text-white pb-24 lg:pb-10">
      <div className="max-w-[1300px] mx-auto px-5 pt-8 lg:pt-14 lg:grid lg:grid-cols-4 lg:gap-10">
        <div className="hidden lg:block">
          <div className="flex items-center gap-3">
            <NestLifeLogoBadge size={52} />
            <div className="leading-tight">
              <p className="text-[22px] font-bold">Nest<span className="text-[#8fdc78]">Life</span> <span className="font-semibold">Co-Living</span></p>
              <p className="text-[12px] text-white/70">Spaces in Hyderabad</p>
            </div>
          </div>
          <p className="mt-4 text-[14.5px] leading-6 text-white/70 max-w-[260px]">Fully furnished, professionally managed co-living for working professionals in Hyderabad.</p>
          {(socials.length > 0 || wa) && (
            <ul className="mt-5 flex flex-wrap gap-2.5" aria-label="NestLife on social media">
              {socials.map(({ key, label, Icon }) => (
                <li key={key}>
                  <a href={site.socials[key]} target="_blank" rel="noopener me" aria-label={`NestLife on ${label}`} className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 inline-flex items-center justify-center"><Icon className="w-[18px] h-[18px]" /></a>
                </li>
              ))}
              {wa && (
                <li><a href={wa} target="_blank" rel="noopener me" aria-label="NestLife WhatsApp channel" className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 inline-flex items-center justify-center"><WhatsAppIcon className="w-[18px] h-[18px]" /></a></li>
              )}
            </ul>
          )}
        </div>

        <Group title="NestLife in" bold="Hyderabad" open>
          <ul>
            {GUIDE_LINKS.map((g) => (<li key={g.slug}><a href={`/${g.slug}`} className={link}>{g.label}</a></li>))}
          </ul>
        </Group>
        <Group title="Our" bold="residences">
          <ul>
            {PROPERTY_LIST.map((p) => (<li key={p.id}><a href={`/${p.slug}`} className={link}>{p.name}</a></li>))}
            {articles.length > 0 && <li><a href="/articles" className={link}>All articles</a></li>}
          </ul>
          {articles.length > 0 && (
            <ul className="mt-3 pt-3 border-t border-white/10">
              {articles.slice(0, 3).map((a) => (<li key={a.slug}><a href={`/articles/${a.slug}`} className={`${link} line-clamp-2`}>{a.title}</a></li>))}
            </ul>
          )}
        </Group>
        <Group title="Talk to" bold="us">
          <ul className="tabular-nums">
            {CONTACT_NUMBERS.map((n) => (
              <li key={n} className="flex items-center gap-3 py-1.5">
                <a href={telHref(n)} className="text-[14.5px] text-white/85 hover:text-white">{displayPhone(n)}</a>
                <a href={whatsappHref(n, 'Hi NestLife, I would like to know more.')} target="_blank" rel="noopener" aria-label={`WhatsApp ${displayPhone(n)}`} className="text-[#6fd34f]"><WhatsAppIcon className="w-4 h-4" /></a>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-[13px] text-white/60">Call or WhatsApp, any time.</p>
        </Group>
      </div>

      <div className="max-w-[1300px] mx-auto px-5 mt-8 pt-6 border-t border-white/10 flex flex-col-reverse gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="text-[12.5px] leading-5 text-white/60 max-w-2xl">
          <p>© {new Date().getFullYear()} NestLife Co-Living, Hyderabad. Prices are starting rents; final rent varies by occupancy and AC / Non-AC choice.</p>
          <p className="mt-1">Images shown are for representational purposes only. Amenities depicted may differ at each residence.</p>
        </div>
        <div className="inline-flex items-center self-start lg:self-auto lg:mr-20 rounded-full bg-white/10 overflow-hidden">
          <a href={DESIGNER_SITE} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 pl-3.5 pr-3 h-9 text-[12px] text-white/70 hover:text-white">
            <span>Designed by</span><span className="font-semibold text-white">Uday</span><ArrowUpRight className="w-3.5 h-3.5" />
          </a>
          <span className="w-px h-5 bg-white/20" aria-hidden />
          <a href={whatsappHref(DESIGNER_PHONE, 'Hi Uday, I saw the NestLife website and would like to talk about a website.')} target="_blank" rel="noopener" aria-label="WhatsApp Uday" className="inline-flex items-center gap-1.5 px-3 h-9 text-[12px] font-medium text-[#6fd34f]">
            <WhatsAppIcon className="w-3.5 h-3.5" /> Chat
          </a>
        </div>
      </div>
    </footer>
  );
}
