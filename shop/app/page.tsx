import Link from "next/link";
import ProductCard from "@/components/product-card";
import { getDb } from "@/lib/neon";
import { slugifyProductTitle } from "@/lib/product-slug";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const categories = ["Herbicides", "Insecticides", "Fungicides", "Fertilizers & Foliar Feeds", "Certified Seeds", "Spraying Equipment"];

export default async function ShopHomePage() {
  const products: any = await getDb()`select id,name,slug,category,brand,short_description,price_kes,stock_quantity,track_inventory,image_url,images from public.products where status='published' order by featured desc,name asc limit 120`;
  return <main className="mx-auto max-w-7xl px-4 py-10">
    <header className="rounded-3xl bg-emerald-950 px-6 py-12 text-white sm:px-10">
      <p className="text-xs font-bold uppercase tracking-[.2em] text-lime-300">Mastercare Agro Shop · Kenya</p>
      <h1 className="mt-3 text-4xl font-black">Farm inputs, product details and current availability</h1>
      <p className="mt-4 max-w-2xl text-sm leading-6 text-white/80">Browse published products, compare pack sizes and enquire with the Mastercare team. Product pages are public, server-rendered and linked with permanent URLs.</p>
    </header>
    <section className="mt-10">
      <h2 className="text-2xl font-black">Shop by category</h2>
      <div className="mt-4 flex flex-wrap gap-2">{categories.map((category) => <Link key={category} href={`/categories/${slugifyProductTitle(category)}`} className="rounded-full border border-emerald-800/20 px-4 py-2 text-sm font-semibold text-emerald-900 hover:bg-emerald-50">{category}</Link>)}</div>
    </section>
    <section className="mt-12">
      <div className="flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-emerald-700">Published catalogue</p><h2 className="mt-2 text-2xl font-black">Products available to enquire</h2></div><span className="text-sm text-slate-500">{products.length} products</span></div>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{products.map((product: any) => <ProductCard key={product.id} product={product} />)}</div>
      {!products.length && <p className="mt-6 rounded-xl bg-slate-50 p-8 text-slate-600">No products are published yet. Published products will appear here automatically.</p>}
    </section>
  </main>;
}
