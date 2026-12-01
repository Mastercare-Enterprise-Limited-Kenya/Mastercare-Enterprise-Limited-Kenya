# Mastercare Online Shop

A mobile-first Next.js e-commerce application for Mastercare's agrochemicals, seeds, fertilizers and farming equipment. It is separate from the root-level public website, so the existing `index.html` and `CNAME` remain untouched.

## Included

- Responsive customer storefront, live database-backed catalogue with fallback demo items, search/category filters, shopping bag and delivery checkout.
- M-Pesa Daraja STK Push initiation and callback receiver.
- Supabase schema for products, profiles, orders and order items.
- Staff sign-in at `/admin`, product catalogue management and order fulfilment status workflow.
- Server-side staff APIs validate the Supabase access token and the staff role on every request.

## Local setup

1. Install Node.js 20.9 or newer and run `npm install` from this directory.
2. Copy `.env.example` to `.env.local` and fill in the Supabase URL, anon key, service-role key and Daraja settings.
3. Run `supabase/schema.sql` in the Supabase SQL editor.
4. Create staff accounts in Supabase Authentication. New accounts receive the `customer` role by default.
5. Promote trusted staff accounts in the Supabase SQL editor, replacing the email with the actual account email:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'YOUR_ADMIN_EMAIL');
```

6. Insert verified products into `public.products`; checkout deliberately checks product records and prices in the database, not browser-submitted prices.
7. Run `npm run dev` and visit `/admin`.

## Product catalogue

The visible storefront entries are illustrative demo data and must be replaced with verified Mastercare product names, approved images, prices, stock and pack sizes before launch. Admin can create and edit database-backed products. Image upload/storage and switching the public catalogue to live database data remain follow-on work.

## M-Pesa setup

Create a Safaricom Daraja app and configure shortcode, consumer key/secret, passkey and the public HTTPS callback URL ending in `/api/mpesa/callback`. Start with `MPESA_ENV=sandbox`. Switch to production only after Safaricom production approval and end-to-end verification. Never expose the service-role key, consumer secret or passkey to browser code.

The callback calls an atomic database function that matches the STK checkout request ID, checks the amount and receipt, locks stock rows, decrements stock on successful payment and treats duplicate callbacks idempotently. If stock is insufficient or payment data mismatches, the order is flagged for manual review. Add STK query/reconciliation, operational monitoring and duplicate/late callback tests before launch.

## Delivery

Checkout captures county, town and directions, but delivery charges are not yet calculated; the first iteration stores delivery fee as zero. Configure zone-based rates and delivery SLAs before launch.

## Deployment

Deploy the `shop/` directory as a separate Next.js project on a Node-compatible host (for example Vercel), configure all environment variables, and attach a shop subdomain. GitHub Pages alone cannot run Next.js server-side M-Pesa routes.

## Still required before production

- Import verified product catalogue, stock and product images.
- Add image storage/upload and make storefront render live database catalogue.
- Configure delivery fees, dispatch and returns policy.
- Add order confirmation SMS/email, customer order tracking, inventory reservation and stock decrement on confirmed payment.
- Complete Safaricom production onboarding and test failed, cancelled, duplicate and late callbacks.
- Review Kenyan consumer/data protection and applicable agrochemical product/advertising requirements.
