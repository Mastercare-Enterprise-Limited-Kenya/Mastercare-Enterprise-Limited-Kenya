import {NextResponse} from "next/server";
import {createClient} from "@supabase/supabase-js";

export const runtime="nodejs";
const json=(message:string,status=400)=>NextResponse.json({error:message},{status});
function normalizePhone(input:string){let p=input.replace(/\\D/g,"");if(p.startsWith("0"))p="254"+p.slice(1);if(p.startsWith("7")||p.startsWith("1"))p="254"+p;return /^254[17]\\d{8}$/.test(p)?p:null;}
async function mpesaToken(){const key=process.env.MPESA_CONSUMER_KEY,secret=process.env.MPESA_CONSUMER_SECRET;if(!key||!secret)throw new Error("M-Pesa is not configured yet. Please contact the shop.");const host=process.env.MPESA_ENV==="production"?"https://api.safaricom.co.ke":"https://sandbox.safaricom.co.ke";const auth=Buffer.from(key+":"+secret).toString("base64");const r=await fetch(host+"/oauth/v1/generate?grant_type=client_credentials",{headers:{Authorization:"Basic "+auth},cache:"no-store"});const d=await r.json();if(!r.ok||!d.access_token)throw new Error("Could not connect to M-Pesa.");return {token:d.access_token,host};}
export async function POST(req:Request){
 try{
  const body=await req.json();const {customer,items}=body as {customer:{name:string;phone:string;county:string;town:string;address:string};items:{productId:string;quantity:number}[]};
  if(!customer?.name||!customer?.phone||!customer?.county||!customer?.town||!customer?.address||!Array.isArray(items)||!items.length||items.length>30)return json("Please complete all delivery details and add products.");
  const phone=normalizePhone(customer.phone);if(!phone)return json("Enter a valid Kenyan M-Pesa number, e.g. 0712345678.");
  if(items.some(i=>!i.productId||!Number.isInteger(i.quantity)||i.quantity<1||i.quantity>100))return json("One or more cart quantities are invalid.");
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL,service=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!url||!service)return json("Online ordering is being configured. Please try again later.",503);
  const db=createClient(url,service,{auth:{persistSession:false}});
  const ids=[...new Set(items.map(i=>i.productId))];const {data:products,error:pErr}=await db.from("products").select("id,name,price_kes,active").in("id",ids).eq("active",true);
  if(pErr||!products||products.length!==ids.length)return json("Some products are unavailable. Please refresh your cart.");
  const orderLines=items.map(i=>{const p=products.find(x=>x.id===i.productId)!;return {product_id:p.id,product_name:p.name,quantity:i.quantity,unit_price_kes:Number(p.price_kes),line_total_kes:Number(p.price_kes)*i.quantity};});
  const amount=orderLines.reduce((s,i)=>s+i.line_total_kes,0);if(!Number.isSafeInteger(amount)||amount<1)return json("Order amount is invalid.");
  const {data:order,error:oErr}=await db.from("orders").insert({customer_name:customer.name.trim(),customer_phone:phone,delivery_county:customer.county.trim(),delivery_town:customer.town.trim(),delivery_address:customer.address.trim(),subtotal_kes:amount,total_kes:amount,payment_method:"mpesa",payment_status:"pending",order_status:"awaiting_payment"}).select("id,order_number").single();
  if(oErr||!order)return json("We could not create your order. Please try again.",500);
  const {error:lineErr}=await db.from("order_items").insert(orderLines.map(l=>({...l,order_id:order.id})));
  if(lineErr){await db.from("orders").delete().eq("id",order.id);return json("We could not save your order items. Please try again.",500);}
  const shortcode=process.env.MPESA_SHORTCODE,passkey=process.env.MPESA_PASSKEY,callback=process.env.MPESA_CALLBACK_URL;
  if(!shortcode||!passkey||!callback){await db.from("orders").update({order_status:"payment_setup_required"}).eq("id",order.id);return json("Your order was saved, but M-Pesa checkout is not yet configured. Please contact the shop.",503);}
  const {token,host}=await mpesaToken();const timestamp=new Date().toISOString().replace(/[-T:.Z]/g,"").slice(0,14);const password=Buffer.from(shortcode+passkey+timestamp).toString("base64");
  const response=await fetch(host+"/mpesa/stkpush/v1/processrequest",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({BusinessShortCode:shortcode,Password:password,Timestamp:timestamp,TransactionType:"CustomerPayBillOnline",Amount:amount,PartyA:phone,PartyB:shortcode,PhoneNumber:phone,CallBackURL:callback,AccountReference:(process.env.MPESA_ACCOUNT_REFERENCE||"MASTERCARE").slice(0,12),TransactionDesc:(process.env.MPESA_TRANSACTION_DESC||"Online order").slice(0,13)})});
  const result=await response.json();if(!response.ok||result.ResponseCode!=="0"){await db.from("orders").update({order_status:"payment_failed"}).eq("id",order.id);return json(result.errorMessage||result.ResponseDescription||"M-Pesa could not start your payment.",502);}
  await db.from("orders").update({mpesa_checkout_request_id:result.CheckoutRequestID,mpesa_merchant_request_id:result.MerchantRequestID,order_status:"payment_requested"}).eq("id",order.id);
  return NextResponse.json({ok:true,orderNumber:order.order_number,message:"Order "+order.order_number+" created. Enter your M-Pesa PIN on the prompt sent to "+phone+"."});
 }catch(e){return json(e instanceof Error?e.message:"Unable to process checkout.",500);}
}
