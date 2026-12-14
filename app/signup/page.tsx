"use client";
import {useState,type FormEvent} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {getSupabase} from "../../lib/supabase";
export default function SignupPage(){
 const [email,setEmail]=useState(""),[password,setPassword]=useState(""),[confirm,setConfirm]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[success,setSuccess]=useState(false);
 const router=useRouter();
 async function submit(e:FormEvent){e.preventDefault();setMessage("");if(password.length<8){setMessage("Use a password with at least 8 characters.");return}if(password!==confirm){setMessage("The passwords do not match.");return}setBusy(true);
  const {data,error}=await getSupabase().auth.signUp({email:email.trim(),password,options:{emailRedirectTo:`${window.location.origin}/login?verified=1`}});
  if(error)setMessage(error.message);else if(data.session){router.push("/account")}else{setSuccess(true);setMessage("Account created. Check your email and confirm your address before signing in.");}
  setBusy(false);
 }
 return <main className="auth-page"><form className="auth-card" onSubmit={submit}><Link className="brand" href="/"><span className="brand-mark">MR</span><span>MASSIVE <b>RESOURCES</b></span></Link><div className="section-kicker">JOIN THE DIRECTORY</div><h1>Create your account</h1><p>Save favourites and organise useful resources into personal collections. Browsing remains open to everyone.</p>
 <label>Email address<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label>
 <label>Password<input type="password" autoComplete="new-password" minLength={8} value={password} onChange={e=>setPassword(e.target.value)} required/><small>At least 8 characters.</small></label>
 <label>Confirm password<input type="password" autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)} required/></label>
 <button className="admin-primary" disabled={busy}>{busy?"Creating account…":"Create account"}</button>
 {message&&<p className={success?"auth-success":"admin-message"} role="status">{message}</p>}
 <p className="auth-switch">Already registered? <Link href="/login">Sign in</Link></p><Link className="admin-back" href="/">← Back to directory</Link></form></main>;
}
