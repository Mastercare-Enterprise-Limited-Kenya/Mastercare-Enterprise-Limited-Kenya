import { NextResponse } from "next/server";
import { getDb } from "@/lib/neon";
export const runtime = "nodejs";
const cors = () => ({ "Access-Control-Allow-Origin": process.env.PUBLIC_SITE_ORIGIN || "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Cache-Control": "no-store" });
export async function OPTIONS() { return new NextResponse(null, { status: 204, headers: cors() }); }
const fail = (message: string, status = 400) => NextResponse.json({ error: message }, { status, headers: cors() });
export async function POST(req: Request) {
  try {
    const body = await req.json(), c = body.customer || {}, items = body.items;
    if (!c.name?.trim() || !c.phone?.trim() || !c.county?.trim() || !c.town?.trim() || !c.address?.trim() || !Array.isArray(items) || !items.length || items.length > 30) return fail("Complete your contact and delivery details before placing the order.");
    if (items.some((i: any) => !i.productId || !Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 100)) return fail("One or more cart quantities are invalid.");
    const db = getDb(), lines: any[] = [];
    for (const item of items) {
      const found: any = await db`select id,name,sku,unit,price_kes,variants,stock_quantity,track_inventory,image_url from public.products where id=${item.productId}::uuid and status='published' limit 1`;
      if (!found.length) return fail("A product in your cart is no longer available. Refresh the catalogue and try again.", 409);
      const p = found[0];
      const variant = Array.isArray(p.variants) ? p.variants.find((v: any) => v.label === item.variantLabel) : null;
      if (Array.isArray(p.variants) && p.variants.length && !variant) return fail("Choose a valid pack size for " + p.name + ".", 409);
      if (p.track_inventory && Number(p.stock_quantity) < item.quantity) return fail("There is not enough stock for " + p.name + ".", 409);
      const unitPrice = variant ? Number(variant.price_kes) : Number(p.price_kes);
      const unitLabel = variant ? variant.label : p.unit;
      lines.push({ product: p, quantity: item.quantity, unitPrice, unitLabel, total: unitPrice * item.quantity });
    }
    const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
    const rows: any = await db`insert into public.orders (customer_name,customer_phone,customer_email,delivery_county,delivery_town,delivery_address,customer_notes,subtotal_kes,delivery_fee_kes,discount_kes,total_kes,payment_method,payment_status,approval_status,order_status)
      values (${c.name.trim()},${c.phone.trim()},${c.email?.trim()||null},${c.county.trim()},${c.town.trim()},${c.address.trim()},${c.notes||""},${subtotal},0,0,${subtotal},${c.payment||"to_be_confirmed"},'pending','pending','awaiting_approval') returning id,order_number`;
    const order = rows[0];
    for (const line of lines) await db`insert into public.order_items (order_id,product_id,product_name,product_sku,image_url,unit_label,quantity,unit_price_kes,line_total_kes)
      values (${order.id}::uuid,${line.product.id}::uuid,${line.product.name},${line.product.sku},${line.product.image_url},${line.unitLabel},${line.quantity},${line.unitPrice},${line.total})`;
    await db`insert into public.order_events (order_id,event_type,to_status,note,actor) values (${order.id}::uuid,'created','awaiting_approval','Customer submitted an order for staff review.','customer')`;
    return NextResponse.json({ ok: true, orderNumber: order.order_number, orderId: order.id, totalKes: subtotal }, { status: 201, headers: cors() });
  } catch { return fail("We could not save your order right now. Please contact Mastercare on WhatsApp.", 503); }
}
