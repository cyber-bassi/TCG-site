# TcgEmpire.co

**Empire of Cards — Buy, Sell, Track & Build Your Collection**

A production-ready TCG marketplace and collection platform. Next.js 15 (App Router) · TypeScript · Tailwind CSS · Supabase (Postgres + Auth + Storage) · Stripe (test mode) · Recharts · Zustand · live pricing via JustTCG.

The site **runs immediately with zero configuration** using a built-in demo catalog. Connect Supabase to unlock accounts, portfolios, wishlists, selling and orders. Connect Stripe to enable checkout. Add your JustTCG key for live market prices.

---

## 1. Run it locally (2 minutes)

```bash
npm install
npm run dev
```

Open http://localhost:3000. Homepage, marketplace, search, filters, card pages, trends, blog and all static pages work out of the box.

## 2. Connect Supabase (accounts, portfolio, selling, orders)

1. Create a free project at https://supabase.com/dashboard
2. In the project: **SQL Editor → New query** → paste the entire contents of `supabase/schema.sql` → **Run**. This creates all tables, row-level-security policies, the signup trigger, storage buckets, and seeds the card catalog.
3. **Project Settings → API**: copy the Project URL, `anon` key, and `service_role` key into `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   SUPABASE_SERVICE_ROLE_KEY=eyJ...
   ```
4. **Authentication → URL Configuration**: set Site URL to `http://localhost:3000` (your domain in production) and add `http://localhost:3000/auth/callback` to Redirect URLs.
5. Restart `npm run dev`. Register an account — you'll receive a confirmation email; the link activates your account via `/auth/callback`.

Email confirmation, resend, forgot/reset password, protected routes (`/portfolio`, `/wishlist`, `/sell`, `/orders`, `/profile`) are all wired via middleware.

## 3. Connect Stripe (checkout, test mode)

1. Get test keys at https://dashboard.stripe.com/test/apikeys → put `sk_test_...` and `pk_test_...` in `.env.local`.
2. Checkout works instantly: cart → Checkout → Stripe-hosted test payment page. Use test card `4242 4242 4242 4242`, any future date, any CVC.
3. To auto-mark orders as paid, create a webhook (Dashboard → Developers → Webhooks) pointing to `https://YOUR-DOMAIN/api/webhooks/stripe` listening for `checkout.session.completed`, and set `STRIPE_WEBHOOK_SECRET`. For local testing: `stripe listen --forward-to localhost:3000/api/webhooks/stripe`.
4. Go live later by swapping in live keys — no code changes.

## 4. Live market prices (JustTCG)

Set `JUSTTCG_API_KEY` in `.env.local` (already filled in). Card detail pages with a TCGplayer ID (all MTG + Pokémon seeds) fetch live market/low/high, per-condition prices and 7-day history server-side, cached 1 hour to respect plan limits. Without the key, catalog prices are used — nothing breaks.

**Security note:** never commit `.env.local` (it's gitignored) and never put the JustTCG key in client code. If the key ever leaks, regenerate it at justtcg.com/dashboard.

## 5. Deploy to Vercel

1. Push the repo to GitHub.
2. https://vercel.com/new → import the repo (framework auto-detected).
3. Add all variables from `.env.example` in **Settings → Environment Variables**, with `NEXT_PUBLIC_SITE_URL=https://tcgempire.co`.
4. Deploy. Point the `tcgempire.co` domain at Vercel, update the Supabase Site URL + Redirect URLs and the Stripe webhook URL to the production domain.

---

## Project structure

```
supabase/schema.sql          Complete DB schema + RLS + storage + seed catalog
middleware.ts                Session refresh + protected-route gate
src/
  app/
    page.tsx                 Homepage (hero, trending, movers, price drops)
    marketplace/             Search, filters, sorting, pagination
    cards/[id]/              Card detail: live prices, history chart, buy/portfolio/wishlist
    portfolio/               Collection tracker + value chart + snapshots
    wishlist/  sell/  cart/  orders/  profile/
    login/ register/ forgot-password/ reset-password/  auth/callback/
    trends/  blog/  about/  contact/  terms/  privacy/
    api/checkout/            Stripe Checkout session
    api/webhooks/stripe/     Marks orders paid
    api/prices/              JustTCG server-side proxy
    actions/                 Server Actions (auth, portfolio, listings)
  components/                Header, footer, logo, card grid, charts, forms, ui/ kit
  lib/
    catalog.ts               Data layer: Supabase with demo fallback
    justtcg.ts               Live pricing client (server-only)
    supabase/                Browser/server/middleware clients
    data.ts  types.ts  utils.ts
  store/cart.ts              Zustand cart (persisted)
```

## Extending

- **More cards:** insert rows into `public.cards` (and optionally mirror in `src/lib/data.ts` for the no-DB fallback). Any card with a `tcgplayer_id` gets live JustTCG pricing automatically.
- **Bulk import:** use the JustTCG `/sets` + `/cards` endpoints to sync entire sets into the `cards` table (see `src/lib/justtcg.ts` for the auth pattern).
- **Commission:** adjust checkout line items in `src/app/api/checkout/route.ts` (e.g. add an `application_fee` with Stripe Connect for seller payouts).
- **Blog:** posts are static in `src/app/blog/page.tsx`; swap for MDX or a CMS when ready.
