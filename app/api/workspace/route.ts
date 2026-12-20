import { getAuth, authConfigured } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { emptyWorkspace, updateSchema } from "@/lib/workspace";
import { NextRequest, NextResponse } from "next/server";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(req:NextRequest){
 if(!authConfigured())return NextResponse.json({error:"Database dan Better Auth belum dikonfigurasi."},{status:503});
  const session=await getAuth().api.getSession({headers:req.headers});
  if(!session)return NextResponse.json({error:"Login diperlukan"},{status:401});
  const record=await prisma.workspace.upsert({where:{userId:session.user.id},create:{userId:session.user.id,data:emptyWorkspace()},update:{}});
  return NextResponse.json({data:record.data,version:record.version},{headers:{"Cache-Control":"no-store"}});
}
export async function PUT(req:NextRequest){
 if(!authConfigured())return NextResponse.json({error:"Database dan Better Auth belum dikonfigurasi."},{status:503});
  const session=await getAuth().api.getSession({headers:req.headers});
  if(!session)return NextResponse.json({error:"Login diperlukan"},{status:401});
  const origin=req.headers.get("origin");
  const allowed=process.env.BETTER_AUTH_URL;
  if(!origin||!allowed||origin!==new URL(allowed).origin)return NextResponse.json({error:"Origin tidak diizinkan"},{status:403});
  const raw=await req.text();
  if(raw.length>2_000_000)return NextResponse.json({error:"Workspace terlalu besar"},{status:413});
  let parsed:unknown;try{parsed=JSON.parse(raw)}catch{return NextResponse.json({error:"JSON tidak valid"},{status:400})}
  const checked=updateSchema.safeParse(parsed);
  if(!checked.success)return NextResponse.json({error:"Data tidak valid",details:checked.error.issues.slice(0,5)},{status:400});
  const {data,version}=checked.data;
  const result=await prisma.workspace.updateMany({where:{userId:session.user.id,version},data:{data,version:{increment:1}}});
  if(!result.count)return NextResponse.json({error:"Data berubah di perangkat lain. Muat ulang sebelum menyimpan."},{status:409});
  return NextResponse.json({version:version+1});
}
