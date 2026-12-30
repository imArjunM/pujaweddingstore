# Puja & Wedding Store — clickable prototype

A complete, clickable version of the new **storefront and admin dashboard** for client review. It has
the final design (the kalash logo and the colours, type and layouts from the December 2026 design
review) and **sample products, customers, orders and enquiries**. There is no server, database or
payment provider behind it: everything a visitor does is kept in their own browser.

- Shop: `https://<your-project>.vercel.app/`
- Admin dashboard: `https://<your-project>.vercel.app/admin`

Both halves share the same browser data, so an order placed in the shop appears in the dashboard,
and when the "team" ships it or sends a quotation, the customer sees it in their account.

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

**Demo customer:** `demo@pujaweddingstore.com` / `Demo@2026` (Priya Sharma — 2 past orders, 2 service
enquiries including quotation **EV-2026-0001**, a saved Brampton address).

### Admin dashboard (`/admin`)

**Demo admin:** `owner@pujaweddingstore.com` / `Demo@2026` (Raman Singh, Super Admin) — or press **Fill in**
on the sign-in page. It opens on about a month of store activity: 12 customers, 21 orders, 8 service
enquiries, wholesale requests, low-stock alerts and notifications.

| Journey | Steps |
| --- | --- |
| Shop → admin order | Place an order in the shop → `/admin` → **Orders** → it is at the top → *Start preparing* → *Mark shipped* with a tracking number → the customer sees the tracking number under Account → Orders |
| Pay on delivery | Open a pay-on-delivery order → *Out for delivery* → *Collect payment* → *Mark delivered* |
| Wedding enquiry | Send an enquiry from the shop → **Service enquiries** → assign, set a follow-up, add notes → *Send quotation* → the customer sees it in their account → *Record payment* for the deposit → *Confirm booking* |
| Stock | **Inventory** → *Update* → add, set or remove stock; the movement history and low-stock list update |
| Catalogue | **Products**, **Categories**, **Services** and **Journal** — create and edit (images upload into the browser) |
| People | **Customers** (orders, notes, addresses), **Admins**, **Roles & access** |
| Money | **Payments**, **Due payments** (pay later and pay on delivery) |
| Also | Wholesale requests, WhatsApp orders, notifications, appearance settings |

**Prototype** pill (bottom of the dashboard) → *Open the shop*. **Reset demo** in either the shop's gold bar
or the dashboard pill restores all sample data in that browser — shop and dashboard together.

Not part of the prototype (they need a real server, and say so with a short message): taking phone orders,
PDF invoices and spreadsheet exports, uploading a new logo, inviting admins by email, and sending WhatsApp
messages.

## How it differs from the production site

| | Prototype | Production |
| --- | --- | --- |
| Data | Sample catalogue in `lib/demo/data.ts` (32 products, the real collections, services and guides) | The API and MongoDB, managed in the admin dashboard |
| Orders, accounts, enquiries | Kept in the visitor's browser (`localStorage`), shared by shop and dashboard | Stored on the server |
| Payments | Built-in test card check | Stripe |
| Emails | None ("the code is always 123456") | Verification, order and enquiry emails |
| Admin dashboard | At `/admin`, sample data recorded from the real API | Its own site, reading the API |
| Each visitor | Has their own copy of the data — the client and you won't see each other's changes | Everyone sees the same store |

The prototype is the same code as production. The storefront is built with `NEXT_PUBLIC_DEMO_MODE=1`
(`next.config.ts` then points `@/lib/catalog` and `@/lib/api/services` at `lib/demo/`). The dashboard is
built with `VITE_DEMO_MODE=1` and `--base /admin/` into `public/admin`; in that mode its API client
answers every request in the browser (`dashboard/src/demo/`) from responses recorded from the real API.
To rebuild after storefront or dashboard changes, run `scripts/make-prototype.sh` from the platform
repository; to re-record the sample data, see `prototype/README.md`.
