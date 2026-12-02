"use client";

import { useState } from "react";
import type { FormEvent } from "react";

const API_URL = (process.env.NEXT_PUBLIC_ADMIN_API_URL || "").replace(/\\/$/, "");
type TrackingResult = {
  order: {
    order_number: number;
    subtotal_kes: number;
    delivery_fee_kes: number;
    discount_kes: number;
    total_kes: number;
    payment_status: string;
    approval_status: string;
    order_status: string;
    tracking_number: string | null;
    courier_name: string | null;
    tracking_url: string | null;
    created_at: string;
    dispatched_at: string | null;
    delivered_at: string | null;
  };
  events: { event_type: string; from_status: string | null; to_status: string | null; note: string; created_at: string }[];
  items: { product_name: string; quantity: number; unit_label: string; line_total_kes: number }[];
};

const steps = ["approved", "processing", "packed", "dispatched", "delivered"];
const title = (value: string) => value.replaceAll("_", " ").replace(/\\b\\w/g, c => c.toUpperCase());
const money = (value: number) => new Intl.NumberFormat("en-KE", { style: "currency", currency: "KES", maximumFractionDigits: 0 }).format(Number(value || 0));

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<TrackingResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function lookup(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setResult(null);
    try {
      if (!API_URL) throw new Error("Order tracking is not configured yet. Please contact Mastercare.");
      const response = await fetch(API_URL + "/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, phone })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "We could not find that order.");
      setResult(data);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Tracking is temporarily unavailable.");
    } finally {
      setBusy(false);
    }
  }

  const currentIndex = result ? steps.indexOf(result.order.order_status) : -1;
  const terminal = result && ["cancelled", "rejected"].includes(result.order.order_status);

  return (
    <main className="min-h-screen bg-[#f5f8f3] px-4 py-10 text-slate-800 sm:py-16">
      <div className="mx-auto max-w-2xl">
        <a href="/" className="inline-flex items-center gap-2 text-sm font-black text-emerald-900">← Mastercare Enterprises</a>
        <section className="mt-8 rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-[0_20px_60px_rgba(15,45,28,.08)] sm:p-9">
          <p className="text-[10px] font-black uppercase tracking-[.24em] text-amber-600">Customer order service</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-emerald-950 sm:text-4xl">Track your order</h1>
          <p className="mt-3 max-w-lg text-sm leading-6 text-slate-500">Enter your order reference and the phone number used at checkout to see the latest fulfilment updates.</p>
          <form onSubmit={lookup} className="mt-7 grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-xs font-bold text-slate-700">Order reference
              <input required value={orderNumber} onChange={e => setOrderNumber(e.target.value)} placeholder="MCE-1001" className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-700 focus:bg-white" />
            </label>
            <label className="grid gap-2 text-xs font-bold text-slate-700">Checkout phone number
              <input required type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="07XX XXX XXX" className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-emerald-700 focus:bg-white" />
            </label>
            <button disabled={busy} className="rounded-xl bg-emerald-900 px-5 py-3.5 text-sm font-black text-white transition hover:bg-emerald-800 disabled:opacity-60 sm:col-span-2">{busy ? "Checking order…" : "Track order →"}</button>
          </form>
          {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-4 text-sm font-semibold text-rose-700">{error}</p>}
        </section>

        {result && <section className="mt-5 rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div><p className="text-xs font-bold text-slate-400">ORDER MCE-{result.order.order_number}</p><h2 className="mt-1 text-2xl font-black text-emerald-950">{title(result.order.order_status)}</h2><p className="mt-1 text-xs text-slate-500">Placed {new Date(result.order.created_at).toLocaleString("en-KE")}</p></div>
            <div className="flex flex-col items-end gap-2"><span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-black text-emerald-800">{title(result.order.approval_status)}</span><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">Payment: {title(result.order.payment_status)}</span></div>
          </div>

          {!terminal && <div className="py-6">
            <p className="text-xs font-black uppercase tracking-wider text-slate-500">Delivery progress</p>
            <div className="mt-5 grid grid-cols-5 gap-1">
              {steps.map((step, index) => {
                const complete = currentIndex >= index;
                return <div key={step} className="min-w-0 text-center">
                  <div className={"mx-auto h-3 w-3 rounded-full " + (complete ? "bg-emerald-700" : "bg-slate-200")}/>
                  <p className={"mt-2 text-[9px] font-bold sm:text-[11px] " + (complete ? "text-emerald-900" : "text-slate-400")}>{title(step)}</p>
                </div>;
              })}
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-700 transition-all" style={{ width: currentIndex < 0 ? "0%" : (currentIndex / (steps.length - 1) * 100) + "%" }}/></div>
            {result.order.order_status === "awaiting_approval" && <p className="mt-3 text-sm text-amber-700">Your order has been received and is waiting for the Mastercare team to review it.</p>}
          </div>}
          {terminal && <p className="mt-5 rounded-xl bg-amber-50 p-4 text-sm font-semibold text-amber-800">This order is {title(result.order.order_status).toLowerCase()}. Contact Mastercare if you need assistance.</p>}

          {result.order.tracking_number && <div className="rounded-2xl bg-emerald-50 p-4 sm:p-5"><p className="text-[10px] font-black uppercase tracking-wider text-emerald-800">Courier tracking</p><p className="mt-2 text-sm font-bold text-emerald-950">{result.order.courier_name || "Delivery partner"} · {result.order.tracking_number}</p>{result.order.tracking_url && <a href={result.order.tracking_url} target="_blank" rel="noreferrer" className="mt-3 inline-flex rounded-lg bg-emerald-900 px-4 py-2 text-xs font-bold text-white">Open courier tracking ↗</a>}</div>}

          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div><h3 className="text-sm font-black text-slate-800">Items in this order</h3><div className="mt-3 space-y-2">{result.items.map((item, index) => <div key={index} className="flex justify-between gap-3 text-xs"><span className="text-slate-600">{item.quantity} × {item.product_name} <span className="text-slate-400">{item.unit_label}</span></span><b>{money(item.line_total_kes)}</b></div>)}</div><div className="mt-4 border-t border-slate-100 pt-3 text-xs"><div className="flex justify-between"><span>Order total</span><b className="text-emerald-900">{money(result.order.total_kes)}</b></div></div></div>
            <div><h3 className="text-sm font-black text-slate-800">Order activity</h3><ol className="mt-3 space-y-4">{result.events.map((event, index) => <li key={index} className="border-l-2 border-emerald-200 pl-3"><p className="text-xs font-bold text-slate-800">{title(event.to_status || event.event_type)}</p>{event.note && <p className="mt-1 text-xs leading-5 text-slate-500">{event.note}</p>}<time className="mt-1 block text-[10px] text-slate-400">{new Date(event.created_at).toLocaleString("en-KE")}</time></li>)}</ol>{!result.events.length && <p className="mt-3 text-xs text-slate-500">No additional updates yet.</p>}</div>
          </div>
        </section>}
        <p className="mt-6 text-center text-xs text-slate-400">Need help? <a href="https://wa.me/254742077375" className="font-bold text-emerald-800 underline">Contact Mastercare on WhatsApp</a>.</p>
      </div>
    </main>
  );
}
