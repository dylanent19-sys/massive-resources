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
 useEffect(()=>{
  if(!user||typeof window==="undefined")return;
  const userId=user.id;
  let alive=true;
  async function migrateGuestFavourites(){
   let ids:string[]=[];
   try{const value=JSON.parse(localStorage.getItem("massive-resources-favourites")||"[]");ids=Array.isArray(value)?value.filter((id):id is string=>typeof id==="string"):[]}catch{}
   if(!ids.length)return;
   const db=getSupabase();
   const {data:valid,error:lookupError}=await db.from("resources").select("id").in("id",ids).eq("status","published");
   if(!alive)return;
   if(lookupError){console.error("Could not prepare guest favourites:",lookupError.message);return}
   const rows=(valid||[]).map((item:{id:string})=>({user_id:userId,resource_id:item.id}));
   if(rows.length){
    const {error}=await db.from("user_favorites").upsert(rows,{onConflict:"user_id,resource_id",ignoreDuplicates:true});
    if(error){console.error("Could not sync guest favourites:",error.message);return}
   }
   localStorage.removeItem("massive-resources-favourites");
   window.dispatchEvent(new Event("massive-favourites-change"));
  }
  void migrateGuestFavourites();
  return()=>{alive=false};
 },[user]);
 return <AuthContext.Provider value={{user,loading,refresh}}>{children}</AuthContext.Provider>;
}
export function useAuth(){return useContext(AuthContext)}
