import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {ArrowLeft,ArrowRight,ArrowUpRight,Layers3} from "lucide-react";
import {createClient} from "@supabase/supabase-js";

const siteUrl="https://massive-resources.vercel.app";
const categories=[
 {name:"AI Tools",slug:"ai-tools",description:"Explore artificial intelligence tools for writing, research, productivity, creativity, automation and getting more done online."},
 {name:"Online Tools",slug:"online-tools",description:"Discover practical online tools for everyday tasks, file work, calculations, conversions and useful web-based workflows."},
 {name:"Design",slug:"design",description:"Find design resources for creating graphics, editing images, building visual content and bringing creative ideas to life."},
 {name:"Productivity",slug:"productivity",description:"Explore productivity resources that help you organise work, manage projects, save time and build better workflows."},
 {name:"Research",slug:"research",description:"Discover research websites and resources for finding information, exploring topics and supporting informed decisions."},
 {name:"Digital Opportunities",slug:"digital-opportunities",description:"Explore digital platforms, online work resources and opportunities to build skills, reach customers and work online."},
 {name:"Proxy & VPN",slug:"proxy-vpn",description:"Browse proxy and VPN providers and related services for privacy, connectivity and network access."},
 {name:"SMS & Phone Verification",slug:"sms-phone-verification",description:"Find online SMS and phone verification services for supported account and number-verification workflows."},
 {name:"Web Hosting",slug:"web-hosting",description:"Discover web hosting providers and services for publishing websites, applications and online projects."},
 {name:"Privacy & Multi-Account",slug:"privacy-multi-account",description:"Explore privacy tools, browser profiles and multi-account resources for managing separate online workflows."},
 {name:"Download Tools",slug:"download-tools",description:"Find download utilities and resources for managing supported files, media and online content."}
];

type Resource={id:string;title:string;slug:string;description:string;category:string;is_featured:boolean;is_affiliate:boolean};
function getDatabase(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key)return null;
 return createClient(url,key);
}
function getCategory(slug:string){return categories.find(item=>item.slug===slug);}

const categoryFaqs:Record<string,{question:string;answer:string}[]>={
 "ai-tools":[{question:"What can I find in AI Tools?",answer:"Explore AI resources for writing, research, design, productivity and automation. Check each listing for its features and current pricing."},{question:"Are all AI tools free?",answer:"No. Listings may be free, freemium or paid. Review the provider's website before signing up."}],
 "online-tools":[{question:"What are online tools?",answer:"They are web-based services for everyday tasks, such as file handling, calculations and conversions."},{question:"Do I need to install them?",answer:"Many work in a browser. Check each provider's website for device and account requirements."}],
 "design":[{question:"What design resources are listed?",answer:"Find services for graphics, image editing and visual content creation."},{question:"Can beginners use these tools?",answer:"Some are beginner-friendly, while others offer advanced features. Review the provider's tutorials and plan details."}],
 "productivity":[{question:"What can productivity tools help with?",answer:"They can support planning, task management, collaboration and more organised workflows."},{question:"Are productivity tools free?",answer:"Some offer free plans. Others require a subscription or charge for selected features."}],
 "research":[{question:"What research resources can I explore?",answer:"Discover websites that help you find information, explore subjects and support your research."},{question:"Should I verify information I find?",answer:"Yes. Check important claims against reliable sources and review the original publication."}],
 "digital-opportunities":[{question:"What are digital opportunities?",answer:"These are online platforms and resources for skills, services, work and digital projects."},{question:"Are opportunities guaranteed to earn money?",answer:"No. Results vary. Review eligibility, fees and terms carefully before participating."}],
 "proxy-vpn":[{question:"What is the difference between a proxy and a VPN?",answer:"Both can route internet traffic, but they work differently. A VPN typically encrypts traffic between your device and the VPN service."},{question:"What should I check before choosing a provider?",answer:"Review its privacy policy, security practices, supported locations, pricing and acceptable-use rules."}],
 "sms-phone-verification":[{question:"What are SMS verification services?",answer:"They provide phone-number or SMS features for supported verification workflows."},{question:"Can every website accept these numbers?",answer:"No. Services may be blocked or unsupported by some platforms. Check the provider's terms and the platform's rules."}],
 "web-hosting":[{question:"What is web hosting?",answer:"Web hosting provides the infrastructure needed to make a website or application available online."},{question:"What should I compare when choosing hosting?",answer:"Compare pricing, renewal rates, storage, performance, backups, support and the provider's terms."}],
 "privacy-multi-account":[{question:"What are browser profiles used for?",answer:"Separate profiles can keep browsing sessions, settings and workspaces organised."},{question:"How can I assess a privacy tool?",answer:"Read its privacy policy, data-retention terms and security documentation. Use services in line with applicable platform rules."}],
 "download-tools":[{question:"What download tools are listed?",answer:"Explore utilities for supported files and online content. Features vary by provider."},{question:"Is every download permitted?",answer:"No. Only download content you have permission to access, and follow copyright law and each site's terms."}]
};
async function getResources(categoryName:string):Promise<Resource[]>{
 const db=getDatabase();
 if(!db)return [];
 const {data,error}=await db.from("resources").select("id,title,slug,description,category,is_featured,is_affiliate").eq("status","published").eq("category",categoryName).order("is_featured",{ascending:false}).order("created_at",{ascending:false});
 if(error){console.error("Category resources query failed:",error.message);return [];}
 return (data||[]) as Resource[];
}
type PageProps={params:{slug:string}};
export async function generateMetadata({params}:PageProps):Promise<Metadata>{
 const category=getCategory(params.slug);
 if(!category)return {title:"Category not found",robots:{index:false,follow:false}};
 const canonical=`/categories/${category.slug}`;
 return {
  title:`${category.name} Resources and Websites`,
  description:category.description,
  alternates:{canonical},
  openGraph:{type:"website",title:`${category.name} Resources | MASSIVE RESOURCES`,description:category.description,url:canonical,siteName:"MASSIVE RESOURCES"},
  twitter:{card:"summary",title:`${category.name} Resources | MASSIVE RESOURCES`,description:category.description}
 };
}
export default async function CategoryPage({params}:PageProps){
 const category=getCategory(params.slug);
 if(!category)notFound();
 const resources=await getResources(category.name);
 const featuredResources=resources.filter(resource=>resource.is_featured).slice(0,3);
 const featuredIds=new Set(featuredResources.map(resource=>resource.id));
 const regularResources=resources.filter(resource=>!featuredIds.has(resource.id));
 const otherCategories=categories.filter(item=>item.slug!==category.slug);
 const pageUrl=`${siteUrl}/categories/${category.slug}`;
 const structuredData={
  "@context":"https://schema.org",
  "@type":"CollectionPage",
  name:`${category.name} Resources and Websites`,
  description:category.description,
  url:pageUrl,
  isPartOf:{"@type":"WebSite",name:"MASSIVE RESOURCES",url:siteUrl},
  breadcrumb:{"@type":"BreadcrumbList",itemListElement:[
   {"@type":"ListItem",position:1,name:"Home",item:siteUrl},
   {"@type":"ListItem",position:2,name:"Categories",item:`${siteUrl}/#categories`},
   {"@type":"ListItem",position:3,name:category.name,item:pageUrl}
  ]},
  mainEntity:{"@type":"ItemList",numberOfItems:resources.length,itemListElement:resources.map((resource,index)=>({
   "@type":"ListItem",position:index+1,url:`${siteUrl}/resources/${resource.slug}`,name:resource.title
  }))}
 };
 return <main className="category-page">
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structuredData).replace(/</g,"\\u003c")}}/>
  <header className="site-header">
   <Link className="brand" href="/"><span className="brand-mark"><Layers3 size={22}/></span><span>MASSIVE <b>RESOURCES</b></span></Link>
   <Link className="text-link" href="/"><ArrowLeft size={16}/> Back to directory</Link>
  </header>
  <nav className="category-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/#categories">Categories</Link><span>/</span><span aria-current="page">{category.name}</span></nav>
  <section className="category-hero">
   <div className="section-kicker">BROWSE THE DIRECTORY</div>
   <h1>{category.name} Resources</h1>
   <p>{category.description}</p>
   <div className="category-page-stats"><strong>{resources.length}</strong><span>published {resources.length===1?"resource":"resources"} in this category</span></div>
  </section>
  {featuredResources.length>0&&<section className="category-featured-section" aria-labelledby="category-featured-heading">
   <div className="section-kicker">HANDPICKED FOR YOU</div>
   <div className="category-featured-heading"><div><h2 id="category-featured-heading">Featured {category.name} Resources</h2><p>Standout picks worth exploring first.</p></div><span className="category-featured-count">{featuredResources.length} highlighted</span></div>
   <div className="category-resource-grid">{featuredResources.map(resource=><article className="category-resource-card category-featured-card" key={resource.id}>
    <div className="category-resource-meta"><span>{resource.category}</span><span className="category-featured">FEATURED</span></div>
    <h3><Link href={"/resources/"+resource.slug}>{resource.title}</Link></h3>
    <p>{resource.description}</p>
    <Link className="category-resource-link" href={"/resources/"+resource.slug}>Explore featured resource <ArrowUpRight size={15}/></Link>
   </article>)}</div>
  </section>}
  <section className="category-results" aria-labelledby="category-results-heading">
   <div className="category-results-heading"><div><div className="section-kicker">CURATED DISCOVERIES</div><h2 id="category-results-heading">More {category.name} Resources</h2><p>Browse the full collection and open any listing for details.</p></div><Link className="text-link" href="/#explore">Browse all resources <ArrowRight size={15}/></Link></div>
   {regularResources.length>0?<div className="category-resource-grid">{regularResources.map(resource=><article className="category-resource-card" key={resource.id}>
    <div className="category-resource-meta"><span>{resource.category}</span>{resource.is_featured&&<span className="category-featured">FEATURED</span>}</div>
    <h3><Link href={`/resources/${resource.slug}`}>{resource.title}</Link></h3>
    <p>{resource.description}</p>
    <Link className="category-resource-link" href={`/resources/${resource.slug}`}>View resource details <ArrowUpRight size={15}/></Link>
   </article>)}</div>:<div className="category-empty"><h3>{resources.length>0?"All caught up for now":"More resources coming soon"}</h3><p>{resources.length>0?"The featured picks above are the current highlights. Explore the full directory for more discoveries.":"We're building this collection. Explore the full directory to discover other useful websites and tools."}</p><Link className="text-link" href="/#explore">Explore all resources <ArrowRight size={15}/></Link></div>}
  </section>
  <section className="category-faq" aria-labelledby="category-faq-heading"><div className="section-kicker">QUICK ANSWERS</div><h2 id="category-faq-heading">About {category.name}</h2><div className="category-faq-list">{(categoryFaqs[category.slug]||[]).map((faq,index)=><details className="category-faq-item" key={index}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}</div></section>
  <section className="category-discover-more"><div className="section-kicker">KEEP DISCOVERING</div><h2>Explore other categories</h2><div className="category-other-links">{otherCategories.map(item=><Link key={item.slug} href={`/categories/${item.slug}`}>{item.name}<ArrowUpRight size={14}/></Link>)}</div></section>
  <footer className="detail-footer"><Link href="/#categories">All categories <ArrowUpRight size={14}/></Link><span>© {new Date().getFullYear()} MASSIVE RESOURCES</span></footer>
 </main>;
}
