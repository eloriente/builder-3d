// Estado compartido y guardado. Solo este archivo reasigna estas variables.
import {C,DEFAULT} from '../data/pc.js';
import {FUR,ITEMS,mkDef,mkFur} from '../data/studio.js';
import {check as pcCheck} from '../pc.js';
export const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
document.body.insertAdjacentHTML('beforeend',`<div id="st" hidden><aside id="side"></aside><div id="sv"></div></div>`);
export const $=id=>document.getElementById(id);
export const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch{return null}};
export const opts=(list,v)=>list.map((n,i)=>`<option value="${i}" ${i==v?'selected':''}>${n}</option>`).join('');
export let pc,setup,amb;
export let tab='rack',busy=false,fsel=null;
export const setTab=v=>tab=v,setBusy=v=>busy=v,setFsel=v=>fsel=v;
export const loadPC=()=>{pc=store('hl3d-pc')||{sel:{},price:{}};pc.sel={...DEFAULT,...pc.sel};pc.price??={};pc.view??={explode:false,labels:false,led:'#8b5cf6'}};
export const part=k=>C[k][1][pc.sel[k]]??C[k][1][0];
export const price=k=>pc.price[k+pc.sel[k]]??part(k).p;
export const check=()=>pcCheck(part);
export function normalizeAmb(){amb.furn??=mkFur();amb.furn=amb.furn.filter(i=>FUR[i.t]);amb.rw??=32;amb.rd??=28;amb.ch={size:1,pose:0,hair:0,hairc:'#5a3724',skin:'#f0c29a',shirt:'#d9694c',pants:'#34496b',phones:true,...amb.ch};amb.wall??=0;amb.floor??=0}
export const loadSetup=()=>{setup=store('hl3d-setup')||mkDef();setup.items=setup.items.filter(i=>ITEMS[i.t])};
export const resetSetup=()=>setup=mkDef();
export const loadAmb=()=>{amb=store('hl3d-amb')||{time:0,rgb:'#8b5cf6',rain:true,spin:true};normalizeAmb()};
export const save=()=>{store('hl3d-pc',pc);store('hl3d-setup',setup);store('hl3d-amb',amb)};
loadPC();loadSetup();loadAmb();
