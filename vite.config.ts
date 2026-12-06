import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import {loadAllContent, loadArticles, loadSite, nestlifeContent} from './content-plugin';
import {
  ORIGIN,
  articleJsonLd,
  articlePrerender,
  articlesIndexJsonLd,
  articlesIndexPrerender,
  branchJsonLd,
  branchPrerender,
  guideJsonLd,
  guidePrerender,
  guidesFor,
  headExtras,
  homeJsonLd,
  homePrerender,
  llmsFullTxt,
  llmsTxt,
  preloadImages,
  robotsTxt,
  sitemapXml,
  type SeoCtx,
} from './seo';
import {GITHUB_REPO} from './src/data/site';
import {articleImageUrl} from './src/lib/articleView';
import {BRANCH_INFO} from './src/data/branchInfo';

const seoCtx = (): SeoCtx => ({ content: loadAllContent(() => {}), site: loadSite(), articles: loadArticles(() => {}), origin: ORIGIN });

/** Fills the <!--seo:x--> slots in index.html (replaces any previous fill). */
function fill(html: string, v: { head: string; ld: string; root: string }): string {
  const slot = (h: string, name: string, val: string) =>
    h.replace(new RegExp(`<!--seo:${name}-->[\\s\\S]*?<!--/seo:${name}-->`), () => `<!--seo:${name}-->${val}<!--/seo:${name}-->`);
  return slot(slot(slot(html, 'head', v.head), 'ld', v.ld), 'root', v.root);
}

/** Adds Google Analytics only when an id is set in content/site.yaml. */
function analyticsTag(html: string, id?: string): string {
  if (!id) return html;
  const tag =
    `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>\n    ` +
    `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${id}');</script>`;
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

/**
 * Serves /api/ledger while developing (Vercel does this in production), using a local
 * SQLite file unless Cloudflare D1 keys are in .env.local. Dev password: "nestlife-dev".
 */
function ledgerDevApi(mode: string) {
  return {
    name: 'ledger-dev-api',
    apply: 'serve' as const,
    configureServer(server: import('vite').ViteDevServer) {
      for (const [k, v] of Object.entries(loadEnv(mode, process.cwd(), ''))) process.env[k] ??= v;
      process.env.ADMIN_PASSWORD ??= 'nestlife-dev';
      server.middlewares.use('/api/ledger', async (req, res) => {
        const chunks: Buffer[] = [];
        for await (const c of req) chunks.push(c as Buffer);
        const shim = Object.assign(res, {
          status(code: number) {
            res.statusCode = code;
            return shim;
          },
          json(data: unknown) {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(data));
          },
        });
        try {
          const mod = await server.ssrLoadModule('/api/ledger.js');
          await mod.default(Object.assign(req, { body: Buffer.concat(chunks).toString() }), shim);
        } catch (e) {
          console.error(e);
          res.statusCode = 500;
          res.end(JSON.stringify({ error: 'Dev API crashed — see the terminal.' }));
        }
      });
    },
  };
}

export default defineConfig(({mode}) => {
  return {
    plugins: [
      react(),
      ledgerDevApi(mode),
      tailwindcss(),
      nestlifeContent(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      {
        name: 'resolve-social-meta-origin',
        transformIndexHtml(html: string): string {
          const ctx = seoCtx();
          return fill(analyticsTag(html, ctx.site.analyticsId), {
            head: headExtras(`${ORIGIN}/`, undefined, preloadImages(ctx, ['gowlidoddi', 'financial-district'], false)),
            ld: homeJsonLd(ctx),
            root: homePrerender(ctx),
          })
            .replace(/__OG_IMAGE_URL__/g, `${ORIGIN}/images/og-share.jpg`)
            .replace(/__OG_PAGE_URL__/g, `${ORIGIN}/`);
        },
      },
      // robots.txt, sitemap.xml, llms.txt, llms-full.txt (built from content/).
      {
        name: 'seo-files',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          if (!fs.existsSync(distDir)) return;
          const ctx = seoCtx();
          fs.writeFileSync(path.join(distDir, 'robots.txt'), robotsTxt());
          fs.writeFileSync(path.join(distDir, 'sitemap.xml'), sitemapXml(ctx));
          fs.writeFileSync(path.join(distDir, 'llms.txt'), llmsTxt(ctx));
          fs.writeFileSync(path.join(distDir, 'llms-full.txt'), llmsFullTxt(ctx));
        },
      },
      // Writes dist/<slug>.html per property with its own title, share
      // text, URL and image, so links shared on WhatsApp etc. unfurl with that
      // branch's name, price and address (crawlers don't run JS). Vercel serves
      // these files before the SPA rewrite kicks in.
      {
        name: 'per-property-share-pages',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          const indexPath = path.join(distDir, 'index.html');
          if (!fs.existsSync(indexPath)) return;
          const base = fs.readFileSync(indexPath, 'utf8');
          const origin = ORIGIN;
          const ctx = seoCtx();
          const esc = (s: string) =>
            s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
          const setMeta = (html: string, attr: 'name' | 'property', key: string, value: string) =>
            html.replace(
              new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`, 'g'),
              `$1${esc(value)}$2`
            );

          const content = loadAllContent(() => {});
          const formatINR = (n: number) => '₹' + n.toLocaleString('en-IN');
          for (const p of Object.values(BRANCH_INFO)) {
            const price = Math.min(...Object.values(content[p.id].prices));
            const title = `${p.name} PG – Rooms, Rent & Photos`;
            const desc = `Starts from ${formatINR(price)}/mo · ${p.audience} · Meals, Wi-Fi & housekeeping included. ${p.address}`;
            const url = `${origin}/${p.slug}`;
            const image = `${origin}/images/og-${p.slug}.jpg`;
            let html = base.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
            html = setMeta(html, 'name', 'description', desc);
            html = setMeta(html, 'property', 'og:title', title);
            html = setMeta(html, 'property', 'og:description', desc);
            html = setMeta(html, 'property', 'og:url', url);
            html = setMeta(html, 'property', 'og:image', image);
            html = setMeta(html, 'property', 'og:image:secure_url', image);
            html = setMeta(html, 'property', 'og:image:alt', `${p.name} room`);
            html = setMeta(html, 'name', 'twitter:title', title);
            html = setMeta(html, 'name', 'twitter:description', desc);
            html = setMeta(html, 'name', 'twitter:image', image);
            html = setMeta(html, 'name', 'twitter:image:alt', `${p.name} room`);
            html = fill(html, {
              head: headExtras(url, p, preloadImages(ctx, [p.id], true)),
              ld: branchJsonLd(p, ctx),
              root: branchPrerender(p, ctx),
            });
            // Served at /<slug> via `cleanUrls` in vercel.json.
            fs.writeFileSync(path.join(distDir, `${p.slug}.html`), html);
          }
          // Owner tools: real files so they load even if the SPA rewrite
          // doesn't apply (plain SPA shell, no SEO content).
          for (const tool of ['admin', 'qr', 'residents']) {
            const noTrack = base
              .replace(/<script async src="https:\/\/www\.googletagmanager\.com[^>]*><\/script>\s*/, '')
              .replace(/<script>window\.dataLayer[^<]*<\/script>\s*/, '');
            fs.writeFileSync(path.join(distDir, `${tool}.html`), noTrack);
          }
          // Search-intent landing pages (see src/data/guides.ts).
          for (const g of guidesFor(ctx)) {
            const url = `${origin}/${g.slug}`;
            let html = base.replace(/<title>[^<]*<\/title>/, `<title>${esc(g.title)}</title>`);
            html = setMeta(html, 'name', 'description', g.description);
            html = setMeta(html, 'property', 'og:title', g.title);
            html = setMeta(html, 'property', 'og:description', g.description);
            html = setMeta(html, 'property', 'og:url', url);
            html = setMeta(html, 'name', 'twitter:title', g.title);
            html = setMeta(html, 'name', 'twitter:description', g.description);
            html = fill(html, {
              head: headExtras(url, undefined, preloadImages(ctx, [g.branches[0]], false)),
              ld: guideJsonLd(g, ctx),
              root: guidePrerender(g),
            });
            fs.writeFileSync(path.join(distDir, `${g.slug}.html`), html);
          }
          // SEO articles (content/articles/*.md): a list page and one page per article.
          const withMeta = (title: string, desc: string, url: string, image: string) => {
            let h = base.replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`);
            h = setMeta(h, 'name', 'description', desc);
            h = setMeta(h, 'property', 'og:title', title);
            h = setMeta(h, 'property', 'og:description', desc);
            h = setMeta(h, 'property', 'og:url', url);
            h = setMeta(h, 'property', 'og:image', image);
            h = setMeta(h, 'property', 'og:image:secure_url', image);
            h = setMeta(h, 'name', 'twitter:title', title);
            h = setMeta(h, 'name', 'twitter:description', desc);
            h = setMeta(h, 'name', 'twitter:image', image);
            return h;
          };
          if (ctx.articles.length) {
            fs.mkdirSync(path.join(distDir, 'articles'), { recursive: true });
            const listUrl = `${origin}/articles`;
            fs.writeFileSync(
              path.join(distDir, 'articles.html'),
              fill(withMeta('Articles: living and working in Hyderabad | NestLife', 'Practical guides on PGs, co-living, rent and daily life around Financial District, Gowlidoddi and the Hyderabad IT corridor.', listUrl, `${origin}/images/og-share.jpg`), {
                head: headExtras(listUrl),
                ld: articlesIndexJsonLd(ctx),
                root: articlesIndexPrerender(ctx),
              })
            );
            for (const a of ctx.articles) {
              const url = `${origin}/articles/${a.slug}`;
              const image = a.image ? `${origin}${articleImageUrl(a.image)}` : `${origin}/images/og-share.jpg`;
              fs.writeFileSync(
                path.join(distDir, 'articles', `${a.slug}.html`),
                fill(withMeta(`${a.title} | NestLife`, a.description, url, image), {
                  head: headExtras(url),
                  ld: articleJsonLd(a, ctx),
                  root: articlePrerender(a),
                })
              );
            }
          }
        },
      },
    ],
    define: {
      __SITE_ORIGIN__: JSON.stringify(ORIGIN),
      __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
      __GITHUB_REPO__: JSON.stringify(GITHUB_REPO),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
