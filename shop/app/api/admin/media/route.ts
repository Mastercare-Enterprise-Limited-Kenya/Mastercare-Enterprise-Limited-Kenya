import {NextResponse} from "next/server";
import {requireStaff} from "@/lib/admin-auth";
import {getNeonPool} from "@/lib/neon";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const MAX_BYTES=8*1024*1024;
const allowed=new Set(["image/jpeg","image/png","image/webp","image/avif"]);
export async function GET(req:Request) {
  const auth=await requireStaff(req,["admin","manager"]);
  if("error" in auth) return auth.error;
  try {
    const {rows}=await getNeonPool().query("SELECT id,url,thumbnail_url,file_name,width,height,file_size,mime_type,folder,created_at FROM public.media_assets ORDER BY created_at DESC LIMIT 150");
    return NextResponse.json({media:rows});
  } catch(e) {
    console.error("Media library load failed",e);
    return NextResponse.json({error:"Could not load the media library."},{status:503});
  }
}
export async function POST(req:Request) {
  const auth=await requireStaff(req,["admin","manager"]);
  if("error" in auth) return auth.error;
  try {
    const form=await req.formData(); const file=form.get("file");
    if(!(file instanceof File)) return NextResponse.json({error:"Choose an image to upload."},{status:400});
    if(!allowed.has(file.type)) return NextResponse.json({error:"Use a JPG, PNG, WebP or AVIF image."},{status:415});
    if(file.size<1||file.size>MAX_BYTES) return NextResponse.json({error:"Images must be smaller than 8 MB."},{status:413});
    const privateKey=process.env.IMAGEKIT_PRIVATE_KEY;
    if(!privateKey) return NextResponse.json({error:"ImageKit private key is not configured on the shop server."},{status:503});
    const payload=new FormData();
    payload.set("file",new Blob([await file.arrayBuffer()],{type:file.type}),file.name);
    payload.set("fileName",file.name.replace(/[^a-zA-Z0-9._-]/g,"-"));
    payload.set("folder","/mastercare/products");
    payload.set("useUniqueFileName","true");
    payload.set("tags","mastercare,product");
    const response=await fetch("https://upload.imagekit.io/api/v1/files/upload",{
      method:"POST",headers:{Authorization:"Basic "+Buffer.from(privateKey+":").toString("base64")},body:payload,cache:"no-store"
    });
    const result=await response.json();
    if(!response.ok||!result.fileId||!result.url) {
      console.error("ImageKit upload rejected",result.message||result.help);
      return NextResponse.json({error:"ImageKit could not upload this image. Check the ImageKit account configuration."},{status:502});
    }
    const {rows}=await getNeonPool().query(
      `INSERT INTO public.media_assets(imagekit_file_id,url,thumbnail_url,file_name,width,height,file_size,mime_type,folder)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT(imagekit_file_id) DO UPDATE SET url=EXCLUDED.url
       RETURNING id,imagekit_file_id,url,thumbnail_url,file_name,width,height,file_size,mime_type,folder,created_at`,
      [result.fileId,result.url,result.thumbnailUrl||null,result.name||file.name,result.width||null,result.height||null,result.size||file.size,file.type,"/mastercare/products"]
    );
    return NextResponse.json({media:rows[0]},{status:201});
  } catch(e) {
    console.error("ImageKit upload failed",e);
    return NextResponse.json({error:"Image upload failed. Please try again."},{status:500});
  }
}
