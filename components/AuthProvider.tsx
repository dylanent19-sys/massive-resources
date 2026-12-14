"use client";

import {createContext,useContext,useEffect,useState,type ReactNode} from "react";
import type {User} from "@supabase/supabase-js";
import {getSupabase} from "../lib/supabase";

type AuthContextValue={user:User|null;loading:boolean;refresh:()=>Promise<void>};
const AuthContext=createContext<AuthContextValue>({user:null,loading:true,refresh:async()=>{}});
export function AuthProvider({children}:{children:ReactNode}){
 const [user,setUser]=useState<User|null>(null);
 const [loading,setLoading]=useState(true);
 useEffect(()=>{
  const db=getSupabase();
  let alive=true;
  db.auth.getUser().then(({data})=>{if(alive){setUser(data.user);setLoading(false)}});
  const {data:{subscription}}=db.auth.onAuthStateChange((_event,session)=>{if(alive){setUser(session?.user??null);setLoading(false)}});
  return()=>{alive=false;subscription.unsubscribe()};
 },[]);
 async function refresh(){const {data}=await getSupabase().auth.getUser();setUser(data.user)}
 return <AuthContext.Provider value={{user,loading,refresh}}>{children}</AuthContext.Provider>;
}
export function useAuth(){return useContext(AuthContext)}
