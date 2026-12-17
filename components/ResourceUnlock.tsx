"use client";

import {useEffect,useState} from "react";
import {Lock,Play,RefreshCw,Unlock} from "lucide-react";

declare global{
 interface Window{
  show_12495520?:(options?:{
   ymid?:string;
   requestVar?:string;
   type?:"inApp";
   inAppSettings?:{frequency:number;capping:number;interval:number;timeout:number;everyPage:boolean};
  })=>Promise<{reward_event_type?:string;event_type?:string;variable2?:string}|void>;
 }
}

export default function ResourceUnlock({resourceId,visitUrl}:{resourceId:string;visitUrl:string}){
 const [unlocked,setUnlocked]=useState(false);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");

 const refresh=async()=>{
  const response=await fetch("/api/telegram/rewards/status?resourceId="+encodeURIComponent(resourceId),{cache:"no-store"});
  if(!response.ok)return false;
  const data=await response.json();
  setUnlocked(data.unlocked===true);
  return data.unlocked===true;
 };
 useEffect(()=>{void refresh()},[resourceId]);

 const watchToUnlock=async()=>{
  if(busy)return;
  setBusy(true);setMessage("");
  try{
   const response=await fetch("/api/telegram/rewards/start",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({rewardType:"unlock",resourceId})});
   const session=await response.json();
   if(!response.ok)throw new Error(session.error||"Could not prepare the ad.");
   if(typeof window.show_12495520!=="function")throw new Error("The ad service is still loading. Try again shortly.");
   let callbackValued=false;
   let callbackError="";
   try{
    const result=await window.show_12495520({ymid:session.ymid,requestVar:"premium_resource_unlock"});
    callbackValued=!!(result&&typeof result==="object"&&result.reward_event_type==="valued");
   }catch(error){
    callbackError=error instanceof Error?error.message:"Ad confirmation is taking longer than expected.";
   }
   setMessage(callbackValued?"Ad confirmed. Verifying your unlock…":"Checking Monetag's server confirmation…");
   // The frontend callback and server postback arrive independently.
   // Only the server-created unlock record grants access.
   for(let i=0;i<15;i++){
    await new Promise(resolve=>setTimeout(resolve,2000));
    if(await refresh()){setMessage("Resource unlocked!");return;}
   }
   setMessage(callbackError?"The ad could not be confirmed yet. Please try again shortly.":"Your ad is still being verified. Please refresh this page shortly.");
  }catch(error){setMessage(error instanceof Error?error.message:"Unable to unlock this resource.");}
  finally{setBusy(false)}
 }

 if(unlocked)return <div className="resource-unlock-panel"><p><Unlock size={16}/> You have access to this resource.</p><a className="telegram-button" href={visitUrl} rel="nofollow sponsored">Visit website <Unlock size={16}/></a></div>;
 return <div className="resource-unlock-panel">
  <div className="resource-unlock-title"><Lock size={17}/><strong>Premium resource</strong></div>
  <p>Watch one rewarded ad to unlock this resource.</p>
  <div className="resource-unlock-actions">
   <button className="telegram-button" type="button" onClick={watchToUnlock} disabled={busy}>{busy?<RefreshCw size={15}/>:<Play size={15}/>} {busy?"Please wait…":"Watch ad to unlock"}</button>
  </div>
  {message&&<small role="status">{message}</small>}
 </div>;
}
