import { NextResponse } from "next/server";
import { getDb } from "@/lib/neon";

export const runtime = "nodejs";
// Order persistence and line-item creation are delegated to one Neon transaction function.
const cors = () => ({
  "Access-Control-Allow-Origin": process.env.PUBLIC_SITE_ORIGIN || "https://mastercareenterpriselimitedkenya.com",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store"
});
export async function OPTIONS() { return new NextResponse(null, { status: 204, headers: cors() }); }
const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status, headers: cors() });

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const customer = body?.customer || {};
    const items = body?.items;
    if (!customer.name?.trim() || !customer.phone?.trim() || !customer.county?.trim() ||
        !customer.town?.trim() || !customer.address?.trim() || !Array.isArray(items) ||
        !items.length || items.length > 30) {
      return fail("Complete your contact and delivery details before placing the order.");
    }
    if (items.some((item: any) => !item.productId || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 100)) {
      return fail("One or more cart quantities are invalid.");
    }
    const rows: any = await getDb()`select * from public.create_commerce_order(${JSON.stringify(body)}::jsonb)`;
    const order = rows[0];
    return NextResponse.json({
      ok: true,
      orderNumber: order.order_number,
      orderId: order.order_id,
      totalKes: order.total_kes
    }, { status: 201, headers: cors() });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("product_unavailable_or_insufficient_stock") || message.includes("invalid_variant") || message.includes("product_unavailable")) {
      return fail("A product or pack size in your cart is no longer available, or stock is insufficient. Refresh the catalogue and try again.", 409);
    }
    if (message.includes("missing_customer_details") || message.includes("invalid_items") || message.includes("invalid_item_count") || message.includes("invalid_quantity")) {
      return fail("Please check your customer details and cart quantities.", 400);
    }
    return fail("We could not save your order right now. Please contact Mastercare on WhatsApp.", 503);
  }
}
