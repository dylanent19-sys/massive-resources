"use client";
import {useState} from "react";
import Link from "next/link";
import Script from "next/script";

type TelegramProfileData={
 telegram_id:number;username:string|null;first_name:string;last_name:string|null;
 photo_url:string|null;language_code:string|null;is_premium:boolean;created_at:string;
};
declare global{
 interface Window{
  Telegram?:{WebApp?:{initData:string;ready:()=>void;expand:()=>void;}};
  show_12495522?:(options?:{
   ymid?:string;
   requestVar?:string;
   type?:"inApp";
   inAppSettings?:{frequency:number;capping:number;interval:number;timeout:number;everyPage:boolean};
  })=>Promise<{reward_event_type?:string;event_type?:string;variable2?:string}|void>;
 }
}

export default function TelegramProfile(){
 const [profile,setProfile]=useState<TelegramProfileData|null>(null);
 const [message,setMessage]=useState("");
 const [insideTelegram,setInsideTelegram]=useState(false);

 const authenticate=async()=>{
  const webApp=window.Telegram?.WebApp;
  if(!webApp||!webApp.initData)return;
  setInsideTelegram(true);
  webApp.ready();
  webApp.expand();
  try{
   const response=await fetch("/api/telegram/auth",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({initData:webApp.initData})});
   const result=await response.json();
   if(!response.ok)throw new Error(result.error||"Sign-in failed.");
   setProfile(result.profile);
  }catch(error){
   setMessage(error instanceof Error?error.message:"Unable to sign in.");
  }
 };

 const startInAppAds=()=>{
  const showAd=window.show_12495522;
  if(typeof showAd!=="function")return;
  void showAd({
   type:"inApp",
   inAppSettings:{
    frequency:2,
    capping:0.5,
    interval:300,
    timeout:45,
    everyPage:false
   }
  }).catch(error=>console.warn("Monetag in-app ads could not be started:",error));
 };

 return <>
  <Script src="https://telegram.org/js/telegram-web-app.js" strategy="afterInteractive" onReady={()=>void authenticate()}/>
  {insideTelegram&&<Script src="https://libtl.com/sdk.js" strategy="afterInteractive" data-zone="12495522" data-sdk="show_12495522" onReady={startInAppAds}/>}
  {insideTelegram&&<Link href="/telegram" className="telegram-profile-chip" aria-label="Open your Telegram dashboard">
   {profile?.photo_url?<img src={profile.photo_url} alt="" referrerPolicy="no-referrer"/>:<span className="telegram-profile-avatar">{profile?.first_name?.slice(0,1)||"M"}</span>}
   <span>{profile?profile.first_name+(profile.last_name?" "+profile.last_name:""):message||"Signing in…"}</span>
   {profile?.is_premium&&<small>PREMIUM</small>}
  </Link>}
 </>;
}
