import type {Metadata} from "next";
import {notFound} from "next/navigation";
import Link from "next/link";
import {ArrowLeft,ArrowUpRight,Layers3} from "lucide-react";
import {createClient} from "@supabase/supabase-js";
import ResourceDetailImage from "./ResourceDetailImage";

export const dynamic="force-dynamic";

type PageProps={params:{slug:string}};

async function getPublishedResource(slug:string){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)return null;
 const db=createClient(url,key);
 const {data}=await db.from("resources").select("*").eq("slug",slug).eq("status","published").maybeSingle();
 return data;
}

export async function generateMetadata({params}:PageProps):Promise<Metadata>{
 const r=await getPublishedResource(params.slug);
 if(!r)return {title:"Resource not found",robots:{index:false,follow:false}};
 const canonical=`/resources/${r.slug}`;
 const image=r.image_url||undefined;
 return {
  title:r.title,
  description:r.description||`Discover ${r.title} on MASSIVE RESOURCES.`,
  alternates:{canonical},
  openGraph:{
   type:"website",
   title:r.title,
   description:r.description||`Discover ${r.title} on MASSIVE RESOURCES.`,
   url:canonical,
   siteName:"MASSIVE RESOURCES",
   ...(image?{images:[{url:image,alt:`${r.title} preview`}]}:{})
  },
  twitter:{
   card:image?"summary_large_image":"summary",
   title:r.title,
   description:r.description||`Discover ${r.title} on MASSIVE RESOURCES.`,
   ...(image?{images:[image]}:{})
  }
 };
}

export default async function ResourcePage({params}:PageProps){
 const r=await getPublishedResource(params.slug);
 if(!r)notFound();

 let fallbackImage="";
 try{
  fallbackImage=`https://www.google.com/s2/favicons?domain=${new URL(r.official_url).hostname}&sz=256`;
 }catch{}
 const imageSrc=r.image_url||fallbackImage;
 const pageUrl=`https://massive-resources.vercel.app/resources/${r.slug}`;
 const category=String(r.category||"").toLowerCase();
 const entityType=category==="ai tools"||category==="online tools"||category==="design"||category==="productivity"||category==="download tools"
  ?"SoftwareApplication"
  :category==="proxy & vpn"||category==="sms & phone verification"||category==="web hosting"||category==="digital opportunities"
   ?"Service"
   :"Thing";
 const mainEntity:Record<string,unknown>={
  "@type":entityType,
  name:r.title,
  description:r.description||undefined,
  url:r.official_url,
  sameAs:r.official_url
 };
 if(entityType==="SoftwareApplication")mainEntity.applicationCategory=r.category;
 if(entityType==="Service")mainEntity.serviceType=r.category;
 const structuredData={
  "@context":"https://schema.org",
  "@type":"WebPage",
  name:r.title,
  description:r.description||`Discover ${r.title} on MASSIVE RESOURCES.`,
  url:pageUrl,
  isPartOf:{
   "@type":"WebSite",
   name:"MASSIVE RESOURCES",
   url:"https://massive-resources.vercel.app"
  },
  mainEntity
 };

 return (
  <main className="detail-page">
   <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structuredData).replace(/</g,"\\u003c")}}/>
   <header className="site-header">
    <Link className="brand" href="/">
     <span className="brand-mark"><Layers3 size={22}/></span>
     <span>MASSIVE <b>RESOURCES</b></span>
    </Link>
    <Link className="text-link" href="/"><ArrowLeft size={16}/> Back to directory</Link>
   </header>
   <article className="detail-card">
    <span className="resource-category">{r.category}</span>
    <h1>{r.title}</h1>
    <p>{r.description}</p>
    {imageSrc&&<ResourceDetailImage src={imageSrc} fallbackSrc={fallbackImage} alt={`${r.title} logo or preview`}/>}
    <a className="telegram-button" href={`/go/${r.slug}`}>Visit website <ArrowUpRight size={17}/></a>
    <p className="affiliate-disclosure">Some links on MASSIVE RESOURCES are affiliate links. We may earn a commission if you make a purchase through them, at no extra cost to you.</p>
   </article>
  </main>
 );
}
