# Mastercare Commerce Admin

The commerce application uses only the approved stack:

- **GitHub** for source control and the static public website.
- **Neon Postgres + Neon Auth** for products, orders, staff authentication and permissions.
- **ImageKit** for product image uploads and delivery.

## Architecture

The root application is a static Next.js export deployed through GitHub Pages. The separate `shop/` application is a server-rendered Next.js app with API routes for staff administration, product publishing, secure ImageKit uploads, checkout, orders and tracking.

GitHub Pages cannot execute the shop application's server-side routes or server-rendered product pages. The shop therefore needs a Node.js-capable web host before those features can be live. Neon Functions are suitable for backend APIs, but they do not host the Next.js website itself.

## Neon database

Apply these migrations to the intended Neon branch, in order:

1. `neon/migrations/001_commerce.sql`
2. `neon/migrations/002_order_stock_safety.sql`
3. `neon/migrations/003_product_seo_slugs.sql`

The migrations create the commerce tables, transactional order and stock functions, permanent title-based product slugs and historical slug records for redirects.

## Environment

Copy `.env.example` to `.env.local` and configure:

- `NEXT_PUBLIC_NEON_AUTH_URL`: Neon Auth URL used by the browser.
- `NEON_AUTH_BASE_URL` and `NEON_AUTH_JWKS_URL`: server-side Neon Auth verification endpoints.
- `DATABASE_URL`: pooled Neon Postgres connection string for application traffic.
- `IMAGEKIT_PUBLIC_KEY`, `IMAGEKIT_PRIVATE_KEY`, `NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT`: ImageKit configuration. Keep the private key server-side.
- `PUBLIC_SITE_ORIGIN`: public static website origin.
- `SHOP_PUBLIC_ORIGIN`: public origin serving the Node.js shop app.

## Local development

1. Install Node.js 20.9 or newer.
2. Run `npm install` from this directory.
3. Configure `.env.local`.
4. Run `npm run dev` and open `http://localhost:3000/admin`.

## Public catalogue

Only published products are exposed by the shop's public products API. The root static storefront can fetch that API during its build using the GitHub Actions repository variable `NEXT_PUBLIC_SHOP_API_URL`. Set it to the deployed shop origin and rebuild the public site after the shop backend is available.

## Production checks

Before opening the shop to customers, verify Neon Auth sign-in and staff roles, publish a test product, confirm its product page and sitemap, submit a test order, and verify approval, stock reservation, cancellation and customer tracking.
