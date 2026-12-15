import {createHmac,timingSafeEqual} from "node:crypto";
import {NextRequest,NextResponse} from "next/server";
import {createClient} from "@supabase/supabase-js";

export const runtime="nodejs";
const COOKIE_NAME="mr_telegram_session";
const MAX_AUTH_AGE_SECONDS=60*60;

function getSecrets(){
  const botToken=process.env.TELEGRAM_BOT_TOKEN;
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey=process.env.SUPABASE_SERVICE_ROLE_KEY;
  if(!botToken||!url||!serviceKey)throw new Error("Telegram authentication is not configured.");
  return {botToken,url,serviceKey};
}

function safeEqualHex(a:string,b:string){
  if(!/^[a-f0-9]{64}$/i.test(a)||!/^[a-f0-9]{64}$/i.test(b))return false;
  return timingSafeEqual(Buffer.from(a,"hex"),Buffer.from(b,"hex"));
}

function makeSession(telegramId:string,botToken:string){
  const expiresAt=Math.floor(Date.now()/1000)+7*24*60*60;
  const payload=Buffer.from(JSON.stringify({telegramId,expiresAt})).toString("base64url");
  const key=createHmac("sha256","MASSIVE_RESOURCES_SESSION").update(botToken).digest();
  const signature=createHmac("sha256",key).update(payload).digest("base64url");
  return {value:payload+"."+signature,maxAge:7*24*60*60};
}

export async function POST(request:NextRequest){
  try{
    const {botToken,url,serviceKey}=getSecrets();
    const body=await request.json();
    const initData=body?.initData;
    if(typeof initData!=="string"||initData.length===0||initData.length>10000){
      return NextResponse.json({error:"Missing or invalid Telegram data."},{status:400});
    }
    const params=new URLSearchParams(initData);
    const hash=params.get("hash");
    if(!hash)return NextResponse.json({error:"Telegram signature is missing."},{status:401});
    const entries:Array<[string,string]>=[];
    params.forEach((value,key)=>{
      if(key!=="hash")entries.push([key,value]);
    });
    const dataCheckString=entries.sort(([a],[b])=>a.localeCompare(b)).map(([key,value])=>key+"="+value).join("\n");
    const secretKey=createHmac("sha256","WebAppData").update(botToken).digest();
    const expectedHash=createHmac("sha256",secretKey).update(dataCheckString).digest("hex");
    if(!safeEqualHex(hash,expectedHash))return NextResponse.json({error:"Telegram verification failed."},{status:401});

    const authDate=Number(params.get("auth_date"));
    const now=Math.floor(Date.now()/1000);
    if(!Number.isFinite(authDate)||authDate>now+60||now-authDate>MAX_AUTH_AGE_SECONDS){
      return NextResponse.json({error:"Telegram login has expired. Reopen the Mini App and try again."},{status:401});
    }
    const rawUser=params.get("user");
    if(!rawUser)return NextResponse.json({error:"Telegram user details are missing."},{status:400});
    const user=JSON.parse(rawUser);
    if(!Number.isSafeInteger(user.id)||user.id<=0||typeof user.first_name!=="string"){
      return NextResponse.json({error:"Telegram user details are invalid."},{status:400});
    }

    const db=createClient(url,serviceKey,{auth:{persistSession:false,autoRefreshToken:false}});
    const profile={
      telegram_id:user.id,
      username:typeof user.username==="string"?user.username:null,
      first_name:user.first_name.slice(0,100),
      last_name:typeof user.last_name==="string"?user.last_name.slice(0,100):null,
      photo_url:typeof user.photo_url==="string"&&user.photo_url.startsWith("https://")?user.photo_url.slice(0,1000):null,
      language_code:typeof user.language_code==="string"?user.language_code.slice(0,20):null,
      is_premium:user.is_premium===true,
      updated_at:new Date().toISOString()
    };
    const {data,error}=await db.from("telegram_users").upsert(profile,{onConflict:"telegram_id"}).select("telegram_id,username,first_name,last_name,photo_url,language_code,is_premium,created_at").single();
    if(error){
      console.error("Telegram profile save failed:",error.message);
      return NextResponse.json({error:"Unable to save your profile yet. Please try again shortly."},{status:503});
    }
    const session=makeSession(String(user.id),botToken);
    const response=NextResponse.json({ok:true,profile:data});
    response.cookies.set(COOKIE_NAME,session.value,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",path:"/",maxAge:session.maxAge});
    return response;
  }catch(error){
    console.error("Telegram authentication failed:",error);
    return NextResponse.json({error:"Telegram sign-in is temporarily unavailable."},{status:500});
  }
}
