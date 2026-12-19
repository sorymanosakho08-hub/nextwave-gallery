"use client";import {supabaseBrowser} from "@/lib/browser";
export default function SignOut(){return <button className="btn2" onClick={async()=>{await supabaseBrowser().auth.signOut();location.href="/admin/login"}}>Déconnexion</button>}
