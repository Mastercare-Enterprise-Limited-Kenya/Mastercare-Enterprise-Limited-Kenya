import type { MetadataRoute } from "next";
import { publicShopOrigin } from "@/lib/product-slug";

export default function robots(): MetadataRoute.Robots {
  const origin = publicShopOrigin();
  return {
    rules: [
      { userAgent: "*", allow: ["/", "/products/", "/categories/"], disallow: ["/admin/", "/api/", "/track"] },
      { userAgent: "Googlebot", allow: ["/", "/products/", "/categories/"], disallow: ["/admin/", "/api/", "/track"] },
    ],
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}
