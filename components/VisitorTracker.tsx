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
    const trackVisitor=async()=>{
      try{
        const visitorId=getId("mr_visitor_id",window.localStorage);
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
        const db=getSupabase();
        const {error}=await db.from("visitor_events").insert({
          visitor_id:visitorId,
          session_id:sessionId,
          path:pathname.slice(0,500),
          source
        });
        if(error) console.error("Visitor tracking insert failed:",error.message,error.code);
      }catch(error){
        console.error("Visitor tracking request failed:",error);
      }
    };
    void trackVisitor();
  },[pathname]);
  return null;
}
