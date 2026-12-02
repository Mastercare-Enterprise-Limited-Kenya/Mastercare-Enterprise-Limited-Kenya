import { getDb } from "@/lib/neon";

export function slugifyProductTitle(title: string): string {
  const slug = title.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return slug || "product";
}

export async function generateUniqueProductSlug(title: string, excludeProductId?: string): Promise<string> {
  const rows: any = await getDb()`select public.generate_unique_product_slug(${title}, ${excludeProductId ?? null}::uuid) as slug`;
  const slug = rows[0]?.slug;
  if (typeof slug !== "string" || !slug) throw new Error("Could not generate a permanent product URL.");
  return slug;
}

export function optimizedImageKitUrl(url: string): string {
  if (!url) return url;
  const separator = url.includes("?") ? "&" : "?";
  return url.includes("tr=f-auto") ? url : url + separator + "tr=f-auto,q-80";
}

export function publicShopOrigin(): string {
  return (process.env.SHOP_PUBLIC_ORIGIN || process.env.PUBLIC_SITE_ORIGIN || "https://mastercareenterpriselimitedkenya.com").replace(/\/$/, "");
}
