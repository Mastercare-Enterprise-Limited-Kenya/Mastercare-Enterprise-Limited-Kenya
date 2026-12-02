import { NextResponse } from "next/server";
import { requireStaff } from "@/lib/admin-auth";
import { getDb } from "@/lib/neon";
import { generateUniqueProductSlug } from "@/lib/product-slug";
export const runtime = "nodejs";
const categories = ["Herbicides", "Insecticides", "Fungicides", "Fertilizers & Foliar Feeds", "Certified Seeds", "Spraying Equipment"];
const statuses = ["draft", "published", "archived"];
function validate(b: any) {
  if (!b.name?.trim() || !categories.includes(b.category) || !Number.isSafeInteger(Number(b.price_kes)) || Number(b.price_kes) < 0 || !Number.isSafeInteger(Number(b.stock_quantity)) || Number(b.stock_quantity) < 0 || !b.unit?.trim() || !statuses.includes(b.status || "draft")) return "Add a product name, valid category, price, stock, unit and status.";
  if (b.compare_at_price_kes !== "" && b.compare_at_price_kes != null && (!Number.isSafeInteger(Number(b.compare_at_price_kes)) || Number(b.compare_at_price_kes) < Number(b.price_kes))) return "The regular price must be greater than or equal to the selling price.";
  if (Array.isArray(b.variants) && b.variants.some((v: any) => !v.label?.trim() || !Number.isSafeInteger(Number(v.price_kes)) || Number(v.price_kes) < 0 || (v.compare_at_price_kes !== "" && v.compare_at_price_kes != null && (!Number.isSafeInteger(Number(v.compare_at_price_kes)) || Number(v.compare_at_price_kes) < Number(v.price_kes))))) return "Complete every pack-size variant with a valid selling price and regular price.";
  return null;
}
export async function GET(req: Request) {
  const auth = await requireStaff(req, ["admin", "manager"]); if ("error" in auth) return auth.error;
  try { const rows: any = await getDb()`select * from public.products order by updated_at desc limit 500`; return NextResponse.json({ products: rows }); }
  catch { return NextResponse.json({ error: "Could not load products. Check the Neon database connection and migration." }, { status: 500 }); }
}
export async function POST(req: Request) {
  const auth = await requireStaff(req, ["admin", "manager"]); if ("error" in auth) return auth.error;
  try {
    const b = await req.json(), invalid = validate(b); if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });
    const images = Array.isArray(b.images) ? b.images.filter((x: unknown) => typeof x === "string" && x.startsWith("https://")).slice(0, 12) : [];
    const variants = Array.isArray(b.variants) ? b.variants.filter((v: any) => v.label?.trim() && Number.isSafeInteger(Number(v.price_kes)) && Number(v.price_kes) >= 0).slice(0, 20).map((v: any) => ({ label: String(v.label).trim(), price_kes: Number(v.price_kes), compare_at_price_kes: v.compare_at_price_kes === "" || v.compare_at_price_kes == null ? null : Number(v.compare_at_price_kes) })) : [];
    const slug = await generateUniqueProductSlug(b.name.trim());
    const rows: any = await getDb()`insert into public.products
      (name,slug,sku,brand,category,short_description,description,price_kes,compare_at_price_kes,cost_price_kes,unit,stock_quantity,low_stock_threshold,track_inventory,status,featured,images,variants,image_url,tags,seo_title,seo_description,published_at)
      values (${b.name.trim()},${slug},${b.sku?.trim()||null},${b.brand?.trim()||""},${b.category},${b.short_description||""},${b.description||""},${Number(b.price_kes)},
      ${b.compare_at_price_kes===""||b.compare_at_price_kes==null?null:Number(b.compare_at_price_kes)},${b.cost_price_kes===""||b.cost_price_kes==null?null:Number(b.cost_price_kes)},
      ${b.unit.trim()},${Number(b.stock_quantity)},${Number(b.low_stock_threshold??5)},${b.track_inventory!==false},${b.status||"draft"},${b.featured===true},
      ${JSON.stringify(images)}::jsonb,${JSON.stringify(variants)}::jsonb,${images[0]||null},${Array.isArray(b.tags)?b.tags:String(b.tags||"").split(",").map((x:string)=>x.trim()).filter(Boolean)},
      ${b.seo_title||null},${b.seo_description||null},case when ${b.status||"draft"}='published' then now() else null end) returning *`;
    return NextResponse.json({ product: rows[0] }, { status: 201 });
  } catch (e) { return NextResponse.json({ error: e instanceof Error && e.message.includes("unique") ? "That SKU or product slug is already in use." : "Could not create product." }, { status: 500 }); }
}
export async function PATCH(req: Request) {
  const auth = await requireStaff(req, ["admin", "manager"]); if ("error" in auth) return auth.error;
  try {
    const b = await req.json(); if (!b.id) return NextResponse.json({ error: "Product ID is required." }, { status: 400 });
    const invalid = validate(b); if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });
    const currentRows: any = await getDb()`select id,name,slug from public.products where id=${b.id}::uuid limit 1`;
    if (!currentRows.length) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    const slug = currentRows[0].name === b.name.trim() ? currentRows[0].slug : await generateUniqueProductSlug(b.name.trim(), b.id);
    const images = Array.isArray(b.images) ? b.images.filter((x: unknown) => typeof x === "string" && x.startsWith("https://")).slice(0, 12) : [];
    const variants = Array.isArray(b.variants) ? b.variants.filter((v: any) => v.label?.trim() && Number.isSafeInteger(Number(v.price_kes)) && Number(v.price_kes) >= 0).slice(0, 20).map((v: any) => ({ label: String(v.label).trim(), price_kes: Number(v.price_kes), compare_at_price_kes: v.compare_at_price_kes === "" || v.compare_at_price_kes == null ? null : Number(v.compare_at_price_kes) })) : [];
    const rows: any = await getDb()`update public.products set name=${b.name.trim()},slug=${slug},sku=${b.sku?.trim()||null},brand=${b.brand?.trim()||""},category=${b.category},
      short_description=${b.short_description||""},description=${b.description||""},price_kes=${Number(b.price_kes)},
      compare_at_price_kes=${b.compare_at_price_kes===""||b.compare_at_price_kes==null?null:Number(b.compare_at_price_kes)},
      cost_price_kes=${b.cost_price_kes===""||b.cost_price_kes==null?null:Number(b.cost_price_kes)},unit=${b.unit.trim()},stock_quantity=${Number(b.stock_quantity)},
      low_stock_threshold=${Number(b.low_stock_threshold??5)},track_inventory=${b.track_inventory!==false},status=${b.status||"draft"},featured=${b.featured===true},
      images=${JSON.stringify(images)}::jsonb,variants=${JSON.stringify(variants)}::jsonb,image_url=${images[0]||null},tags=${Array.isArray(b.tags)?b.tags:String(b.tags||"").split(",").map((x:string)=>x.trim()).filter(Boolean)},
      seo_title=${b.seo_title||null},seo_description=${b.seo_description||null},published_at=case when ${b.status||"draft"}='published' then coalesce(published_at,now()) else null end,
      updated_at=now() where id=${b.id}::uuid returning *`;
    if (!rows.length) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    return NextResponse.json({ product: rows[0] });
  } catch { return NextResponse.json({ error: "Could not update product. Check for duplicate SKU values." }, { status: 500 }); }
}
export async function DELETE(req: Request) {
  const auth = await requireStaff(req, ["admin", "manager"]); if ("error" in auth) return auth.error;
  try { const { id } = await req.json(); if (!id) return NextResponse.json({ error: "Product ID is required." }, { status: 400 });
    const rows: any = await getDb()`update public.products set status='archived',updated_at=now() where id=${id}::uuid returning id`;
    if (!rows.length) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: "Could not archive product." }, { status: 500 }); }
}
