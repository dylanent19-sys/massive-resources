"use client";
import {useEffect,useState} from "react";
import {Bookmark} from "lucide-react";
import {getSupabase} from "../lib/supabase";
import {useAuth} from "./AuthProvider";
const STORAGE_KEY="massive-resources-favourites";
function readIds():string[]{try{const value=JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");return Array.isArray(value)?value.filter((id):id is string=>typeof id==="string"):[]}catch{return[]}}
export default function FavoriteButton({resourceId}:{resourceId:string}){
 const {user,loading}=useAuth();const [saved,setSaved]=useState(false),[busy,setBusy]=useState(false);
 useEffect(()=>{
  if(loading)return;let alive=true;
  async function sync(){
   if(user){
    const db=getSupabase();const guestIds=readIds();
    if(guestIds.length){const rows=guestIds.map(id=>({user_id:user.id,resource_id:id}));const {error}=await db.from("user_favorites").upsert(rows,{onConflict:"user_id,resource_id",ignoreDuplicates:true});if(error)console.error("Could not sync guest favourites:",error.message);else{localStorage.removeItem(STORAGE_KEY);window.dispatchEvent(new Event("massive-favourites-change"))}}
    const {data,error}=await db.from("user_favorites").select("resource_id").eq("user_id",user.id).eq("resource_id",resourceId).maybeSingle();
    if(alive){if(error)console.error(error.message);setSaved(Boolean(data))}
   }else if(alive)setSaved(readIds().includes(resourceId));
  }
  void sync();
  const onChange=()=>{if(!user)setSaved(readIds().includes(resourceId))};
  window.addEventListener("massive-favourites-change",onChange);
  window.addEventListener("storage",onChange);
  return()=>{alive=false;window.removeEventListener("massive-favourites-change",onChange);window.removeEventListener("storage",onChange)};
 },[resourceId,user,loading]);
 async function toggle(){
  if(busy)return;setBusy(true);
  if(user){
   const db=getSupabase();
   const result=saved?await db.from("user_favorites").delete().eq("user_id",user.id).eq("resource_id",resourceId):await db.from("user_favorites").upsert({user_id:user.id,resource_id:resourceId},{onConflict:"user_id,resource_id",ignoreDuplicates:true});
   if(result.error)console.error("Could not update favourite:",result.error.message);else{setSaved(!saved);window.dispatchEvent(new Event("massive-favourites-change"));}
  }else{
   const ids=readIds();const next=ids.includes(resourceId)?ids.filter(id=>id!==resourceId):[...ids,resourceId];
   localStorage.setItem(STORAGE_KEY,JSON.stringify(next));setSaved(next.includes(resourceId));window.dispatchEvent(new Event("massive-favourites-change"));
  }
  setBusy(false);
 }
 return <button type="button" className={saved?"favorite-button saved":"favorite-button"} onClick={()=>void toggle()} disabled={busy||loading} aria-pressed={saved} aria-label={saved?"Remove from favourites":"Save to favourites"} title={saved?"Remove from favourites":"Save to favourites"}><Bookmark size={15} fill={saved?"currentColor":"none"}/><span>{saved?"Saved":"Save"}</span></button>;
}
