import {notFound} from "next/navigation";
import Link from "next/link";
import {ArrowLeft,ArrowUpRight,Layers3} from "lucide-react";
import {createClient} from "@supabase/supabase-js";
export const dynamic="force-dynamic";
export default async function ResourcePage({params}:{params:{slug:string}}){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;if(!url||!key)notFound();
 const db=createClient(url,key);const {data:r}=await db.from("resources").select("*").eq("slug",params.slug).eq("status","published").maybeSingle();if(!r)notFound();
 let fallbackImage="";try{fallbackImage=`https://www.google.com/s2/favicons?domain=${new URL(r.official_url).hostname}&sz=256`}catch{}
 const imageSrc=r.image_url||fallbackImage;
 return <main className="detail-page"><header className="site-header"><Link className="brand" href="/"><span className="brand-mark"><Layers3 size={22}/></span><span>MASSIVE <b>RESOURCES</b></span></Link><Link className="text-link" href="/"><ArrowLeft size={16}/> Back to directory</Link></header><article className="detail-card"><span className="resource-category">{r.category}</span><h1>{r.title}</h1><p>{r.description}</p>{imageSrc&&<div className="detail-image-wrap"><img className="detail-image" src={imageSrc} alt={`${r.title} logo or preview`} onError={e=>{const img=e.currentTarget;if(r.image_url&&fallbackImage&&img.src!==fallbackImage){img.src=fallbackImage}else{img.style.display="none"}}}/></div>}<a className="telegram-button" href={`/go/${r.slug}`}>Visit website <ArrowUpRight size={17}/></a><p className="affiliate-disclosure">Some links on MASSIVE RESOURCES are affiliate links. We may earn a commission if you make a purchase through them, at no extra cost to you.</p></article></main>
}
