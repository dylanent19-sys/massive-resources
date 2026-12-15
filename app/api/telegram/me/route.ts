import {createHmac,timingSafeEqual} from "node:crypto";
import {NextRequest,NextResponse} from "next/server";
import {createClient} from "@supabase/supabase-js";

export const runtime="nodejs";
const COOKIE_NAME="mr_telegram_session";

export async function GET(request:NextRequest){
  try{
    const botToken=process.env.TELEGRAM_BOT_TOKEN;
    const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
    if(!botToken||!url||!serviceKey)return NextResponse.json({error:"Profile service unavailable."},{status:503});
    const token=request.cookies.get(COOKIE_NAME)?.value;
    if(!token)return NextResponse.json({profile:null},{status:200});
    const [payload,signature,...extra]=token.split(".");
    if(!payload||!signature||extra.length)return NextResponse.json({profile:null},{status:200});
    const key=createHmac("sha256","MASSIVE_RESOURCES_SESSION").update(botToken).digest();
    const expected=createHmac("sha256",key).update(payload).digest();
    const supplied=Buffer.from(signature,"base64url");
    if(supplied.length!==expected.length||!timingSafeEqual(supplied,expected))return NextResponse.json({profile:null},{status:200});
    const session=JSON.parse(Buffer.from(payload,"base64url").toString("utf8"));
    if(typeof session.telegramId!=="string"||!/^\d+$/.test(session.telegramId)||!Number.isInteger(session.expiresAt)||session.expiresAt<Math.floor(Date.now()/1000)){
      return NextResponse.json({profile:null},{status:200});
    }
    const db=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data,error}=await db.from("telegram_users").select("telegram_id,username,first_name,last_name,photo_url,language_code,is_premium,created_at").eq("telegram_id",session.telegramId).maybeSingle();
    if(error)throw error;
    return NextResponse.json({profile:data||null});
  }catch(error){
    console.error("Telegram profile lookup failed:",error);
    return NextResponse.json({error:"Unable to load your profile."},{status:500});
  }
}
