import {NextResponse} from "next/server";
import {createClient} from "@supabase/supabase-js";

const siteUrl=process.env.NEXT_PUBLIC_SITE_URL||"https://massive-resources.vercel.app";

export async function GET(_request:Request,{params}:{params:{slug:string}}){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)return NextResponse.redirect(new URL("/",siteUrl));
 const db=createClient(url,key);
 const {data:r}=await db.from("resources").select("id,official_url,affiliate_url").eq("slug",params.slug).eq("status","published").maybeSingle();
 if(!r)return NextResponse.redirect(new URL("/",siteUrl));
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
