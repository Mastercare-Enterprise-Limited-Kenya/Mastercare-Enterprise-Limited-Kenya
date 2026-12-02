-- Mastercare Commerce Studio extension.
-- Apply after 001_commerce.sql on the target Neon branch.
-- The base migration owns products, orders, order_items, order_events and product variants JSONB.
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS featured boolean NOT NULL DEFAULT false;

CREATE TABLE IF NOT EXISTS public.product_categories (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name text NOT NULL UNIQUE,
 slug text NOT NULL UNIQUE,
 description text NOT NULL DEFAULT '',
 sort_order integer NOT NULL DEFAULT 0,
 is_active boolean NOT NULL DEFAULT true,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS products_public_catalogue_idx ON public.products(status, category, is_featured, updated_at DESC);
CREATE INDEX IF NOT EXISTS products_search_idx ON public.products USING gin (to_tsvector('simple', name || ' ' || brand || ' ' || category || ' ' || short_description));

CREATE TABLE IF NOT EXISTS public.promotions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name text NOT NULL,
 code text UNIQUE,
 discount_type text NOT NULL CHECK (discount_type IN ('percentage','fixed')),
 discount_value integer NOT NULL CHECK (discount_value > 0),
 starts_at timestamptz,
 ends_at timestamptz,
 status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','active','expired','archived')),
 banner_image_url text,
 headline text NOT NULL DEFAULT '',
 description text NOT NULL DEFAULT '',
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.media_assets (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 imagekit_file_id text NOT NULL UNIQUE,
 url text NOT NULL,
 thumbnail_url text,
 file_name text NOT NULL,
 width integer,
 height integer,
 file_size integer,
 mime_type text,
 folder text NOT NULL DEFAULT '/mastercare/products',
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.catalogue_audit_log (
 id bigserial PRIMARY KEY,
 product_id uuid,
 action text NOT NULL,
 actor_email text,
 details jsonb NOT NULL DEFAULT '{}'::jsonb,
 created_at timestamptz NOT NULL DEFAULT now()
);
INSERT INTO public.product_categories(name,slug,sort_order) VALUES
 ('Agrochemicals','agrochemicals',1),('Seeds','seeds',2),('Fertilizers','fertilizers',3),('Equipment','equipment',4)
ON CONFLICT (slug) DO NOTHING;
