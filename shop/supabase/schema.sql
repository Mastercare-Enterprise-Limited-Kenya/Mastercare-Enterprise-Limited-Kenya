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

drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products" on public.products for select using (active = true);
drop policy if exists "Staff can manage products" on public.products;
create policy "Staff can manage products" on public.products for all using (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('admin','manager'))) with check (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('admin','manager')));
drop policy if exists "Customers read own orders" on public.orders;
create policy "Customers read own orders" on public.orders for select using (customer_id=auth.uid() or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('admin','manager','fulfilment')));
drop policy if exists "Staff update orders" on public.orders;
create policy "Staff update orders" on public.orders for update using (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('admin','manager','fulfilment'))) with check (exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('admin','manager','fulfilment')));
drop policy if exists "Customers read own order items" on public.order_items;
create policy "Customers read own order items" on public.order_items for select using (exists(select 1 from public.orders o where o.id=order_id and (o.customer_id=auth.uid() or exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('admin','manager','fulfilment')))));

-- New auth accounts start as customers. A trusted administrator must promote staff
-- roles manually using the Supabase SQL editor; users cannot self-assign staff roles.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
 insert into public.profiles(id,full_name,role)
 values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''),'customer')
 on conflict(id) do nothing;
 return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Profile access is read-only for its owner; role changes are service/admin-operated.
drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile" on public.profiles for select using (id=auth.uid());


-- Atomically confirm a successful M-Pesa payment and reserve/decrement stock.
-- Duplicate callbacks are idempotent; stock shortages are flagged for manual review.
create or replace function public.finalize_mpesa_payment(
 p_checkout_request_id text,
 p_amount integer,
 p_receipt text,
 p_callback jsonb
) returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
 v_order public.orders%rowtype;
 v_item record;
begin
 select * into v_order from public.orders
 where mpesa_checkout_request_id = p_checkout_request_id
 for update;
 if not found then return 'order_not_found'; end if;
 if v_order.payment_status = 'paid' then return 'already_paid'; end if;
 if p_amount <> v_order.total_kes or p_receipt is null or length(trim(p_receipt)) = 0 then
   update public.orders set payment_status='review', order_status='payment_review', mpesa_callback=p_callback
   where id=v_order.id;
   return 'amount_or_receipt_mismatch';
 end if;

 -- Lock all affected product rows in a stable order before checking quantities.
 perform 1 from public.products p
 join public.order_items oi on oi.product_id=p.id
 where oi.order_id=v_order.id
 order by p.id
 for update of p;

 if exists (
   select 1 from public.order_items oi
   join public.products p on p.id=oi.product_id
   where oi.order_id=v_order.id and p.stock_quantity < oi.quantity
 ) then
   update public.orders set payment_status='review', order_status='payment_review', mpesa_receipt_number=p_receipt, mpesa_callback=p_callback
   where id=v_order.id;
   return 'insufficient_stock';
 end if;

 for v_item in
   select product_id, quantity from public.order_items
   where order_id=v_order.id order by product_id
 loop
   update public.products set stock_quantity=stock_quantity-v_item.quantity, updated_at=now()
   where id=v_item.product_id;
 end loop;

 update public.orders set payment_status='paid', order_status='processing',
   mpesa_receipt_number=p_receipt, paid_at=now(), mpesa_callback=p_callback
 where id=v_order.id;
 return 'paid';
end;
$$;

revoke all on function public.finalize_mpesa_payment(text,integer,text,jsonb) from public, anon, authenticated;
grant execute on function public.finalize_mpesa_payment(text,integer,text,jsonb) to service_role;
