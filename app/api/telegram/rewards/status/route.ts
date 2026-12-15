import {NextRequest,NextResponse} from "next/server";
import {getTelegramSessionId} from "../../../../../lib/telegram-session";
import {getSupabaseAdmin} from "../../../../../lib/supabase-admin";

export const runtime="nodejs";
export async function GET(request:NextRequest){
 const telegramId=getTelegramSessionId(request);
 if(!telegramId)return NextResponse.json({error:"Telegram sign-in required."},{status:401});
 const resourceId=request.nextUrl.searchParams.get("resourceId");
 if(!resourceId||resourceId.length>100)return NextResponse.json({error:"Invalid resource."},{status:400});
 try{
  const db=getSupabaseAdmin();
  const {data:unlock,error}=await db.from("telegram_resource_unlocks").select("resource_id").eq("telegram_id",telegramId).eq("resource_id",resourceId).maybeSingle();
  if(error)throw error;
  return NextResponse.json({unlocked:!!unlock});
 }catch(error){
  console.error("Resource unlock status failed:",error);
  return NextResponse.json({error:"Unable to check resource access."},{status:500});
 }
}
