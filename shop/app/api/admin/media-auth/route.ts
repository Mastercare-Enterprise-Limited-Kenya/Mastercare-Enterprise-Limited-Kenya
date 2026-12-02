import { NextResponse } from "next/server";
import { getUploadAuthParams } from "@imagekit/next/server";
import { requireStaff } from "@/lib/admin-auth";
export const runtime = "nodejs";
export async function GET(req: Request) {
  const auth = await requireStaff(req, ["admin","manager"]); if ("error" in auth) return auth.error;
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY, publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
  if (!privateKey || !publicKey) return NextResponse.json({ error: "ImageKit upload credentials are not configured on the server." }, { status: 503 });
  const { token, expire, signature } = getUploadAuthParams({ privateKey, publicKey });
  return NextResponse.json({ token, expire, signature, publicKey }, { headers: { "Cache-Control": "no-store" } });
}
