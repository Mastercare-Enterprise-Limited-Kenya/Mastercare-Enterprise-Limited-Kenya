import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";

export async function middleware(request: NextRequest) {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return NextResponse.next();
  const sql = neon(connectionString);
  const url = request.nextUrl.clone();
  const legacyId = url.searchParams.get("id");

  try {
    if (legacyId) {
      const rows: any = await sql`select slug from public.products where (id::text=${legacyId} or slug=${legacyId}) and status='published' limit 1`;
      if (rows[0]?.slug) {
        url.pathname = `/products/${rows[0].slug}`;
        url.searchParams.delete("id");
        return NextResponse.redirect(url, 301);
      }
    }

    const isLegacyPath = url.pathname.startsWith("/p/");
    const isProductPath = url.pathname.startsWith("/products/");
    if (isLegacyPath || isProductPath) {
      const requestedSlug = decodeURIComponent(url.pathname.split("/").filter(Boolean).at(-1) || "");
      if (!requestedSlug) return NextResponse.next();
      const historical: any = await sql`
        select p.slug from public.slug_history h join public.products p on p.id=h.product_id
        where h.previous_slug=${requestedSlug} and p.status='published' limit 1
      `;
      if (historical[0]?.slug && historical[0].slug !== requestedSlug) {
        url.pathname = `/products/${historical[0].slug}`;
        return NextResponse.redirect(url, 301);
      }
      if (isLegacyPath) {
        const current: any = await sql`select slug from public.products where (slug=${requestedSlug} or id::text=${requestedSlug}) and status='published' limit 1`;
        if (current[0]?.slug) {
          url.pathname = `/products/${current[0].slug}`;
          return NextResponse.redirect(url, 301);
        }
      }
    }
  } catch {
    // Redirect lookup failure must not take the shop offline.
  }
  return NextResponse.next();
}

export const config = { matcher: ["/", "/p/:path*", "/products/:path*"] };
