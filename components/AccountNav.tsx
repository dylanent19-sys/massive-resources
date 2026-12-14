"use client";
import Link from "next/link";
import {useAuth} from "./AuthProvider";
export default function AccountNav(){
 const {user,loading}=useAuth();
 if(loading)return null;
 return user?<Link href="/account">My account</Link>:<><Link href="/login">Sign in</Link><Link href="/signup">Create account</Link></>;
}
