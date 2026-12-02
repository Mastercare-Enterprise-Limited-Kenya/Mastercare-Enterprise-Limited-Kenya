import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDb } from "@/lib/neon";
import { optimizedImageKitUrl, publicShopOrigin } from "@/lib/product-slug";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Product = {
  id: string; name: string; slug: string; sku: string | null; brand: string;
  category: string; short_description: string; description: string;
  price_kes: number; compare_at_price_kes: number | null; unit: string;
  stock_quantity: number; track_inventory: boolean; images: unknown;
  image_url: string | null; seo_title: string | null; seo_description: string | null; variants: { label: string; price_kes: number; compare_at_price_kes?: number | null }[];
};

async function getProduct(slug: string): Promise<Product | null> {
  const rows: any = await getDb()`select id,name,slug,sku,brand,category,short_description,description,price_kes,compare_at_price_kes,unit,stock_quantity,track_inventory,images,image_url,seo_title,seo_description,variants from public.products where slug=${slug} and status='published' limit 1`;
  return rows[0] ?? null;
}

function productImages(product: Product): string[] {
  const values: string[] = [];
  if (product.image_url) values.push(product.image_url);
  if (Array.isArray(product.images)) for (const item of product.images) {
    const url = typeof item === "string" ? item : item && typeof item === "object" && "url" in item && typeof item.url === "string" ? item.url : "";
    if (url && !values.includes(url)) values.push(url);
  }
  return values;
}

function availability(product: Product) {
  return !product.track_inventory || product.stock_quantity > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock";
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { title: "Product not found | Mastercare Agro Shop", robots: { index: false, follow: false } };
  const url = `${publicShopOrigin()}/products/${product.slug}`;
  const title = product.seo_title || `${product.name} | Mastercare Agro Shop Kenya`;
  const description = (product.seo_description || product.short_description || product.description || `View ${product.name} at Mastercare Agro Shop in Kenya.`).slice(0, 300);
  const images = productImages(product).map((image) => ({ url: optimizedImageKitUrl(image), alt: product.name }));
  return {
    title, description, alternates: { canonical: url },
    openGraph: { type: "website", title, description, url, siteName: "Mastercare Agro Shop", images },
    twitter: { card: "summary_large_image", title, description, images: images.map((image) => image.url) },
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const canonical = `${publicShopOrigin()}/products/${product.slug}`;
  const images = productImages(product);
  const available = !product.track_inventory || product.stock_quantity > 0;
  const variants = Array.isArray(product.variants) ? product.variants : [];
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product",
    name: product.name, image: images.map(optimizedImageKitUrl),
    description: product.description || product.short_description,
    sku: product.sku || product.id, brand: { "@type": "Brand", name: product.brand || "Mastercare" },
    offers: {
      "@type": "Offer", url: canonical, priceCurrency: "KES",
      price: Number(product.price_kes).toFixed(0), availability: availability(product),
      itemCondition: "https://schema.org/NewCondition",
    },
  };

  return <main className="mx-auto max-w-6xl px-4 py-10">
    <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-500">
      <a href="/" className="hover:text-emerald-800">Home</a> / <span>{product.category}</span> / <span aria-current="page">{product.name}</span>
    </nav>
    <div className="grid gap-8 md:grid-cols-2">
      <section aria-label={`${product.name} photos`} className="space-y-4">
        {images.length ? images.map((image, index) => <img key={image} src={optimizedImageKitUrl(image)} alt={`${product.name} – product photo ${index + 1}`} className="max-h-[520px] w-full rounded-2xl border border-slate-200 bg-white object-contain p-5" />) : <div className="flex h-80 items-center justify-center rounded-2xl bg-emerald-50 text-6xl" aria-hidden="true">🌱</div>}
      </section>
      <section>
        <p className="text-sm font-bold uppercase tracking-wide text-emerald-700">{product.brand} · {product.category}</p>
        <h1 className="mt-3 text-3xl font-black text-slate-950">{product.name}</h1>
        <p className="mt-4 text-2xl font-extrabold text-slate-900">KES {Number(product.price_kes).toLocaleString("en-KE")}</p>
        <p className={available ? "mt-2 text-sm font-semibold text-emerald-700" : "mt-2 text-sm font-semibold text-rose-700"}>{available ? "Available" : "Currently out of stock"}</p>
        <p className="mt-5 whitespace-pre-line text-base leading-7 text-slate-700">{product.description || product.short_description}</p>
        {variants.length > 0 && <section className="mt-6"><h2 className="font-bold">Available pack sizes</h2><ul className="mt-2 space-y-2">{variants.map((variant) => <li key={variant.label} className="flex justify-between rounded-lg bg-slate-50 p-3 text-sm"><span>{variant.label}</span><strong>KES {Number(variant.price_kes).toLocaleString("en-KE")}</strong></li>)}</ul></section>}
        <p className="mt-6 text-sm text-slate-500">SKU: {product.sku || "Available on request"} · Unit: {product.unit}</p>
        <a href={`https://wa.me/254742077375?text=${encodeURIComponent(`Hello Mastercare, please confirm price and availability for ${product.name}.`)}`} className="mt-7 inline-flex rounded-xl bg-emerald-800 px-6 py-3 font-bold text-white">Enquire about this product</a>
      </section>
    </div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
  </main>;
}
