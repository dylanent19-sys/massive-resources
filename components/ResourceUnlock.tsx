"use client";

import {useEffect,useState} from "react";
import {Gift,Lock,Play,RefreshCw,Unlock} from "lucide-react";

declare global{
 interface Window{
  show_12495520?:(options:{type:"end";ymid:string;requestVar:string})=>Promise<{reward_event_type?:string;event_type?:string}|void>;
 }
}

export default function ResourceUnlock({resourceId,visitUrl}:{resourceId:string;visitUrl:string}){
 const [unlocked,setUnlocked]=useState(false);
 const [points,setPoints]=useState(0);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState("");

 const refresh=async()=>{
  const response=await fetch("/api/telegram/rewards/status?resourceId="+encodeURIComponent(resourceId),{cache:"no-store"});
  if(!response.ok)return false;
  const data=await response.json();
  setUnlocked(data.unlocked===true);
  setPoints(typeof data.points==="number"?data.points:0);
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
   const result=await window.show_12495520({type:"end",ymid:session.ymid,requestVar:session.requestVar});
   const rewardEventType=result&&typeof result==="object"?result.reward_event_type:undefined;
   if(rewardEventType!=="valued"){setMessage("No reward was confirmed. You can try again later.");return;}
   setMessage("Ad completed. Confirming access…");
   for(let i=0;i<12;i++){
    await new Promise(resolve=>setTimeout(resolve,2000));
    if(await refresh()){setMessage("Resource unlocked!");return;}
   }
   setMessage("Your unlock is being confirmed. Refresh this page shortly.");
  }catch(error){setMessage(error instanceof Error?error.message:"Unable to unlock this resource.");}
  finally{setBusy(false)}
 };

 const spendPoints=async()=>{
  if(busy)return;
  setBusy(true);setMessage("");
  try{
   const response=await fetch("/api/telegram/rewards/unlock",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({resourceId})});
   const data=await response.json();
   if(!response.ok)throw new Error(data.error||"Unable to use points.");
   await refresh();setMessage("Resource unlocked!");
  }catch(error){setMessage(error instanceof Error?error.message:"Unable to unlock this resource.");}
  finally{setBusy(false)}
 };

 if(unlocked)return <div className="resource-unlock-panel"><p><Unlock size={16}/> You have access to this resource.</p><a className="telegram-button" href={visitUrl} rel="nofollow sponsored">Visit website <Unlock size={16}/></a></div>;
 return <div className="resource-unlock-panel">
  <div className="resource-unlock-title"><Lock size={17}/><strong>Premium resource</strong></div>
  <p>Unlock this resource by watching a rewarded ad or spending 50 points.</p>
  <div className="resource-unlock-actions">
   <button className="telegram-button" type="button" onClick={watchToUnlock} disabled={busy}>{busy?<RefreshCw size={15}/>:<Play size={15}/>} Watch ad to unlock</button>
   <button className="resource-unlock-points" type="button" onClick={spendPoints} disabled={busy||points<50}><Gift size={15}/> Use 50 points <span>({points} available)</span></button>
  </div>
  {message&&<small role="status">{message}</small>}
 </div>;
}
