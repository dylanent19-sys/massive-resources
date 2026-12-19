import {NextRequest,NextResponse} from "next/server";
import {getSupabaseAdmin} from "../../../../../lib/supabase-admin";

export const runtime="nodejs";

export async function GET(_request:NextRequest,{params}:{params:{slug:string}}){
 try{
  const slug=decodeURIComponent(params.slug||"");
  if(!slug||slug.length>160)return new NextResponse(null,{status:404});
  const db=getSupabaseAdmin();
  const {data,error}=await db.from("resources").select("official_url").eq("slug",slug).eq("status","published").maybeSingle();
  if(error)throw error;
  if(!data?.official_url)return new NextResponse(null,{status:404});
  const target=new URL(data.official_url);
  if(!["https:","http:"].includes(target.protocol)||!target.hostname||target.username||target.password)return new NextResponse(null,{status:404});
  const provider=_request.nextUrl.searchParams.get("provider");
  const favicon=provider==="google"
    ?new URL("https://www.google.com/s2/favicons/")
    :new URL(`https://icons.duckduckgo.com/ip3/${target.hostname}.ico`);
  if(provider==="google"){
   favicon.searchParams.set("domain",target.hostname);
   favicon.searchParams.set("sz","128");
  }
  return NextResponse.redirect(favicon,{status:302,headers:{"Cache-Control":"public, max-age=86400, stale-while-revalidate=604800"}});
 }catch(error){
  console.error("Resource favicon lookup failed:",error);
  return new NextResponse(null,{status:404});
 }
}
