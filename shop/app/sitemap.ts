import type { MetadataRoute } from "next";
import { getDb } from "@/lib/neon";
import { publicShopOrigin } from "@/lib/product-slug";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = publicShopOrigin();
  const rows: any = await getDb()`select slug, updated_at from public.products where status='published' order by updated_at desc`;
  return [
    { url: origin, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    ...rows.map((product: { slug: string; updated_at: string }) => ({
      url: `${origin}/products/${product.slug}`,
      lastModified: new Date(product.updated_at),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
