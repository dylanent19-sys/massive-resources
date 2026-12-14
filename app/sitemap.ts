import type {MetadataRoute} from "next";
import {createClient} from "@supabase/supabase-js";

const siteUrl="https://massive-resources.vercel.app";

export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 const categorySlugs=["ai-tools","online-tools","design","productivity","research","digital-opportunities","proxy-vpn","sms-phone-verification","web-hosting","privacy-multi-account","download-tools"];
 const staticPages:MetadataRoute.Sitemap=[
  {url:siteUrl,changeFrequency:"daily",priority:1},
  ...categorySlugs.map((slug)=>({url:`${siteUrl}/categories/${slug}`,changeFrequency:"weekly" as const,priority:0.8}))
 ];
 if(!url||!key)return staticPages;
 const db=createClient(url,key);
 const {data}=await db.from("resources").select("slug,updated_at,created_at").eq("status","published");
 const resourcePages=(data||[]).map((r)=>({
  url:`${siteUrl}/resources/${r.slug}`,
  lastModified:r.updated_at||r.created_at?new Date(r.updated_at||r.created_at):new Date(),
  changeFrequency:"weekly" as const,
  priority:0.7
 }));
 return [...staticPages,...resourcePages];
}
