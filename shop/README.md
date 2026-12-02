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


## Commerce Studio (Neon + ImageKit)

The product catalogue is managed in **Commerce Studio** at `/admin/products`. Staff authentication remains on the existing Supabase Auth provider; the catalogue, product pricing, stock metadata, SEO fields, promotions and media index are stored in Neon. Image binaries are uploaded to ImageKit, and only their delivery URLs/metadata are stored in Neon.

### Required environment variables

Add these to the shop's server deployment (never expose private keys with a `NEXT_PUBLIC_` prefix):

- `DATABASE_URL` — Neon connection string for the shop's catalogue database. Use the development branch connection string for preview deployments and the production branch connection string for production.
- `IMAGEKIT_PRIVATE_KEY` — server-only ImageKit private key used by the secure upload endpoint.
- `IMAGEKIT_PUBLIC_KEY` and `IMAGEKIT_URL_ENDPOINT` — keep available for future ImageKit client-side delivery/transform features.
- Existing Supabase URL, anon key and service-role key remain required for staff login and order operations.

### Neon schema

Apply the existing `shop/neon/migrations/001_commerce.sql` base migration first, then `shop/neon/migrations/002_commerce_studio.sql`. The base migration creates the commerce product and order workflow; the Studio extension adds categories, featured catalogue support, promotions, media metadata and catalogue audit records. The Studio extension has been applied to the isolated `commerce-admin-v2-work` development branch; production has not been modified.

### Product publishing

1. Sign in at `/admin` with an existing authorized staff account.
2. Open **Products** in Commerce Studio.
3. Add product details, SKU, category, brand, descriptions, pack size, selling price, optional compare-at price, internal cost price, inventory threshold, tags and SEO metadata.
4. Upload one or more JPG/PNG/WebP/AVIF photos. Uploads are validated server-side and sent to ImageKit.
5. Save as draft or choose **Publish live**. Published products are returned by `/api/products` and appear in the customer-facing shop catalogue; drafts and archived products remain hidden.
6. Use Marketing & Promotions to schedule on-site announcements and discount campaigns. The discount code is displayed as campaign information; automatic checkout redemption is not enabled yet.

The current public shop is enquiry-led. Product prices are displayed from the Neon catalogue, while customers can add products to an enquiry list. Existing Supabase product rows are not automatically copied into Neon; add the verified catalogue in Commerce Studio before switching the production shop to the Neon database. Existing M-Pesa/checkout endpoints were not expanded or enabled as part of this release.

### Deployment note

The shop is a separate Next.js application under `shop/`; it needs a Node-compatible deployment (the static GitHub Pages root site cannot run these authenticated API routes). Configure the environment variables in the shop hosting project, deploy the PR branch to a preview, and only switch the production environment to the Neon production branch after review and approval.
