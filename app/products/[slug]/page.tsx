import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type Product = {
  slug: string;
  name: string;
  price: number;
  category: string;
  brand: string;
  sku: string;
  unit: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  imageUrl?: string;
  imageSource?: string;
};

const siteUrl = "https://mastercareenterpriselimitedkenya.com";

const products: Product[] = [
  {
    slug: "septozyme-sewage-treatment-250g",
    name: "Septozyme Sewage Treatment 250g",
    price: 4999,
    category: "Sewage Treatment",
    brand: "Septozyme",
    sku: "SEPT-250G",
    unit: "250g",
    description: "Septozyme 250g is a biological sewage treatment product listed for septic tanks and sewage systems. It is intended to help manage odours and waste build-up. Follow the product label and supplier instructions, and contact Mastercare to confirm current availability and pack details.",
    seoTitle: "Septozyme Sewage Treatment 250g in Kenya | Mastercare",
    seoDescription: "View Septozyme 250g biological sewage and septic treatment product at Mastercare Kenya. Check current price, product details and availability.",
    imageUrl: "https://imaginecare.co.ke/wp-content/uploads/2023/05/Septozyme-BFB-250g-222x300.png",
    imageSource: "https://imaginecare.co.ke/septozyme-bfb-biodigester-septic-tank-pit-sewage-compost-bacteria-enzymes/"
  },
  {
    slug: "doom-insecticide-spray-100ml",
    name: "Doom Insecticide Spray 100ml",
    price: 1000,
    category: "Household Insecticide",
    brand: "Doom",
    sku: "DOOM-100ML",
    unit: "100ml",
    description: "Doom 100ml insecticide spray is listed for household flying-insect control. Read and follow every direction and precaution on the original product label. Keep the product away from children, food and food-contact surfaces as directed by the manufacturer. Contact Mastercare to confirm current availability.",
    seoTitle: "Doom Insecticide Spray 100ml in Kenya | Mastercare",
    seoDescription: "Shop or enquire about Doom 100ml household insecticide spray from Mastercare Enterprise Limited Kenya. Check product details and availability.",
    imageUrl: "https://healthhub.ke/image/cache/catalog/hh_products/First%20Aid/MORTEIN%20DOOM%20100ML-1000x1000.jpg",
    imageSource: "https://healthhub.ke/index.php?product_id=1433&route=product%2Fproduct"
  },
  {
    slug: "gold-chance-fertilizer-1l",
    name: "Gold Chance Fertilizer 1L",
    price: 2000,
    category: "Fertilizer",
    brand: "Gold Chance",
    sku: "GOLD-CHANCE-1L",
    unit: "1 litre",
    description: "Gold Chance 1 litre soluble NPK fertilizer is listed for flowering and fruiting stages. Check the manufacturer's label for crop suitability, mixing instructions and application rates. Contact Mastercare to confirm current availability and product details.",
    seoTitle: "Gold Chance Fertilizer 1L in Kenya | Mastercare",
    seoDescription: "Find Gold Chance 1 litre soluble NPK fertilizer at Mastercare Kenya. View product information, listed price and availability.",
    imageUrl: "https://dashboard.cendco.co.ke/assets/images/products/1776076151_4ab41a52e9694c2d.jpg",
    imageSource: "https://cendco.co.ke/product?slug=goldchance-flower-and-fruit"
  },
  {
    slug: "kmax-italy-20l-manual-knapsack-sprayer",
    name: "KMAX Italy 20L Manual Knapsack Sprayer",
    price: 2699,
    category: "Spraying Equipment",
    brand: "KMAX Italy",
    sku: "KMAX-20L",
    unit: "20 litre",
    description: "The KMAX Italy 20L manual knapsack sprayer is a backpack-style sprayer for agricultural and garden spraying tasks. Confirm the model, included accessories, compatibility, operating instructions and maintenance guidance with the supplier before use.",
    seoTitle: "KMAX Italy 20L Manual Knapsack Sprayer in Kenya | Mastercare",
    seoDescription: "Explore the KMAX Italy 20 litre manual knapsack sprayer at Mastercare Enterprise Limited Kenya. Enquire about price and availability.",
    imageUrl: "https://ke.jumia.is/unsafe/fit-in/150x150/filters:fill(white)/product/09/8709923/1.jpg?6067=",
    imageSource: "https://www.jumia.co.ke/kmax-italy-20-litres-heavy-duty-manual-knapsack-sprayer-agricultural-farm-backpack-sprayer-pressure-garden-farm-chemical-weed-killer-pesticide-sprayer-329907890.html"
  },
  {
    slug: "emerald-200-sc-insecticide-100ml",
    name: "Emerald 200 SC Insecticide 100ml",
    price: 850,
    category: "Insecticide",
    brand: "Emerald",
    sku: "EMERALD-200SC-100ML",
    unit: "100ml",
    description: "Emerald 200 SC insecticide in a 100ml pack. Confirm the exact formulation, current Kenyan registration, target pests and approved uses from the original product label and supplier before purchase or application. Do not use catalogue text as an application-rate instruction.",
    seoTitle: "Emerald 200 SC Insecticide 100ml in Kenya | Mastercare",
    seoDescription: "View Emerald 200 SC insecticide 100ml listed by Mastercare Enterprise Limited Kenya. Confirm formulation, label details and availability before ordering."
  }
];

async function loadPublishedProducts(): Promise<Product[]> {
  const endpoint = process.env.NEXT_PUBLIC_ADMIN_API_URL || process.env.NEXT_PUBLIC_SHOP_API_URL;
  if (!endpoint) return products;
  try {
    const response = await fetch(endpoint.replace(/\\/$/, "") + "/api/products", { cache: "force-cache" });
    if (!response.ok) return products;
    const data = await response.json();
    if (!Array.isArray(data.products)) return products;
    return data.products
      .filter((item: any) => item && item.slug && item.name)
      .map((item: any): Product => {
        const firstImage = Array.isArray(item.images)
          ? (typeof item.images[0] === "string" ? item.images[0] : item.images[0]?.url)
          : "";
        const fallback = products.find((product) => product.slug === item.slug);
        return {
          slug: String(item.slug),
          name: String(item.name),
          price: Number(item.price_kes || 0),
          category: String(item.category || fallback?.category || "Other Products"),
          brand: String(item.brand || fallback?.brand || "Mastercare"),
          sku: String(item.sku || fallback?.sku || item.slug),
          unit: String(item.unit || fallback?.unit || "piece"),
          description: String(item.description || item.short_description || fallback?.description || "Contact Mastercare for full product information."),
          seoTitle: String(item.seo_title || fallback?.seoTitle || `${item.name} | Mastercare Enterprise Limited Kenya`),
          seoDescription: String(item.seo_description || fallback?.seoDescription || item.short_description || `View ${item.name} at Mastercare Enterprise Limited Kenya. Enquire about price and availability.`),
          imageUrl: typeof item.image_url === "string" && item.image_url ? item.image_url : (typeof firstImage === "string" && firstImage ? firstImage : fallback?.imageUrl),
          imageSource: fallback?.imageSource
        };
      });
  } catch {
    return products;
  }
}

export async function generateStaticParams() {
  const publishedProducts = await loadPublishedProducts();
  return publishedProducts.map(({ slug }) => ({ slug }));
}
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = (await loadPublishedProducts()).find((item) => item.slug === slug);
  if (!product) return { title: "Product not found | Mastercare", robots: { index: false, follow: false } };
  const url = `${siteUrl}/products/${product.slug}/`;
  return {
    title: product.seoTitle,
    description: product.seoDescription,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: "Mastercare Enterprise Limited Kenya",
      title: product.seoTitle,
      description: product.seoDescription,
      url,
      ...(product.imageUrl ? { images: [{ url: product.imageUrl, alt: product.name }] } : {})
    },
    twitter: {
      card: product.imageUrl ? "summary_large_image" : "summary",
      title: product.seoTitle,
      description: product.seoDescription,
      ...(product.imageUrl ? { images: [product.imageUrl] } : {})
    }
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = products.find((item) => item.slug === slug);
  if (!product) notFound();

  const url = `${siteUrl}/products/${product.slug}/`;
  const whatsapp = `https://wa.me/254742077375?text=${encodeURIComponent(`Hello Mastercare, please confirm the price and availability of ${product.name}.`)}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku,
    brand: { "@type": "Brand", name: product.brand },
    category: product.category,
    ...(product.imageUrl ? { image: [product.imageUrl] } : {}),
    offers: {
      "@type": "Offer",
      url,
      priceCurrency: "KES",
      price: product.price,
      availability: "https://schema.org/PreOrder",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: "Mastercare Enterprise Limited Kenya" }
    }
  };

  return <main className="min-h-screen bg-[#FAFDF7] px-4 py-10 text-slate-800">
    <div className="mx-auto max-w-4xl">
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-slate-500">
        <Link href="/" className="underline">Home</Link> / <Link href="/#catalog" className="underline">Products</Link> / <span aria-current="page">{product.name}</span>
      </nav>
      <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">Mastercare Enterprise Limited Kenya · {product.category}</p>
        <div className="mt-6 flex h-72 items-center justify-center overflow-hidden rounded-2xl bg-emerald-50 p-5">
          {product.imageUrl ? <img src={product.imageUrl} alt={product.name} className="h-full w-full object-contain" /> : <span className="text-7xl" role="img" aria-label="Product photo unavailable">🌱</span>}
        </div>
        {product.imageSource && <p className="mt-2 text-right text-xs text-slate-400">Photo reference: <a href={product.imageSource} target="_blank" rel="noreferrer" className="underline hover:text-emerald-800">source listing</a></p>}
        <h1 className="mt-7 text-3xl font-black">{product.name}</h1>
        <p className="mt-4 text-2xl font-extrabold">KES {product.price.toLocaleString("en-KE")}</p>
        <p className="mt-1 text-sm text-slate-500">{product.brand} · {product.unit} · SKU: {product.sku}</p>
        <section aria-labelledby="product-description" className="mt-6">
          <h2 id="product-description" className="text-lg font-bold">Product description</h2>
          <p className="mt-3 whitespace-pre-line leading-7 text-slate-600">{product.description}</p>
        </section>
        <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm leading-6 text-amber-900">Price and stock are subject to confirmation by Mastercare before payment. For regulated products, always verify the current Kenyan registration and follow the original manufacturer label. This page is general product information, not an application recommendation.</p>
        <a href={whatsapp} className="mt-7 inline-flex rounded-xl bg-emerald-800 px-6 py-3 font-bold text-white">Enquire on WhatsApp</a>
      </article>
      <p className="mt-6 text-center text-sm"><Link href="/" className="font-semibold text-emerald-800 underline">← Back to the Mastercare catalogue</Link></p>
    </div>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
  </main>;
}
