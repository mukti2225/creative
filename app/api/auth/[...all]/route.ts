import { toNextJsHandler } from "better-auth/next-js";
import { getAuth, authConfigured } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
export const runtime = "nodejs";
export async function GET(req:NextRequest){
 if(!authConfigured())return NextResponse.json({message:"Database dan Better Auth belum dikonfigurasi."},{status:503});
 return toNextJsHandler(getAuth()).GET(req);
}
export async function POST(req:NextRequest){
 if(!authConfigured())return NextResponse.json({message:"Database dan Better Auth belum dikonfigurasi."},{status:503});
 return toNextJsHandler(getAuth()).POST(req);
}
