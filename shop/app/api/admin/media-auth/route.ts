import { NextResponse } from "next/server";
import { getUploadAuthParams } from "@imagekit/next/server";
import { requireStaff } from "@/lib/admin-auth";
import { generateUniqueProductSlug } from "@/lib/product-slug";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const auth = await requireStaff(req, ["admin", "manager"]);
  if ("error" in auth) return auth.error;
  const url = new URL(req.url);
  const title = url.searchParams.get("title")?.trim();
  const productId = url.searchParams.get("productId") || undefined;
  if (!title) return NextResponse.json({ error: "A product title is required before uploading photos." }, { status: 400 });

  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
  if (!privateKey || !publicKey) return NextResponse.json({ error: "ImageKit upload credentials are not configured on the server." }, { status: 503 });

  try {
    const fileNamePrefix = await generateUniqueProductSlug(title, productId);
    const { token, expire, signature } = getUploadAuthParams({ privateKey, publicKey });
    return NextResponse.json({ token, expire, signature, publicKey, folder: "/products", fileNamePrefix }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Could not prepare a permanent product image name." }, { status: 503 });
  }
}
