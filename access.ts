import crypto from "crypto";import {cookies} from "next/headers";import {supabaseAdmin} from "./admin";
const hm=(s:string)=>crypto.createHmac("sha256",process.env.CODE_PEPPER!).update(s).digest("hex");
export const hashCode=(c:string)=>hm("code:"+c.trim().toUpperCase());
export const signToken=(codeId:string,eventId:string)=>{const p=`${codeId}.${eventId}.${Date.now()+43200000}`;return `${p}.${hm(p)}`};
function readToken(t?:string){if(!t)return null;const a=t.split(".");if(a.length!==4)return null;const p=a.slice(0,3).join(".");
try{if(!crypto.timingSafeEqual(Buffer.from(a[3]),Buffer.from(hm(p))))return null}catch{return null}
if(Date.now()>+a[2])return null;return {codeId:a[0],eventId:a[1]}}
export async function checkAccess(archive?:string){const t=readToken(cookies().get("nw_access")?.value);if(!t)return null;
const db=supabaseAdmin();const {data:code}=await db.from("access_codes").select("*").eq("id",t.codeId).maybeSingle();
if(!code||!code.active||(code.expires_at&&new Date(code.expires_at)<new Date()))return null;
const {data:event}=await db.from("events").select("*").eq("id",code.event_id).eq("published",true).maybeSingle();
if(!event||event.id!==t.eventId||(archive&&event.archive_no!==archive))return null;return {event,code}}
