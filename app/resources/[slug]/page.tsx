import type {Metadata} from "next";
import {notFound} from "next/navigation";
import Link from "next/link";
import {ArrowLeft,ArrowUpRight,Layers3,Sparkles} from "lucide-react";
import {getSupabaseAdmin} from "../../../lib/supabase-admin";
import ResourceDetailImage from "./ResourceDetailImage";
import FavoriteButton from "../../../components/FavoriteButton";
import ResourceUnlock from "../../../components/ResourceUnlock";

export const dynamic="force-dynamic";

type PageProps={params:{slug:string}};
const relatedCategoryMap:Record<string,string[]>={
 "AI Tools":["Productivity","Online Tools","Design"],
 "Online Tools":["AI Tools","Productivity","Research"],
 "Design":["AI Tools","Online Tools","Productivity"],
 "Productivity":["AI Tools","Online Tools","Research"],
 "Research":["AI Tools","Online Tools","Digital Opportunities"],
 "Digital Opportunities":["AI Tools","Online Tools","Productivity"],
 "Proxy & VPN":["Privacy & Multi-Account","SMS & Phone Verification","Web Hosting"],
 "SMS & Phone Verification":["Privacy & Multi-Account","Proxy & VPN","Online Tools"],
 "Web Hosting":["Online Tools","Privacy & Multi-Account","Digital Opportunities"],
 "Privacy & Multi-Account":["Proxy & VPN","SMS & Phone Verification","Online Tools"],
 "Download Tools":["Online Tools","Design","Productivity"]
};
type RelatedResource={id:string;title:string;slug:string;description:string;category:string;image_url:string|null};

function getDatabase(){
 try{return getSupabaseAdmin()}catch{return null}
}

async function getPublishedResource(slug:string){
 const db=getDatabase();
 if(!db)return null;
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

 const db=getDatabase();
 let relatedResources:RelatedResource[]=[];
 let discoverResources:RelatedResource[]=[];
 if(db&&r.category){
  const {data}=await db.from("resources")
   .select("id,title,slug,description,category,image_url")
   .eq("status","published")
   .eq("category",r.category)
   .neq("slug",r.slug)
   .order("is_featured",{ascending:false})
   .order("created_at",{ascending:false})
   .limit(3);
  relatedResources=(data||[]) as RelatedResource[];
  const relatedCategories=relatedCategoryMap[r.category]||[];
  if(relatedCategories.length){
   const {data:discoverData}=await db.from("resources")
    .select("id,title,slug,description,category,image_url")
    .eq("status","published")
    .in("category",relatedCategories)
    .neq("slug",r.slug)
    .order("is_featured",{ascending:false})
    .order("created_at",{ascending:false})
    .limit(12);
   const seen=new Set(relatedResources.map(item=>item.id));
   discoverResources=((discoverData||[]) as RelatedResource[])
    .filter(item=>!seen.has(item.id))
    .slice(0,3);
  }
 }

 let fallbackImage="";
 try{
  fallbackImage=`https://www.google.com/s2/favicons?domain=${new URL(r.official_url).hostname}&sz=256`;
 }catch{}
 const imageSrc=r.image_url||`/api/resources/${encodeURIComponent(r.slug)}/logo?provider=duckduckgo`;
 const detailFallbackImage=`/api/resources/${encodeURIComponent(r.slug)}/logo?provider=google`;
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
  ...(r.requires_unlock===true?{}:{url:r.official_url,sameAs:r.official_url})
 };
 if(entityType==="SoftwareApplication")mainEntity.applicationCategory=r.category;
 if(entityType==="Service")mainEntity.serviceType=r.category;
 const structuredData={
  "@context":"https://schema.org",
  "@type":"WebPage",
  name:r.title,
  description:r.description||`Discover ${r.title} on MASSIVE RESOURCES.`,
  url:pageUrl,
  breadcrumb:{
   "@type":"BreadcrumbList",
   itemListElement:[
    {"@type":"ListItem",position:1,name:"Home",item:"https://massive-resources.vercel.app/"},
    {"@type":"ListItem",position:2,name:r.category,item:"https://massive-resources.vercel.app/#categories"},
    {"@type":"ListItem",position:3,name:r.title,item:pageUrl}
   ]
  },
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
   <nav className="detail-breadcrumb" aria-label="Breadcrumb">
    <Link href="/">Home</Link><span>/</span><Link href="/#categories">{r.category}</Link><span>/</span><span aria-current="page">{r.title}</span>
   </nav>
   <article className="detail-card">
    <Link className="detail-back-card" href="/"><ArrowLeft size={17}/> Back to Main Dashboard</Link>
    <div className="detail-eyebrow"><Sparkles size={14}/> RESOURCE SPOTLIGHT</div>
    <div className="detail-category-row"><span className="resource-category">{r.category}</span><FavoriteButton resourceId={r.id}/></div>
    <h1>{r.title}</h1>
    <p className="detail-intro">{r.description||`Explore ${r.title}, listed in the ${r.category} collection at MASSIVE RESOURCES.`}</p>
    {imageSrc&&<ResourceDetailImage src={imageSrc} fallbackSrc={detailFallbackImage} alt={`${r.title} logo or preview`} fallbackText={r.title.slice(0,1).toUpperCase()}/>}
    <section className="detail-overview" aria-labelledby="overview-heading">
     <h2 id="overview-heading">About {r.title}</h2>
     <p>{r.description||`This resource is included in our ${r.category} directory to help visitors discover useful websites and online services.`}</p>
     <div className="detail-facts">
      <div><span>Directory category</span><strong>{r.category}</strong></div>
      <div><span>Listing</span><strong>{r.is_affiliate?"Partner resource":"Curated resource"}</strong></div>
     </div>
    </section>
    {r.requires_unlock===true?<ResourceUnlock resourceId={String(r.id)} visitUrl={`/go/${r.slug}`}/>:<><a className="telegram-button" href={`/go/${r.slug}`} rel={r.is_affiliate?"nofollow sponsored":"nofollow"}>Visit website <ArrowUpRight size={17}/></a><p className="detail-visit-note">You'll be taken to the resource's website. Some listings may use an affiliate link.</p></>}
    <p className="affiliate-disclosure">Some links on MASSIVE RESOURCES are affiliate links. We may earn a commission if you make a purchase through them, at no extra cost to you.</p>
   </article>
   {relatedResources.length>0&&<section className="related-section" aria-labelledby="related-heading">
    <div className="related-heading"><div className="section-kicker">KEEP EXPLORING</div><h2 id="related-heading">More in {r.category}</h2><p>Discover other resources from the same category.</p></div>
    <div className="related-grid">
     {relatedResources.map(item=><article className="related-card" key={item.id}>
      <span className="resource-category">{item.category}</span>
      <h3><Link href={`/resources/${item.slug}`}>{item.title}</Link></h3>
      <p>{item.description}</p>
      <Link className="related-link" href={`/resources/${item.slug}`}>View resource <ArrowUpRight size={15}/></Link>
     </article>)}
    </div>
   </section>}
   {discoverResources.length>0&&<section className="related-section" aria-labelledby="discover-heading">
    <div className="related-heading"><div className="section-kicker">DISCOVER SOMETHING NEW</div><h2 id="discover-heading">Explore beyond {r.category}</h2><p>Handpicked discoveries from related categories.</p></div>
    <div className="related-grid">
     {discoverResources.map(item=><article className="related-card" key={item.id}>
      <span className="resource-category">{item.category}</span>
      <h3><Link href={`/resources/${item.slug}`}>{item.title}</Link></h3>
      <p>{item.description}</p>
      <Link className="related-link" href={`/resources/${item.slug}`}>Explore resource <ArrowUpRight size={15}/></Link>
     </article>)}
    </div>
   </section>}
   <footer className="detail-footer"><Link href="/">Explore all resources <ArrowUpRight size={14}/></Link><span>© {new Date().getFullYear()} MASSIVE RESOURCES</span></footer>
  </main>
 );
}
