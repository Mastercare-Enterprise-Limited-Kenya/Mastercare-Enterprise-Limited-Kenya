import {NextResponse} from "next/server";
import {createClient} from "@supabase/supabase-js";
export const runtime="nodejs";
export async function POST(req:Request){
 try{
  const payload=await req.json();const callback=payload?.Body?.stkCallback;if(!callback?.CheckoutRequestID)return NextResponse.json({ResultCode:0,ResultDesc:"Accepted"});
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!url||!key)return NextResponse.json({ResultCode:0,ResultDesc:"Received"});
  const db=createClient(url,key,{auth:{persistSession:false}});
  const {data:order}=await db.from("orders").select("id,total_kes,payment_status").eq("mpesa_checkout_request_id",callback.CheckoutRequestID).maybeSingle();
  if(!order)return NextResponse.json({ResultCode:0,ResultDesc:"Received"});
  if(Number(callback.ResultCode)===0){
   const meta=callback.CallbackMetadata?.Item||[];const val=(name:string)=>meta.find((x:{Name:string})=>x.Name===name)?.Value;
   const paidAmount=Number(val("Amount"));const receipt=String(val("MpesaReceiptNumber")||"");
   if(paidAmount===Number(order.total_kes)&&receipt){await db.from("orders").update({payment_status:"paid",order_status:"processing",mpesa_receipt_number:receipt,paid_at:new Date().toISOString(),mpesa_callback:payload}).eq("id",order.id).eq("payment_status","pending");}
   else{await db.from("orders").update({payment_status:"review",order_status:"payment_review",mpesa_callback:payload}).eq("id",order.id);}
  }else{await db.from("orders").update({payment_status:"failed",order_status:"payment_failed",mpesa_callback:payload}).eq("id",order.id).eq("payment_status","pending");}
  return NextResponse.json({ResultCode:0,ResultDesc:"Accepted"});
 }catch{return NextResponse.json({ResultCode:0,ResultDesc:"Received"});}
}
