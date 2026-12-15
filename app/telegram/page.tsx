"use client";

import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {ArrowLeft,ArrowRight,ArrowUpRight,Bookmark,Compass,Layers3,LogIn,Sparkles,Star,UserRound} from "lucide-react";
import {getSupabase,type Resource} from "../../lib/supabase";
import RewardCenter from "../../components/RewardCenter";

type TelegramProfileData={
 telegram_id:number;username:string|null;first_name:string;last_name:string|null;
 photo_url:string|null;language_code:string|null;is_premium:boolean;created_at:string;
};
const STORAGE_KEY="massive-resources-favourites";
function readSavedIds():string[]{try{const value=JSON.parse(localStorage.getItem(STORAGE_KEY)||"[]");return Array.isArray(value)?value.filter((id):id is string=>typeof id==="string"):[]}catch{return[]}}
function writeSavedIds(ids:string[]){localStorage.setItem(STORAGE_KEY,JSON.stringify(ids));window.dispatchEvent(new Event("massive-favourites-change"))}

export default function TelegramDashboardPage(){
 const [profile,setProfile]=useState<TelegramProfileData|null>(null);
 const [resources,setResources]=useState<Resource[]>([]);
 const [savedIds,setSavedIds]=useState<string[]>([]);
 const [loading,setLoading]=useState(true);
 const [profileError,setProfileError]=useState("");
 useEffect(()=>{
  let alive=true;
  fetch("/api/telegram/me",{cache:"no-store"}).then(async response=>{
   const result=await response.json();
   if(!response.ok)throw new Error(result.error||"Could not load your Telegram profile.");
   if(alive)setProfile(result.profile||null);
  }).catch(error=>{if(alive)setProfileError(error instanceof Error?error.message:"Unable to load your profile.");});
  getSupabase().from("resources").select("id,title,slug,description,category,image_url,is_affiliate,is_featured,status,created_at,updated_at,requires_unlock").eq("status","published").order("created_at",{ascending:false}).then(({data,error})=>{
   if(!alive)return;
   if(error)console.error("Could not load dashboard resources:",error.message);
   setResources((data||[]) as Resource[]);
   setLoading(false);
  });
  let syncInProgress=false;
  const sync=()=>setSavedIds(readSavedIds());
  sync();
  fetch("/api/telegram/favourites",{cache:"no-store"}).then(async response=>{
   if(!response.ok)return null;
   return response.json();
  }).then(async result=>{
   if(!alive||!result?.authenticated||!Array.isArray(result.resourceIds))return;
   syncInProgress=true;
   const merged=Array.from(new Set([...readSavedIds(),...result.resourceIds.filter((id:unknown):id is string=>typeof id==="string")]));
   const response=await fetch("/api/telegram/favourites",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"merge",resourceIds:merged})});
   const updated=response.ok?await response.json():null;
   if(!alive)return;
   const ids=Array.isArray(updated?.resourceIds)?updated.resourceIds:merged;
   writeSavedIds(ids);
   setSavedIds(ids);
   syncInProgress=false;
  }).catch(error=>{syncInProgress=false;console.error("Could not sync dashboard favourites:",error)});
  const onChange=()=>{if(!syncInProgress)sync()};
  window.addEventListener("storage",onChange);
  window.addEventListener("massive-favourites-change",onChange);
  return()=>{alive=false;window.removeEventListener("storage",onChange);window.removeEventListener("massive-favourites-change",onChange)};
 },[]);
 const savedResources=useMemo(()=>savedIds.map(id=>resources.find(resource=>resource.id===id)).filter((resource):resource is Resource=>Boolean(resource)),[savedIds,resources]);
 const displayName=profile?[profile.first_name,profile.last_name].filter(Boolean).join(" "):"there";
 return <main className="telegram-dashboard-page">
  <header className="telegram-dashboard-header">
   <Link className="brand" href="/"><span className="brand-mark"><Layers3 size={21}/></span><span>MASSIVE <b>RESOURCES</b></span></Link>
   <Link className="telegram-dashboard-back" href="/"><ArrowLeft size={15}/> Directory</Link>
  </header>
  <section className="telegram-dashboard-hero">
   <div className="telegram-dashboard-glow"/>
   <div className="section-kicker"><Sparkles size={13}/> YOUR PERSONAL SPACE</div>
   <h1>Welcome, <span>{displayName}</span></h1>
   <p>Your MASSIVE RESOURCES dashboard. Pick up where you left off and discover something useful today.</p>
   {profile?<div className="telegram-dashboard-identity">
    {profile.photo_url?<img src={profile.photo_url} alt="" referrerPolicy="no-referrer"/>:<span className="telegram-dashboard-avatar">{profile.first_name.slice(0,1).toUpperCase()}</span>}
    <span><strong>{displayName}</strong><small>{profile.username?"@"+profile.username:"Telegram member"}</small></span>
    {profile.is_premium&&<em>TELEGRAM PREMIUM</em>}
   </div>:<div className="telegram-dashboard-notice"><UserRound size={17}/><span>{profileError||"Open this page inside the MASSIVE RESOURCES Telegram Mini App to load your profile."}</span><a href="https://t.me/Massiveresoursesbot">Open Telegram <ArrowUpRight size={14}/></a></div>}
  </section>
  <section className="telegram-dashboard-stats">
   <article><span><Bookmark size={16}/></span><strong>{savedIds.length}</strong><small>Saved favourites</small></article>
   <article><span><Compass size={16}/></span><strong>{loading?"…":resources.length+"+"}</strong><small>Fresh discoveries</small></article>
   <article><span><Star size={16}/></span><strong>{profile?.is_premium?"Premium":"Member"}</strong><small>Telegram status</small></article>
  </section>
  {profile&&<RewardCenter/>}
  <section className="telegram-dashboard-section">
   <div className="telegram-dashboard-section-heading"><div><div className="section-kicker">QUICK ACCESS</div><h2>Your shortcuts</h2></div></div>
   <div className="telegram-dashboard-shortcuts">
    <Link href="/favorites"><span><Bookmark size={19}/></span><strong>Saved favourites</strong><small>Return to resources you've saved.</small><ArrowRight size={17}/></Link>
    <Link href="/#explore"><span><Compass size={19}/></span><strong>Explore directory</strong><small>Search useful tools and websites.</small><ArrowRight size={17}/></Link>
    <Link href="/#categories"><span><Layers3 size={19}/></span><strong>Browse categories</strong><small>Discover resources by interest.</small><ArrowRight size={17}/></Link>
   </div>
  </section>
  <section className="telegram-dashboard-section">
   <div className="telegram-dashboard-section-heading"><div><div className="section-kicker">LATEST DISCOVERIES</div><h2>Recently added</h2></div><Link href="/#explore">View all <ArrowUpRight size={14}/></Link></div>
   {loading?<p className="telegram-dashboard-empty">Loading fresh discoveries…</p>:resources.length?<div className="telegram-dashboard-resource-grid">{resources.slice(0,6).map(resource=><article key={resource.id}><span>{resource.category}</span><h3>{resource.title}</h3><p>{resource.description}</p><Link href={`/resources/${resource.slug}`}>Explore resource <ArrowRight size={14}/></Link></article>)}</div>:<p className="telegram-dashboard-empty">New discoveries will appear here soon.</p>}
  </section>
  <section className="telegram-dashboard-section telegram-dashboard-saved">
   <div className="telegram-dashboard-section-heading"><div><div className="section-kicker">YOUR COLLECTION</div><h2>Saved favourites</h2></div><Link href="/favorites">View saved <ArrowUpRight size={14}/></Link></div>
   {savedResources.length?<div className="telegram-dashboard-saved-list">{savedResources.slice(0,4).map(resource=><Link key={resource.id} href={`/resources/${resource.slug}`}><span><strong>{resource.title}</strong><small>{resource.category}</small></span><ArrowUpRight size={15}/></Link>)}</div>:<p className="telegram-dashboard-empty">You haven't saved any favourites yet. Browse the directory and tap Save to build your collection.</p>}
  </section>
  <footer className="telegram-dashboard-footer">© {new Date().getFullYear()} MASSIVE RESOURCES <span>Discover. Learn. Create. Grow.</span></footer>
 </main>;
}
