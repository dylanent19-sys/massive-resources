"use client";
import {useEffect,useMemo,useState} from "react";
import Link from "next/link";
import {useParams,useRouter} from "next/navigation";
import {ArrowLeft,ArrowUpRight,Trash2} from "lucide-react";
import {getSupabase,type Resource} from "../../../../lib/supabase";
import {useAuth} from "../../../../components/AuthProvider";
type Collection={id:string;name:string};
type Item={resource_id:string};
export default function CollectionPage(){
 const params=useParams();const id=String(params.id||"");const router=useRouter();const {user,loading}=useAuth();
 const [collection,setCollection]=useState<Collection|null>(null),[resources,setResources]=useState<Resource[]>([]),[items,setItems]=useState<Item[]>([]),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 async function load(){
  if(!user||!id)return;const db=getSupabase();
  const [{data:col,error:colError},{data:links,error:linkError},{data:all,error:allError}]=await Promise.all([
   db.from("user_collections").select("id,name").eq("id",id).eq("user_id",user.id).maybeSingle(),
   db.from("collection_items").select("resource_id").eq("collection_id",id).eq("user_id",user.id),
   db.from("resources").select("*").eq("status","published").order("title")
  ]);
  if(colError||!col){setMessage("This collection could not be found.");setCollection(null);return}
  if(linkError)setMessage(linkError.message);else setItems((links||[]) as Item[]);
  if(allError)setMessage(allError.message);else setResources((all||[]) as Resource[]);
  setCollection(col as Collection);
 }
 useEffect(()=>{if(!loading&&!user)router.replace("/login");if(user)void load()},[user,loading,id]);
 const savedIds=useMemo(()=>new Set(items.map(x=>x.resource_id)),[items]);
 async function add(resourceId:string){if(!user)return;setBusy(true);const {error}=await getSupabase().from("collection_items").insert({user_id:user.id,collection_id:id,resource_id:resourceId});if(error)setMessage(error.message);else{setMessage("Resource added.");await load()}setBusy(false)}
 async function remove(resourceId:string){if(!user)return;setBusy(true);const {error}=await getSupabase().from("collection_items").delete().eq("user_id",user.id).eq("collection_id",id).eq("resource_id",resourceId);if(error)setMessage(error.message);else{setMessage("Resource removed.");await load()}setBusy(false)}
 if(loading||!user)return <main className="admin-shell">Loading collection…</main>;
 return <main className="favorites-page"><header className="site-header"><Link className="brand" href="/"><span className="brand-mark">MR</span><span>MASSIVE <b>RESOURCES</b></span></Link><Link className="text-link" href="/account"><ArrowLeft size={15}/> My account</Link></header>
 <section className="favorites-content"><div className="section-kicker">YOUR PRIVATE COLLECTION</div><h1>{collection?.name||"Collection"}</h1><p>Only you can view and manage the resources in this collection.</p>{message&&<p className="admin-message">{message}</p>}
 <h2>Saved in this collection ({items.length})</h2>{items.length?<div className="resource-grid">{resources.filter(r=>savedIds.has(r.id)).map(r=><article className="resource-card" key={r.id}><span className="resource-category">{r.category}</span><h3>{r.title}</h3><p>{r.description}</p><div className="resource-card-bottom"><Link href={`/resources/${r.slug}`}>More details <ArrowUpRight size={15}/></Link><button className="collection-remove" onClick={()=>void remove(r.id)} disabled={busy}><Trash2 size={14}/> Remove</button></div></article>)}</div>:<p className="favorites-empty">No resources in this collection yet.</p>}
 <section className="account-collections"><div className="section-kicker">DIRECTORY</div><h2>Add a resource</h2><div className="resource-grid">{resources.filter(r=>!savedIds.has(r.id)).map(r=><article className="resource-card" key={r.id}><span className="resource-category">{r.category}</span><h3>{r.title}</h3><p>{r.description}</p><button className="admin-secondary" onClick={()=>void add(r.id)} disabled={busy}>+ Add to collection</button></article>)}</div></section>
 </section></main>;
}
