import {NextRequest,NextResponse} from "next/server";
import {getTelegramSessionId} from "../../../../../lib/telegram-session";
import {getSupabaseAdmin} from "../../../../../lib/supabase-admin";

export const runtime="nodejs";
export async function POST(request:NextRequest){
 const telegramId=getTelegramSessionId(request);
 if(!telegramId)return NextResponse.json({error:"Open the Mini App in Telegram to continue."},{status:401});
 const body=await request.json().catch(()=>({}));
 const resourceId=body?.resourceId;
 if(typeof resourceId!=="string"||!resourceId||resourceId.length>100)return NextResponse.json({error:"Invalid resource."},{status:400});
 try{
  const db=getSupabaseAdmin();
  const {data,error}=await db.rpc("unlock_resource_with_points",{p_telegram_id:telegramId,p_resource_id:resourceId,p_cost:50});
  if(error)throw error;
  if(data!==true)return NextResponse.json({error:"You need 50 points and this must be a locked resource."},{status:409});
  return NextResponse.json({ok:true,unlocked:true});
 }catch(error){
  console.error("Points unlock failed:",error);
  return NextResponse.json({error:"Unable to unlock this resource right now."},{status:500});
 }
}
