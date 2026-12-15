"use client";

import {useCallback,useEffect,useState} from "react";
import {Gift,Play,RefreshCw,Sparkles} from "lucide-react";

declare global{
  interface Window{
    show_12495520?:(options:{type:"end";ymid:string;requestVar:string})=>Promise<{reward_event_type?:string;event_type?:string}|void>;
  }
}

export default function RewardCenter(){
  const [points,setPoints]=useState<number|null>(null);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");

  const refresh=useCallback(async()=>{
    try{
      const response=await fetch("/api/telegram/rewards/balance",{cache:"no-store"});
      if(!response.ok)return null;
      const data=await response.json();
      if(typeof data.points==="number"){setPoints(data.points);return data.points;}
      return null;
    }catch{return null;}
  },[]);

  useEffect(()=>{void refresh()},[refresh]);

  const watchAd=async()=>{
    if(busy)return;
    setBusy(true);
    setMessage("");
    try{
      const startingPoints=await refresh();
      const start=await fetch("/api/telegram/rewards/start",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({rewardType:"points"})});
      const session=await start.json();
      if(!start.ok)throw new Error(session.error||"Could not prepare the ad.");
      if(typeof window.show_12495520!=="function")throw new Error("The ad service is still loading. Please try again in a moment.");
      const result=await window.show_12495520({type:"end",ymid:session.ymid,requestVar:session.requestVar});
      const rewardEventType=result&&typeof result==="object"?result.reward_event_type:undefined;
      if(rewardEventType==="valued"){
        setMessage("Ad completed. Confirming your 10 points…");
        for(let attempt=0;attempt<12;attempt++){
          await new Promise(resolve=>setTimeout(resolve,2000));
          const currentPoints=await refresh();
          if(startingPoints!==null&&currentPoints!==null&&currentPoints>=startingPoints+10){
            setMessage("Success! 10 points have been added to your balance.");
            return;
          }
        }
        setMessage("Your reward confirmation is still processing. Your balance will update shortly.");
      }else{
        setMessage("No reward was confirmed for this ad. You can try again later.");
      }
    }catch(error){
      setMessage(error instanceof Error?error.message:"The ad could not be started.");
    }finally{
      setBusy(false);
    }
  };

  return <section className="telegram-dashboard-section reward-center">
    <div className="telegram-dashboard-section-heading"><div><div className="section-kicker"><Sparkles size={12}/> REWARDS</div><h2>Your points</h2></div></div>
    <div className="reward-center-card">
      <div className="reward-points"><Gift size={20}/><strong>{points===null?"—":points}</strong><span>points</span></div>
      <p>Watch a rewarded ad and earn 10 points when Monetag confirms a qualifying view.</p>
      <button type="button" className="telegram-button reward-watch-button" onClick={watchAd} disabled={busy}>
        {busy?<RefreshCw size={16} className="reward-spin"/>:<Play size={16}/>}
        {busy?"Please wait…":"Watch ad · Earn 10 points"}
      </button>
      {message&&<small className="reward-message" role="status">{message}</small>}
    </div>
  </section>;
}
