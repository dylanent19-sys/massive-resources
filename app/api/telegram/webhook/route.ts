import {NextRequest,NextResponse} from "next/server";

export const runtime="nodejs";

const APP_URL="https://massive-resources.vercel.app";
const API="https://api.telegram.org";

type TelegramMessage={
  chat?:{id:number;type?:string};
  text?:string;
};

async function sendMessage(chatId:number,text:string,withButton=true){
  const token=process.env.TELEGRAM_BOT_TOKEN;
  if(!token)throw new Error("TELEGRAM_BOT_TOKEN is not configured.");
  const reply_markup=withButton?{
    inline_keyboard:[[{text:"🚀 Open Massive Resources",web_app:{url:APP_URL}}]]
  }:undefined;
  const response=await fetch(`${API}/bot${token}/sendMessage`,{
    method:"POST",
    headers:{"content-type":"application/json"},
    body:JSON.stringify({chat_id:chatId,text,reply_markup})
  });
  if(!response.ok){
    const detail=await response.text();
    console.error("Telegram sendMessage failed:",detail);
    throw new Error("Telegram message delivery failed.");
  }
}

export async function POST(request:NextRequest){
  const expectedSecret=process.env.TELEGRAM_WEBHOOK_SECRET;
  const suppliedSecret=request.headers.get("x-telegram-bot-api-secret-token");
  if(!expectedSecret||!suppliedSecret||suppliedSecret!==expectedSecret){
    return NextResponse.json({error:"Unauthorized"},{status:401});
  }

  try{
    const update=await request.json();
    const message:TelegramMessage=update?.message;
    const chatId=message?.chat?.id;
    if(typeof chatId!=="number"||!Number.isSafeInteger(chatId)||typeof message?.text!=="string"){
      return NextResponse.json({ok:true});
    }

    const command=message.text.trim().split(/\\s+/)[0].split("@")[0].toLowerCase();
    if(command==="/start"){
      await sendMessage(chatId,
        "Welcome to MASSIVE RESOURCES! 🌐\\n\\nDiscover useful websites, AI tools, free online resources and digital opportunities — all in one place."
      );
    }else if(command==="/explore"||command==="/categories"){
      await sendMessage(chatId,"Ready to explore? Open the MASSIVE RESOURCES Mini App below.");
    }else if(command==="/help"){
      await sendMessage(chatId,
        "Need a hand? Use /explore to open the resource directory, or tap the button below to browse MASSIVE RESOURCES."
      );
    }else if(command==="/about"){
      await sendMessage(chatId,
        "MASSIVE RESOURCES brings useful websites, digital tools and online opportunities together in one place."
      );
    }

    return NextResponse.json({ok:true});
  }catch(error){
    console.error("Telegram webhook error:",error);
    return NextResponse.json({ok:false},{status:500});
  }
}

export async function GET(){
  return NextResponse.json({ok:true,service:"Massive Resources Telegram webhook"});
}
