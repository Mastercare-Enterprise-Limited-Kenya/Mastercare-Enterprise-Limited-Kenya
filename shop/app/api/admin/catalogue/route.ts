import {NextResponse} from "next/server";
import {requireStaff} from "@/lib/admin-auth";
import {getNeonPool} from "@/lib/neon";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type ProductInput = {
  id?: string; sku?: string; name?: string; slug?: string; category?: string; brand?: string;
  short_description?: string; description?: string; price_kes?: number | string;
  compare_at_price_kes?: number | string | null; cost_price_kes?: number | string | null; active?: boolean;
  stock_quantity?: number | string; low_stock_threshold?: number | string; track_inventory?: boolean;
  unit?: string; status?: "draft" | "published" | "archived"; is_featured?: boolean;
  images?: Array<{url:string;thumbnailUrl?:string;fileId?:string;name?:string;alt?:string}>;
  tags?: string[]; seo_title?: string; seo_description?: string;
};
const slugify = (s:string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,90);
const integer = (v:unknown, fallback=0) => v === "" || v === null || v === undefined ? fallback : Number(v);
function validate(b:ProductInput) {
  const price=integer(b.price_kes,-1), stock=integer(b.stock_quantity,-1);
  if (!b.name?.trim() || !b.category?.trim() || !b.unit?.trim()) return "Add a product name, category and selling unit.";
  if (!Number.isSafeInteger(price) || price < 0) return "Enter a valid selling price in KES.";
  if (!Number.isSafeInteger(stock) || stock < 0) return "Stock quantity must be zero or more.";
  if (b.cost_price_kes !== null && b.cost_price_kes !== undefined && b.cost_price_kes !== "" && (!Number.isSafeInteger(integer(b.cost_price_kes,-1)) || integer(b.cost_price_kes,-1)<0)) return "Cost price must be a valid non-negative KES amount.";
  if (b.compare_at_price_kes !== null && b.compare_at_price_kes !== undefined && b.compare_at_price_kes !== "") {
    const compare=integer(b.compare_at_price_kes,-1);
    if (!Number.isSafeInteger(compare) || compare <= price) return "The compare-at price must be higher than the selling price.";
  }
  if (b.status && !["draft","published","archived"].includes(b.status)) return "Invalid publishing status.";
  if (b.tags !== undefined && !Array.isArray(b.tags)) return "Tags must be a list of words.";
  if (b.images && (!Array.isArray(b.images) || b.images.length > 12 || b.images.some(i=>typeof i.url!=="string" || !i.url.startsWith("https://")))) return "Product images must be valid HTTPS image URLs (maximum 12).";
  return null;
}
const values=(b:ProductInput)=>[
  b.sku?.trim() || null, b.name!.trim(), slugify(b.slug?.trim() || b.name!.trim()) || slugify(b.name!.trim()), b.category!.trim(),
  b.brand?.trim() || "", b.short_description?.trim() || "", b.description?.trim() || "",
  integer(b.price_kes), b.compare_at_price_kes === "" || b.compare_at_price_kes == null ? null : integer(b.compare_at_price_kes),
  b.cost_price_kes === "" || b.cost_price_kes == null ? null : integer(b.cost_price_kes),
  integer(b.stock_quantity), integer(b.low_stock_threshold,5), b.track_inventory !== false,
  b.unit!.trim(), b.status || (b.active === true ? "published" : "draft"), b.is_featured === true, JSON.stringify(b.images || []),
  (b.tags || []).filter(t=>typeof t==="string").map(t=>t.trim()).filter(Boolean).slice(0,30),
  b.seo_title?.trim() || "", b.seo_description?.trim() || ""
];

export async function GET(req:Request) {
  const auth=await requireStaff(req,["admin","manager"]);
  if ("error" in auth) return auth.error;
  try {
    const pool=getNeonPool();
    const {rows}=await pool.query("SELECT * FROM public.products ORDER BY updated_at DESC");
    const categories=await pool.query("SELECT id,name,slug,description,sort_order,is_active FROM public.product_categories WHERE is_active=true ORDER BY sort_order,name");
    return NextResponse.json({products:rows.map(p=>({...p,active:p.status==="published"})),categories:categories.rows});
  } catch (e) {
    console.error("Catalogue load failed",e);
    return NextResponse.json({error:"Could not load the Neon product catalogue. Check DATABASE_URL and apply the commerce migration."},{status:503});
  }
}
export async function POST(req:Request) {
  const auth=await requireStaff(req,["admin","manager"]);
  if ("error" in auth) return auth.error;
  try {
    const b=await req.json() as ProductInput; const problem=validate(b);
    if(problem) return NextResponse.json({error:problem},{status:400});
    const v=values(b); const pool=getNeonPool();
    const {rows}=await pool.query(
      `INSERT INTO public.products
      (sku,name,slug,category,brand,short_description,description,price_kes,compare_at_price_kes,cost_price_kes,stock_quantity,low_stock_threshold,track_inventory,unit,status,is_featured,featured,images,tags,seo_title,seo_description,published_at)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$16,$17::jsonb,$18,$19,$20,CASE WHEN $15='published' THEN now() ELSE NULL END)
      RETURNING *`,v);
    await pool.query("INSERT INTO public.catalogue_audit_log(product_id,action,actor_email,details) VALUES($1,'created',$2,$3::jsonb)",[rows[0].id,auth.user.email||null,JSON.stringify({status:rows[0].status})]);
    return NextResponse.json({product:rows[0]},{status:201});
  } catch(e) {
    const message=e instanceof Error?e.message:"";
    if(message.includes("products_sku_key")||message.includes("products_slug_key")) return NextResponse.json({error:"That SKU or product URL already exists. Choose a unique value."},{status:409});
    console.error("Catalogue create failed",e);
    return NextResponse.json({error:"Could not save this product."},{status:500});
  }
}
export async function PATCH(req:Request) {
  const auth=await requireStaff(req,["admin","manager"]);
  if ("error" in auth) return auth.error;
  try {
    const b=await req.json() as ProductInput; if(!b.id) return NextResponse.json({error:"Product ID is required."},{status:400});
    const problem=validate(b); if(problem) return NextResponse.json({error:problem},{status:400});
    const v=values(b); const pool=getNeonPool();
    const {rows}=await pool.query(
      `UPDATE public.products SET sku=$1,name=$2,slug=$3,category=$4,brand=$5,short_description=$6,description=$7,
      price_kes=$8,compare_at_price_kes=$9,cost_price_kes=$10,stock_quantity=$11,low_stock_threshold=$12,
      track_inventory=$13,unit=$14,status=$15,is_featured=$16,featured=$16,images=$17::jsonb,tags=$18,seo_title=$19,seo_description=$20,
      published_at=CASE WHEN $15='published' THEN COALESCE(published_at,now()) ELSE published_at END,updated_at=now()
      WHERE id=$21 RETURNING *`,[...v,b.id]);
    if(!rows[0]) return NextResponse.json({error:"Product not found."},{status:404});
    await pool.query("INSERT INTO public.catalogue_audit_log(product_id,action,actor_email,details) VALUES($1,$2,$3,$4::jsonb)",[b.id,b.status==="published"?"published":"updated",auth.user.email||null,JSON.stringify({status:rows[0].status,price_kes:rows[0].price_kes})]);
    return NextResponse.json({product:rows[0]});
  } catch(e) {
    const message=e instanceof Error?e.message:"";
    if(message.includes("products_sku_key")||message.includes("products_slug_key")) return NextResponse.json({error:"That SKU or product URL already exists. Choose a unique value."},{status:409});
    console.error("Catalogue update failed",e);
    return NextResponse.json({error:"Could not update this product."},{status:500});
  }
}
export async function DELETE(req:Request) {
  const auth=await requireStaff(req,["admin"]);
  if ("error" in auth) return auth.error;
  try {
    const {id}=await req.json() as {id?:string}; if(!id) return NextResponse.json({error:"Product ID is required."},{status:400});
    const pool=getNeonPool();
    const {rowCount}=await pool.query("UPDATE public.products SET status='archived',updated_at=now() WHERE id=$1",[id]);
    if(!rowCount) return NextResponse.json({error:"Product not found."},{status:404});
    await pool.query("INSERT INTO public.catalogue_audit_log(product_id,action,actor_email) VALUES($1,'archived',$2)",[id,auth.user.email||null]);
    return NextResponse.json({ok:true});
  } catch(e) {
    console.error("Catalogue archive failed",e);
    return NextResponse.json({error:"Could not archive this product."},{status:500});
  }
}
