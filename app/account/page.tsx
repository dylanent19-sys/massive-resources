"use client";
import {useEffect,useState,type FormEvent} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {ArrowLeft,Bookmark,FolderPlus,LogOut,Trash2} from "lucide-react";
import {getSupabase} from "../../lib/supabase";
import {useAuth} from "../../components/AuthProvider";
type Collection={id:string;name:string;created_at:string};
export default function AccountPage(){
 const {user,loading}=useAuth();const router=useRouter();
 const [collections,setCollections]=useState<Collection[]>([]),[name,setName]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 async function load(){if(!user)return;const {data,error}=await getSupabase().from("user_collections").select("id,name,created_at").eq("user_id",user.id).order("created_at",{ascending:false});if(error)setMessage(error.message);else setCollections((data||[]) as Collection[])}
 useEffect(()=>{if(!loading&&!user)router.replace("/login");if(user)void load()},[user,loading]);
 async function create(e:FormEvent){e.preventDefault();if(!user)return;setBusy(true);setMessage("");const {error}=await getSupabase().from("user_collections").insert({user_id:user.id,name:name.trim()});if(error)setMessage(error.message);else{setName("");setMessage("Collection created.");await load()}setBusy(false)}
 async function remove(id:string){if(!window.confirm("Delete this collection and its saved items?"))return;const {error}=await getSupabase().from("user_collections").delete().eq("id",id).eq("user_id",user?.id);if(error)setMessage(error.message);else{setMessage("Collection deleted.");await load()}}
 async function logout(){await getSupabase().auth.signOut();router.replace("/")}
 if(loading||!user)return <main className="admin-shell">Loading your account…</main>;
 return <main className="favorites-page"><header className="site-header"><Link className="brand" href="/"><span className="brand-mark">MR</span><span>MASSIVE <b>RESOURCES</b></span></Link><button className="admin-secondary" onClick={logout}><LogOut size={15}/> Sign out</button></header>
 <section className="favorites-content"><div className="section-kicker">YOUR PERSONAL SPACE</div><h1>My account</h1><p>Signed in as {user.email}. Your collections are private to your account.</p>
 <div className="account-shortcuts"><Link className="admin-secondary" href="/favorites"><Bookmark size={16}/> Saved favourites</Link></div>
 <section className="account-collections"><div className="section-kicker">ORGANISE YOUR FINDS</div><h2>My collections</h2><form className="collection-create" onSubmit={create}><input aria-label="Collection name" placeholder="e.g. Useful AI tools" maxLength={80} value={name} onChange={e=>setName(e.target.value)} required/><button className="admin-primary" disabled={busy}><FolderPlus size={15}/>{busy?"Creating…":"Create collection"}</button></form>
 {message&&<p className="admin-message" role="status">{message}</p>}
 {collections.length?<div className="collection-list">{collections.map(item=><article className="collection-row" key={item.id}><div><strong><Link href={`/account/collections/${item.id}`}>{item.name}</Link></strong><small>Personal collection · Open collection</small></div><button className="admin-secondary" onClick={()=>void remove(item.id)} aria-label={`Delete ${item.name}`}><Trash2 size={15}/> Delete</button></article>)}</div>:<p className="favorites-empty">You haven't created a collection yet.</p>}
 </section><Link className="admin-back" href="/"><ArrowLeft size={15}/> Back to directory</Link></section></main>;
}
