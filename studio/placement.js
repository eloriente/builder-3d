// Huecos, límites de la habitación y mascotas sobre muebles.
// superficies donde puede subirse una mascota: [x, altura, z] en coordenadas del mueble
import * as THREE from 'three';
import {CELL,FUR,opt} from '../data/studio.js';
import {amb,setup} from './state.js';
export const SURF={dogbed:[[0,.55,0]],tower:[[0,.45,0],[.9,3.1,0],[-.8,5.4,0],[.2,7.7,0]],bed:[[0,2.6,1.5]],sofa:[[1.8,2.35,.3]],table:[[.9,1.75,0]],desk:[[4,5.3,1.2]],dresser:[[0,o=>opt(o).rows*1.3+.9,0]],cubes:[[0,o=>opt(o).rows*CELL+.25,0]],night:[[0,o=>opt(o).rows*.9+.8,0]]};
export const foot=i=>{const[,a,b]=FUR[i.t],hx=i.t==='desk'?setup.w/2:i.t==='cubes'?(opt(i).cols*CELL+.25)/2:a,hz=i.t==='desk'?setup.d/2+.3:b;return Math.abs(Math.sin(i.r))>.7?[hz,hx]:[hx,hz]};
export const fit=i=>{const[hx,hz]=foot(i);const a=amb.rw/2,b=amb.rd/2;i.x=THREE.MathUtils.clamp(i.x,-a+hx,Math.max(-a+hx,a-hx));i.z=THREE.MathUtils.clamp(i.z,-b+hz,Math.max(-b+hz,b-hz))};
// los muebles acompañan a su pared cuando cambia el tamaño
export const shift=(dw,dd)=>{for(const i of amb.furn){if(host(i))continue;i.x+=Math.sign(i.x)*dw/2;i.z+=Math.sign(i.z)*dd/2;fit(i)}};
export const syncPerson=()=>{const has=amb.furn.some(i=>i.t==='person');if(amb.ch.pose===1&&!has){const n={id:Date.now()+1,t:'person',x:1,z:3,r:0};fit(n);amb.furn.push(n)}if(amb.ch.pose===0)amb.furn=amb.furn.filter(i=>i.t!=='person')};
export const rot=(x,z,r)=>[x*Math.cos(r)+z*Math.sin(r),-x*Math.sin(r)+z*Math.cos(r)];
export const host=i=>i.on&&amb.furn.find(o=>o.id===i.on.id&&SURF[o.t]);
export function sit(i,o,lv,dx,dz){const p=SURF[o.t][lv]??SURF[o.t][0];i.on={id:o.id,lv,dx:o.t==='tower'?p[0]:dx??p[0],dz:o.t==='tower'?p[2]:dz??p[2]};resolve(i)}
export function resolve(i){const o=host(i);if(!o)return 0;const[x,z]=rot(i.on.dx,i.on.dz,o.r);i.x=o.x+x;i.z=o.z+z;const h=(SURF[o.t][i.on.lv]??SURF[o.t][0])[1];return typeof h==='function'?h(o):h}
// al soltar una mascota se sube al mueble que tenga debajo
export function attach(i){i.on=null;for(const t of['dogbed','tower','night','dresser','cubes','bed','sofa','table','desk']){if(t==='tower'&&i.t!=='cat')continue;
  const o=amb.furn.find(o=>o.t===t&&Math.abs(o.x-i.x)<foot(o)[0]&&Math.abs(o.z-i.z)<foot(o)[1]);if(o){const[dx,dz]=rot(i.x-o.x,i.z-o.z,-o.r);return sit(i,o,t==='tower'?3:0,dx,dz)}}}
export function freeSpot(n){const[hx,hz]=foot(n);for(let z=10;z>=-12;z-=2)for(const x of[0,-3,3,-6,6,-9,9,-12,12]){n.x=x;n.z=z;fit(n);
  if(amb.furn.every(o=>{if(o.t==='rug'||host(o))return true;const[a,b]=foot(o);return Math.abs(o.x-n.x)>=a+hx||Math.abs(o.z-n.z)>=b+hz}))return}n.x=0;n.z=2;fit(n)}
export const zoom=()=>Math.max(amb.rw/32,amb.rd/28,.92);
