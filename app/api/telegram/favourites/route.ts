import {NextRequest,NextResponse} from "next/server";
import {createClient} from "@supabase/supabase-js";
import {getTelegramSessionId} from "../../../../lib/telegram-session";

export const runtime="nodejs";

function getDatabase(){
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!url||!key)throw new Error("Favourites service is not configured.");
  return createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}

export async function GET(request:NextRequest){
  const telegramId=getTelegramSessionId(request);
  if(!telegramId)return NextResponse.json({authenticated:false,resourceIds:[]});
  try{
    const {data,error}=await getDatabase().from("telegram_favourites").select("resource_id").eq("telegram_id",telegramId);
    if(error)throw error;
    return NextResponse.json({authenticated:true,resourceIds:(data||[]).map(row=>row.resource_id)});
  }catch(error){
    console.error("Telegram favourites lookup failed:",error);
    return NextResponse.json({error:"Unable to load saved favourites."},{status:500});
  }
}

export async function POST(request:NextRequest){
  const telegramId=getTelegramSessionId(request);
  if(!telegramId)return NextResponse.json({error:"Open the Telegram Mini App to sync your favourites."},{status:401});
  try{
    const body=await request.json();
    const db=getDatabase();

    if(body?.action==="merge"){
      const ids=Array.isArray(body.resourceIds)?Array.from(new Set(body.resourceIds.filter((id:unknown):id is string=>typeof id==="string"&&id.length>0&&id.length<=128))).slice(0,500):[];
      if(ids.length){
        const {data:validResources,error:resourceError}=await db.from("resources").select("id").eq("status","published").in("id",ids);
        if(resourceError)throw resourceError;
        const rows=(validResources||[]).map(resource=>({telegram_id:telegramId,resource_id:String(resource.id)}));
        if(rows.length){
          const {error}=await db.from("telegram_favourites").upsert(rows,{onConflict:"telegram_id,resource_id",ignoreDuplicates:true});
          if(error)throw error;
        }
      }
    }else if(body?.action==="set"){
      const resourceId=body.resourceId;
      if(typeof resourceId!=="string"||!resourceId.length||resourceId.length>128||typeof body.saved!=="boolean"){
        return NextResponse.json({error:"Invalid favourite update."},{status:400});
      }
      if(body.saved){
        const {data:resource,error:resourceError}=await db.from("resources").select("id").eq("id",resourceId).eq("status","published").maybeSingle();
        if(resourceError)throw resourceError;
        if(!resource)return NextResponse.json({error:"This resource is no longer available."},{status:404});
        const {error}=await db.from("telegram_favourites").upsert({telegram_id:telegramId,resource_id:resourceId},{onConflict:"telegram_id,resource_id",ignoreDuplicates:true});
        if(error)throw error;
      }else{
        const {error}=await db.from("telegram_favourites").delete().eq("telegram_id",telegramId).eq("resource_id",resourceId);
        if(error)throw error;
      }
    }else{
      return NextResponse.json({error:"Unknown favourites action."},{status:400});
    }

    const {data,error}=await db.from("telegram_favourites").select("resource_id").eq("telegram_id",telegramId);
    if(error)throw error;
    return NextResponse.json({ok:true,resourceIds:(data||[]).map(row=>row.resource_id)});
  }catch(error){
    console.error("Telegram favourites update failed:",error);
    return NextResponse.json({error:"Unable to update saved favourites."},{status:500});
  }
}
