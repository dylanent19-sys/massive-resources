import {NextRequest,NextResponse} from "next/server";
import {createClient} from "@supabase/supabase-js";

export async function POST(request:NextRequest){
  try{
    const body=await request.json();
    const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if(!uuid.test(body.visitor_id)||!uuid.test(body.session_id)||typeof body.path!=="string"||body.path.length>500||typeof body.source!=="string"||body.source.length>200){
      return NextResponse.json({error:"Invalid visitor event."},{status:400});
    }
    const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if(!url||!key)return NextResponse.json({error:"Analytics service unavailable."},{status:503});
    const country=request.headers.get("x-vercel-ip-country");
    const region=request.headers.get("x-vercel-ip-country-region");
    const db=createClient(url,key);
    const {error}=await db.from("visitor_events").insert({
      visitor_id:body.visitor_id,
      session_id:body.session_id,
      path:body.path,
      source:body.source,
      country:country&&/^[A-Z]{2}$/i.test(country)?country.toUpperCase():null,
      region:region&&/^[A-Z0-9-]{1,10}$/i.test(region)?region.toUpperCase():null
    });
    if(error){
      console.error("Visitor event insert failed:",error.message,error.code);
      return NextResponse.json({error:"Unable to record visit."},{status:500});
    }
    return NextResponse.json({ok:true});
  }catch(error){
    console.error("Visitor tracking API failed:",error);
    return NextResponse.json({error:"Invalid request."},{status:400});
  }
}
