"use client";
import {useEffect,useState} from "react";
import Script from "next/script";

type TelegramProfileData={
 telegram_id:number;username:string|null;first_name:string;last_name:string|null;
 photo_url:string|null;language_code:string|null;is_premium:boolean;created_at:string;
};
declare global{interface Window{Telegram?:{WebApp?:{initData:string;ready:()=>void;expand:()=>void;}}}}

export default function TelegramProfile(){
 const [profile,setProfile]=useState<TelegramProfileData|null>(null);
 const [message,setMessage]=useState("");
 const [insideTelegram,setInsideTelegram]=useState(false);

 useEffect(()=>{
  let cancelled=false;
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
    if(!cancelled)setProfile(result.profile);
   }catch(error){
    if(!cancelled)setMessage(error instanceof Error?error.message:"Unable to sign in.");
   }
  };
  const timer=window.setTimeout(()=>void authenticate(),500);
  return()=>{cancelled=true;window.clearTimeout(timer)};
 },[]);

 if(!insideTelegram&&!message)return <Script src="https://telegram.org/js/telegram-web-app.js" strategy="afterInteractive"/>;
 return <>
  <Script src="https://telegram.org/js/telegram-web-app.js" strategy="afterInteractive"/>
  {insideTelegram&&<div className="telegram-profile-chip" aria-live="polite">
   {profile?.photo_url?<img src={profile.photo_url} alt="" referrerPolicy="no-referrer"/>:<span className="telegram-profile-avatar">{profile?.first_name?.slice(0,1)||"M"}</span>}
   <span>{profile?profile.first_name+(profile.last_name?" "+profile.last_name:""):message||"Signing in…"}</span>
   {profile?.is_premium&&<small>PREMIUM</small>}
  </div>}
 </>;
}
