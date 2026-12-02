# Mastercare Commerce

The commerce application uses only the approved stack:

- **GitHub Pages** for the static customer-facing website.
- **Neon Postgres + Neon Auth + Neon Functions** for products, orders, staff authentication, permissions and backend APIs.
- **ImageKit** for product image uploads and delivery.

## Current architecture

The customer-facing storefront already lives in the repository root (app/storefront.tsx) and is built as a static Next.js export for GitHub Pages. It can load the published catalogue and submit orders through the API URL configured as the GitHub Actions repository variable NEXT_PUBLIC_SHOP_API_URL.

The separate shop/ directory currently contains the staff dashboard, server-side API route implementations, and server-rendered product/category SEO pages. Those Next.js server routes cannot run on GitHub Pages. The target architecture is to move their backend responsibilities into Neon Functions and make the customer-facing pages static. Do not enable Next.js output: export in this directory until the server routes and database-dependent pages have been migrated; doing so now would break the build or remove working functionality.

Neon Functions are backend services, not website hosting. GitHub Pages continues to serve the static website, while the browser calls the Neon Function API directly. Dynamic product SEO pages and permanent redirects need a static-generation strategy; GitHub Pages cannot execute middleware or server-side metadata at request time.

## Neon database

The production Neon branch has the commerce schema applied. The source migrations are:

1. neon/migrations/001_commerce.sql
2. neon/migrations/002_order_stock_safety.sql
3. neon/migrations/003_product_seo_slugs.sql

They define the commerce tables, transactional order and stock functions, permanent title-based product slugs and historical slug records for redirects. Apply future migrations to the intended Neon branch before deploying code that depends on them.

## Environment

For local shop development, copy .env.example to .env.local and configure:

- NEXT_PUBLIC_NEON_AUTH_URL: Neon Auth URL used by the browser.
- NEON_AUTH_BASE_URL and NEON_AUTH_JWKS_URL: server-side Neon Auth verification endpoints.
- DATABASE_URL: pooled Neon Postgres connection string for local/server application traffic. Neon Functions inject this automatically in deployed functions.
- IMAGEKIT_PUBLIC_KEY, IMAGEKIT_PRIVATE_KEY, NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT: ImageKit configuration. Keep the private key server-side.
- PUBLIC_SITE_ORIGIN: public static website origin.
- SHOP_PUBLIC_ORIGIN: current product-page origin while the server-rendered shop is still in use.
- NEXT_PUBLIC_SHOP_API_URL: public API base URL used by the root static storefront; set this as a GitHub Actions repository variable when the Neon Function API is deployed.

Never commit real credentials or private keys.

## Local development

1. Install Node.js 20.9 or newer.
2. Run npm install from this directory.
3. Configure .env.local.
4. Run npm run dev and open http://localhost:3000/admin.

## Production checks

Before opening the shop to customers, verify Neon Auth sign-in and staff roles, publish a test product, confirm the public catalogue and permanent product URLs, submit a test order, and verify approval, stock reservation, cancellation and customer tracking. Test ImageKit uploads and M-Pesa callbacks only after their Neon-backed handlers and credentials are configured.