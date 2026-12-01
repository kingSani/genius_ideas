# Genius Ideas — Store

Next.js 16 (Cache Components) · TypeScript · Tailwind · Neon Postgres + Drizzle · Paystack · Cloudinary

The existing design (black / teal `#0D8A8A` / `#F4F6F6`, Takashi headings, sharp rectangles,
offset dual-border buttons) is unchanged. Every new page reuses the same classes
(see `app/lib/ui.ts`).

## 1. Setup

```bash
npm install
cp .env.example .env.local     # then fill in every value
npm run db:push                # creates/updates tables in Neon (products gets a `description` column)
npm run seed                   # optional: import mockups from Cloudinary (won't overwrite admin edits)
npm run admin:create -- you@example.com "Your Name" "a-strong-password"
npm run dev
```

Sign in at `/login` with the admin account, then open `/admin`.

## 2. Paystack

1. Put your **secret key** in `PAYSTACK_SECRET_KEY` (`sk_test_…` while testing).
2. Set `SITE_URL` to the public URL (customers return to `${SITE_URL}/checkout/verify`).
3. In the Paystack dashboard → Settings → API Keys & Webhooks, set the **Webhook URL** to
   `https://YOUR-DOMAIN/api/paystack/webhook`.
   (Locally, use a tunnel such as ngrok for the webhook. The return page also confirms
   payment on its own, so checkout works locally without it.)

How a payment works:

1. Browser cart holds only product ids / size / quantity. **Prices are always re-read from the DB on the server.**
2. `startCheckout` saves a `pending` order, calls Paystack *Initialize* (amount in kobo) and redirects to Paystack.
3. Paystack sends the customer to `/checkout/verify?reference=…`. The server calls Paystack *Verify* and only
   marks the order `paid` if status is `success`, currency is `NGN` and the amount equals the order total.
4. The webhook (`charge.success`, HMAC-SHA512 signature checked) does the same, so orders are still
   confirmed if the customer closes the tab. Both paths are idempotent.
5. Admin can press **Re-check with Paystack** on any unpaid order.

## 3. Routes

| Route | What |
| --- | --- |
| `/` | Landing page (unchanged sections) |
| `/products`, `/products/[category]` | Catalog, category pills are real links, paginated, `?q=` search |
| `/products/[category]/[id]` | Product page with size picker (tees/hoodies) |
| `/cart`, `/checkout`, `/checkout/verify` | Bag, delivery details → Paystack, result page |
| `/login`, `/register`, `/account`, `/account/orders/[reference]` | Customer accounts + order history |
| `/bulk-quote` | B2B enquiry form (the "Request Bulk Quote" button) |
| `/admin` | Dashboard: revenue, orders, products, customers, enquiries |
| `/admin/products` (+ `/new`, `/[id]`) | Create, edit, upload image, stock toggle, delete |
| `/admin/orders` (+ `/[id]`) | Search/filter, fulfilment status, payment details, re-check |
| `/admin/users` | Promote/demote admins, disable/enable accounts |
| `/admin/enquiries` | Bulk-quote requests: contacted / closed / delete |
| `/api/paystack/webhook` | Paystack webhook |

## 4. What was fixed from the previous commit

- Header links pointed at `/products/<slug>` but the route lived at `app/[category]`. Routes now live under `app/(store)/products/…`.
- `app/products/page.tsx` was an empty file (breaks `next build`). It is now the All Products page.
- Unknown category slugs call `notFound()` instead of passing `undefined` into a query.
- One URL scheme (path segments) instead of `?category=` **and** paths. The client-side filter state / `useEffect` sync is gone; pills are `<Link>`s.
- Header, announcement bar and footer live in one layout (`app/(store)/layout.tsx`), not repeated per page. Footer/Header anchors now work from every page.
- Unused `getProducts()` raw-SQL helper removed; one catalog module (`app/lib/catalog.ts`) with `use cache` + `cacheTag("products")`. Admin edits call `updateTag("products")`.
- One schema source of truth: Drizzle (`npm run db:push`). The seed script no longer creates the table itself and no longer overwrites admin edits on re-run.
- The fake cart counter is now a real persisted cart (`app/lib/cart.ts`).
- Header search box now works (`/products?q=`).

## 5. Config you may want to change

- `SHIPPING_FEE_NGN` (default ₦3,000) and `FREE_SHIPPING_THRESHOLD_NGN` (default ₦50,000, `0` = never free).
- Sizes: `APPAREL_SIZES` and `SIZED_CATEGORIES` in `app/lib/utilities.ts`.
- Admin image upload goes to Cloudinary folder `genius-ideas/`; pasted URLs must be on `res.cloudinary.com` or `images.unsplash.com` (the hosts allowed in `next.config.ts`).

## 6. Not included (yet)

Order confirmation emails, password reset, login rate-limiting / email verification, refunds, and per-size stock counts
(stock is a single in-stock / sold-out switch per product).
