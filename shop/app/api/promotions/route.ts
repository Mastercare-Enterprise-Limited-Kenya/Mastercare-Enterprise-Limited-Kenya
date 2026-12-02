import {NextResponse} from "next/server";
import {getNeonPool} from "@/lib/neon";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(){try{const {rows}=await getNeonPool().query("SELECT id,name,code,discount_type,discount_value,banner_image_url,headline,description,starts_at,ends_at FROM public.promotions WHERE status='active' AND (starts_at IS NULL OR starts_at<=now()) AND (ends_at IS NULL OR ends_at>now()) ORDER BY created_at DESC LIMIT 3");return NextResponse.json({promotions:rows},{headers:{"Cache-Control":"no-store"}})}catch{return NextResponse.json({promotions:[]},{headers:{"Cache-Control":"no-store"}})}}
