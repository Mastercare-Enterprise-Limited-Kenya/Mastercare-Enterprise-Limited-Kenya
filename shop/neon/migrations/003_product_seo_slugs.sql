-- Permanent, title-derived product URLs and durable historical redirects.
create table if not exists public.slug_history (
  previous_slug text primary key,
  product_id uuid not null,
  created_at timestamptz not null default now()
);
create index if not exists slug_history_product_id_idx on public.slug_history(product_id);
create or replace function public.slugify_product_title(p_title text)
returns text language sql immutable set search_path = public, pg_temp as $$
  select trim(both '-' from regexp_replace(lower(regexp_replace(coalesce(p_title, ''), '[^a-zA-Z0-9]+', '-', 'g')), '(^-+|-+$)', '', 'g'));
$$;
create or replace function public.generate_unique_product_slug(p_title text, p_exclude_product_id uuid default null)
returns text language plpgsql set search_path = public, pg_temp as $$
declare
  v_base text := public.slugify_product_title(p_title);
  v_candidate text;
  v_suffix integer := 2;
begin
  if v_base = '' then v_base := 'product'; end if;
  perform pg_advisory_xact_lock(hashtext(v_base));
  v_candidate := v_base;
  while exists (select 1 from public.products p where p.slug = v_candidate and (p_exclude_product_id is null or p.id <> p_exclude_product_id))
     or exists (select 1 from public.slug_history h where h.previous_slug = v_candidate) loop
    v_candidate := v_base || '-' || v_suffix::text;
    v_suffix := v_suffix + 1;
  end loop;
  return v_candidate;
end;
$$;
create or replace function public.enforce_product_slug()
returns trigger language plpgsql set search_path = public, pg_temp as $$
begin
  if tg_op = 'INSERT' then
    new.slug := public.generate_unique_product_slug(new.name, null);
  elsif new.name is distinct from old.name or new.slug is distinct from old.slug
     or new.slug is null or new.slug !~ '^[a-z0-9]+(-[a-z0-9]+)*
$$;
drop trigger if exists products_enforce_slug on public.products;
create trigger products_enforce_slug before insert or update of name, slug on public.products
for each row execute function public.enforce_product_slug();
create or replace function public.remember_previous_product_slug()
returns trigger language plpgsql set search_path = public, pg_temp as $$
begin
  if old.slug is distinct from new.slug and old.slug is not null and old.slug <> '' then
    insert into public.slug_history(previous_slug, product_id) values (old.slug, new.id)
    on conflict (previous_slug) do nothing;
  end if;
  return new;
end;
$$;
drop trigger if exists products_remember_previous_slug on public.products;
create trigger products_remember_previous_slug after update of slug on public.products
for each row execute function public.remember_previous_product_slug();
-- Backfill: BEFORE trigger assigns a clean slug; AFTER trigger stores the old URL.
update public.products set slug = null;
 then
    new.slug := public.generate_unique_product_slug(new.name, new.id);
  end if;
  return new;
end;
$$;
drop trigger if exists products_enforce_slug on public.products;
create trigger products_enforce_slug before insert or update of name, slug on public.products
for each row execute function public.enforce_product_slug();
create or replace function public.remember_previous_product_slug()
returns trigger language plpgsql set search_path = public, pg_temp as $$
begin
  if old.slug is distinct from new.slug and old.slug is not null and old.slug <> '' then
    insert into public.slug_history(previous_slug, product_id) values (old.slug, new.id)
    on conflict (previous_slug) do nothing;
  end if;
  return new;
end;
$$;
drop trigger if exists products_remember_previous_slug on public.products;
create trigger products_remember_previous_slug after update of slug on public.products
for each row execute function public.remember_previous_product_slug();
-- Backfill: BEFORE trigger assigns a clean slug; AFTER trigger stores the old URL.
update public.products set slug = null;
