import Link from "next/link";
import { optimizedImageKitUrl } from "@/lib/product-slug";

type ProductCardData = {
  id: string; name: string; slug: string; category: string; brand: string;
  short_description: string; price_kes: number; stock_quantity: number;
  track_inventory: boolean; image_url: string | null; images: unknown;
};

function firstImage(product: ProductCardData): string | null {
  if (product.image_url) return product.image_url;
  if (!Array.isArray(product.images)) return null;
  const first = product.images[0];
  if (typeof first === "string") return first;
  if (first && typeof first === "object" && "url" in first && typeof first.url === "string") return first.url;
  return null;
}

export default function ProductCard({ product }: { product: ProductCardData }) {
  const image = firstImage(product);
  const available = !product.track_inventory || product.stock_quantity > 0;
  return <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <Link href={`/products/${product.slug}`} className="block">
      {image ? <img src={optimizedImageKitUrl(image)} alt={product.name} loading="lazy" className="h-52 w-full bg-white object-contain p-4" /> : <div className="flex h-52 items-center justify-center bg-emerald-50 text-5xl" aria-hidden="true">🌱</div>}
      <div className="p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">{product.brand} · {product.category}</p>
        <h2 className="mt-2 text-lg font-bold text-slate-900">{product.name}</h2>
        <p className="mt-2 line-clamp-2 text-sm text-slate-600">{product.short_description}</p>
        <p className="mt-4 text-lg font-extrabold text-slate-900">KES {Number(product.price_kes).toLocaleString("en-KE")}</p>
        <p className={available ? "mt-1 text-xs text-emerald-700" : "mt-1 text-xs text-rose-700"}>{available ? "Available to enquire" : "Currently out of stock"}</p>
        <span className="mt-4 inline-block text-sm font-bold text-emerald-800">View product details →</span>
      </div>
    </Link>
  </article>;
}
