"use client";

import {useEffect,useState} from "react";
import {Bookmark} from "lucide-react";

const STORAGE_KEY="massive-resources-favourites";
function readIds():string[]{try{const value=JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");return Array.isArray(value)?value.filter((id):id is string=>typeof id==="string"):[]}catch{return[]}}
function saveIds(ids:string[]){localStorage.setItem(STORAGE_KEY,JSON.stringify(ids));window.dispatchEvent(new Event("massive-favourites-change"))}

export default function FavoriteButton({resourceId}:{resourceId:string}){
 const [saved,setSaved]=useState(false);
 const [telegramAccount,setTelegramAccount]=useState(false);
 useEffect(()=>{
  let alive=true;
  const sync=()=>setSaved(readIds().includes(resourceId));
  sync();
  window.addEventListener("storage",sync);
  window.addEventListener("massive-favourites-change",sync);
  fetch("/api/telegram/favourites",{cache:"no-store"}).then(response=>response.ok?response.json():null).then(async result=>{
   if(!alive||!result?.authenticated||!Array.isArray(result.resourceIds))return;
   setTelegramAccount(true);
   const merged=Array.from(new Set([...readIds(),...result.resourceIds.filter((id:unknown):id is string=>typeof id==="string")]));
   const response=await fetch("/api/telegram/favourites",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"merge",resourceIds:merged})});
   const updated=response.ok?await response.json():null;
   if(!alive)return;
   const ids=Array.isArray(updated?.resourceIds)?updated.resourceIds:merged;
   saveIds(ids);
   setSaved(ids.includes(resourceId));
  }).catch(error=>console.error("Could not sync Telegram favourites:",error));
  return()=>{alive=false;window.removeEventListener("storage",sync);window.removeEventListener("massive-favourites-change",sync)};
 },[resourceId]);
 function toggle(){
  const ids=readIds();
  const next=ids.includes(resourceId)?ids.filter(id=>id!==resourceId):[...ids,resourceId];
  saveIds(next);
  setSaved(next.includes(resourceId));
  if(telegramAccount){
   fetch("/api/telegram/favourites",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"set",resourceId,saved:next.includes(resourceId)})}).then(async response=>{
    if(!response.ok)throw new Error("Telegram favourite sync failed.");
    const result=await response.json();
    if(Array.isArray(result.resourceIds)){
     saveIds(result.resourceIds);
     setSaved(result.resourceIds.includes(resourceId));
    }
   }).catch(error=>console.error(error));
  }
 }
 return <button type="button" className={saved?"favorite-button saved":"favorite-button"} onClick={toggle} aria-pressed={saved} aria-label={saved?"Remove from favourites":"Save to favourites"} title={saved?"Remove from favourites":"Save to favourites"}><Bookmark size={15} fill={saved?"currentColor":"none"}/><span>{saved?"Saved":"Save"}</span></button>;
}
