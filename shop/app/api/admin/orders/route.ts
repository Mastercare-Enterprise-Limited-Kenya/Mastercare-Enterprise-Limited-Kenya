import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/admin-auth";
import { getDb } from "@/lib/neon";
export const runtime = "nodejs";
const statuses = ["approved","processing","packed","dispatched","delivered","cancelled"];
export async function GET(req: Request) {
  const auth = await requireStaff(req, ["admin","manager","fulfilment"]); if ("error" in auth) return auth.error;
  try {
    const rows: any = await getDb()`select o.*,
      coalesce((select json_agg(json_build_object('id',i.id,'product_name',i.product_name,'product_sku',i.product_sku,'image_url',i.image_url,'unit_label',i.unit_label,'quantity',i.quantity,'unit_price_kes',i.unit_price_kes,'line_total_kes',i.line_total_kes) order by i.id) from public.order_items i where i.order_id=o.id),'[]'::json) as order_items,
      coalesce((select json_agg(json_build_object('event_type',e.event_type,'from_status',e.from_status,'to_status',e.to_status,'note',e.note,'actor',e.actor,'created_at',e.created_at) order by e.created_at desc) from public.order_events e where e.order_id=o.id),'[]'::json) as events
      from public.orders o order by o.created_at desc limit 300`;
    return NextResponse.json({ orders: rows });
  } catch { return NextResponse.json({ error: "Could not load orders from Neon." }, { status: 500 }); }
}
export async function PATCH(req: Request) {
  const auth = await requireStaff(req, ["admin","manager","fulfilment"]); if ("error" in auth) return auth.error;
  try {
    const b = await req.json(); if (!b.id || !b.action) return NextResponse.json({ error: "Order and action are required." }, { status: 400 });
    if (["approve","reject","pricing"].includes(b.action) && !["admin","manager"].includes(auth.profile.role)) return NextResponse.json({ error: "Only an administrator or manager can review orders or change pricing." }, { status: 403 });
    const db = getDb(), current: any = await db`select * from public.orders where id=${b.id}::uuid limit 1`;
    if (!current.length) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    const order = current[0], actor = auth.profile.full_name || auth.user.email || "Staff";
    let nextStatus = order.order_status as string, note = String(b.note || ""), writeEvent = true;
    if (b.action === "approve") {
      if (order.approval_status !== "pending") return NextResponse.json({ error: "This order has already been reviewed." }, { status: 409 });
      const result: any = await db`select public.approve_commerce_order(${b.id}::uuid,${actor}) as result`;
      if (result[0]?.result === "insufficient_stock") return NextResponse.json({ error: "Not enough stock remains to approve this order. Update inventory or reject the request." }, { status: 409 });
      if (result[0]?.result !== "approved") return NextResponse.json({ error: "This order could not be approved." }, { status: 409 });
      nextStatus = "approved";
      note = "Order approved and inventory reserved.";
      writeEvent = false;
    } else if (b.action === "reject") {
      if (order.approval_status !== "pending") return NextResponse.json({ error: "This order has already been reviewed." }, { status: 409 });
      if (!note.trim()) return NextResponse.json({ error: "A rejection reason is required." }, { status: 400 });
      nextStatus = "rejected";
      await db`update public.orders set approval_status='rejected',order_status='rejected',rejection_reason=${note.trim()},rejected_at=now(),updated_at=now() where id=${b.id}::uuid`;
    } else if (b.action === "status") {
      if (!statuses.includes(b.order_status)) return NextResponse.json({ error: "Invalid fulfilment status." }, { status: 400 });
      if (order.approval_status !== "approved") return NextResponse.json({ error: "Approve the order before fulfilment." }, { status: 409 });
      if (["delivered","cancelled"].includes(order.order_status)) return NextResponse.json({ error: "This order is already closed." }, { status: 409 });
      nextStatus = b.order_status;
      if (nextStatus === "cancelled") {
        const result: any = await db`select public.cancel_commerce_order(${b.id}::uuid,${actor},${note}) as result`;
        if (result[0]?.result !== "cancelled") return NextResponse.json({ error: "This order could not be cancelled." }, { status: 409 });
        note = note || "Order cancelled and reserved inventory released.";
        writeEvent = false;
      } else {
        await db`update public.orders set order_status=${nextStatus},dispatched_at=case when ${nextStatus}='dispatched' then coalesce(dispatched_at,now()) else dispatched_at end,delivered_at=case when ${nextStatus}='delivered' then coalesce(delivered_at,now()) else delivered_at end,updated_at=now() where id=${b.id}::uuid`;
        note = note || ("Order status changed to " + nextStatus + ".");
      }
    } else if (b.action === "pricing") {
      if (order.approval_status !== "pending") return NextResponse.json({ error: "Order pricing can only be changed before approval." }, { status: 409 });
      const deliveryFee = Number(b.delivery_fee_kes), discount = Number(b.discount_kes);
      if (!Number.isSafeInteger(deliveryFee) || deliveryFee < 0 || !Number.isSafeInteger(discount) || discount < 0 || discount > order.subtotal_kes + deliveryFee) return NextResponse.json({ error: "Enter valid delivery and discount amounts." }, { status: 400 });
      nextStatus = order.order_status;
      await db`update public.orders set delivery_fee_kes=${deliveryFee},discount_kes=${discount},total_kes=subtotal_kes+${deliveryFee}-${discount},updated_at=now() where id=${b.id}::uuid`;
      note = "Order pricing updated: delivery " + deliveryFee + " KES; discount " + discount + " KES.";
    } else if (b.action === "tracking") {
      await db`update public.orders set tracking_number=${b.tracking_number||null},courier_name=${b.courier_name||null},tracking_url=${b.tracking_url||null},updated_at=now() where id=${b.id}::uuid`;
      note = "Delivery tracking details updated.";
    } else return NextResponse.json({ error: "Unsupported order action." }, { status: 400 });
    if (writeEvent) await db`insert into public.order_events (order_id,event_type,from_status,to_status,note,actor) values (${b.id}::uuid,${b.action},${order.order_status},${nextStatus},${note},${actor})`;
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Could not update this order." }, { status: 500 }); }
}
