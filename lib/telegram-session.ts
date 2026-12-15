import {createHmac,timingSafeEqual} from "node:crypto";
import {NextRequest} from "next/server";

const COOKIE_NAME="mr_telegram_session";

export function getTelegramSessionId(request:NextRequest):string|null{
  const botToken=process.env.TELEGRAM_BOT_TOKEN;
  if(!botToken)return null;
  const token=request.cookies.get(COOKIE_NAME)?.value;
  if(!token)return null;
  const [payload,signature,...extra]=token.split(".");
  if(!payload||!signature||extra.length)return null;
  const key=createHmac("sha256","MASSIVE_RESOURCES_SESSION").update(botToken).digest();
  const expected=createHmac("sha256",key).update(payload).digest();
  const supplied=Buffer.from(signature,"base64url");
  if(supplied.length!==expected.length||!timingSafeEqual(supplied,expected))return null;
  try{
    const session=JSON.parse(Buffer.from(payload,"base64url").toString("utf8"));
    if(typeof session.telegramId!=="string"||!/^[1-9]\d*$/.test(session.telegramId))return null;
    if(!Number.isInteger(session.expiresAt)||session.expiresAt<Math.floor(Date.now()/1000))return null;
    return session.telegramId;
  }catch{return null;}
}
