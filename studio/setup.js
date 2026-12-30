// Escritorio y objetos de la vista Setup.
import * as THREE from 'three';
import {B,Cy,M,anim,glow,picks,screen,world} from './stage.js';
import {WOOD} from '../data/studio.js';
import {amb,setup,tab} from './state.js';
import {builtPC} from '../built.js';
export function monitor(g,w,h,hue){Cy(g,.7,.08,0x22262e,0,.04);B(g,.18,1.3,.12,0x22262e,0,.7,-.15);B(g,w,h,.14,0x111318,0,.75+h/2);screen(g,w-.14,h-.14,.75+h/2,hue)}
export function item(t){const g=new THREE.Group();
 if(t==='mon24')monitor(g,3.6,2.1,220);if(t==='mon27')monitor(g,4.2,2.4,260);if(t==='uw')monitor(g,5.8,2.5,200);if(t==='vert')monitor(g,2.1,3.6,150);
 if(t==='tower'){const built=builtPC();B(g,1.5,3,2.9,M(built.sel.case.col),0,1.5);const gl=glow(built.led);for(const y of[.7,1.55,2.4]){const f=new THREE.Mesh(new THREE.TorusGeometry(.32,.05,8,24),gl);f.position.set(0,y,1.47);g.add(f)}}
 if(t==='laptop'){B(g,3,.1,2,0x9aa3b2,0,.05);const l=new THREE.Group();B(l,3,1.9,.1,0x9aa3b2,0,.95);screen(l,2.8,1.7,.95,190);l.position.set(0,.1,-1);l.rotation.x=-.2;g.add(l)}
 if(t==='kb'){B(g,3.8,.18,1.3,0x1b1f27,0,.09);B(g,3.9,.04,1.4,glow(amb.rgb),0,.02);for(let r=0;r<4;r++)for(let k=0;k<13;k++)B(g,.22,.1,.22,0x3a4150,-1.65+k*.275,.22,-.43+r*.29)}
 if(t==='mouse'){const m=new THREE.Mesh(new THREE.SphereGeometry(.34,20,14),M(0x20242c));m.scale.set(1,.55,1.6);m.position.y=.17;m.castShadow=true;g.add(m)}
 if(t==='lamp'){Cy(g,.55,.1,0x2b303a,0,.05);Cy(g,.07,2.6,0x2b303a,0,1.35);B(g,1.2,.08,.08,0x2b303a,.55,2.65);Cy(g,.2,.5,0xffc978,1.15,2.45,0,.48);const l=new THREE.PointLight(0xffb566,14,9,2);l.position.set(1.15,2.1,0);g.add(l)}
 if(t==='spk'){B(g,1,1.7,1,0x1a1d23,0,.85);for(const[y,r]of[[.6,.33],[1.3,.15]]){const c=Cy(g,r,.06,0x4b5563,0,y,.52);c.rotation.x=Math.PI/2}}
 if(t==='mic'){Cy(g,.45,.1,0x22262e,0,.05);Cy(g,.05,1.2,0x22262e,0,.7);Cy(g,.24,.8,0x6b7280,0,1.6);const r=new THREE.Mesh(new THREE.TorusGeometry(.25,.035,8,24),glow(amb.rgb));r.rotation.x=Math.PI/2;r.position.y=1.4;g.add(r)}
 if(t==='plant'){Cy(g,.45,.7,0xc2664a,0,.35,0,.32);for(let k=0;k<11;k++){const l=new THREE.Mesh(new THREE.SphereGeometry(.28,10,8),M(0x3f8f55));const a=k*2.4;l.scale.set(.55,1.5,.55);l.position.set(Math.cos(a)*.3,1+(k%4)*.2,Math.sin(a)*.3);l.rotation.set(Math.sin(a)*.6,0,-Math.cos(a)*.6);l.castShadow=true;g.add(l)}}
 if(t==='rack'){B(g,2.4,2.6,1.8,0x202734,0,1.3);for(let k=0;k<5;k++){B(g,2.2,.38,.05,0x2f3948,0,.35+k*.48,.92);for(let j=0;j<4;j++){const d=B(g,.08,.08,.04,glow(0x22ff88),.9-j*.18,.35+k*.48,.96);anim.push(p=>d.visible=Math.sin(p*Math.PI*2*(2+(j+k)%3)+j+k)>-.5)}}}
 if(t==='mug'){Cy(g,.3,.65,0xe5e7eb,0,.33);const h=new THREE.Mesh(new THREE.TorusGeometry(.2,.06,8,20),M(0xe5e7eb));h.position.set(.33,.33,0);g.add(h);
  for(let k=0;k<3;k++){const s=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true}));g.add(s);anim.push(p=>{const q=(p+k/3)%1;s.position.set(Math.sin(q*6.28)*.1,.75+q*1.1,0);s.material.opacity=.25*Math.sin(q*Math.PI)})}}
 return g}
export function desk(){const{w,d,wood}=setup;B(world,w,.35,d,WOOD[wood][1],0,-.18);for(const x of[-w/2+.4,w/2-.4])for(const z of[-d/2+.4,d/2-.4])B(world,.3,5,.3,0x1f232b,x,-2.8,z);
 for(const i of setup.items){const g=item(i.t);g.position.set(i.x,0,i.z);g.rotation.y=i.r;g.userData.id=i.id;world.add(g);picks.push(g);
  if(tab==='setup'&&setup.sel===i.id){const r=new THREE.Mesh(new THREE.RingGeometry(1.1,1.25,40),new THREE.MeshBasicMaterial({color:0xff8a3d,side:2}));r.rotation.x=-Math.PI/2;r.position.set(i.x,.02,i.z);world.add(r)}}}
