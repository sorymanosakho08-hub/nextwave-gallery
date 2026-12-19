import {createClient} from "@supabase/supabase-js";import {createServerClient} from "@supabase/ssr";import {cookies} from "next/headers";
export const supabaseAdmin=()=>createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.SUPABASE_SERVICE_ROLE_KEY!,{auth:{persistSession:false}});
export async function getAdminUser(){const store=cookies();
const s=createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,{cookies:{getAll:()=>store.getAll(),setAll:()=>{}}});
const {data:{user}}=await s.auth.getUser();if(!user)return null;
const {data}=await supabaseAdmin().from("admins").select("user_id").eq("user_id",user.id).maybeSingle();return data?user:null}
