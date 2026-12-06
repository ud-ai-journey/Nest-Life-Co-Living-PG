# Resident ledger (rooms, check-ins, invoices)

Open **nestlifecoliving.com/residents** and sign in with the same admin password as `/admin`.

| Tab | What it does |
| --- | --- |
| **Rooms** | Map of every room. Green = full, light green = partly taken, white = free. Hover (desktop) or tap (phone) to see who is inside. |
| **Check in** | Pick room type → enter each guest's name, mobile and Aadhaar → days and ₹ per person → pick a free room. |
| **Residents** | Everyone staying or past. Open one to edit details, move room, check out, or **Generate** an invoice. |
| **Invoices** | Everything billed, unpaid vs paid. Open one to download the PDF, copy its link, or send on WhatsApp. |
| **Pricing** | Per-month and per-day rate for each room type, per branch. They pre-fill the amount; you can always override it. |

Invoices are sent as a private link (`/invoice/<random token>`). The resident opens it and taps **Download PDF**.

## One-time setup: connect the database (Cloudflare D1)

Until this is done, `/residents` signs in but shows "database not connected".

1. **Create the database.** Cloudflare dashboard → *Storage & Databases* → *D1 SQL Database* → *Create*. Name it `nestlife-ledger`. Copy its **Database ID**.
2. **Find your Account ID.** Cloudflare dashboard → any page → right sidebar (or the URL).
3. **Create an API token.** *My Profile → API Tokens → Create Token → Custom token* with permission **Account · D1 · Edit**. Copy it once.
4. **Add three variables in Vercel** (Project → Settings → Environment Variables), then redeploy:
   - `CF_ACCOUNT_ID`
   - `CF_D1_DATABASE_ID`
   - `CF_API_TOKEN`
   (`ADMIN_PASSWORD` is already set for `/admin`.)

The tables create themselves the first time `/residents` is used. No SQL to run.

## Working on it locally

```bash
npm run dev          # then open http://localhost:3000/residents
```

With no Cloudflare keys it uses a throwaway SQLite file in `.data/` (git-ignored) and the password `nestlife-dev`. Put real keys in `.env.local` (see `.env.example`) to test against D1.

## Privacy notes (please read)

- Aadhaar numbers are personal data. They are only shown masked (`XXXX XXXX 1234`) in lists; the full number is shown only inside a resident's record, behind an eye icon.
- Never put real Aadhaar or phone numbers in screenshots, GitHub issues, or chats.
- The database is only reachable through the signed-in API. Don't make it public, and keep the API token only in Vercel.
- Every contributor who can read Vercel env vars can reach this data. Add people to the repo without adding them to Vercel unless they need production access.
- Free D1 includes point-in-time restore for recent days; also export a copy now and then (`wrangler d1 export`).
