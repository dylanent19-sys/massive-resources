import {NextRequest,NextResponse} from "next/server";
import {getTelegramSessionId} from "../../../../../lib/telegram-session";
import {getSupabaseAdmin} from "../../../../../lib/supabase-admin";

export const runtime="nodejs";

export async function GET(request:NextRequest){
  const telegramId=getTelegramSessionId(request);
  if(!telegramId)return NextResponse.json({error:"Telegram sign-in required."},{status:401});
  try{
    const db=getSupabaseAdmin();
    const {data,error}=await db.from("telegram_reward_accounts").select("points").eq("telegram_id",telegramId).maybeSingle();
    if(error)throw error;
    return NextResponse.json({points:data?.points??0});
  }catch(error){
    console.error("Reward balance lookup failed:",error);
    return NextResponse.json({error:"Unable to load your points."},{status:500});
  }
}
