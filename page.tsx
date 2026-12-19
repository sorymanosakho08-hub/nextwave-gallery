import Link from "next/link";import Nav from "@/components/Nav";import {supabaseAdmin} from "@/lib/admin";
export const revalidate=60;
export default async function Home(){const db=supabaseAdmin();
const {data:events}=await db.from("events").select("id,archive_no,name,event_date,cover_path").eq("published",true).order("created_at",{ascending:false}).limit(9);
const paths=(events||[]).map((e:any)=>e.cover_path).filter(Boolean);const u:Record<string,string>={};
if(paths.length){const {data}=await db.storage.from("photos").createSignedUrls(paths,3600);data?.forEach((d:any)=>{if(d.path&&d.signedUrl)u[d.path]=d.signedUrl})}
const fmt=(d:string)=>d?new Date(d).toLocaleDateString("fr-FR"):"";
return <main><Nav/><div className="mx-auto max-w-6xl px-5">
<h1 className="h mt-10 text-[clamp(56px,16vw,170px)] leading-[.9]">Every moment has a story.</h1>
<p className="mt-6 max-w-sm text-ash">Les archives photo officielles de NEXTWAVE WORLDWIDE. Entrez le code reçu après l’événement pour voir et télécharger vos photos.</p>
<Link href="/access" className="btn mt-8">ACCESS GALLERY</Link>
<h2 className="h mb-4 mt-20 text-3xl">Derniers événements</h2>
{!events?.length&&<p className="text-ash">Aucun événement publié pour le moment.</p>}
<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{events?.map((e:any)=><Link key={e.id} href="/access" className="block bg-ink2"><div className="aspect-[4/5] bg-gradient-to-br from-[#2a2a2a] to-ink">{u[e.cover_path]&&<img src={u[e.cover_path]} alt="" className="h-full w-full object-cover" loading="lazy"/>}</div><div className="p-4"><span className="m">{e.archive_no}</span><div className="h text-2xl">{e.name}</div><span className="m">{fmt(e.event_date)}</span></div></Link>)}</div>
<h2 className="h mb-2 mt-20 text-3xl">Latest Archives</h2>
<div>{events?.map((e:any)=><div key={e.id} className="flex justify-between border-t border-ink2 py-3"><span className="m">{e.archive_no}</span><span className="h">{e.name}</span><span className="m">{fmt(e.event_date)}</span></div>)}</div>
<footer className="mt-24 flex flex-wrap justify-between gap-3 border-t border-ink2 py-8"><span className="h">NEXTWAVE WORLDWIDE</span><span className="m">Accès sur code uniquement</span></footer></div></main>}
