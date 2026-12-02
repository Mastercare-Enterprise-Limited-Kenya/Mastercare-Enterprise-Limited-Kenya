# Admin API — Neon Function

This folder contains the backend API used by the static admin page at `/admin/`.
The page itself is exported by the root Next.js app and served by GitHub Pages.

## Runtime configuration

Deploy this directory as a Neon Function using the slug `adminapi` and Node.js 24.
The function requires the branch-injected `DATABASE_URL`, `NEON_AUTH_BASE_URL`,
and `NEON_AUTH_JWKS_URL`. Configure `IMAGEKIT_PUBLIC_KEY` and
`IMAGEKIT_PRIVATE_KEY` as Neon Function secrets to enable product photo uploads.
Never put the ImageKit private key in GitHub Actions variables or browser code.

The Pages build requires the public variable `NEXT_PUBLIC_ADMIN_API_URL` to be
the deployed function's invocation URL (including its trailing slash). It also
accepts `NEXT_PUBLIC_NEON_AUTH_URL`; the production Neon Auth URL is the
fallback in `lib/auth/client.ts`.

The function accepts browser-direct Neon Auth bearer JWTs, verifies them against
the branch JWKS and issuer, then checks the staff role in `neon_auth.user`.
CORS is restricted to `https://mastercareenterpriselimitedkenya.com`.

## Routes

- `GET /api/admin/orders`
- `PATCH /api/admin/orders`
- `GET /api/admin/products`
- `POST /api/admin/products`
- `PATCH /api/admin/products`
- `DELETE /api/admin/products`
- `GET /api/admin/media-auth`

Do not deploy this function to a different Neon branch from the production
database without intentionally configuring that branch's Auth and data.
