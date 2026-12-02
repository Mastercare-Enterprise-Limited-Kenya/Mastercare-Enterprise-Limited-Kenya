-- Mastercare Commerce Studio: Neon product catalogue, media library and promotions
-- Apply this migration to the Neon branch used by the shop deployment.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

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

CREATE TABLE IF NOT EXISTS public.products (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 sku text UNIQUE,
 name text NOT NULL,
 slug text NOT NULL UNIQUE,
 category text NOT NULL,
 brand text NOT NULL DEFAULT '',
 short_description text NOT NULL DEFAULT '',
 description text NOT NULL DEFAULT '',
 price_kes integer NOT NULL CHECK (price_kes >= 0),
 compare_at_price_kes integer CHECK (compare_at_price_kes IS NULL OR compare_at_price_kes >= price_kes),
 cost_price_kes integer CHECK (cost_price_kes IS NULL OR cost_price_kes >= 0),
 stock_quantity integer NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
 low_stock_threshold integer NOT NULL DEFAULT 5 CHECK (low_stock_threshold >= 0),
 track_inventory boolean NOT NULL DEFAULT true,
 unit text NOT NULL DEFAULT 'piece',
 status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
 is_featured boolean NOT NULL DEFAULT false,
 images jsonb NOT NULL DEFAULT '[]'::jsonb,
 tags text[] NOT NULL DEFAULT ARRAY[]::text[],
 seo_title text NOT NULL DEFAULT '',
 seo_description text NOT NULL DEFAULT '',
 published_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS products_public_catalogue_idx ON public.products(status, category, is_featured, updated_at DESC);
CREATE INDEX IF NOT EXISTS products_search_idx ON public.products USING gin (to_tsvector('simple', name || ' ' || brand || ' ' || category || ' ' || short_description));

CREATE TABLE IF NOT EXISTS public.product_variants (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
 sku text UNIQUE,
 name text NOT NULL,
 option_values jsonb NOT NULL DEFAULT '{}'::jsonb,
 price_kes integer CHECK (price_kes IS NULL OR price_kes >= 0),
 stock_quantity integer NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
 image_url text,
 is_default boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS product_variants_product_idx ON public.product_variants(product_id);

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
