import {createClient} from "@supabase/supabase-js";
import {NextResponse} from "next/server";

export async function requireStaff(req:Request,allowedRoles=("admin,manager,fulfilment").split(",")){
 const auth=req.headers.get("authorization")||"";
 const token=auth.startsWith("Bearer ")?auth.slice(7):"";
 if(!token)return {error:NextResponse.json({error:"Sign in to continue."},{status:401})} as const;
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!url||!key)return {error:NextResponse.json({error:"Server authentication is not configured."},{status:503})} as const;
 const db=createClient(url,key,{auth:{persistSession:false}});
 const {data:{user},error}=await db.auth.getUser(token);
 if(error||!user)return {error:NextResponse.json({error:"Your session is invalid or expired. Sign in again."},{status:401})} as const;
 const {data:profile}=await db.from("profiles").select("role,full_name").eq("id",user.id).maybeSingle();
 if(!profile||!allowedRoles.includes(profile.role))return {error:NextResponse.json({error:"You do not have permission to access this area."},{status:403})} as const;
 return {db,user,profile} as const;
}
