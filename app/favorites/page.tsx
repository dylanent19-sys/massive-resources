"use client";

import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {ArrowLeft,ArrowUpRight,Bookmark} from "lucide-react";
import {getSupabase,type Resource} from "../../lib/supabase";
import FavoriteButton from "../../components/FavoriteButton";

const STORAGE_KEY="massive-resources-favourites";
function readIds():string[]{try{const value=JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");return Array.isArray(value)?value.filter((id):id is string=>typeof id==="string"):[]}catch{return[]}}
function writeIds(ids:string[]){localStorage.setItem(STORAGE_KEY,JSON.stringify(ids));window.dispatchEvent(new Event("massive-favourites-change"))}

export default function FavoritesPage(){
 const [resources,setResources]=useState<Resource[]>([]);
 const [savedIds,setSavedIds]=useState<string[]>([]);
 const [loading,setLoading]=useState(true);
 useEffect(()=>{
  let alive=true;
  const sync=()=>setSavedIds(readIds());
  sync();
  window.addEventListener("storage",sync);
  window.addEventListener("massive-favourites-change",sync);
  getSupabase().from("resources").select("id,title,slug,description,category,image_url,is_affiliate,is_featured,status,created_at,updated_at,requires_unlock").eq("status","published").then(({data,error})=>{
   if(error)console.error("Could not load favourites:",error.message);
   if(alive){setResources((data||[]) as Resource[]);setLoading(false);}
  });
  fetch("/api/telegram/favourites",{cache:"no-store"}).then(response=>response.ok?response.json():null).then(async result=>{
   if(!alive||!result?.authenticated||!Array.isArray(result.resourceIds))return;
   const merged=Array.from(new Set([...readIds(),...result.resourceIds.filter((id:unknown):id is string=>typeof id==="string")]));
   const response=await fetch("/api/telegram/favourites",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"merge",resourceIds:merged})});
   const updated=response.ok?await response.json():null;
   if(!alive)return;
   const ids=Array.isArray(updated?.resourceIds)?updated.resourceIds:merged;
   writeIds(ids);
   setSavedIds(ids);
  }).catch(error=>console.error("Could not sync saved Telegram favourites:",error));
  return()=>{alive=false;window.removeEventListener("storage",sync);window.removeEventListener("massive-favourites-change",sync)};
 },[]);
 const saved=useMemo(()=>savedIds.map(id=>resources.find(r=>r.id===id)).filter((r):r is Resource=>Boolean(r)),[savedIds,resources]);
 return <main className="favorites-page">
  <header className="site-header"><Link className="brand" href="/"><span className="brand-mark">MR</span><span>MASSIVE <b>RESOURCES</b></span></Link><Link className="text-link" href="/"><ArrowLeft size={16}/> Back to directory</Link></header>
  <section className="favorites-content">
   <div className="section-kicker"><Bookmark size={14}/> YOUR PERSONAL COLLECTION</div>
   <h1>Saved favourites</h1>
   <p>Your saved discoveries stay with you on this device and sync to your Telegram account when you use the Mini App.</p>
   <div className="favorites-count">{saved.length} {saved.length===1?"saved resource":"saved resources"}</div>
   {loading?<p className="favorites-empty">Loading your saved resources…</p>:saved.length?<div className="resource-grid">{saved.map(r=><article className="resource-card" key={r.id}>
    <div className="resource-card-top"><span className="resource-category">{r.category}</span><FavoriteButton resourceId={r.id}/></div>
    <h3>{r.title}</h3><p>{r.description}</p>
    <div className="resource-card-bottom"><span className="resource-label">{r.is_affiliate?"Partner resource":"Useful resource"}</span><Link href={`/resources/${r.slug}`}>More details <ArrowUpRight size={15}/></Link></div>
   </article>)}</div>:<div className="favorites-empty"><Bookmark size={30}/><h2>No favourites saved yet</h2><p>Browse the directory and tap Save on any resource you want to keep.</p><Link href="/#explore">Explore resources <ArrowUpRight size={15}/></Link></div>}
  </section>
  <footer className="detail-footer"><Link href="/">Explore all resources <ArrowUpRight size={14}/></Link><span>© {new Date().getFullYear()} MASSIVE RESOURCES</span></footer>
 </main>;
}
