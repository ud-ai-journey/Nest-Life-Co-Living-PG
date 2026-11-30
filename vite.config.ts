import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {loadAllContent, nestlifeContent} from './content-plugin';
import {BRANCH_INFO} from './src/data/branchInfo';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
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
          const rawUrl =
            process.env.APP_URL ||
            (process.env.VERCEL_PROJECT_PRODUCTION_URL
              ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
              : process.env.VERCEL_URL
                ? `https://${process.env.VERCEL_URL}`
                : '');
          const siteOrigin = rawUrl.replace(/\/+$/, '');
          const ogImageUrl = siteOrigin
            ? `${siteOrigin}/images/og-share.jpg`
            : '/images/og-share.jpg';
          const ogPageUrl = siteOrigin ? `${siteOrigin}/` : '/';
          return html
            .replace(/__OG_IMAGE_URL__/g, ogImageUrl)
            .replace(/__OG_PAGE_URL__/g, ogPageUrl);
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
          const rawUrl =
            process.env.APP_URL ||
            (process.env.VERCEL_PROJECT_PRODUCTION_URL
              ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
              : process.env.VERCEL_URL
                ? `https://${process.env.VERCEL_URL}`
                : '');
          const origin = rawUrl.replace(/\/+$/, '');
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
            const title = `${p.name} – Co-living in ${p.locality}, Hyderabad`;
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
            // Served at /<slug> via `cleanUrls` in vercel.json.
            fs.writeFileSync(path.join(distDir, `${p.slug}.html`), html);
          }
        },
      },
    ],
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
