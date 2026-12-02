# Mastercare admin API

Neon Function backing the static GitHub Pages admin at `/admin/`.

## Runtime
- Neon injects `DATABASE_URL`, `NEON_AUTH_BASE_URL`, and `NEON_AUTH_JWKS_URL` when Managed Better Auth is enabled on the deployed branch.
- Configure `IMAGEKIT_PRIVATE_KEY` and `IMAGEKIT_PUBLIC_KEY` as Neon Function environment secrets. Never commit them.
- Root GitHub Actions repository variables: `NEXT_PUBLIC_ADMIN_API_URL` (the function invocation URL) and `NEXT_PUBLIC_NEON_AUTH_URL` (the branch's Neon Auth base URL).
- The public site origin is allowlisted in the function. Every endpoint verifies the Neon Auth JWT and requires the `admin` role.

## Capabilities
- Read and manage product catalogue, pricing, variants, SEO fields, stock and publication status.
- Upload product photos directly to ImageKit using short-lived signed upload parameters.
- Review orders, adjust delivery/discount pricing before approval, approve or reject orders, and reserve/release stock through database transaction functions.
- Advance fulfilment through approved, processing, packed, dispatched and delivered.
- Save courier, tracking number and secure tracking URL; every order change is recorded in `order_events`, which powers the customer-facing order tracking page.

## Deployment
Deploy the `adminapi` function to the production Neon branch after reviewing and merging the GitHub pull request. Do not deploy secrets in source control.
