import { getAuth, authConfigured } from "@/lib/auth";
import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
export const runtime="nodejs";
const maxSize=3*1024*1024;
function storage(){const url=process.env.SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!url||!key)return null;return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}}).storage.from(process.env.SUPABASE_BUCKET||"creativeos-assets")}
const types=new Set(["image/png","image/jpeg","image/webp","image/gif","application/pdf","video/mp4"]);
export async function POST(req:NextRequest){
 if(!authConfigured())return NextResponse.json({error:"Database dan Better Auth belum dikonfigurasi."},{status:503});
 const s=await getAuth().api.getSession({headers:req.headers});if(!s)return NextResponse.json({error:"Login diperlukan"},{status:401});
 if(!process.env.BETTER_AUTH_URL||req.headers.get("origin")!==new URL(process.env.BETTER_AUTH_URL).origin)return NextResponse.json({error:"Origin tidak diizinkan"},{status:403});
 const bucket=storage(); if(!bucket)return NextResponse.json({error:"Supabase Storage belum dikonfigurasi."},{status:503});
 if(Number(req.headers.get("content-length")||0)>maxSize+65536)return NextResponse.json({error:"Maksimum 3 MB."},{status:413});
 const form=await req.formData();const file=form.get("file");
 if(!(file instanceof File)||file.size>maxSize||!types.has(file.type))return NextResponse.json({error:"Gunakan PNG, JPG, WEBP, GIF, PDF atau MP4 maksimal 3 MB."},{status:400});
 const extension={"image/png":"png","image/jpeg":"jpg","image/webp":"webp","image/gif":"gif","application/pdf":"pdf","video/mp4":"mp4"}[file.type];
 const path=s.user.id+"/"+crypto.randomUUID()+"."+extension;
 const {error}=await bucket.upload(path,await file.arrayBuffer(),{contentType:file.type,upsert:false});
 if(error)return NextResponse.json({error:"Upload gagal. Periksa bucket dan konfigurasi."},{status:502});
 return NextResponse.json({path});
}
export async function GET(req:NextRequest){
 if(!authConfigured())return NextResponse.json({error:"Database dan Better Auth belum dikonfigurasi."},{status:503});
 const s=await getAuth().api.getSession({headers:req.headers});if(!s)return NextResponse.json({error:"Login diperlukan"},{status:401});
 const path=req.nextUrl.searchParams.get("path")||"";
 if(!path.startsWith(s.user.id+"/")||!/^[-a-zA-Z0-9_]+\/[a-f0-9-]+\.(png|jpg|webp|gif|pdf|mp4)$/.test(path))return NextResponse.json({error:"Tidak dapat mengakses file"},{status:403});
 const bucket=storage();if(!bucket)return NextResponse.json({error:"Storage belum dikonfigurasi"},{status:503});
 const {data,error}=await bucket.createSignedUrl(path,60,{download:true});if(error||!data)return NextResponse.json({error:"File tidak ditemukan"},{status:404});
 return NextResponse.redirect(data.signedUrl,302);
}
