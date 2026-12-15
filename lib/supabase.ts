import { createClient } from "@supabase/supabase-js";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export function getSupabase() {
  if (!url || !key) throw new Error("Supabase environment variables are missing.");
  return createClient(url, key);
}
export type Resource = {
 id:string; title:string; slug:string; description:string; category:string;
 official_url:string; affiliate_url:string|null; image_url:string|null;
 is_affiliate:boolean; is_featured:boolean; status:"draft"|"published"|"archived";
 requires_unlock?:boolean; created_at?:string; updated_at?:string;
};
