"use client";

import {useEffect} from "react";
import {usePathname} from "next/navigation";
import {getSupabase} from "../lib/supabase";

function getId(key:string,store:Storage){
  let value=store.getItem(key);
  if(!value){
    value=crypto.randomUUID();
    store.setItem(key,value);
  }
  return value;
}

export default function VisitorTracker(){
  const pathname=usePathname();
  useEffect(()=>{
    if(!pathname||pathname.startsWith("/admin")||pathname.startsWith("/api"))return;
    const visitorId=getId("mr_visitor_id",window.localStorage);
    const updatePresence=async()=>{
      try{
        const {error}=await getSupabase().from("visitor_presence").upsert({visitor_id:visitorId,last_seen:new Date().toISOString(),path:pathname.slice(0,500)},{onConflict:"visitor_id"});
        if(error)console.error("Live presence update failed:",error.message);
      }catch(error){console.error("Live presence request failed:",error);}
    };
    const trackVisitor=async()=>{
      try{
        const sessionId=getId("mr_session_id",window.sessionStorage);
        let source="Direct";
        if(document.referrer){
          try{
            const referrer=new URL(document.referrer);
            source=referrer.hostname===window.location.hostname?"Internal":referrer.hostname.slice(0,200);
          }catch{
            source="Direct";
          }
        }
        const response=await fetch("/api/visitor",{
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify({visitor_id:visitorId,session_id:sessionId,path:pathname.slice(0,500),source})
        });
        if(!response.ok){
          const result=await response.json().catch(()=>({}));
          console.error("Visitor tracking failed:",result.error||response.statusText);
        }
      }catch(error){
        console.error("Visitor tracking request failed:",error);
      }
    };
    void trackVisitor();
    void updatePresence();
    const presenceInterval=window.setInterval(()=>void updatePresence(),30000);
    return ()=>window.clearInterval(presenceInterval);
  },[pathname]);
  return null;
}
