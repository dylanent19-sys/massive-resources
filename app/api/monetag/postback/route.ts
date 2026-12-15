import {NextRequest,NextResponse} from "next/server";
import {timingSafeEqual} from "node:crypto";
import {getSupabaseAdmin} from "../../../../lib/supabase-admin";

export const runtime="nodejs";

function validSecret(received:string|null,expected:string){
  if(!received)return false;
  const a=Buffer.from(received);
  const b=Buffer.from(expected);
  return a.length===b.length&&timingSafeEqual(a,b);
}

export async function GET(request:NextRequest){
  const expected=process.env.MONETAG_POSTBACK_SECRET;
  if(!expected)return NextResponse.json({error:"Postback is not configured."},{status:503});
  if(!validSecret(request.nextUrl.searchParams.get("key"),expected))return NextResponse.json({error:"Unauthorized."},{status:401});

  const params=request.nextUrl.searchParams;
  const ymid=params.get("ymid");
  const eventType=params.get("event_type");
  const rewardEventType=params.get("reward_event_type");
  const estimatedPrice=params.get("estimated_price");
  if(!ymid||ymid.length>200||!eventType||!rewardEventType)return NextResponse.json({error:"Missing postback fields."},{status:400});

  try{
    const db=getSupabaseAdmin();
    const {data:pending,error:lookupError}=await db.from("telegram_ad_rewards").select("telegram_id").eq("ymid",ymid).maybeSingle();
    if(lookupError)throw lookupError;
    if(!pending)return NextResponse.json({ok:true,processed:false});
    const price=estimatedPrice&&Number.isFinite(Number(estimatedPrice))?Number(estimatedPrice):0;
    const {data,error}=await db.rpc("process_monetag_reward",{
      p_ymid:ymid,
      p_event_type:eventType,
      p_reward_event_type:rewardEventType,
      p_telegram_id:pending.telegram_id,
      p_estimated_price:price
    });
    if(error)throw error;
    return NextResponse.json({ok:true,processed:data===true});
  }catch(error){
    console.error("Monetag postback processing failed:",error);
    return NextResponse.json({error:"Postback processing failed."},{status:500});
  }
}
