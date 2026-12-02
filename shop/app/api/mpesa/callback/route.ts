import { NextResponse } from "next/server";

export const runtime = "nodejs";

// This endpoint must not acknowledge a payment as processed until the Neon
// payment-finalization schema and callback verification are deployed.
export async function POST() {
  return NextResponse.json(
    { ResultCode: 1, ResultDesc: "M-Pesa callback processing is not configured." },
    { status: 503, headers: { "Cache-Control": "no-store" } },
  );
}