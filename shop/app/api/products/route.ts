import { NextResponse } from "next/server";
import { getDb } from "@/lib/neon";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const cors = () => ({ "Access-Control-Allow-Origin": process.env.PUBLIC_SITE_ORIGIN || "https://mastercareenterpriselimitedkenya.com", "Access-Control-Allow-Methods": "GET, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Cache-Control": "no-store" });
export async function OPTIONS() { return new NextResponse(null, { status: 204, headers: cors() }); }
export async function GET() {
  try {
    const products: any = await getDb()`select id,name,slug,sku,brand,category,short_description,description,price_kes,compare_at_price_kes,unit,stock_quantity,images,variants,image_url,featured,tags from public.products where status='published' order by featured desc,name asc`;
    return NextResponse.json({ products }, { headers: cors() });
  } catch { return NextResponse.json({ error: "Catalogue is temporarily unavailable." }, { status: 503, headers: cors() }); }
}
