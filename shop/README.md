# Mastercare Commerce Admin

A separate Next.js application for Mastercare's staff commerce workspace and customer order tracking. The public company website remains a static GitHub Pages site; this app provides server-rendered product pages plus the server-side APIs required for the live catalogue, secure media uploads and order workflow. GitHub Pages cannot execute Next.js SSR/ISR or API routes, so this `shop/` Next.js application must run on a Node.js-capable runtime; GitHub remains the source repository.

## SEO and permanent product URLs

- Published products use `/products/[slug]` pages rendered by the Next.js server app, with canonical metadata, Open Graph tags and schema.org Product offers in KES.
- Product slugs are generated from titles, collision-safe in Neon, and protected by database triggers. Previous slugs are retained in `slug_history` and redirected with HTTP 301, including legacy `/p/[slug]` and `?id=` links.
- `/sitemap.xml` refreshes hourly from published Neon products; `/robots.txt` permits product crawling and blocks staff/API paths.
- ImageKit uploads use `/products/<slug>-<number>.<extension>` names and rendered images request `tr=f-auto,q-80`.

## Features

- Staff workspace at `/admin` with overview, product catalogue, pricing and order management.
- Product records in Neon Postgres: SKU, brand, category, short and full descriptions, pack-size variants, selling and compare-at prices, cost price, inventory, low-stock threshold, featured status, SEO fields, tags and draft/published/archived state.
- ImageKit signed uploads. The ImageKit private key is only used server-side.
- Public published-product API at `/api/products`.
- Order submission revalidates published products, pack-size prices and stock in Neon. Order header, line items and initial event are created atomically.
- Staff order approval/rejection, stock reservation on approval, fulfilment stages, courier/tracking details, cancellation and stock release, and an order-event audit trail.
- Customer tracking page at `/track`, requiring both order number and the full checkout phone number.
- Staff sign-in uses Neon Managed Auth. Staff roles are read from the Neon Auth user record and checked on every admin API request. This commerce workflow does not require M-Pesa.

## Local development

1. Install Node.js 20.9+ and run `npm install` in this directory.
2. Copy `.env.example` to `.env.local` and configure the required server values.
3. Apply `neon/migrations/001_commerce.sql`, `002_order_stock_safety.sql` and `003_product_seo_slugs.sql` to the intended Neon database branch, in order.
4. Create staff accounts in Neon Auth and assign each account the appropriate `role` (`admin`, `manager`, or `fulfilment`) in the Neon Auth user record. Do not grant admin access from browser-side signup.
5. Run `npm run dev` and open `http://localhost:3000/admin`.

## Environment

- `DATABASE_URL`: Neon pooled connection string for this app's target branch.
- `NEXT_PUBLIC_NEON_AUTH_URL`, `NEON_AUTH_BASE_URL`, `NEON_AUTH_JWKS_URL`: Neon Managed Auth endpoints used by the browser client and server-side JWT verification.
- `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT`: ImageKit upload configuration. The private key must remain server-only.
- `PUBLIC_SITE_ORIGIN`: exact origin of the public static website, used for API CORS.
- `SHOP_PUBLIC_ORIGIN`: exact public origin serving this Next.js shop app; used for canonical URLs, Open Graph URLs and the XML sitemap.

## Product publishing and public website

Only products with status `published` are returned from `/api/products`. The root-level static storefront fetches that API when built with `NEXT_PUBLIC_SHOP_API_URL`. Set this GitHub Actions repository variable to the deployed shop origin and rebuild the static site after the shop API is available. If it is unset, the static site keeps its bundled fallback catalogue; it will not publish Neon products to the live site.

## Production rollout

The public website is hosted on GitHub Pages and cannot run Next.js API routes. Run this `shop/` directory as a separate Node-capable Next.js application with Root Directory set to `shop`, then:

1. Configure the environment variables above in the shop host.
2. Apply `neon/migrations/001_commerce.sql`, `002_order_stock_safety.sql` and `003_product_seo_slugs.sql` to the production Neon branch, in order. Migration 003 backfills existing slugs and records their previous values for redirects.
3. Confirm existing staff profiles have the correct roles and test sign-in.
4. Set the root website's GitHub Actions variable `NEXT_PUBLIC_SHOP_API_URL` to the deployed shop origin, then rebuild the static site.
5. Publish a test product and confirm it appears on the public website; place a test order, approve/reject it, and verify tracking and stock movements before launch.

The preview migration has been applied only to the dedicated Neon preview branch. Do not point the production app at that preview database. Production deployment and production database migration must be completed deliberately after review.

## Delivery and payment

The initial order total is the product subtotal. Delivery fees are confirmed by staff before approval; no delivery charge is guessed. Payment preference is captured for staff review. No new payment-gateway integration is part of this workflow.

## Security notes

Staff API routes verify the Neon Auth JWT signature and allowed staff role on every request. Public tracking requires a full normalized phone-number match. Public catalogue and order endpoints expose only published catalogue fields and customer-safe tracking details. Keep the Neon database URL and ImageKit private key in server-side environment variables.
