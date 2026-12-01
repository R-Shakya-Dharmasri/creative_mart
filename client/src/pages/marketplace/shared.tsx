import axios from "axios";
import { useEffect, useState, type ReactNode } from "react";
import { Link, Navigate } from "react-router-dom";
import { useUserAuth } from "../../context/UserAuthContext";
export const categories = ["Graphic Design", "Video Editing", "Motion Graphics", "Photography", "UI/UX Design", "Other"];
const base=(import.meta.env.VITE_API_URL||"http://localhost:5000/api").replace(/\/$/,"")+"/marketplace";
export const publicMediaUrl=(id:string)=>`${base}/media/${encodeURIComponent(id)}`;
export const market=axios.create({baseURL:base,timeout:30000});
export const member=axios.create({baseURL:base,timeout:120000});
export const moderator=axios.create({baseURL:base,timeout:120000});
member.interceptors.request.use(c=>{const t=sessionStorage.getItem("srivora_user_token");if(t)c.headers.set("Authorization",`Bearer ${t}`);return c;});
moderator.interceptors.request.use(c=>{const t=sessionStorage.getItem("srivora_admin_token");if(t)c.headers.set("Authorization",`Bearer ${t}`);return c;});
export type Seller={_id:string;displayName:string;category:string;bio:string;whatsapp:string;status?:string;coverId?:string};
export type Listing={_id:string;title:string;description:string;category:string;price:number;mime:string;status:string;sellerId?:{displayName:string;status:string}};
export const errorText=(e:unknown)=>axios.isAxiosError(e)?String(e.response?.data?.message||"Request failed. Check your connection or sign in again."):"Something went wrong.";
export const btn="inline-flex items-center justify-center rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white hover:bg-violet-500 disabled:opacity-50";
export const secondary="inline-flex items-center justify-center rounded-xl border border-zinc-700 px-4 py-3 text-sm hover:border-violet-400 disabled:opacity-50";
export const field="mt-1 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sv-ink focus:border-violet-500 outline-none";
export const panel="rounded-2xl border border-zinc-800 bg-zinc-900/80 p-5";
export function Shell({title,subtitle,children}:{title:string;subtitle:string;children:ReactNode}){return <main className="mx-auto max-w-7xl px-4 py-12 sm:px-8"><p className="mb-3 text-xs font-semibold tracking-[.3em] text-violet-400">SRIVORA / CREATIVE NETWORK</p><h1 className="text-3xl font-bold sm:text-5xl">{title}</h1><p className="mb-8 mt-3 max-w-2xl text-zinc-400">{subtitle}</p>{children}</main>}
export function UserGate({children}:{children:ReactNode}){const {user,loading}=useUserAuth();if(loading)return <p className="p-10">Loading account…</p>;return user?<>{children}</>:<Navigate to="/login" replace/>;}
export function Notice({error,message}:{error?:string;message?:string}){return <>{error&&<p role="alert" className="my-3 rounded-xl bg-red-950/60 p-3 text-red-300">{error}</p>}{message&&<p role="status" className="my-3 rounded-xl bg-emerald-950/60 p-3 text-emerald-300">{message}</p>}</>}
export function Category({value,onChange,all=false}:{value:string;onChange:(v:string)=>void;all?:boolean}){return <select aria-label="Category" className={field} value={value} onChange={e=>onChange(e.target.value)}>{all&&<option value="">All categories</option>}{categories.map(c=><option key={c}>{c}</option>)}</select>}
export function Media({item,mode="public"}:{item:Listing;mode?:"public"|"owner"|"admin"}){const [url,setUrl]=useState("");const [error,setError]=useState("");useEffect(()=>{if(mode==="public")return;let live=true;let objectUrl="";const controller=new AbortController();setUrl("");setError("");const api=mode==="owner"?member:moderator;api.get(`${mode==="owner"?"/my-media/":"/admin/media/"}${item._id}`,{responseType:"blob",signal:controller.signal}).then(r=>{if(live){objectUrl=URL.createObjectURL(r.data);setUrl(objectUrl);}}).catch(()=>{if(live)setError("Preview unavailable");});return()=>{live=false;controller.abort();if(objectUrl)URL.revokeObjectURL(objectUrl);};},[item._id,mode]);const src=mode==="public"?`${base}/media/${item._id}`:url;return <div className="overflow-hidden rounded-xl bg-black/40">{src?(item.mime.startsWith("video/")?<video className="aspect-video w-full object-contain" controls preload="metadata" src={src}/>:<img className="aspect-video w-full object-contain" alt={item.title} loading="lazy" src={src}/>):<p className="p-6 text-zinc-400">{error||"Loading preview…"}</p>}</div>}
export function WhatsApp({seller,title}:{seller:Seller;title?:string}){
  const phone=(seller.whatsapp||"").trim().replace(/^\+/, "");
  const demo=seller.displayName.startsWith("[DEMO] ");
  if(!/^[1-9]\d{7,14}$/.test(phone))return <span className="inline-flex rounded-xl border border-zinc-700 px-4 py-3 text-sm text-zinc-400">{demo?"Demo — WhatsApp test number not configured":"WhatsApp unavailable"}</span>;
  const message=`${demo?"[SriVora demo test] ":""}Hi ${seller.displayName}, I found your profile on SriVora${title?` and am interested in ${title}`:""}. Can we discuss my project?`;
  return <a className="inline-flex rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white hover:bg-emerald-500" href={`https://wa.me/${phone}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">{demo?"Test WhatsApp contact ↗":"Contact on WhatsApp ↗"}</a>;
}
export function PageNav({page,total,size,onChange}:{page:number;total:number;size:number;onChange:(p:number)=>void}){return <div className="mt-5 flex items-center justify-center gap-4"><button className={secondary} disabled={page<=1} onClick={()=>onChange(page-1)}>Previous</button><span className="text-sm text-zinc-400">Page {page} / {Math.max(1,Math.ceil(total/size))}</span><button className={secondary} disabled={page*size>=total} onClick={()=>onChange(page+1)}>Next</button></div>}
export function AccountLinks(){return <div className="flex flex-wrap gap-3"><Link className={secondary} to="/profile">My account</Link><Link className={btn} to="/seller">Seller workspace</Link><Link className={secondary} to="/creators">Explore creators</Link></div>}
