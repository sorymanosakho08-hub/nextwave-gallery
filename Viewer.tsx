"use client";import {useState,useEffect} from "react";
type P={id:string;t:string;d:string;w:number;h:number};
export default function Viewer({photos,canDownload}:{photos:P[];canDownload:boolean}){
const [i,setI]=useState<number|null>(null);const [x,setX]=useState(0);
const go=(n:number)=>setI(v=>v===null?v:(v+n+photos.length)%photos.length);
useEffect(()=>{const k=(e:KeyboardEvent)=>{if(e.key==="Escape")setI(null);if(e.key==="ArrowRight")go(1);if(e.key==="ArrowLeft")go(-1)};addEventListener("keydown",k);return()=>removeEventListener("keydown",k)},[photos.length]);
const p=i===null?null:photos[i];
return <><div className="columns-2 gap-2 md:columns-3 lg:columns-4 xl:columns-5">{photos.map((q,n)=><button key={q.id} onClick={()=>setI(n)} className="mb-2 block w-full"><img src={q.t} width={q.w||800} height={q.h||1000} loading="lazy" alt="" className="h-auto w-full bg-ink2"/></button>)}</div>
{p&&<div className="fixed inset-0 z-50 flex flex-col bg-ink" style={{paddingTop:"env(safe-area-inset-top)",paddingBottom:"env(safe-area-inset-bottom)"}} onTouchStart={e=>setX(e.touches[0].clientX)} onTouchEnd={e=>{const d=e.changedTouches[0].clientX-x;if(Math.abs(d)>60)go(d<0?1:-1)}}>
<div className="flex items-center justify-between px-4 py-3"><span className="m">{(i as number)+1} / {photos.length}</span><div className="flex gap-2">{canDownload&&<a className="btn2 bg-signal" href={`/api/download/${p.id}`}>Télécharger</a>}<button className="btn2" onClick={()=>setI(null)}>Fermer</button></div></div>
<div className="relative flex min-h-0 flex-1 items-center justify-center"><img src={p.d} alt="" className="max-h-full max-w-full object-contain"/>
<button aria-label="Précédent" onClick={()=>go(-1)} className="absolute left-2 bg-ink/60 px-3 py-4 text-2xl">‹</button><button aria-label="Suivant" onClick={()=>go(1)} className="absolute right-2 bg-ink/60 px-3 py-4 text-2xl">›</button></div></div>}</>}
