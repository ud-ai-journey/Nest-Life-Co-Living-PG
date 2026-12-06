# NestLife launch checklist (for Uday)

What the code already does is at the bottom. This list is what **you** do outside the code.

## 1. Domain: nestlifecoliving.com → Vercel
1. Vercel → project → Settings → Domains → add `nestlifecoliving.com` and `www.nestlifecoliving.com`.
2. Set `www` to redirect to the bare domain (or the reverse, but the site's canonical address is **https://nestlifecoliving.com**).
3. Point DNS where the domain is registered, as Vercel shows.
4. Everything (canonical links, sitemap, structured data, QR code) already uses `https://www.nestlifecoliving.com`. To change it later, edit `src/data/site.ts`.

The QR code and NFC tag are only as permanent as the domain: **keep the domain on auto-renew**.

## 2. Admin panel key (once, on the owner's phone)
The admin page is `https://www.nestlifecoliving.com/admin`. It saves changes to GitHub, and Vercel redeploys in ~2 minutes.

1. On GitHub (the account that owns the repo): Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token.
2. Repository access: **Only select repositories** → `Nest-Life-Co-Living-PG`.
3. Permissions → Repository permissions → **Contents: Read and write** (nothing else).
4. Expiration: the longest allowed (note the date in your calendar; the admin shows "key was not accepted" when it expires).
5. Open `/admin` on the owner's phone, paste the key, sign in. Then Share → **Add to Home Screen** so it opens like an app.
6. The key lives only in that phone's browser. To revoke: delete the token on GitHub.

Owner can: add/delete/reorder/caption photos, change rent and phone, edit the weekly menu and timings, paste social and Google links.

## 3. NFC sticker
In NFC Tools → Write → Add a record → **URL/URI** → `https://www.nestlifecoliving.com/?utm_source=nfc&utm_medium=sticker` → Write. (The `utm` part is invisible to visitors and lets Google Analytics show how many came from the sticker once analytics is added.) Optionally Other → Lock tag after testing on an iPhone and an Android.

## 4. Lifetime QR code with logo
`https://www.nestlifecoliving.com/qr`: pick both branches / Gowlidoddi / Financial District → PNG for phones, SVG for banners and flex printing, or **Print poster**.
- It is generated in the browser, no third-party QR service, no expiry, no subscription.
- Encodes the site link with `?utm_source=qr`. Print at least 3 cm wide; always test-scan the printed proof.

## 5. Google Business Profile ("Google portfolio")
One profile per branch (two). For each:
1. business.google.com → add business → exact name (`NestLife Gowlidoddi`, `NestLife Financial District`) → location marker on the building → verify (video/phone).
2. Category: search the category list for a paying-guest / co-living / hostel type that fits.
3. **Phone number and address must match the website exactly** (see the footer / `content/*.yaml`).
4. Website: `https://www.nestlifecoliving.com/gowlidoddi?utm_source=google&utm_medium=gbp` (and `/financial-district?...`).
5. Add 10+ real photos (same ones as the site), description, hours, amenities.
6. Get the "Share review form" link → paste into **Admin → Links** (shows "Review … on Google" in the footer and in the site's structured data).
7. Ask existing residents to post reviews; reply to every review.

## 6. Social accounts
Use one handle everywhere (e.g. `nestlifecoliving`), the logo as the profile photo, the website in the bio. Paste each link into **Admin → Links**; they appear in the footer and are added to the site's `sameAs` structured data, which helps Google and AI assistants tie the profiles to the business.

## 7. Search engines (after the domain is live)
1. Google Search Console → add `https://www.nestlifecoliving.com` (domain property via DNS) → **Sitemaps** → submit `sitemap.xml`.
2. Bing Webmaster Tools → import from Search Console (this also feeds ChatGPT search and Copilot).
3. Request indexing for `/`, `/gowlidoddi`, `/financial-district`.

## 7b. Analytics (optional)
Create a Google Analytics 4 property for the domain, copy the **Measurement ID** (`G-…`) and paste it in **Admin → Links → Google Analytics ID**. Tracking switches on after the next deploy (empty = off). Visits from the QR (`utm_source=qr`), NFC sticker (`nfc`) and Google profile (`google`) then show up by source.

## 8. Reels (in 2 days)
Needs: the best photos per branch, 2–3 short voiceovers. Post on Instagram + YouTube Shorts, link the profiles in Admin → Links. A reels section on the site can be added once they exist.

---

## What is already built
- **SEO:** unique title/description per page, canonical URLs, Open Graph/Twitter cards, `sitemap.xml` (with photo entries), `robots.txt`, geo meta tags.
- **Structured data (JSON-LD):** Organization, WebSite, LodgingBusiness per branch (address, geo, phone, rent per room type, amenities, photos), BreadcrumbList, FAQPage, social/Google `sameAs`.
- **Prerendered content:** each page ships readable HTML (headings, prices, address, FAQ) so crawlers that don't run JavaScript still see everything.
- **AEO:** a visible FAQ on every page in the questions people ask assistants (price, what's included, nearest to which office, visits). Answers are generated from the same data as the page so they never go stale.
- **GEO:** `llms.txt` and `llms-full.txt` (prices, amenities, menu, FAQs), and `robots.txt` that explicitly allows GPTBot, ClaudeBot, PerplexityBot, Google-Extended and others.
- All of the above rebuild from `content/` on each deploy, so a price change in Admin updates the SEO files too.
- `/admin` and `/qr` are hidden from search (robots + `X-Robots-Tag`).

---

## Listings status (5 Dec 2026)

Accounts: Search Console, Bing Webmaster and Bing Places are under **nestlifecoliving2@gmail.com** (never the chilsandco account).

| Item | Status | Next step |
|---|---|---|
| Google Search Console | Domain property verified; sitemap **read successfully, 11 pages discovered** (5 Dec 2026); all 11 pages requested for indexing | Later: Performance → Queries, update `docs/KEYWORD-STRATEGY.md` |
| Bing Webmaster Tools | Site verified (meta tag), sitemap submitted, IndexNow key live (`npm run indexnow`) | Re-run `npm run indexnow` after big content changes |
| Google Business Profile: Gowlidoddi | Verified, 88 reviews, review link on site | Owner: set amenities (Wi-Fi, parking, free breakfast), check name/address match site |
| Google Business Profile: Financial District | **Exists** ("NestLife Co-living PG Men & Women", 4.9★, 312 reviews, 083419 05059) but managed by the `sr…@gmail.com` account. **Access requested** from `nestlifecoliving2` (Management) on 5 Dec 2026; Google may grant access if unanswered by 8 Dec 2026 | Approve the request from the `sr…` account (Business Profile Manager → Access requests, or its email), or add `nestlifecoliving2@gmail.com` under People and access. Then fill in amenities. A suggested edit adding the website was submitted 5 Dec; the review link is already on the site |
| Bing Places: Financial District | Claimed; address and website corrected; **waiting for mailed PIN** (5–6 business days) to the Nanakramguda address | Enter the PIN on the listing page (Bing Places → listing → "Enter your verification PIN"). Do **not** edit the address again: it restarts verification |
| Bing Places: Gowlidoddi | Imported from Google Business Profile (one-time, recurring sync **off**); verified, **pending publish** (7–12 days); 22 photos and hours imported; description added | Wait for publish. Address still reads "Zolo Lane" as on Google; fix it on **Google first**, then re-import (an address edit on Bing restarts verification) |

Phone numbers (decided 5 Dec 2026): **Financial District 83419 05059** (Google, Bing and site all match); **Gowlidoddi 83410 35059** (Google, Bing and site all match). The old Financial District number 79894 05059 is no longer shown. Change the number in `content/*.yaml` (or Admin → Rent) and update Google/Bing to match.

---

## Checks due (say "check" in Claude on these dates)

| Date | What Claude checks |
|---|---|
| **8–9 Dec 2026** | Google Business Profile: did the Financial District access request get approved, or is the self-service claim open? Did the suggested website edit appear on the listing? Search Console: how many of the 11 pages are indexed (Pages report). |
| **8–9 Dec 2026 (Bing)** | Bing Webmaster: Site Scan results (Launch audit 5 Dec 2026), Site Explorer indexed count, URL Inspection of the 11 pages, sitemap URL count (should be 11), **AI Performance** citations. |
| **~12 Dec 2026** | Bing Places: has the postcard PIN for the Financial District listing arrived? Enter it, then add photos, description and amenities. |
| **~19 Dec 2026** | If no PIN yet: request a new one. Search Console Performance → Queries: first real keywords; update `docs/KEYWORD-STRATEGY.md`. Bing Webmaster: first impressions. |
| **~5 Jan 2027** | Ask ChatGPT / Perplexity / Gemini "best PG near Financial District Hyderabad" and "PG near Q-City Hyderabad". Note whether NestLife appears and what is said. Check Gowlidoddi Bing listing published. |

Still to do whenever: rotate the admin key (GitHub → Settings → Developer settings → delete `nestlife-admin-panel`, create a new one) before giving the owner access.

---

## Brand search: "nest life coliving pg" (checked 5 Dec 2026)
- Google already indexes the site (home, both branches and several search pages). The home page was first indexed as the old `http://` address and is consolidating to `https://www`.
- For that search Google shows: both Google Business profiles in the map results, then Justdial, CoFynd, Instagram, GoPG, GoPG Hostels, SocialBunkr, and **our "PG with Food" page at about position 9**. The home page was not on page 1.
- Fixed 5 Dec: home title now "NestLife Co-Living PG in Hyderabad – Financial District & Gowlidoddi"; branch titles include "PG"; "Nest Life" spelling added to the FAQ; `alternateName` added in structured data (NestLife, Nest Life Co-Living, Nestlife Co-living PG, and the names used on Google). Home recrawl requested; Google quota was used up before the branch pages (they recrawl on their own).
- **Brand pages that rank quickly and we do not have yet:** Instagram, Facebook, YouTube, LinkedIn, X pages named exactly "NestLife Co-Living". Create them, add the links in Admin → Links (footer and `sameAs` pick them up), and use the same name and logo.
- Re-check this search on **8–9 Dec** and again on **~19 Dec**; expect the home page to climb as titles refresh and the profiles/links appear.

---

## X (@nestlife_hyd), 5 Dec 2026
- Profile live: name, bio, Hyderabad, tagged website link, logo. First tweet posted and **pinned**.
- **To do:** upload `brand/social/x-header-1500x500.jpg` as the header; complete X's "Unlock more on X" human check (phone) so the account is searchable and can DM; post tweets #3 to #6 from `docs/SOCIAL-DRAFTS.md`, one a day.
- The pinned tweet's link card was cached with the old preview image (price "from Rs. 8,000" and "309+ reviews"). The image is fixed on the site (`public/images/og-share.jpg`); X refreshes cached cards within days. All new shares show the corrected image.

## Medium (published 5 Dec 2026)
- Profile: https://medium.com/@nestlifecoliving2
- Article: https://medium.com/@nestlifecoliving2/financial-district-or-gowlidoddi-how-to-choose-a-pg-or-co-living-in-hyderabads-it-corridor-626eca2b96e8
- Topics: Coliving, Real Estate, Hyderabad, Housing. Links to /coliving-vs-pg-hyderabad with utm tags.
- Image captions did not persist after publishing; re-add via Edit story if wanted.

## Analytics (set up 5 Dec 2026)
- GA4 account "NestLife Co-Living" under nestlifecoliving2@gmail.com, property `nestlifecoliving.com`, web stream `www.nestlifecoliving.com`, Measurement ID `G-NSNDW4N7PT` (in `content/site.yaml`). `/admin` and `/qr` are not tracked.
- Open: analytics.google.com (account authuser for nestlifecoliving2). Data can take up to 48 hours to appear; Realtime works within minutes.

## Admin password login (added 6 Dec 2026)
`/admin` accepts either the GitHub key (paste, as before) or a **password**. The password check runs in `api/admin-login.js` on Vercel, and the real key stays in Vercel's private settings.

To switch it on: Vercel → the project → Settings → Environment Variables → add (Production):
- `ADMIN_PASSWORD` = the password the owner will type (use 12+ characters; a short password can be guessed).
- `ADMIN_GITHUB_TOKEN` = the fine-grained GitHub key for this repo (Contents: Read and write).
Then redeploy (Deployments → ⋯ → Redeploy). Until both are set, the page says "Password login is not set up yet" and pasting the key still works.

Limits: 5 wrong tries per 10 minutes per network, then a 10-minute wait. To change the password, edit `ADMIN_PASSWORD` and redeploy. After the key expires, replace `ADMIN_GITHUB_TOKEN`; the owner's password stays the same.
