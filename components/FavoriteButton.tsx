"use client";

import {useEffect,useState} from "react";
import {Bookmark} from "lucide-react";

const STORAGE_KEY="massive-resources-favourites";
function readIds():string[]{try{const value=JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");return Array.isArray(value)?value.filter((id):id is string=>typeof id==="string"):[]}catch{return[]}}

export default function FavoriteButton({resourceId}:{resourceId:string}){
 const [saved,setSaved]=useState(false);
 useEffect(()=>{
  const sync=()=>setSaved(readIds().includes(resourceId));
  sync();
  window.addEventListener("storage",sync);
  window.addEventListener("massive-favourites-change",sync);
  return()=>{window.removeEventListener("storage",sync);window.removeEventListener("massive-favourites-change",sync)};
 },[resourceId]);
 function toggle(){
  const ids=readIds();
  const next=ids.includes(resourceId)?ids.filter(id=>id!==resourceId):[...ids,resourceId];
  localStorage.setItem(STORAGE_KEY,JSON.stringify(next));
  setSaved(next.includes(resourceId));
  window.dispatchEvent(new Event("massive-favourites-change"));
 }
 return <button type="button" className={saved?"favorite-button saved":"favorite-button"} onClick={toggle} aria-pressed={saved} aria-label={saved?"Remove from favourites":"Save to favourites"} title={saved?"Remove from favourites":"Save to favourites"}><Bookmark size={15} fill={saved?"currentColor":"none"}/><span>{saved?"Saved":"Save"}</span></button>;
}
