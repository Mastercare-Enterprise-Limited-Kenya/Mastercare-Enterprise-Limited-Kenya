# Mastercare Online Shop

A mobile-first e-commerce application for Mastercare's agrochemicals, seeds, fertilizers and farming equipment. It is built as a separate Next.js application so the existing root-level GitHub Pages website and `CNAME` remain untouched.

## Included in this first implementation

- Responsive storefront, category filters, product search and sample catalogue cards.
- Shopping bag with quantity controls and checkout form.
- Kenya-wide delivery address capture (county, town and directions).
- M-Pesa Daraja STK Push server route and callback receiver.
- Supabase/PostgreSQL schema for products, profiles, orders and order lines, with row-level security policies.
- PWA manifest and deployment/configuration notes.

## Important before accepting real orders

The visible catalogue in `app/page.tsx` is demonstration content. Verify every product, package size, price, image, stock quantity, product registration and label information with Mastercare before publishing. The current UI uses illustrative prices and does not yet calculate delivery fees; the checkout API charges the merchandise subtotal only. Configure delivery pricing and fulfilment rules before launch.

The checkout endpoint requires the matching product IDs to exist in Supabase. Seed the verified product catalogue before testing checkout.

## Local setup

1. Install Node.js 20.9 or newer.
2. From this directory run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in the Supabase project URL, anon key, service-role key and Daraja credentials.
4. Run `supabase/schema.sql` in the Supabase SQL editor.
5. Insert the verified product catalogue into `public.products`.
6. Set `MPESA_CALLBACK_URL` to the public HTTPS URL ending in `/api/mpesa/callback`.
7. Start with `npm run dev`; verify checkout with Safaricom Daraja sandbox credentials before production.

## M-Pesa setup

Create a Safaricom Daraja app and configure the shortcode, consumer key/secret, passkey and callback URL. Start with `MPESA_ENV=sandbox`. Switch to `production` only after Safaricom production approval and end-to-end verification. Never expose the service-role key, consumer secret or passkey to browser code.

The callback handler matches the checkout request ID and checks the callback amount against the stored order total before marking it paid. For production, add a scheduled STK query/reconciliation process and operational monitoring; callback delivery alone should not be the only financial reconciliation control.

## Deployment

Deploy the `shop/` directory as its own Next.js project on a Node-compatible host such as Vercel. Configure the environment variables in that host. Use a dedicated shop subdomain (for example, `shop.your-domain`) and leave the existing root website and `CNAME` unchanged. The existing GitHub Pages site cannot run Next.js server routes; M-Pesa checkout requires a deployed server runtime.

## Launch checklist

- Confirm official business contact details, brand assets, product catalogue, prices and stock.
- Add secure staff authentication and a role-protected admin interface for catalogue and order operations.
- Set delivery rates, counties/areas served, dispatch SLAs, returns and refund policies.
- Complete Daraja production onboarding and test successful, cancelled, timed-out and duplicate callbacks.
- Add order confirmation SMS/email, customer order tracking, inventory reservation and audit logs.
- Review Kenyan consumer protection, data protection and applicable agrochemical product/advertising requirements.
