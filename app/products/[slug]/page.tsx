import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

const products = [
  { slug: "septozyme-sewage-treatment-250g", name: "Septozyme Sewage Treatment 250g", price: 4999, category: "Sewage Treatment", description: "Septozyme sewage treatment product, 250g pack. Contact Mastercare to confirm current availability and product details." },
  { slug: "doom-insecticide-spray-100ml", name: "Doom Insecticide Spray 100ml", price: 1000, category: "Insecticide", description: "Doom insecticide spray, 100ml pack. Contact Mastercare to confirm current availability and product details." },
  { slug: "gold-chance-fertilizer-1l", name: "Gold Chance Fertilizer 1L", price: 2000, category: "Fertilizer", description: "Gold Chance fertilizer, 1 litre pack. Contact Mastercare to confirm current availability and product details." },
  { slug: "kmax-italy-20l-manual-knapsack-sprayer", name: "KMAX Italy 20L Manual Knapsack Sprayer", price: 2699, category: "Spraying Equipment", description: "KMAX Italy manual knapsack sprayer, 20 litre capacity. Contact Mastercare to confirm current availability and product details." },
  { slug: "emerald-200-sc-insecticide-100ml", name: "Emerald 200 SC Insecticide 100ml", price: 850, category: "Insecticide", description: "Emerald 200 SC insecticide, 100ml pack. Confirm the exact formulation and current product label with Mastercare before purchase." }
] as const;

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  return product
    ? { title: `${product.name} | Mastercare Enterprise Limited Kenya`, description: product.description }
    : { title: "Product not found | Mastercare" };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();
  const whatsapp = `https://wa.me/254742077375?text=${encodeURIComponent(`Hello Mastercare, please confirm the price and availability of ${product.name}.`)}`;

  return <main className="min-h-screen bg-[#FAFDF7] px-4 py-10 text-slate-800">
    <div className="mx-auto max-w-3xl">
      <nav className="mb-8 text-sm text-slate-500"><Link href="/" className="underline">Home</Link> / Products / {product.name}</nav>
      <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Mastercare Enterprise Limited Kenya · {product.category}</p>
        <div className="mt-6 flex h-64 items-center justify-center rounded-2xl bg-emerald-50 text-7xl" aria-label="Product image not yet available">🌱</div>
        <h1 className="mt-7 text-3xl font-black">{product.name}</h1>
        <p className="mt-4 text-2xl font-extrabold">KES {product.price.toLocaleString("en-KE")}</p>
        <p className="mt-4 leading-7 text-slate-600">{product.description}</p>
        <p className="mt-4 text-sm text-slate-500">Price and stock are subject to confirmation by Mastercare before payment.</p>
        <a href={whatsapp} className="mt-7 inline-flex rounded-xl bg-emerald-800 px-6 py-3 font-bold text-white">Enquire on WhatsApp</a>
      </article>
      <p className="mt-6 text-center text-sm"><Link href="/" className="font-semibold text-emerald-800 underline">← Back to the Mastercare catalogue</Link></p>
    </div>
  </main>;
}
