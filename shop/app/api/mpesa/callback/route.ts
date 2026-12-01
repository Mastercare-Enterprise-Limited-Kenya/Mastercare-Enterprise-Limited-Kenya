import {NextResponse} from "next/server";
import {createClient} from "@supabase/supabase-js";
export const runtime="nodejs";
export async function POST(req:Request){
 try{
  const payload=await req.json();const callback=payload?.Body?.stkCallback;if(!callback?.CheckoutRequestID)return NextResponse.json({ResultCode:0,ResultDesc:"Accepted"});
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!url||!key)return NextResponse.json({ResultCode:0,ResultDesc:"Received"});
  const db=createClient(url,key,{auth:{persistSession:false}});
  if(Number(callback.ResultCode)===0){
   const meta=callback.CallbackMetadata?.Item||[];const val=(name:string)=>meta.find((x:{Name:string})=>x.Name===name)?.Value;
   const paidAmount=Number(val("Amount"));const receipt=String(val("MpesaReceiptNumber")||"");
   if(!Number.isFinite(paidAmount)||!receipt)return NextResponse.json({ResultCode:0,ResultDesc:"Received"});
   const {error}=await db.rpc("finalize_mpesa_payment",{p_checkout_request_id:callback.CheckoutRequestID,p_amount:paidAmount,p_receipt:receipt,p_callback:payload});
   if(error)console.error("M-Pesa payment finalization failed",error.message);
  }else{
   await db.from("orders").update({payment_status:"failed",order_status:"payment_failed",mpesa_callback:payload}).eq("mpesa_checkout_request_id",callback.CheckoutRequestID).eq("payment_status","pending");
  }
  return NextResponse.json({ResultCode:0,ResultDesc:"Accepted"});
 }catch{return NextResponse.json({ResultCode:0,ResultDesc:"Received"});}
}
