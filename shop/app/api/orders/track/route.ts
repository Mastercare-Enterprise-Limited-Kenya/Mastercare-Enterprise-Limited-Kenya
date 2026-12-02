import { NextResponse } from "next/server";
import { getDb } from "@/lib/neon";
export const runtime = "nodejs";
export async function POST(req: Request) {
  try {
    const { orderNumber, phone } = await req.json();
    if (!orderNumber || !phone) return NextResponse.json({ error: "Enter your order number and phone number." }, { status: 400 });
    const numericOrderNumber = Number(String(orderNumber).trim().replace(/^MCE-/i, ""));
    if (!Number.isSafeInteger(numericOrderNumber) || numericOrderNumber < 1) return NextResponse.json({ error: "Enter a valid order number." }, { status: 400 });
    const db = getDb();
    const rows: any = await db`select id,order_number,customer_phone,approval_status,order_status,tracking_number,courier_name,tracking_url,created_at,updated_at from public.orders where order_number=${numericOrderNumber} limit 1`;
    const normalizePhone = (value: string) => { const digits = String(value).replace(/\D/g, ""); return digits.startsWith("254") ? "0" + digits.slice(3) : digits.length === 9 ? "0" + digits : digits; };
    if (!rows.length || normalizePhone(rows[0].customer_phone) !== normalizePhone(phone)) return NextResponse.json({ error: "We could not find an order matching those details." }, { status: 404 });
    const events: any = await db`select event_type,to_status,note,created_at from public.order_events where order_id=${rows[0].id}::uuid order by created_at desc limit 30`;
    const { customer_phone, ...safeOrder } = rows[0];
    return NextResponse.json({ order: safeOrder, events });
  } catch { return NextResponse.json({ error: "Tracking is temporarily unavailable." }, { status: 503 }); }
}
