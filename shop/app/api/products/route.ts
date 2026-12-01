import {NextResponse} from "next/server";
import {createClient} from "@supabase/supabase-js";
export const runtime="nodejs";
export async function GET(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!key)return NextResponse.json({products:[]});
 const db=createClient(url,key,{auth:{persistSession:false}});
 const {data,error}=await db.from("products").select("id,name,category,price_kes,unit,description,slug,image_url,stock_quantity").eq("active",true).gt("stock_quantity",0).order("name");
 if(error)return NextResponse.json({error:"Could not load catalogue."},{status:500});
 return NextResponse.json({products:data||[]});
}
