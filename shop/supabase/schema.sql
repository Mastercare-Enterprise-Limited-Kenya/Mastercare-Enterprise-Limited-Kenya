-- Mastercare Online Shop schema
create extension if not exists pgcrypto;

create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text,
 role text not null default 'customer' check (role in ('customer','admin','manager','fulfilment')),
 created_at timestamptz not null default now()
);
create table if not exists public.products (
 id text primary key,
 name text not null,
 slug text unique not null,
 category text not null check (category in ('Agrochemicals','Seeds','Fertilizers','Equipment')),
 description text not null default '',
 price_kes integer not null check (price_kes > 0),
 image_url text,
 unit text not null default 'piece',
 stock_quantity integer not null default 0 check (stock_quantity >= 0),
 active boolean not null default true,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table if not exists public.orders (
 id uuid primary key default gen_random_uuid(),
 order_number bigint generated always as identity unique,
 customer_id uuid references auth.users(id) on delete set null,
 customer_name text not null,
 customer_phone text not null,
 delivery_county text not null,
 delivery_town text not null,
 delivery_address text not null,
 subtotal_kes integer not null check (subtotal_kes > 0),
 delivery_fee_kes integer not null default 0 check (delivery_fee_kes >= 0),
 total_kes integer not null check (total_kes > 0),
 payment_method text not null default 'mpesa' check (payment_method = 'mpesa'),
 payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed','review','refunded')),
 order_status text not null default 'awaiting_payment' check (order_status in ('awaiting_payment','payment_requested','payment_setup_required','payment_failed','payment_review','processing','packed','dispatched','delivered','cancelled')),
 mpesa_checkout_request_id text unique,
 mpesa_merchant_request_id text,
 mpesa_receipt_number text unique,
 mpesa_callback jsonb,
 paid_at timestamptz,
 created_at timestamptz not null default now()
);
create table if not exists public.order_items (
 id uuid primary key default gen_random_uuid(),
 order_id uuid not null references public.orders(id) on delete cascade,
 product_id text not null references public.products(id),
 product_name text not null,
 quantity integer not null check (quantity > 0),
 unit_price_kes integer not null check (unit_price_kes > 0),
 line_total_kes integer not null check (line_total_kes = quantity * unit_price_kes)
);
create index if not exists products_category_active_idx on public.products(category,active);
create index if not exists orders_created_at_idx on public.orders(created_at desc);
create index if not exists orders_status_idx on public.orders(order_status,payment_status);
alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

create policy "Public can read active products" on public.products for select using (active = true);
create policy "Staff can manage products" on public.products for all using (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('admin','manager'))) with check (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('admin','manager')));
create policy "Customers read own orders" on public.orders for select using (customer_id=auth.uid() or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('admin','manager','fulfilment')));
create policy "Staff update orders" on public.orders for update using (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('admin','manager','fulfilment'))) with check (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('admin','manager','fulfilment')));
create policy "Customers read own order items" on public.order_items for select using (exists(select 1 from public.orders o where o.id=order_id and (o.customer_id=auth.uid() or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('admin','manager','fulfilment')))));

-- Example products are intentionally not seeded: load verified Mastercare stock,
-- product registration details, images and selling prices before launch.
