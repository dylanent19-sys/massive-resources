import {NextRequest,NextResponse} from "next/server";
import {createClient} from "@supabase/supabase-js";
import {getTelegramSessionId} from "../../../../lib/telegram-session";
import {getSupabaseAdmin} from "../../../../lib/supabase-admin";

const siteUrl=process.env.NEXT_PUBLIC_SITE_URL||"https://massive-resources.vercel.app";

export async function GET(request:NextRequest,{params}:{params:{slug:string}}){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)return NextResponse.redirect(new URL("/",siteUrl));
 const db=createClient(url,key);
 const {data:r}=await db.from("resources").select("id,official_url,affiliate_url,requires_unlock").eq("slug",params.slug).eq("status","published").maybeSingle();
 if(!r)return NextResponse.redirect(new URL("/",siteUrl));

 if(r.requires_unlock===true){
  const telegramId=getTelegramSessionId(request);
  if(!telegramId)return NextResponse.redirect(new URL(`/resources/${params.slug}`,siteUrl));
  try{
   const admin=getSupabaseAdmin();
   const {data:unlock,error}=await admin.from("telegram_resource_unlocks").select("resource_id").eq("telegram_id",telegramId).eq("resource_id",String(r.id)).maybeSingle();
   if(error||!unlock)return NextResponse.redirect(new URL(`/resources/${params.slug}`,siteUrl));
  }catch{
   return NextResponse.redirect(new URL(`/resources/${params.slug}`,siteUrl));
  }
 }

 let destination:URL;
 try{
  destination=new URL(r.affiliate_url||r.official_url);
  if(!["http:","https:"].includes(destination.protocol))throw new Error("Bad protocol");
 }catch{
  return NextResponse.redirect(new URL("/",siteUrl));
 }
 await db.from("click_events").insert({resource_id:r.id});
 return NextResponse.redirect(destination);
}
