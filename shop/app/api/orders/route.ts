import { NextResponse } from "next/server";
import { getDb } from "@/lib/neon";
export const runtime = "nodejs";
const cors = () => ({ "Access-Control-Allow-Origin": process.env.PUBLIC_SITE_ORIGIN || "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Cache-Control": "no-store" });
export async function OPTIONS() { return new NextResponse(null, { status: 204, headers: cors() }); }
const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status, headers: cors() });
export async function POST(req: Request) {
  try {
    const body = await req.json(), c = body.customer || {}, items = body.items;
    if (typeof c.name !== "string" || !c.name.trim() || typeof c.phone !== "string" || !c.phone.trim() || typeof c.county !== "string" || !c.county.trim() || typeof c.town !== "string" || !c.town.trim() || typeof c.address !== "string" || !c.address.trim() || !Array.isArray(items) || !items.length || items.length > 30) return fail("Complete your contact and delivery details before placing the order.");
    if (items.some((i: any) => !i.productId || !Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 100 || (i.variantLabel != null && typeof i.variantLabel !== "string"))) return fail("One or more cart quantities are invalid.");
    const db = getDb();
    const rows: any = await db`select * from public.create_commerce_order(${JSON.stringify({ customer: c, items })}::jsonb)`;
    if (!rows.length) return fail("We could not save this order. Please try again.", 503);
    return NextResponse.json({ ok: true, orderNumber: rows[0].order_number, orderId: rows[0].order_id, totalKes: rows[0].total_kes }, { status: 201, headers: cors() });
  } catch (e) {
    const message = e instanceof Error ? e.message : "";
    if (/product_unavailable|insufficient_stock|invalid_variant|invalid_quantity/i.test(message)) return fail("A product, pack size or stock quantity changed. Refresh your cart and try again.", 409);
    if (/missing_customer_details|invalid_items|invalid_item_count/i.test(message)) return fail("Please check your contact, delivery and cart details.", 400);
    return fail("We could not save your order right now. Please contact Mastercare on WhatsApp.", 503);
  }
}