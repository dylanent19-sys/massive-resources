import {NextRequest,NextResponse} from "next/server";
import {randomUUID} from "node:crypto";
import {getTelegramSessionId} from "../../../../../lib/telegram-session";
import {getSupabaseAdmin} from "../../../../../lib/supabase-admin";

export const runtime="nodejs";

export async function POST(request:NextRequest){
  try{
    const telegramId=getTelegramSessionId(request);
    if(!telegramId)return NextResponse.json({error:"Open the Mini App in Telegram to continue."},{status:401});
    const body=await request.json().catch(()=>({}));
    const rewardType=body?.rewardType;
    const resourceId=body?.resourceId;
    if(rewardType!=="points"&&rewardType!=="unlock")return NextResponse.json({error:"Invalid reward type."},{status:400});
    if(rewardType==="unlock"&&(typeof resourceId!=="string"||!resourceId||resourceId.length>100))return NextResponse.json({error:"Invalid resource."},{status:400});

    const db=getSupabaseAdmin();
    if(rewardType==="unlock"){
      const {data:resource,error}=await db.from("resources").select("id,requires_unlock,status").eq("id",resourceId).eq("status","published").maybeSingle();
      if(error)throw error;
      if(!resource||resource.requires_unlock!==true)return NextResponse.json({error:"This resource is not available for ad unlock."},{status:404});
      const {data:existing,error:unlockError}=await db.from("telegram_resource_unlocks").select("resource_id").eq("telegram_id",telegramId).eq("resource_id",resourceId).maybeSingle();
      if(unlockError)throw unlockError;
      if(existing)return NextResponse.json({error:"You have already unlocked this resource."},{status:409});
    }

    const ymid=randomUUID();
    const {error}=await db.from("telegram_ad_rewards").insert({
      ymid,telegram_id:telegramId,reward_type:rewardType,
      points_award:rewardType==="points"?10:0,
      resource_id:rewardType==="unlock"?resourceId:null
    });
    if(error)throw error;
    return NextResponse.json({ok:true,ymid,requestVar:rewardType==="points"?"points":"unlock"});
  }catch(error){
    console.error("Could not start rewarded ad:",error);
    return NextResponse.json({error:"Unable to prepare the ad. Please try again."},{status:500});
  }
}
