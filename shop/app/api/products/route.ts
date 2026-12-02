import {NextResponse} from "next/server";
import {getNeonPool} from "@/lib/neon";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(req:Request) {
  try {
    const params:unknown[]=[]; let where="status='published' AND (published_at IS NULL OR published_at<=now())";
    const search=new URL(req.url).searchParams;
    const category=search.get("category")?.trim(), q=search.get("q")?.trim();
    if(category){params.push(category);where+=" AND category=$"+params.length;}
    if(q){params.push("%"+q.replace(/[%_]/g,"\\$&")+"%");where+=" AND (name ILIKE $"+params.length+" OR brand ILIKE $"+params.length+" OR short_description ILIKE $"+params.length+" OR category ILIKE $"+params.length+")";}
    const {rows}=await getNeonPool().query(
      `SELECT id,sku,name,slug,category,brand,short_description,description,price_kes,compare_at_price_kes,
      stock_quantity,track_inventory,unit,images,tags,is_featured,published_at
      FROM public.products WHERE ${where} ORDER BY is_featured DESC,name ASC`,params);
    return NextResponse.json({products:rows},{headers:{"Cache-Control":"no-store, max-age=0"}});
  } catch(e) {
    console.error("Public catalogue load failed",e);
    return NextResponse.json({products:[],error:"Catalogue temporarily unavailable."},{status:503,headers:{"Cache-Control":"no-store"}});
  }
}
