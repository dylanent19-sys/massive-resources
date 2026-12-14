"use client";
import {useEffect,useState,type FormEvent} from "react";
import Link from "next/link";
import {useRouter,useSearchParams} from "next/navigation";
import {getSupabase} from "../../lib/supabase";
export default function LoginPage(){
 const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 const router=useRouter();const params=useSearchParams();
 useEffect(()=>{if(params.get("verified")==="1")setMessage("Email confirmed. You can now sign in.")},[params]);
 async function submit(e:FormEvent){e.preventDefault();setBusy(true);setMessage("");const {error}=await getSupabase().auth.signInWithPassword({email:email.trim(),password});if(error)setMessage(error.message);else router.push("/account");setBusy(false)}
 return <main className="auth-page"><form className="auth-card" onSubmit={submit}><Link className="brand" href="/"><span className="brand-mark">MR</span><span>MASSIVE <b>RESOURCES</b></span></Link><div className="section-kicker">WELCOME BACK</div><h1>Sign in</h1><p>Access your saved favourites and personal collections.</p>
 <label>Email address<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label>
 <label>Password<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>
 <button className="admin-primary" disabled={busy}>{busy?"Signing in…":"Sign in"}</button>
 {message&&<p className="admin-message" role="status">{message}</p>}
 <p className="auth-switch">New here? <Link href="/signup">Create an account</Link></p><Link className="admin-back" href="/">← Back to directory</Link></form></main>;
}
