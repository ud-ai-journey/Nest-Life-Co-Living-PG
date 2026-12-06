/**
 * Build-time SEO / AEO (answer engines) / GEO (generative engines) output.
 *
 * Crawlers and AI assistants (GPTBot, PerplexityBot, ClaudeBot, Google) often
 * don't run JavaScript, so everything important is written straight into the
 * HTML: a readable pre-rendered page, JSON-LD structured data, FAQ answers,
 * plus sitemap.xml, robots.txt and llms.txt. All facts come from the same
 * content/ folder and branchInfo.ts the website uses, so they never drift.
 */
import { BRANCH_INFO, amenityLists, type BranchId, type BranchInfo } from './src/data/branchInfo';
import { SITE_NAME, SITE_URL } from './src/data/site';
import { buildGuides, type Guide } from './src/data/guides';
import { ROOM_LABELS, branchFaqs as bf, homeFaqs as hf, inr, lowest, phoneShow, roomLines, type Faq } from './src/data/faq';
import type { Article, BranchContent, SiteContent } from './content-plugin';
import { articleImageUrl } from './src/lib/articleView';

type Content = Record<BranchId, BranchContent>;
export interface SeoCtx {
  content: Content;
  site: SiteContent;
  articles: Article[];
  origin: string;
}

const allAmenities = (b: BranchInfo, c: BranchContent) => {
  const l = amenityLists(b, c);
  return [...l.services, ...l.room];
};

export const ORIGIN = (process.env.SITE_URL || SITE_URL).replace(/\/+$/, '');
const BRANCHES = (): BranchInfo[] => [BRANCH_INFO.gowlidoddi, BRANCH_INFO['financial-district']];
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const phoneIntl = (p: string) => `+91-${p.slice(0, 5)}-${p.slice(5)}`;
const ROOM_LABEL = ROOM_LABELS;
const ROOM_BEDS = { single: 1, double: 2, triple: 3 } as const;

const sameAs = (ctx: SeoCtx, id?: BranchId) => [
  ...Object.values(ctx.site.socials),
  ...(id && ctx.site.reviews[id] ? [ctx.site.reviews[id]!] : []),
];
const photoUrl = (src: string) => `${ORIGIN}${src}`;

const ld = (obj: unknown) => `<script type="application/ld+json" id="seo-ld">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

function orgNode(ctx: SeoCtx) {
  return {
    '@type': 'Organization',
    '@id': `${ORIGIN}/#org`,
    name: SITE_NAME,
    alternateName: ['NestLife', 'Nest Life Co-Living', 'Nestlife Co-living PG', 'NestLife Co-living PG Men & Women'],
    url: ORIGIN + '/',
    logo: `${ORIGIN}/images/logo.png`,
    image: `${ORIGIN}/images/og-share.jpg`,
    telephone: BRANCHES().map((b) => phoneIntl(ctx.content[b.id].phone)),
    sameAs: sameAs(ctx),
  };
}

function branchNode(b: BranchInfo, ctx: SeoCtx) {
  const c = ctx.content[b.id];
  const node: Record<string, unknown> = {
    '@type': 'LodgingBusiness',
    '@id': `${ORIGIN}/${b.slug}#lodging`,
    name: b.name,
    alternateName: b.id === 'financial-district' ? ['NestLife Co-living PG Men & Women', 'Nest Life Co-Living Financial District'] : ['Nestlife Coliving Men & Women PG', 'Nest Life Co-Living Gowlidoddi'],
    description: b.description.join(' '),
    url: `${ORIGIN}/${b.slug}`,
    image: c.photos.slice(0, 8).map((p) => photoUrl(p.src)),
    telephone: phoneIntl(c.phone),
    priceRange: `${inr(lowest(c))}+ per month`,
    currenciesAccepted: 'INR',
    address: {
      '@type': 'PostalAddress',
      streetAddress: b.address.replace(/,?\s*Hyderabad\s*500032$/, ''),
      addressLocality: b.area,
      addressRegion: 'Telangana',
      postalCode: b.postalCode,
      addressCountry: 'IN',
    },
    geo: { '@type': 'GeoCoordinates', latitude: b.lat, longitude: b.lng },
    hasMap: b.mapsLink,
    areaServed: 'Hyderabad',
    parentOrganization: { '@id': `${ORIGIN}/#org` },
    amenityFeature: allAmenities(b, ctx.content[b.id]).map((a) => ({
      '@type': 'LocationFeatureSpecification',
      name: a.label,
      value: true,
    })),
    makesOffer: (Object.keys(ROOM_LABEL) as (keyof typeof ROOM_LABEL)[])
      .filter((k) => c.prices[k] != null)
      .flatMap((k) => {
        const ac = c.acPrices?.[k];
        const variants: { name: string; price: number }[] = [{ name: ac != null && ac !== c.prices[k] ? `${ROOM_LABEL[k]} room (non-AC)` : `${ROOM_LABEL[k]} room`, price: c.prices[k]! }];
        if (ac != null && ac !== c.prices[k]) variants.push({ name: `${ROOM_LABEL[k]} room (AC)`, price: ac });
        return variants.map((v) => ({ k, v }));
      })
      .map(({ k, v }) => ({
        '@type': 'Offer',
        name: v.name,
        priceSpecification: {
          '@type': 'UnitPriceSpecification',
          price: v.price,
          priceCurrency: 'INR',
          unitCode: 'MON',
          unitText: 'month',
        },
        availability: 'https://schema.org/InStock',
        itemOffered: {
          '@type': 'Accommodation',
          name: `${ROOM_LABEL[k]} room at ${b.name}`,
          occupancy: { '@type': 'QuantitativeValue', value: ROOM_BEDS[k] },
        },
      })),
    sameAs: sameAs(ctx, b.id),
  };
  if (b.rating) {
    node.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: String(b.rating.value),
      reviewCount: String(b.rating.count),
    };
  }
  return node;
}

const faqNode = (faqs: Faq[]) => ({
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
});

export function homeJsonLd(ctx: SeoCtx): string {
  return ld({
    '@context': 'https://schema.org',
    '@graph': [
      orgNode(ctx),
      {
        '@type': 'WebSite',
        '@id': `${ORIGIN}/#website`,
        url: ORIGIN + '/',
        name: SITE_NAME,
        alternateName: ['NestLife', 'Nest Life Co-Living', 'Nestlife Co-living PG'],
        inLanguage: 'en-IN',
        publisher: { '@id': `${ORIGIN}/#org` },
      },
      ...BRANCHES().map((b) => branchNode(b, ctx)),
      faqNode(hf(ctx.content)),
    ],
  });
}

export function branchJsonLd(b: BranchInfo, ctx: SeoCtx): string {
  return ld({
    '@context': 'https://schema.org',
    '@graph': [
      orgNode(ctx),
      branchNode(b, ctx),
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: ORIGIN + '/' },
          { '@type': 'ListItem', position: 2, name: b.breadcrumbLabel, item: `${ORIGIN}/${b.slug}` },
        ],
      },
      faqNode(bf(b, ctx.content[b.id])),
    ],
  });
}

// Same content the page shows, kept in the HTML for crawlers and screen readers but not painted,
// so visitors never see an unstyled text flash before the real page appears.
const FACTS_STYLE = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';

/** Readable HTML placed inside #root; React replaces it on load. Also serves non-JS crawlers. */
function renderFaqs(faqs: Faq[]) {
  return `<h2>Frequently asked questions</h2>${faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join('')}`;
}

export function homePrerender(ctx: SeoCtx): string {
  const min = Math.min(...BRANCHES().map((b) => lowest(ctx.content[b.id])));
  return `<main style="${FACTS_STYLE}"><h1>NestLife Co-Living, Hyderabad: Gowlidoddi &amp; Financial District</h1>
<p>Fully furnished co-living for working professionals near WaveRock, Q-City and Wipro Circle. Three home-cooked meals, fast Wi-Fi and daily housekeeping included. From ${inr(min)} a month, zero brokerage.</p>
<h2>Residences</h2><ul>${BRANCHES()
    .map(
      (b) =>
        `<li><a href="/${b.slug}">${esc(b.name)}</a>: ${esc(roomLines(ctx.content[b.id]).join(', '))}. ${esc(b.address)}. Call ${phoneShow(ctx.content[b.id].phone)}</li>`
    )
    .join('')}</ul>${renderFaqs(hf(ctx.content))}</main>`;
}

export function branchPrerender(b: BranchInfo, ctx: SeoCtx): string {
  const c = ctx.content[b.id];
  return `<main style="${FACTS_STYLE}"><p><a href="/">NestLife Co-Living</a> › ${esc(b.locality)}</p><h1>${esc(b.name)}: co-living in ${esc(b.locality)}, Hyderabad</h1>
${b.description.map((d) => `<p>${esc(d)}</p>`).join('')}
<h2>Rooms and prices</h2><ul>${roomLines(c).map((l) => `<li>${esc(l)}</li>`).join('')}</ul>
<h2>Amenities</h2><ul>${allAmenities(b, c).map((a) => `<li>${esc(a.label)}</li>`).join('')}</ul>
<h2>Location</h2><p>${esc(b.address)}</p><ul>${b.nearby.map((n) => `<li>${esc(n.name)}${n.distance ? ' (' + esc(n.distance) + ')' : ''}</li>`).join('')}</ul>
<p>Call or WhatsApp: ${phoneShow(c.phone)}</p>${renderFaqs(bf(b, ctx.content[b.id]))}</main>`;
}

export const guidesFor = (ctx: SeoCtx): Guide[] => buildGuides(ctx.content);

export function guideJsonLd(g: Guide, ctx: SeoCtx): string {
  const url = `${ORIGIN}/${g.slug}`;
  return ld({
    '@context': 'https://schema.org',
    '@graph': [
      orgNode(ctx),
      {
        '@type': 'WebPage',
        '@id': `${url}#page`,
        url,
        name: g.title,
        description: g.description,
        inLanguage: 'en-IN',
        dateModified: new Date().toISOString().slice(0, 10),
        isPartOf: { '@id': `${ORIGIN}/#website` },
        about: g.branches.map((id) => ({ '@id': `${ORIGIN}/${BRANCH_INFO[id].slug}#lodging` })),
      },
      ...g.branches.map((id) => branchNode(BRANCH_INFO[id], ctx)),
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: ORIGIN + '/' },
          { '@type': 'ListItem', position: 2, name: g.label, item: url },
        ],
      },
      faqNode(g.faqs),
    ],
  });
}

export function guidePrerender(g: Guide): string {
  return `<main style="${FACTS_STYLE}"><p><a href="/">NestLife Co-Living</a> › ${esc(g.label)}</p><h1>${esc(g.h1)}</h1><p>${esc(g.intro)}</p>${g.sections
    .map(
      (s) =>
        `<h2>${esc(s.h2)}</h2>${(s.p ?? []).map((t) => `<p>${esc(t)}</p>`).join('')}${s.ul ? `<ul>${s.ul.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${
          s.table
            ? `<table><thead><tr>${s.table.head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${s.table.rows.map((r) => `<tr>${r.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
            : ''
        }${s.links ? `<ul>${s.links.map((l) => `<li><a href="${esc(l.url)}">${esc(l.label)}</a></li>`).join('')}</ul>` : ''}`
    )
    .join('')}${renderFaqs(g.faqs)}</main>`;
}

export function articleJsonLd(a: Article, ctx: SeoCtx): string {
  const url = `${ORIGIN}/articles/${a.slug}`;
  return ld({
    '@context': 'https://schema.org',
    '@graph': [
      orgNode(ctx),
      {
        '@type': 'Article',
        '@id': `${url}#article`,
        mainEntityOfPage: url,
        headline: a.title,
        description: a.description,
        datePublished: a.date,
        dateModified: a.date,
        inLanguage: 'en-IN',
        wordCount: a.words,
        image: [`${ORIGIN}${a.image ? articleImageUrl(a.image) : '/images/og-share.jpg'}`],
        author: { '@id': `${ORIGIN}/#org` },
        publisher: { '@id': `${ORIGIN}/#org` },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: ORIGIN + '/' },
          { '@type': 'ListItem', position: 2, name: 'Articles', item: `${ORIGIN}/articles` },
          { '@type': 'ListItem', position: 3, name: a.title, item: url },
        ],
      },
    ],
  });
}

export function articlePrerender(a: Article): string {
  return `<main style="${FACTS_STYLE}"><p><a href="/">NestLife Co-Living</a> › <a href="/articles">Articles</a> › ${esc(a.title)}</p><h1>${esc(a.title)}</h1><p>${esc(a.description)}</p>${a.html}</main>`;
}

export function articlesIndexPrerender(ctx: SeoCtx): string {
  return `<main style="${FACTS_STYLE}"><p><a href="/">NestLife Co-Living</a> › Articles</p><h1>NestLife articles: living and working in Hyderabad</h1><ul>${ctx.articles
    .map((a) => `<li><a href="/articles/${esc(a.slug)}">${esc(a.title)}</a>: ${esc(a.description)}</li>`)
    .join('')}</ul></main>`;
}

export function articlesIndexJsonLd(ctx: SeoCtx): string {
  return ld({
    '@context': 'https://schema.org',
    '@graph': [
      orgNode(ctx),
      {
        '@type': 'CollectionPage',
        '@id': `${ORIGIN}/articles#page`,
        url: `${ORIGIN}/articles`,
        name: 'NestLife articles',
        inLanguage: 'en-IN',
        isPartOf: { '@id': `${ORIGIN}/#website` },
      },
    ],
  });
}

export function sitemapXml(ctx: SeoCtx): string {
  const today = new Date().toISOString().slice(0, 10);
  const imgs = (id: BranchId, b: BranchInfo) =>
    ctx.content[id].photos
      .map((p) => `<image:image><image:loc>${esc(photoUrl(p.src))}</image:loc><image:caption>${esc(p.caption + ' at ' + b.name)}</image:caption></image:image>`)
      .join('');
  const urls = [
    `<url><loc>${ORIGIN}/</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
    ...BRANCHES().map(
      (b) =>
        `<url><loc>${ORIGIN}/${b.slug}</loc><lastmod>${today}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority>${imgs(b.id, b)}</url>`
    ),
  ];
  urls.push(
    ...guidesFor(ctx).map(
      (g) => `<url><loc>${ORIGIN}/${g.slug}</loc><lastmod>${today}</lastmod><changefreq>monthly</changefreq><priority>0.8</priority></url>`
    )
  );
  if (ctx.articles.length) {
    urls.push(`<url><loc>${ORIGIN}/articles</loc><lastmod>${ctx.articles[0].date}</lastmod><changefreq>daily</changefreq><priority>0.7</priority></url>`);
    urls.push(
      ...ctx.articles.map(
        (a) =>
          `<url><loc>${ORIGIN}/articles/${a.slug}</loc><lastmod>${a.date}</lastmod><changefreq>monthly</changefreq><priority>0.6</priority>${
            a.image ? `<image:image><image:loc>${ORIGIN}${articleImageUrl(a.image)}</image:loc></image:image>` : ''
          }</url>`
      )
    );
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls.join('\n')}\n</urlset>\n`;
}

/** Explicitly welcomes search and AI crawlers; keeps the owner tools out of results. */
export function robotsTxt(): string {
  const ai = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Bytespider'];
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /qr',
    '',
    ...ai.flatMap((a) => [`User-agent: ${a}`, 'Allow: /', 'Disallow: /admin', 'Disallow: /qr', '']),
    `Sitemap: ${ORIGIN}/sitemap.xml`,
    '',
  ].join('\n');
}

export function llmsTxt(ctx: SeoCtx): string {
  const min = Math.min(...BRANCHES().map((b) => lowest(ctx.content[b.id])));
  return `# ${SITE_NAME}

> Fully furnished co-living (PG) residences for working professionals, men and women, in Hyderabad, India. Two branches: Financial District (Nanakramguda) and Gowlidoddi. Rent from ${inr(min)}/month with three meals, Wi-Fi and daily housekeeping included, zero brokerage.

## Branches
${BRANCHES()
    .map(
      (b) =>
        `- [${b.name}](${ORIGIN}/${b.slug}): ${roomLines(ctx.content[b.id]).join(', ')}. ${b.address}. Phone ${phoneShow(ctx.content[b.id].phone)}.`
    )
    .join('\n')}

## Guides
${guidesFor(ctx).map((g) => `- [${g.h1}](${ORIGIN}/${g.slug}): ${g.description}`).join('\n')}

${ctx.articles.length ? `## Articles\n${ctx.articles.slice(0, 50).map((a) => `- [${a.title}](${ORIGIN}/articles/${a.slug}): ${a.description}`).join('\n')}\n\n` : ''}## More detail
- [Full facts, prices, amenities, menu and FAQs](${ORIGIN}/llms-full.txt)
- [Sitemap](${ORIGIN}/sitemap.xml)
`;
}

export function llmsFullTxt(ctx: SeoCtx): string {
  const parts = [`# ${SITE_NAME}: full facts\n\nLast built: ${new Date().toISOString().slice(0, 10)}. Prices are starting monthly rents in Indian rupees.\n`];
  for (const b of BRANCHES()) {
    const c = ctx.content[b.id];
    parts.push(`## ${b.name}
URL: ${ORIGIN}/${b.slug}
Address: ${b.address}
Map: ${b.mapsLink}
Phone / WhatsApp: ${phoneShow(c.phone)}
Suitable for: ${b.audience}
${b.description.join('\n')}

Rooms and prices:
${roomLines(c).map((l) => `- ${l}`).join('\n')}

Amenities:
${allAmenities(b, c).map((a) => `- ${a.label}`).join('\n')}

Nearby:
${b.nearby.map((n) => `- ${n.name}${n.distance ? ' (' + n.distance + ')' : ''}`).join('\n')}
${
  c.menu && c.mealTimings
    ? `\nMeal timings: breakfast ${c.mealTimings.breakfast}, lunch ${c.mealTimings.lunch}, dinner ${c.mealTimings.dinner}\nWeekly menu:\n${c.menu.map((d) => `- ${d.day}: breakfast ${d.breakfast.join(', ')}; lunch ${d.lunch.join(', ')}; dinner ${d.dinner.join(', ')}`).join('\n')}\n`
    : ''
}
FAQs:
${bf(b, ctx.content[b.id]).map((f) => `Q: ${f.q}\nA: ${f.a}`).join('\n\n')}
`);
  }
  parts.push(`## General FAQs\n${hf(ctx.content).map((f) => `Q: ${f.q}\nA: ${f.a}`).join('\n\n')}\n`);
  return parts.join('\n');
}

/** Starts downloading the first photo(s) while the JavaScript is still loading. */
export function preloadImages(ctx: SeoCtx, ids: BranchId[], big: boolean): string {
  return ids
    .map((id) => {
      const src = ctx.content[id].photos[0].src;
      const small = src.replace(/^\/photos\//, '/photos/w800/');
      const sizes = big ? '(min-width:1024px) 760px, 100vw' : '(min-width:768px) 540px, 100vw';
      return `<link rel="preload" as="image" href="${esc(small)}" imagesrcset="${esc(small)} 800w, ${esc(src)} 1800w" imagesizes="${sizes}" fetchpriority="high" />`;
    })
    .join('\n    ');
}

/** The home page's first picture (the building), fetched while the JavaScript loads. */
export function homeHeroPreload(): string {
  return [
    `<link rel="preload" as="image" media="(max-width:1023px)" href="/images/home/building-sm.jpg" imagesrcset="/images/home/building-sm.jpg 640w, /images/home/building.jpg 1200w" imagesizes="100vw" fetchpriority="high" />`,
    `<link rel="preload" as="image" media="(min-width:1024px)" href="/images/home/hero-wide.jpg" fetchpriority="high" />`,
  ].join('\n    ');
}

/** Per-page head tags that vary by route: canonical + geo meta. */
export function headExtras(url: string, b?: BranchInfo, preload = ''): string {
  return [
    preload,
    `<link rel="canonical" href="${esc(url)}" />`,
    b ? `<meta name="geo.region" content="IN-TG" /><meta name="geo.placename" content="${esc(b.area)}" /><meta name="geo.position" content="${b.lat};${b.lng}" /><meta name="ICBM" content="${b.lat}, ${b.lng}" />` : '',
  ].join('\n    ');
}
