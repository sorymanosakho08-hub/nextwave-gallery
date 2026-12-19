"use client";import {useEffect,useState,useCallback} from "react";import {useRouter} from "next/navigation";import {supabaseBrowser} from "@/lib/browser";
const sb=supabaseBrowser();const OK=["image/jpeg","image/png","image/webp"];const MAX=30*1024*1024;const B="photos";
function resize(f:Blob,max:number,q:number):Promise<{blob:Blob;w:number;h:number}>{return new Promise((res,rej)=>{const url=URL.createObjectURL(f);const im=new Image();
im.onload=()=>{const s=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight));const w=Math.round(im.naturalWidth*s),h=Math.round(im.naturalHeight*s);const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d")!.drawImage(im,0,0,w,h);c.toBlob(b=>{URL.revokeObjectURL(url);b?res({blob:b,w,h}):rej(new Error("Conversion impossible"))},"image/jpeg",q)};
im.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("Image illisible"))};im.src=url})}
async function processFile(eid:string,f:File){if(!OK.includes(f.type))throw new Error("Format non accepté (JPEG, PNG, WebP)");if(f.size>MAX)throw new Error("Fichier > 30 Mo");
const base=`${eid}/${crypto.randomUUID()}`;const ext=f.type==="image/png"?"png":f.type==="image/webp"?"webp":"jpg";const d=await resize(f,1800,.82);const t=await resize(f,600,.75);
const row={storage_path:`${base}/orig.${ext}`,display_path:`${base}/display.jpg`,thumb_path:`${base}/thumb.jpg`,filename:f.name,width:d.w,height:d.h,size_bytes:f.size};
for(const [p,b,c] of [[row.storage_path,f,f.type],[row.display_path,d.blob,"image/jpeg"],[row.thumb_path,t.blob,"image/jpeg"]] as any){const {error}=await sb.storage.from(B).upload(p,b,{contentType:c});if(error)throw error}
return row}
const api=async(method:string,body:any)=>(await fetch("/api/admin/codes",{method,headers:{"Content-Type":"application/json"},body:JSON.stringify(body)})).json();
export default function EventEditor({id}:{id:string}){const r=useRouter();
const [ev,setEv]=useState<any>(null);const [photos,setPhotos]=useState<any[]>([]);const [urls,setUrls]=useState<Record<string,string>>({});const [codes,setCodes]=useState<any[]>([]);
const [q,setQ]=useState<{name:string;s:string}[]>([]);const [msg,setMsg]=useState("");const [nc,setNc]=useState({label:"",code:"",expires_at:"",allow_download:true});const [shown,setShown]=useState("");
const load=useCallback(async()=>{const {data:e}=await sb.from("events").select("*").eq("id",id).single();setEv(e);
const {data:p}=await sb.from("photos").select("*").eq("event_id",id).order("position").order("created_at");setPhotos(p||[]);
const paths=(p||[]).map((x:any)=>x.thumb_path);const u:Record<string,string>={};for(let k=0;k<paths.length;k+=200){const {data}=await sb.storage.from(B).createSignedUrls(paths.slice(k,k+200),3600);data?.forEach((d:any)=>{if(d.path&&d.signedUrl)u[d.path]=d.signedUrl})}setUrls(u);
const {data:c}=await sb.from("access_codes").select("*").eq("event_id",id).order("created_at",{ascending:false});setCodes(c||[])},[id]);
useEffect(()=>{load()},[load]);
const upd=(n:number,s:string)=>setQ(a=>a.map((x,i)=>i===n?{...x,s}:x));
async function upload(files:FileList|null){if(!files)return;const list=Array.from(files);const base=photos.length?Math.max(...photos.map(p=>p.position))+1:0;setQ(list.map(f=>({name:f.name,s:"En attente"})));let next=0;
const w=async()=>{while(next<list.length){const n=next++;upd(n,"Envoi…");try{const row=await processFile(id,list[n]);const {error}=await sb.from("photos").insert({...row,event_id:id,position:base+n,published:false});if(error)throw error;upd(n,"OK")}catch(e:any){upd(n,"Erreur : "+(e.message||e))}}};
await Promise.all([w(),w(),w()]);load()}
async function save(patch:any){const {error}=await sb.from("events").update(patch).eq("id",id);setMsg(error?error.message:"Enregistré");load()}
const setPub=async(pid:string,v:boolean)=>{await sb.from("photos").update({published:v}).eq("id",pid);load()};
const pubAll=async(v:boolean)=>{await sb.from("photos").update({published:v}).eq("event_id",id);load()};
async function del(p:any){if(!confirm("Supprimer cette photo ?"))return;await sb.storage.from(B).remove([p.storage_path,p.display_path,p.thumb_path]);await sb.from("photos").delete().eq("id",p.id);load()}
async function replace(p:any,f:File|undefined){if(!f)return;try{const row=await processFile(id,f);await sb.from("photos").update(row).eq("id",p.id);await sb.storage.from(B).remove([p.storage_path,p.display_path,p.thumb_path]);setMsg("Photo remplacée")}catch(e:any){setMsg("Erreur : "+e.message)}load()}
async function delEvent(){if(!confirm("Supprimer l’événement, ses photos et ses codes ?"))return;const paths=photos.flatMap(p=>[p.storage_path,p.display_path,p.thumb_path]);for(let k=0;k<paths.length;k+=100)await sb.storage.from(B).remove(paths.slice(k,k+100));await sb.from("events").delete().eq("id",id);r.push("/admin/events")}
async function addCode(){const j=await api("POST",{...nc,event_id:id});if(j.error)setMsg(j.error);else{setShown(j.code);setNc({label:"",code:"",expires_at:"",allow_download:true});load()}}
async function patchCode(b:any){const j=await api("PATCH",b);if(j.error)setMsg(j.error);else if(j.code)setShown(j.code);load()}
if(!ev)return <p className="text-ash">Chargement…</p>;
const sec="mt-10 border-t border-ink2 pt-6";
return <div><span className="m">{ev.archive_no}</span><h1 className="h text-4xl">{ev.name}</h1>{msg&&<p className="mt-2 text-signal">{msg}</p>}
<div className="mt-4 grid gap-2 sm:grid-cols-2"><input className="inp" defaultValue={ev.name} onBlur={e=>e.target.value!==ev.name&&save({name:e.target.value})}/><input className="inp" type="date" defaultValue={ev.event_date||""} onBlur={e=>save({event_date:e.target.value||null})}/></div>
<textarea className="inp mt-2" rows={3} placeholder="Description (facultatif)" defaultValue={ev.description||""} onBlur={e=>save({description:e.target.value||null})}/>
<div className="mt-3 flex flex-wrap gap-2"><button className={ev.published?"btn2":"btn"} onClick={()=>save({published:!ev.published})}>{ev.published?"Masquer la galerie":"Publier la galerie"}</button><button className="btn2" onClick={delEvent}>Supprimer l’événement</button></div>
<section className={sec}><h2 className="h text-2xl">Ajouter des photos</h2><p className="mb-3 text-sm text-ash">Sélection multiple depuis la photothèque. Les nouvelles photos restent masquées jusqu’à publication.</p>
<input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={e=>{upload(e.target.files);e.target.value=""}}/>
{q.length>0&&<div className="mt-3 max-h-48 overflow-auto text-sm">{q.map((x,i)=><div key={i} className="flex justify-between border-b border-ink2 py-1"><span className="truncate">{x.name}</span><span className={x.s.startsWith("Erreur")?"text-signal":"text-ash"}>{x.s}</span></div>)}</div>}</section>
<section className={sec}><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="h text-2xl">Photos ({photos.length})</h2><div className="flex gap-2"><button className="btn2" onClick={()=>pubAll(true)}>Tout publier</button><button className="btn2" onClick={()=>pubAll(false)}>Tout masquer</button></div></div>
<div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">{photos.map(p=><div key={p.id} className="bg-ink2"><img src={urls[p.thumb_path]} loading="lazy" alt="" className="aspect-square w-full object-cover"/>
<div className="m p-2">{p.published?"publiée":"masquée"}{ev.cover_path===p.display_path?" · couverture":""}</div>
<div className="flex flex-wrap gap-1 p-2 pt-0 text-xs"><button className="btn2 !px-2 !py-1" onClick={()=>setPub(p.id,!p.published)}>{p.published?"Masquer":"Publier"}</button><button className="btn2 !px-2 !py-1" onClick={()=>save({cover_path:p.display_path})}>Couverture</button><label className="btn2 !px-2 !py-1">Remplacer<input type="file" hidden accept="image/jpeg,image/png,image/webp" onChange={e=>replace(p,e.target.files?.[0])}/></label><button className="btn2 !px-2 !py-1" onClick={()=>del(p)}>Suppr.</button></div></div>)}</div></section>
<section className={sec}><h2 className="h text-2xl">Codes d’accès</h2>
{shown&&<div className="my-3 border border-signal p-3"><div className="m">Code (copiez-le maintenant, il ne sera plus affiché) :</div><div className="m !text-2xl !text-bone">{shown}</div></div>}
<div className="mt-3 grid gap-2 sm:grid-cols-2"><input className="inp" placeholder="Nom du code (ex. Invités)" value={nc.label} onChange={e=>setNc({...nc,label:e.target.value})}/><input className="inp" placeholder="Code personnalisé (vide = automatique)" value={nc.code} onChange={e=>setNc({...nc,code:e.target.value})}/><input className="inp" type="date" value={nc.expires_at} onChange={e=>setNc({...nc,expires_at:e.target.value})}/><label className="flex items-center gap-2"><input type="checkbox" checked={nc.allow_download} onChange={e=>setNc({...nc,allow_download:e.target.checked})}/>Téléchargement autorisé</label></div>
<button className="btn mt-3" onClick={addCode}>Créer le code</button>
<div className="mt-4">{codes.map(c=><div key={c.id} className="flex flex-wrap items-center gap-2 border-t border-ink2 py-3 text-sm"><span className="min-w-[8rem] flex-1">{c.label||"(sans nom)"} <span className="m">{c.active?"actif":"désactivé"}{c.expires_at?` · exp. ${c.expires_at.slice(0,10)}`:""}{c.allow_download?"":" · sans téléchargement"}</span></span>
<button className="btn2" onClick={()=>patchCode({id:c.id,active:!c.active})}>{c.active?"Désactiver":"Réactiver"}</button><button className="btn2" onClick={()=>patchCode({id:c.id,allow_download:!c.allow_download})}>{c.allow_download?"Interdire DL":"Autoriser DL"}</button>
<button className="btn2" onClick={()=>{const v=prompt("Date d’expiration (AAAA-MM-JJ), vide = aucune",c.expires_at?.slice(0,10)||"");if(v!==null)patchCode({id:c.id,expires_at:v})}}>Expiration</button><button className="btn2" onClick={()=>{const v=prompt("Nouveau code (4 caractères min)");if(v)patchCode({id:c.id,code:v})}}>Changer le code</button></div>)}</div></section></div>}
