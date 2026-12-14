"use client";

import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {ArrowLeft,ArrowUpRight,Bookmark} from "lucide-react";
import {getSupabase,type Resource} from "../../lib/supabase";
import FavoriteButton from "../../components/FavoriteButton";
import {useAuth} from "../../components/AuthProvider";

const STORAGE_KEY="massive-resources-favourites";
function readIds():string[]{try{const value=JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");return Array.isArray(value)?value.filter((id):id is string=>typeof id==="string"):[]}catch{return[]}}

export default function FavoritesPage(){
 const {user,loading:authLoading}=useAuth();
 const [resources,setResources]=useState<Resource[]>([]);
 const [savedIds,setSavedIds]=useState<string[]>([]);
 const [loading,setLoading]=useState(true);
 useEffect(()=>{
  if(authLoading)return;let alive=true;
  async function load(){
   if(user){
    const db=getSupabase();
    const {data:links,error}=await db.from("user_favorites").select("resource_id").eq("user_id",user.id);
    if(error)console.error("Could not load saved favourites:",error.message);
    const ids=(links||[]).map((item:{resource_id:string})=>item.resource_id);
    if(alive)setSavedIds(ids);
   }else{
    const sync=()=>{try{const value=JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");setSavedIds(Array.isArray(value)?value.filter((id):id is string=>typeof id==="string"):[])}catch{setSavedIds([])}};
    sync();window.addEventListener("storage",sync);window.addEventListener("massive-favourites-change",sync);
   }
   const {data,error}=await getSupabase().from("resources").select("*").eq("status","published");
   if(error)console.error("Could not load favourites:",error.message);
   if(alive){setResources((data||[]) as Resource[]);setLoading(false)}
  }
  void load();
  return()=>{alive=false;window.removeEventListener("storage",()=>{});window.removeEventListener("massive-favourites-change",()=>{})};
 },[user,authLoading]);
 const saved=useMemo(()=>savedIds.map(id=>resources.find(r=>r.id===id)).filter((r):r is Resource=>Boolean(r)),[savedIds,resources]);
 return <main className="favorites-page">
  <header className="site-header"><Link className="brand" href="/"><span className="brand-mark">MR</span><span>MASSIVE <b>RESOURCES</b></span></Link><Link className="text-link" href="/"><ArrowLeft size={16}/> Back to directory</Link></header>
  <section className="favorites-content">
   <div className="section-kicker"><Bookmark size={14}/> YOUR PERSONAL COLLECTION</div>
   <h1>Saved favourites</h1>
   <p>Keep your favourite discoveries close. Your saved list stays with your account when you sign in. Guests can save favourites on this device.</p>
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
