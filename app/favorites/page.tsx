"use client";

import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {ArrowLeft,ArrowUpRight,Bookmark} from "lucide-react";
import {getSupabase,type Resource} from "../../lib/supabase";
import FavoriteButton from "../../components/FavoriteButton";

const STORAGE_KEY="massive-resources-favourites";
function readIds():string[]{try{const value=JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");return Array.isArray(value)?value.filter((id):id is string=>typeof id==="string"):[]}catch{return[]}}

export default function FavoritesPage(){
 const [resources,setResources]=useState<Resource[]>([]);
 const [savedIds,setSavedIds]=useState<string[]>([]);
 const [loading,setLoading]=useState(true);
 useEffect(()=>{
  const sync=()=>setSavedIds(readIds());
  sync();
  window.addEventListener("storage",sync);
  window.addEventListener("massive-favourites-change",sync);
  getSupabase().from("resources").select("*").eq("status","published").then(({data,error})=>{
   if(error)console.error("Could not load favourites:",error.message);
   setResources((data||[]) as Resource[]);
   setLoading(false);
  });
  return()=>{window.removeEventListener("storage",sync);window.removeEventListener("massive-favourites-change",sync)};
 },[]);
 const saved=useMemo(()=>savedIds.map(id=>resources.find(r=>r.id===id)).filter((r):r is Resource=>Boolean(r)),[savedIds,resources]);
 return <main className="favorites-page">
  <header className="site-header"><Link className="brand" href="/"><span className="brand-mark">MR</span><span>MASSIVE <b>RESOURCES</b></span></Link><Link className="text-link" href="/"><ArrowLeft size={16}/> Back to directory</Link></header>
  <section className="favorites-content">
   <div className="section-kicker"><Bookmark size={14}/> YOUR PERSONAL COLLECTION</div>
   <h1>Saved favourites</h1>
   <p>Keep your favourite discoveries close. Your saved list is stored on this device.</p>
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
