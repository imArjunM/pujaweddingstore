# Puja & Wedding Store — clickable prototype

A complete, clickable version of the new storefront for client review. It has the final design
(the kalash logo and the colours, type and layouts from the December 2026 design review) and
**sample products, prices, orders and enquiries**. There is no server, database or payment
provider behind it: everything a visitor does is kept in their own browser.

> Prototype only. Prices and stock are illustrative, no email is sent, nothing is charged, and
> search engines are told not to index it.

## Deploy to Vercel (about two minutes, no settings)

**Option A — from GitHub (recommended, updates on every push)**
1. Create a new GitHub repository and upload the contents of this folder (the folder that holds `package.json`).
2. In Vercel: **Add New → Project → Import** that repository.
3. Leave every setting as detected (Framework: Next.js, install `npm install`, build `npm run build`). Nothing to add under Environment Variables — `NEXT_PUBLIC_DEMO_MODE=1` is already in `.env.production`.
4. **Deploy.** Share the `*.vercel.app` address with the client.

**Option B — from your computer**
```bash
npm i -g vercel
cd pujawed-prototype
vercel          # first time: log in, accept the defaults → a preview URL
vercel --prod   # optional: a stable production URL
```

To make the link private, turn on **Vercel Authentication** or **Password Protection** under
Project → Settings → Deployment Protection.

## Run it locally
```bash
npm install
npm run dev     # http://localhost:3000
```

## What the client can try

| Journey | Steps |
| --- | --- |
| Festival shopping | Home → *Shop puja* or *Occasions → Diwali* → product → choose an option and quantity → *Add to bag* |
| Search | Header search or `/search` — e.g. "diya", "ganesh", "jaimala" (products, collections, services and guides) |
| Shop | `/shop` with section and collection filters, in-stock filter, sorting |
| Checkout | Bag → *Sign in to check out* → *Fill in the demo login* → choose address → card or pay on delivery → pay |
| Payment | Card **4242 4242 4242 4242** approves; **4000 0000 0000 0002** is declined; any future date, any 3 digits |
| Account | Orders (with tracking and progress), service enquiries, addresses, saved items, profile and password |
| Wedding services | Services → e.g. *Mandap Decoration* → *Add to enquiry* → bag → send the enquiry form |
| A quotation | Sign in as the demo customer → Account → Service enquiries → **EV-2026-0007** (quotation, updates from the team) |
| New customer | Account → *Create an account* — the email code is always **123456** |
| Contact | `/contact` form |

**Demo customer:** `demo@pujaweddingstore.com` / `Demo@2026` (Priya Sharma — 2 past orders, 2 service enquiries, a saved Brampton address).

**Reset demo** in the gold bar at the top restores the sample data in that browser.

## How it differs from the production site

| | Prototype | Production |
| --- | --- | --- |
| Data | Sample catalogue in `lib/demo/data.ts` (32 products, the real collections, services and guides) | The API and MongoDB, managed in the admin dashboard |
| Orders, accounts, enquiries | Kept in the visitor's browser (`localStorage`) | Stored on the server; staff see them in the dashboard |
| Payments | Built-in test card check | Stripe |
| Emails | None ("the code is always 123456") | Verification, order and enquiry emails |
| Admin dashboard | Not included | Included |

The prototype is the same code as the production storefront, built with `NEXT_PUBLIC_DEMO_MODE=1`:
`next.config.ts` then points `@/lib/catalog` and `@/lib/api/services` at `lib/demo/`. To rebuild
it after storefront changes, run `scripts/make-prototype.sh` from the platform repository.
