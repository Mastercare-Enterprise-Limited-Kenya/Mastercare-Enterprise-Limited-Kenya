import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/product-card";
import { getDb } from "@/lib/neon";
import { slugifyProductTitle, publicShopOrigin } from "@/lib/product-slug";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const categories = ["Herbicides", "Insecticides", "Fungicides", "Fertilizers & Foliar Feeds", "Certified Seeds", "Spraying Equipment"];
const categorySlug = (value: string) => slugifyProductTitle(value);

async function getCategory(slug: string) {
  const category = categories.find((value) => categorySlug(value) === slug);
  if (!category) return null;
  const rows: any = await getDb()`select id,name,slug,category,brand,short_description,price_kes,stock_quantity,track_inventory,image_url,images from public.products where status='published' and category=${category} order by featured desc,name asc`;
  return { category, products: rows };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const result = await getCategory(slug);
  if (!result) return { title: "Category not found | Mastercare Agro Shop", robots: { index: false, follow: false } };
  const url = `${publicShopOrigin()}/categories/${slug}`;
  return {
    title: `${result.category} | Mastercare Agro Shop Kenya`,
    description: `Browse published ${result.category.toLowerCase()} products from Mastercare Agro Shop in Kenya.`,
    alternates: { canonical: url },
    openGraph: { title: `${result.category} | Mastercare Agro Shop Kenya`, url },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const result = await getCategory(slug);
  if (!result) notFound();
  return <main className="mx-auto max-w-6xl px-4 py-10">
    <nav className="mb-5 text-sm text-slate-500"><Link href="/">Home</Link> / {result.category}</nav>
    <h1 className="text-3xl font-black">{result.category}</h1>
    <p className="mt-2 text-slate-600">Published products in this category.</p>
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{result.products.map((product: any) => <ProductCard key={product.id} product={product} />)}</div>
    {!result.products.length && <p className="mt-8 rounded-xl bg-slate-50 p-6">No published products in this category yet.</p>}
  </main>;
}
