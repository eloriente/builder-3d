import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GIFEncoder,quantize,applyPalette} from 'gifenc';
import {downloader} from './download.js';

import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {C,DEFAULT,check as pcCheck,buildPC as pcModel} from './pc.js';
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
// ---------- UI ----------
document.body.insertAdjacentHTML('beforeend',`<div id="st" hidden><aside id="side"></aside><div id="sv"></div></div>`);
const $=id=>document.getElementById(id);
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch{return null}};
const opts=(list,v)=>list.map((n,i)=>`<option value="${i}" ${i==v?'selected':''}>${n}</option>`).join('');

// ---------- PC ----------
let pc,setup,amb;
const loadPC=()=>{pc=store('hl3d-pc')||{sel:{},price:{}};pc.sel={...DEFAULT,...pc.sel};pc.price??={};pc.view??={explode:false,labels:false,led:'#8b5cf6'}};
loadPC();
const part=k=>C[k][1][pc.sel[k]]??C[k][1][0];
const price=k=>pc.price[k+pc.sel[k]]??part(k).p;
const check=()=>pcCheck(part);

// ---------- catálogo setup ----------
const ITEMS={mon24:'Monitor 24"',mon27:'Monitor 27"',uw:'Ultrawide 34"',vert:'Monitor vertical',tower:'Torre PC',laptop:'Portátil',kb:'Teclado',mouse:'Ratón',lamp:'Flexo',spk:'Altavoz',mic:'Micrófono',plant:'Planta',rack:'Mini rack',mug:'Taza'};
const mkDef=()=>({w:16,d:7,wood:0,sel:null,next:20,items:[['uw',0,-1.6],['vert',-4.6,-1.3,.35],['tower',6.2,-.8],['kb',-.3,1.5],['mouse',2.6,1.6],['lamp',-6.8,-1.8],['spk',3.7,-2],['plant',7,2],['mug',-4.5,1.4]].map(([t,x,z,r=0],i)=>({id:i,t,x,z,r}))});
setup=store('hl3d-setup')||mkDef();
const rawAmb=()=>store('hl3d-amb')||{time:0,rgb:'#8b5cf6',rain:true,spin:true};
amb=rawAmb();
const FUR={desk:['Mesa (tu setup)',0,0],sofa:['Sofá',5,2.1],bed:['Cama',4,5.2],table:['Mesa baja',2.3,1.4],rug:['Alfombra',5.5,4],vinyl:['Tocadiscos',3,1.4],rack:['Mini rack',1.6,1.2],lamp:['Lámpara',1.4,1.4],plant:['Planta',1,1],cat:['Gato',1.6,1.1],person:['Personaje',1.3,1.3],dog:['Perro',1.8,1.3],dogbed:['Cama de perro',2.3,1.9],tower:['Torre para gatos',1.9,1.9],dresser:['Cómoda',3,1.3],cubes:['Estantería de cubos',2.4,1.1],night:['Mesita de noche',1.3,1.2]};
const PLAIN={dresser:{col:'#f2efe8',cols:2,rows:3},cubes:{col:'#f2efe8',cols:2,rows:2},night:{col:'#c79a6b',cols:1,rows:2}};
const CELL=2.2,opt=i=>({...PLAIN[i.t],...i});
const PETS=['cat','dog'],POSES=['Dormido','Sentado','Tumbado','De pie'],PETCOL={cat:'#e8964a',dog:'#b98a5a'};
// superficies donde puede subirse una mascota: [x, altura, z] en coordenadas del mueble
const SURF={dogbed:[[0,.55,0]],tower:[[0,.45,0],[.9,3.1,0],[-.8,5.4,0],[.2,7.7,0]],bed:[[0,2.6,1.5]],sofa:[[1.8,2.35,.3]],table:[[.9,1.75,0]],desk:[[4,5.3,1.2]],dresser:[[0,o=>opt(o).rows*1.3+.9,0]],cubes:[[0,o=>opt(o).rows*CELL+.25,0]],night:[[0,o=>opt(o).rows*.9+.8,0]]};
const HAIR=['Corto','Largo','Moño','Gorra'];
const WALL=[['Crema',0xe8cf9f],['Salvia',0xb9ceb0],['Azul',0xaebfd8],['Terracota',0xd9a088],['Gris',0x9aa0ac]];
const FLOOR=[['Roble',0xb97a4e],['Nogal',0x7a5038],['Claro',0xd8b68a],['Gris',0x80808a]];
const mkFur=()=>[['desk',-11.3,1,Math.PI/2],['vinyl',-6,-12.4],['rack',-.5,-12],['sofa',8,-11.4],['rug',7,-4.5],['table',7,-4.5],['bed',10,7],['cat',10,9],['plant',-13.5,-12],['plant',14,-5],['plant',-13.5,12],['lamp',14,-12]].map(([t,x,z,r=0],i)=>({id:i,t,x,z,r}));
const WOOD=[['Roble',0xa9784f],['Nogal',0x5a3a28],['Blanco',0xdfe3e8],['Negro',0x202329]];

// ---------- 3D ----------
const sv=$('sv'),ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.shadowMap.enabled=true;sv.append(ren.domElement);
const envMap=new THREE.PMREMGenerator(ren).fromScene(new RoomEnvironment(),.04).texture;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,16/9,.1,300),ctl=new OrbitControls(cam,ren.domElement);ctl.enableDamping=true;ctl.maxPolarAngle=1.55;
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.6,metalness:.15,...o});
const glow=c=>M(c,{emissive:c,emissiveIntensity:1.2});
function B(g,w,h,d,m,x=0,y=0,z=0){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m.isMaterial?m:M(m));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o}
function Cy(g,r,h,m,x=0,y=0,z=0,r2=r){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r2,h,24),m.isMaterial?m:M(m));o.position.set(x,y,z);o.castShadow=true;g.add(o);return o}
let world=new THREE.Group(),anim=[],picks=[],tab='rack';scene.add(world);
function clear(){world.traverse(o=>{o.geometry?.dispose?.();for(const m of[o.material].flat()){m?.map?.dispose?.();m?.dispose?.()}o.shadow?.dispose?.()});world.clear();anim=[];picks=[]}
function screen(g,w,h,y,hue){const c=document.createElement('canvas');c.width=256;c.height=Math.round(256*h/w);const x=c.getContext('2d');x.fillStyle=`hsl(${hue},45%,10%)`;x.fillRect(0,0,c.width,c.height);
 for(let i=0;i<c.height/12;i++){x.fillStyle=`hsl(${(hue+i*47)%360},70%,65%)`;x.fillRect(10+(i%3)*14,8+i*12,30+(i*73)%150,4)}
 const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tx}));p.position.set(0,y,.09);g.add(p)}
function monitor(g,w,h,hue){Cy(g,.7,.08,0x22262e,0,.04);B(g,.18,1.3,.12,0x22262e,0,.7,-.15);B(g,w,h,.14,0x111318,0,.75+h/2);screen(g,w-.14,h-.14,.75+h/2,hue)}
function item(t){const g=new THREE.Group();
 if(t==='mon24')monitor(g,3.6,2.1,220);if(t==='mon27')monitor(g,4.2,2.4,260);if(t==='uw')monitor(g,5.8,2.5,200);if(t==='vert')monitor(g,2.1,3.6,150);
 if(t==='tower'){B(g,1.5,3,2.9,M(0x15181e),0,1.5);const gl=glow(amb.rgb);for(const y of[.7,1.55,2.4]){const f=new THREE.Mesh(new THREE.TorusGeometry(.32,.05,8,24),gl);f.position.set(0,y,1.47);g.add(f)}}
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

function buildPC(){scene.background=new THREE.Color(css('--scene'));
 world.add(new THREE.HemisphereLight(0xffffff,0x55504a,.9));const d=new THREE.DirectionalLight(0xffffff,1.6);d.position.set(6,9,12);world.add(d);
 pcModel({world,anim,part,price,view:pc.view,led:pc.view.led})}

function desk(){const{w,d,wood}=setup;B(world,w,.35,d,WOOD[wood][1],0,-.18);for(const x of[-w/2+.4,w/2-.4])for(const z of[-d/2+.4,d/2-.4])B(world,.3,5,.3,0x1f232b,x,-2.8,z);
 for(const i of setup.items){const g=item(i.t);g.position.set(i.x,0,i.z);g.rotation.y=i.r;g.userData.id=i.id;world.add(g);picks.push(g);
  if(tab==='setup'&&setup.sel===i.id){const r=new THREE.Mesh(new THREE.RingGeometry(1.1,1.25,40),new THREE.MeshBasicMaterial({color:0xff8a3d,side:2}));r.rotation.x=-Math.PI/2;r.position.set(i.x,.02,i.z);world.add(r)}}}
function room(){const t=amb.time,night=t===2,sky=[0xa8d8ff,0xffa86b,0x141b45][t];scene.background=new THREE.Color([0xf4e1a6,0xe9b384,0x1d2142][t]);
 world.add(new THREE.HemisphereLight([0xfff6e0,0xffd0a8,0x8890d0][t],0x6b4a35,[1.7,1.2,.9][t]));
 const sun=new THREE.DirectionalLight([0xfff1d6,0xff9a55,0x8899ff][t],[1.6,1.6,.45][t]);sun.position.set(12,26,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,far:100});world.add(sun);
 const F=-5.3,RW=amb.rw,RD=amb.rd,X=-RW/2,Z=-RD/2,V=(w,h,d,c,x,y,z)=>B(world,w,h,d,c,x,y,z);
 // suelo de tablas y dos paredes (corte de diorama)
 const planks=Math.round(RD/2);for(let k=0;k<planks;k++)V(RW,.4,RD/planks-.02,new THREE.Color(FLOOR[amb.floor][1]).multiplyScalar([1,.92,1.07][k%3]),0,F-.2,Z+(k+.5)*RD/planks);
 V(RW+.8,1,RD+.8,0x4a2f27,-.4,F-.9,-.4);
 V(.8,18,RD+.8,WALL[amb.wall][1],X-.4,F+9,-.4);V(RW,18,.8,new THREE.Color(WALL[amb.wall][1]).multiplyScalar(.9),0,F+9,Z-.4);
 for(let k=1;k<RW/2;k++)V(.08,13,.14,new THREE.Color(WALL[amb.wall][1]).multiplyScalar(.75),X+2*k,F+11,Z+.05);
 V(RW,4.6,.2,0xf1e6cc,0,F+2.3,Z+.1);V(RW,.3,.35,0x8a5a3b,0,F+4.7,Z+.15);
 V(1.2,.5,RD+.8,0x4a2f27,X-.4,F+18.2,-.4);V(RW,.5,1.2,0x4a2f27,0,F+18.2,Z-.4);
 // ventanal con cortinas y lluvia
 for(const z of[-4,5]){V(.2,11,7.6,0xf7f3e8,X+.1,F+9,z);V(.2,10.2,6.8,new THREE.MeshBasicMaterial({color:sky}),X+.18,F+9,z);V(.2,10.2,.25,0xf7f3e8,X+.32,F+9,z);V(.2,.25,6.8,0xf7f3e8,X+.32,F+10,z)}
 for(const z of[-8.4,.5,9.4])for(let k=0;k<3;k++)V(.5+(k%2)*.25,11.6,.45,0xfbf7ee,X+.6,F+9,z+(k-1)*.45);
 if(amb.rain)for(let k=0;k<120;k++){const r=V(.02,.6,.07,new THREE.MeshBasicMaterial({color:0xe0f2fe,transparent:true,opacity:.75}),X+.3,0,[-4,5][k%2]+((k*.618)%1-.5)*6.4);r.castShadow=false;anim.push(p=>r.position.y=F+14-((k*.377+p*(3+k%2))%1)*10)}
 // cuadros y estantería
 for(const[x,y,w,h,c]of[[X+5,10,2,2.6,0x7aa2c8],[X+8,11,1.8,1.8,0xd98b6a],[X+8,8.4,1.8,1.6,0x86b58a]]){V(w,h,.2,0x6b4330,x,F+y,Z+.2);V(w-.4,h-.4,.1,c,x,F+y,Z+.33)}
 for(const[y,x]of[[9,RW/2-7],[12,RW/2-11]]){V(7,.3,1.4,0x8a5a3b,x,F+y,Z+.8);for(let k=0;k<8;k++)V(.45,1.3+(k%3)*.25,1,[0xb5483f,0x3f6f9e,0x4f8a5b,0xd9a13b][k%4],x-2.8+k*.55,F+y+.8+(k%3)*.12,Z+.75)}
 for(const i of amb.furn){if(PETS.includes(i.t)&&i.on===undefined)attach(i);const g=furniture(i.t,i),y=F+(PETS.includes(i.t)?resolve(i):0);
  g.position.set(i.x,y,i.z);g.rotation.y=i.r;g.userData.f=i.id;world.add(g);picks.push(g);
  if(fsel===i.id&&!busy){const[hx,hz]=foot(i),c=new THREE.Box3Helper(new THREE.Box3(new THREE.Vector3(i.x-hx,F+.15,i.z-hz),new THREE.Vector3(i.x+hx,F+.3,i.z+hz)),0xff5a1f);world.add(c);g.userData.box=c}}}
function figure(sit){const c=new THREE.Group(),h=amb.ch,hc=h.hairc;c.scale.setScalar(h.size);
 if(sit){B(c,2.4,.35,2.2,0x2d3140,0,2.5);B(c,2.4,3,.35,0x2d3140,0,4.2,1.15);Cy(c,.15,2.3,0x1c1f29,0,1.25);B(c,2.2,.2,2.2,0x1c1f29,0,.15)}
 const up=sit?0:.9,z=sit?.2:0; // de pie el cuerpo queda un poco más alto
 B(c,1.8,2.2,1.1,h.shirt,0,3.9+up,z);
 for(const x of[-.5,.5]){if(sit){B(c,.7,.6,1.8,h.pants,x,2.9,-.5);B(c,.65,2.4,.6,h.pants,x,1.5,-1.3);const a=B(c,.45,.45,2,h.shirt,x*2.2,4.2,-.7);anim.push(q=>a.position.y=4.2+.08*Math.sin(q*Math.PI*16+x*6))}
  else{B(c,.7,3.4,.75,h.pants,x,2,0);B(c,.75,.35,1.1,0x26262c,x,.2,.15);B(c,.42,2,.6,h.shirt,x*2.3,3.95+up,0);B(c,.4,.45,.5,h.skin,x*2.3,2.75+up,0)}}
 const y=5.8+up;B(c,1.5,1.5,1.4,h.skin,0,y,z-.1);for(const x of[-.35,.35])B(c,.18,.22,.05,0x22222a,x,y+.05,z-.82);
 if(h.hair===3){B(c,1.65,.55,1.55,h.shirt,0,y+.85,z-.05);B(c,1.3,.15,.8,h.shirt,0,y+.65,z-1.1);B(c,1.65,.8,.3,hc,0,y+.2,z+.65)}
 else{B(c,1.7,.6,1.6,hc,0,y+.85,z-.05);B(c,1.7,h.hair===1?2.6:1.3,.4,hc,0,y+(h.hair===1?-.4:.2),z+.65);if(h.hair===1)for(const x of[-.82,.82])B(c,.28,1.9,1,hc,x,y-.1,z+.15);if(h.hair===2)B(c,.85,.75,.85,hc,0,y+1.45,z+.25)}
 if(h.phones){for(const x of[-.9,.9])B(c,.35,.8,.8,glow(amb.rgb),x,y,z-.05);B(c,2,.22,.4,0x22252e,0,y+(h.hair===3?1.2:1.15),z-.05)}
 return c}
function animal(i){const g=new THREE.Group(),dog=i.t==='dog',pose=i.pose??(dog?2:0),col=i.col??PETCOL[i.t],fur=M(col),dark=M(new THREE.Color(col).multiplyScalar(.65)),ink=M(0x1d1a1a);
 const mesh=(geo,m,x,y,z,to=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;to.add(o);return o};
 const ball=(r,x,y,z,sx=1,sy=1,sz=1,m=fur,to=g)=>{const o=mesh(new THREE.SphereGeometry(r,20,14),m,x,y,z,to);o.scale.set(sx,sy,sz);return o};
 const leg=(x,y,z,h,lie)=>{const o=mesh(new THREE.CapsuleGeometry(.17,h,4,10),fur,x,y,z);if(lie)o.rotation.z=Math.PI/2;return o};
 const head=(x,y,z,closed)=>{ball(.55,x,y,z);for(const s of[-1,1]){ball(.075,x+.49,y+(closed?.02:.1),z+s*.21,1,closed?.3:1,1,ink);
   if(dog)ball(.26,x-.05,y+.02,z+s*.55,.8,1.5,.45,dark);else mesh(new THREE.ConeGeometry(.2,.42,8),fur,x,y+.55,z+s*.28)}
  if(dog){ball(.3,x+.5,y-.14,z,1.2,.75,.9);ball(.1,x+.87,y-.1,z,1,1,1,ink)}else ball(.07,x+.56,y-.08,z,1,1,1,M(0xd9707a))};
 let body,tail;
 if(pose===0){body=ball(1,0,.6,0,1.3,.65,1.05);head(1,.62,.45,true);tail=mesh(new THREE.TorusGeometry(1.05,.18,10,24,2.6),dog?dark:fur,-.1,.22,.05);tail.rotation.set(Math.PI/2,0,.5)}
 else{
  if(pose===1){body=ball(.85,-.15,1.05,0,1,1.35,.9);body.rotation.z=-.45;for(const s of[-.34,.34]){leg(.55,.6,s,.9);ball(.42,-.45,.38,s*1.5,1.2,.8,.7)}head(.55,2.3,0)}
  if(pose===2){body=ball(.8,-.2,.65,0,1.55,.8,1);for(const s of[-.45,.45]){leg(1.05,.18,s,.8,true);ball(.4,-.9,.4,s*1.4,1.2,.8,.7)}head(1.15,1.2,0)}
  if(pose===3){body=ball(.75,0,1.45,0,1.6,.85,.9);for(const x of[-.75,.75])for(const s of[-.38,.38])leg(x,.6,s,.85);head(1.3,2.15,0)}
  const base=pose===3?1.6:.45;tail=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-1.1,base,0],[-1.7,base+.2,0],[-1.8,base+(dog?.75:1.2),0]].map(p=>new THREE.Vector3(...p))),16,dog?.17:.13,8),dog?dark:fur,0,0,0)}
 if(dog)g.scale.setScalar(1.15);else g.scale.setScalar(.85);
 const h=body.scale.y;anim.push(p=>{body.scale.y=h*(1+.04*Math.sin(p*Math.PI*4));if(dog&&pose)tail.rotation.x=.25*Math.sin(p*Math.PI*12)});return g}
function plain(g,i){const{col,cols,rows}=opt(i),m=M(col,{roughness:.75,metalness:0}),line=M(new THREE.Color(col).multiplyScalar(.6)),V=(w,h,d,c,x=0,y=0,z=0)=>B(g,w,h,d,c,x,y,z);
 if(i.t==='cubes'){const w=cols*CELL+.25,h=rows*CELL+.25,D=2.1;
  for(let r=0;r<=rows;r++)V(w,.25,D,m,0,.125+r*CELL);
  for(let c=0;c<=cols;c++)V(.25,h,D,m,-w/2+.125+c*CELL,h/2);return}
 const night=i.t==='night',w=night?2.6:6,dh=night?.9:1.3,legs=.6,h=rows*dh,D=night?2.2:2.4,n=night?1:cols;
 for(const x of[-w/2+.25,w/2-.25])for(const z of[-D/2+.25,D/2-.25])V(.25,legs,.25,line,x,legs/2,z);
 V(w,h,D,m,0,legs+h/2);V(w+.2,.2,D+.15,m,0,legs+h+.1);
 for(let r=0;r<rows;r++)for(let c=0;c<n;c++){const x=-w/2+w/n*(c+.5),y=legs+dh*(r+.5);V(w/n-.12,dh-.12,.08,line,x,y,D/2);V(w/n-.24,dh-.24,.1,m,x,y,D/2+.04);V(.55,.12,.14,0x3a3a3f,x,y+dh*.18,D/2+.14)}}
function furniture(t,i){const g=new THREE.Group(),all=world;world=g;const V=(w,h,d,c,x=0,y=0,z=0)=>B(g,w,h,d,c,x,y,z),night=amb.time;
 if(t==='vinyl'){V(6,3.6,2.8,0x9a633e,0,1.8);for(const x of[-1.4,1.4]){V(2.6,2.8,.1,0xb47a4c,x,1.8,1.45);V(.2,.5,.1,0xf1d9a0,x+(x<0?1:-1),1.8,1.55)}
  V(3,.5,2.2,0x2f8f86,0,3.85);const disc=Cy(g,.9,.12,0x161616,0,4.16),dot=V(.5,.04,.14,0xf1d9a0,0,4.25);anim.push(p=>{disc.rotation.y=dot.rotation.y=-p*Math.PI*4})}
 if(t==='sofa'){V(10,1.4,4.2,0x7a4d36,0,.9);V(10,3.6,1.2,0x7a4d36,0,2,-1.6);for(const x of[-5.2,5.2])V(1,2.6,4.2,0x6a4230,x,1.5);for(const x of[-2.4,2.4]){V(4.6,.8,3.4,0xefe0c2,x,1.95,.3);V(4.4,2,.8,0xf6ead2,x,3.2,-.7)}}
 if(t==='rug'){V(11,.1,8,0xc9803f,0,.05);V(9.6,.1,6.6,0xf0d9a8,0,.1)}
 if(t==='table'){V(4.6,.3,2.8,0x8a5a3b,0,1.6);for(const x of[-2,2])for(const z of[-1.1,1.1])V(.25,1.6,.25,0x5d3b29,x,.8,z);const cup=item('mug');cup.position.set(-1,1.75,0);g.add(cup)}
 if(t==='bed'){V(8,1.4,10.4,0x8a5a3b,0,.7);V(7.4,1,9.8,0xf5f1e6,0,1.7);V(7.6,.5,6.8,0x4a7fb5,0,2.35,1.5);V(5,.7,2,0xffffff,0,2.5,-3.6);V(8,3.4,.6,0x6b4330,0,1.7,-5.2)}
 if(PETS.includes(t))g.add(animal(i));
 if(PLAIN[t])plain(g,i);
 if(t==='dogbed'){Cy(g,2.1,.35,0x5b7f8c,0,.18);const rim=new THREE.Mesh(new THREE.TorusGeometry(1.8,.42,12,36),M(0x46636e));rim.rotation.x=Math.PI/2;rim.position.y=.6;rim.castShadow=true;g.add(rim);Cy(g,1.5,.2,0xf1e6cc,0,.42)}
 if(t==='tower'){const rope=0xd9c19a,plush=0x8d7b6b;V(3.4,.4,3.4,plush,0,.2);for(const[x,z,h]of[[-1.3,-1.1,5.2],[1.4,-1.1,2.8],[.2,-1.2,7.4]]){Cy(g,.24,h,rope,x,h/2,z);for(let k=.8;k<h-.4;k+=.45){const r=new THREE.Mesh(new THREE.TorusGeometry(.25,.035,6,16),M(0xb89a6c));r.rotation.x=Math.PI/2;r.position.set(x,k,z);g.add(r)}}
  for(const[x,y]of[[.9,2.9],[-.8,5.2],[.2,7.5]]){V(2.3,.3,2.6,plush,x,y,-.1);V(2.3,.18,.18,0x6f5f52,x,y+.2,1.15)}
  const toy=new THREE.Group();toy.position.set(2,2.75,.9);g.add(toy);B(toy,.04,.9,.04,0x444444,0,-.45);const b=new THREE.Mesh(new THREE.SphereGeometry(.22,14,10),M(0xd9534f));b.position.y=-1;toy.add(b);anim.push(p=>toy.rotation.z=.4*Math.sin(p*Math.PI*4))}
 if(t==='plant'){const p=item('plant');p.scale.setScalar(1.7);g.add(p)}
 if(t==='rack'){const r=item('rack');r.scale.setScalar(1.3);g.add(r)}
 if(t==='lamp'){Cy(g,.9,.2,0x3b2f2a,0,.1);Cy(g,.12,8,0x3b2f2a,0,4);Cy(g,.8,1.4,glow(0xffd9a0),0,8.4,0,1.4);const l=new THREE.PointLight(0xffb566,[10,40,90][night],24,1.6);l.position.set(-.8,8,1.2);g.add(l)}
 if(t==='desk'){const d=new THREE.Group();d.position.y=5.3;g.add(d);world=d;desk();
  B(d,setup.w-1,.12,.12,glow(amb.rgb),0,-.45,-setup.d/2+.1);
  for(const x of[-5,0,5]){const p=new THREE.PointLight(amb.rgb,night===2?22:5,12,2);p.position.set(x,.8,-setup.d/2-.3);d.add(p);anim.push(q=>p.intensity=(night===2?22:5)*(1+.12*Math.sin(q*Math.PI*2+x)))}
  if(amb.person!==false&&amb.ch.pose===0){const c=figure(true);c.position.set(0,-5.3,setup.d/2+.6);d.add(c)}}
 if(t==='person'&&amb.person!==false)g.add(figure(false));
 world=all;return g}
function build(){clear();scene.environment=tab==='pc'?envMap:null;if(tab==='pc')buildPC();else if(tab==='setup'){scene.background=new THREE.Color(css('--scene'));world.add(new THREE.HemisphereLight(0xdbeafe,0x2a241f,1.8));const d=new THREE.DirectionalLight(0xffffff,1.6);d.position.set(5,10,8);d.castShadow=true;Object.assign(d.shadow.camera,{left:-12,right:12,top:12,bottom:-12});world.add(d);desk()}else room()}

// ---------- paneles ----------
let dl=null;
let lastKey='';
function panel(){const s=$('side'),key=tab+(tab==='amb'?fsel??'':''),top=key===lastKey?s.scrollTop:0;lastKey=key;queueMicrotask(()=>setTimeout(()=>s.scrollTop=top));
 if(tab==='pc'){const{err,need}=check(),tot=Object.keys(C).reduce((a,k)=>a+price(k),0);
  s.innerHTML='<h2>Resultado</h2><dl><dt>Total orientativo</dt><dd>'+tot+' €</dd><dt>Fuente recomendada</dt><dd>'+need+' W</dd></dl>'+(err.length?err.map(e=>`<p class="err">✕ ${e}</p>`).join(''):'<p class="ok">✓ Sin incompatibilidades detectadas</p>')
  +`<h2>Vista</h2><label class="chk"><input type="checkbox" data-v="explode" ${pc.view.explode?'checked':''}>Vista explotada</label><label class="chk"><input type="checkbox" data-v="labels" ${pc.view.labels?'checked':''}>Etiquetas</label><label>Color LED <input type="color" data-v="led" value="${pc.view.led}"></label><h2>Componentes</h2>`
  +Object.entries(C).map(([k,[n,l]])=>`<details class="part" data-acc="pc-${k}"><summary><span>${n}<small>${part(k).n} · ${price(k)} €</small></span></summary><label><select data-k="${k}" aria-label="${n}">${opts(l.map(o=>o.n),pc.sel[k])}</select></label><span class="price">Precio € <input type="number" min="0" data-p="${k}" value="${price(k)}"></span></details>`).join('')+'<p class="note">Comprobación básica; precios y medidas de ejemplo. Verifica las fichas antes de comprar.</p>'}
 if(tab==='setup'){const i=setup.items.find(i=>i.id===setup.sel);
  s.innerHTML=`<h2>Añadir</h2><div class="cat">${Object.entries(ITEMS).map(([k,n])=>`<button data-add="${k}">${n}</button>`).join('')}</div>
  <h2>Seleccionado</h2>${i?`<b>${ITEMS[i.t]}</b><div class="row" style="margin-top:8px"><button data-do="l">⟲ Girar</button><button data-do="r">⟳ Girar</button><button data-do="x">Quitar</button></div>`:'<small>Haz clic en un objeto y arrástralo.</small>'}
  <h2>Mesa</h2><label>Ancho<input type="range" data-s="w" min="10" max="22" value="${setup.w}"></label><label>Fondo<input type="range" data-s="d" min="5" max="10" value="${setup.d}"></label><label>Acabado<select data-s="wood">${opts(WOOD.map(w=>w[0]),setup.wood)}</select></label><button data-do="reset">Restaurar ejemplo</button>`}
 if(tab==='amb'){s.innerHTML=`${(i=>i?`<div class="picked"><b>${FUR[i.t][0]}</b>`+(PETS.includes(i.t)?`<label>Postura<select data-pet="pose">${opts(POSES,i.pose??(i.t==='dog'?2:0))}</select></label><label>Dónde está<select data-pet="on"><option value="">En el suelo</option>${amb.furn.filter(o=>SURF[o.t]&&(o.t!=='tower'||i.t==='cat')).flatMap(o=>SURF[o.t].map((p,lv)=>`<option value="${o.id}:${lv}" ${i.on?.id===o.id&&i.on.lv===lv?'selected':''}>${o.t==='tower'?'Torre, '+['base','nivel 1','nivel 2','arriba'][lv]:'Sobre: '+FUR[o.t][0]}</option>`)).join('')}</select></label><label>Color<br><input type="color" data-pet="col" value="${i.col??PETCOL[i.t]}"></label>`:'')+(PLAIN[i.t]?(o=>`<label>Color<br><input type="color" data-pet="col" value="${o.col}"></label>`+(i.t==='cubes'?`<div class="two">${[['cols','Columnas',5],['rows','Alturas',4]].map(([k,n,m])=>`<label>${n}<select data-pet="${k}">${Array.from({length:m},(_,x)=>`<option ${o[k]===x+1?'selected':''}>${x+1}</option>`).join('')}</select></label>`).join('')}</div>`:`<label>Cajones en altura<select data-pet="rows">${[1,2,3,4].map(x=>`<option ${o.rows===x?'selected':''}>${x}</option>`).join('')}</select></label>`))(opt(i)):'')+`<div class="row" style="margin:8px 0"><button data-fdo="turn">⟳ Girar</button><button data-fdo="del">Quitar</button><button data-fdo="ok">Listo</button></div></div>`:'')(amb.furn.find(o=>o.id===fsel))}<h2>Ambiente</h2><p style="color:var(--mute)">Usa la mesa que montes en Setup.</p><label>Momento<select data-a="time">${opts(['Día','Atardecer','Noche'],amb.time)}</select></label><label>Color LED <input type="color" data-a="rgb" value="${amb.rgb}"></label>
  <label><input type="checkbox" data-a="rain" ${amb.rain?'checked':''}> Lluvia</label><label><input type="checkbox" data-a="spin" ${amb.spin?'checked':''}> Cámara en movimiento</label>
  <label>Pared<select data-a="wall">${opts(WALL.map(w=>w[0]),amb.wall)}</select></label><label>Suelo<select data-a="floor">${opts(FLOOR.map(w=>w[0]),amb.floor)}</select></label>
  <h2>Tamaño de la habitación</h2><label>Ancho<input type="range" data-r="rw" min="24" max="44" step="2" value="${amb.rw}"></label><label>Fondo<input type="range" data-r="rd" min="22" max="40" step="2" value="${amb.rd}"></label>
  <h2>Personaje</h2><label class="chk"><input type="checkbox" data-a="person" ${amb.person!==false?'checked':''}>Mostrar</label><label>Postura<select data-c="pose">${opts(['Sentado en la mesa','De pie (arrástralo)'],amb.ch.pose)}</select></label><label>Tamaño<input type="range" data-c="size" min="0.8" max="1.3" step="0.05" value="${amb.ch.size}"></label><label>Peinado<select data-c="hair">${opts(HAIR,amb.ch.hair)}</select></label>
  <div class="two">${[['hairc','Pelo'],['skin','Piel'],['shirt','Camiseta'],['pants','Pantalón']].map(([k,n])=>`<label>${n}<br><input type="color" data-c="${k}" value="${amb.ch[k]}"></label>`).join('')}</div><label class="chk"><input type="checkbox" data-c="phones" ${amb.ch.phones?'checked':''}>Cascos</label>
  <h2>Muebles</h2><p style="color:var(--mute)">Arrástralos en la habitación.</p>
  <div class="cat">${Object.entries(FUR).filter(([k])=>k!=='person').map(([k,v])=>`<button data-fadd="${k}">+ ${v[0]}</button>`).join('')}</div><p><button data-fdo="reset">Restaurar distribución</button></p>
  <h2>Exportar (16:9)</h2><div class="row"><button data-do="png">Imagen PNG</button><button data-do="gif">GIF en bucle</button></div><p id="exp">${dl?'':'La descarga solo funciona con la página abierta en Claude.'}</p>`}}

// ---------- exportar ----------
let busy=false,base=null;
const sway=p=>{if(tab==='amb'&&amb.spin&&base){const a=Math.sin(p*Math.PI*2)*.07,v=base.clone().sub(ctl.target).applyAxisAngle(THREE.Object3D.DEFAULT_UP,a);cam.position.copy(ctl.target).add(v);cam.lookAt(ctl.target)}};
function frame(p){anim.forEach(f=>f(p));sway(p);ren.render(scene,cam)}
async function exportar(gif){if(busy)return;busy=true;const say=t=>$('exp')&&($('exp').textContent=t),[W,H]=gif?[640,360]:[1920,1080],k=.5; // se renderiza al doble y se reduce para suavizar bordes

 fsel=null;build();panel();base=cam.position.clone();say('Generando…');
 try{ren.setPixelRatio(1);ren.setSize(W/k,H/k,false);cam.aspect=16/9;cam.updateProjectionMatrix();
  let blob;const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';const grab=p=>{frame(p);x.drawImage(ren.domElement,0,0,W,H)};
  if(!gif){grab(0);blob=await new Promise(r=>c.toBlob(r,'image/png'))}
  else{const enc=GIFEncoder(),N=48;
   for(let f=0;f<N;f++){grab(f/N);const px=x.getImageData(0,0,W,H).data,pal=quantize(px,256);enc.writeFrame(applyPalette(px,pal),W,H,{palette:pal,delay:80});say(`Generando GIF… ${Math.round((f+1)/N*100)} %`);await new Promise(r=>setTimeout(r))}
   enc.finish();blob=new Blob([enc.bytes()],{type:'image/gif'})}
  if(!dl)say('Aquí no se puede descargar; ábrela en Claude.');else{await dl.save({filename:gif?'mi-setup.gif':'mi-setup.png',data:blob});say('Listo.')}
 }catch(e){say('No se ha guardado: '+(e?.message||'cancelado'))}
 cam.position.copy(base);base=null;busy=false;size()}

// ---------- eventos ----------
function normalizeAmb(){amb.furn??=mkFur();amb.furn=amb.furn.filter(i=>FUR[i.t]);amb.rw??=32;amb.rd??=28;amb.ch={size:1,pose:0,hair:0,hairc:'#5a3724',skin:'#f0c29a',shirt:'#d9694c',pants:'#34496b',phones:true,...amb.ch};amb.wall??=0;amb.floor??=0}
normalizeAmb();let fsel=null,fdrag=null;
const foot=i=>{const[,a,b]=FUR[i.t],hx=i.t==='desk'?setup.w/2:i.t==='cubes'?(opt(i).cols*CELL+.25)/2:a,hz=i.t==='desk'?setup.d/2+.3:b;return Math.abs(Math.sin(i.r))>.7?[hz,hx]:[hx,hz]};
const fit=i=>{const[hx,hz]=foot(i);const a=amb.rw/2,b=amb.rd/2;i.x=THREE.MathUtils.clamp(i.x,-a+hx,Math.max(-a+hx,a-hx));i.z=THREE.MathUtils.clamp(i.z,-b+hz,Math.max(-b+hz,b-hz))};
// los muebles acompañan a su pared cuando cambia el tamaño
const shift=(dw,dd)=>{for(const i of amb.furn){if(host(i))continue;i.x+=Math.sign(i.x)*dw/2;i.z+=Math.sign(i.z)*dd/2;fit(i)}};
const syncPerson=()=>{const has=amb.furn.some(i=>i.t==='person');if(amb.ch.pose===1&&!has){const n={id:Date.now()+1,t:'person',x:1,z:3,r:0};fit(n);amb.furn.push(n)}if(amb.ch.pose===0)amb.furn=amb.furn.filter(i=>i.t!=='person')};
const rot=(x,z,r)=>[x*Math.cos(r)+z*Math.sin(r),-x*Math.sin(r)+z*Math.cos(r)];
const host=i=>i.on&&amb.furn.find(o=>o.id===i.on.id&&SURF[o.t]);
function sit(i,o,lv,dx,dz){const p=SURF[o.t][lv]??SURF[o.t][0];i.on={id:o.id,lv,dx:o.t==='tower'?p[0]:dx??p[0],dz:o.t==='tower'?p[2]:dz??p[2]};resolve(i)}
function resolve(i){const o=host(i);if(!o)return 0;const[x,z]=rot(i.on.dx,i.on.dz,o.r);i.x=o.x+x;i.z=o.z+z;const h=(SURF[o.t][i.on.lv]??SURF[o.t][0])[1];return typeof h==='function'?h(o):h}
// al soltar una mascota se sube al mueble que tenga debajo
function attach(i){i.on=null;for(const t of['dogbed','tower','night','dresser','cubes','bed','sofa','table','desk']){if(t==='tower'&&i.t!=='cat')continue;
  const o=amb.furn.find(o=>o.t===t&&Math.abs(o.x-i.x)<foot(o)[0]&&Math.abs(o.z-i.z)<foot(o)[1]);if(o){const[dx,dz]=rot(i.x-o.x,i.z-o.z,-o.r);return sit(i,o,t==='tower'?3:0,dx,dz)}}}
function freeSpot(n){const[hx,hz]=foot(n);for(let z=10;z>=-12;z-=2)for(const x of[0,-3,3,-6,6,-9,9,-12,12]){n.x=x;n.z=z;fit(n);
  if(amb.furn.every(o=>{if(o.t==='rug'||host(o))return true;const[a,b]=foot(o);return Math.abs(o.x-n.x)>=a+hx||Math.abs(o.z-n.z)>=b+hz}))return}n.x=0;n.z=2;fit(n)}
const zoom=()=>Math.max(amb.rw/32,amb.rd/28,.92);
const save=()=>{store('hl3d-pc',pc);store('hl3d-setup',setup);store('hl3d-amb',amb)};
const redo=(p=true)=>{build();if(p)panel();save()};
$('side').addEventListener('change',e=>{if(busy)return;const d=e.target.dataset,v=e.target.value;
 if(d.v){pc.view[d.v]=e.target.type==='checkbox'?e.target.checked:v;redo(false)}
 if(d.k){const top=$('side').scrollTop;pc.sel[d.k]=+v;redo();$('side').scrollTop=top} if(d.p){pc.price[d.p+pc.sel[d.p]]=Math.max(0,+v);redo()}
 if(d.s){setup[d.s]=+v;for(const i of setup.items){i.x=THREE.MathUtils.clamp(i.x,-setup.w/2+.5,setup.w/2-.5);i.z=THREE.MathUtils.clamp(i.z,-setup.d/2+.5,setup.d/2-.5)}redo(false)}
 if(d.r){const old=amb[d.r];amb[d.r]=+v;shift(d.r==='rw'?+v-old:0,d.r==='rd'?+v-old:0);const k=zoom();cam.position.set(...VIEW.amb[0]).multiplyScalar(k);redo(false)}
 if(d.c){amb.ch[d.c]=e.target.type==='checkbox'?e.target.checked:['pose','hair','size'].includes(d.c)?+v:v;syncPerson();redo(d.c==='pose')}
 if(d.pet){const i=amb.furn.find(o=>o.id===fsel);if(!i)return;if(d.pet==='on'){const[id,lv]=v.split(':').map(Number),o=amb.furn.find(o=>o.id===id);if(v&&o)sit(i,o,lv);else{const h=host(i);i.on=null;if(h){i.z=h.z+foot(h)[1]+2;i.x=h.x;fit(i)}}}else{i[d.pet]=['pose','cols','rows'].includes(d.pet)?+v:v;if(PLAIN[i.t])fit(i)}redo()}
 if(d.a){amb[d.a]=e.target.type==='checkbox'?e.target.checked:['time','wall','floor'].includes(d.a)?+v:v;redo(false);size()}});
$('side').addEventListener('click',e=>{if(busy)return;const d=e.target.dataset,i=setup.items.find(i=>i.id===setup.sel);
 if(d.add){const n={id:setup.next++,t:d.add,x:0,z:.5,r:0};setup.items.push(n);setup.sel=n.id;redo()}
 if(d.do==='l'||d.do==='r'){i.r+=d.do==='l'?.26:-.26;redo(false)}
 if(d.do==='x'){setup.items=setup.items.filter(o=>o!==i);setup.sel=null;redo()}
 if(d.do==='reset'){setup=mkDef();redo()}
 const fi=amb.furn.find(o=>o.id===fsel);
 if(d.fadd){if(d.fadd==='desk'&&amb.furn.some(o=>o.t==='desk'))return;const n={id:Date.now(),t:d.fadd,x:0,z:2,r:0};const home=PETS.includes(n.t)&&amb.furn.find(o=>o.t===(n.t==='dog'?'dogbed':'tower')&&!amb.furn.some(m=>m.on?.id===o.id));if(home){n.on=null;sit(n,home,home.t==='tower'?3:0)}else{freeSpot(n);if(PETS.includes(n.t))n.on=null}amb.furn.push(n);fsel=n.id;redo()}
 if(d.fdo==='turn'&&fi){fi.r=(fi.r+Math.PI/(PETS.includes(fi.t)?4:2))%(Math.PI*2);if(!host(fi))fit(fi);redo(false)}
 if(d.fdo==='del'&&fi){if(fi.t==='person'){amb.ch.pose=0;amb.person=false}amb.furn=amb.furn.filter(o=>o!==fi);fsel=null;redo()}
 if(d.fdo==='ok'){fsel=null;redo()}
 if(d.fdo==='reset'){amb.furn=mkFur();shift(amb.rw-32,amb.rd-28);syncPerson();fsel=null;redo()}
 if(d.do==='png')exportar(false);if(d.do==='gif')exportar(true)});
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3();let drag=null;
const aim=e=>{const r=ren.domElement.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mouse,cam)};
ren.domElement.addEventListener('pointerdown',e=>{if(tab!=='setup')return;aim(e);let o=ray.intersectObjects(picks,true)[0]?.object;while(o&&o.userData.id===undefined)o=o.parent;
 setup.sel=o?.userData.id??null;if(o){ctl.enabled=false;ren.domElement.setPointerCapture(e.pointerId);const i=setup.items.find(i=>i.id===setup.sel);ray.ray.intersectPlane(plane,hit);drag={i,dx:i.x-hit.x,dz:i.z-hit.z}}redo()},true);
ren.domElement.addEventListener('pointermove',e=>{if(!drag)return;aim(e);if(!ray.ray.intersectPlane(plane,hit))return;const{i}=drag;i.x=THREE.MathUtils.clamp(hit.x+drag.dx,-setup.w/2+.5,setup.w/2-.5);i.z=THREE.MathUtils.clamp(hit.z+drag.dz,-setup.d/2+.5,setup.d/2-.5);build()});
const floor=new THREE.Plane(new THREE.Vector3(0,1,0),5.3);
ren.domElement.addEventListener('pointerdown',e=>{if(tab!=='amb'||busy)return;aim(e);let o=ray.intersectObjects(picks,true)[0]?.object;while(o&&o.userData.f===undefined)o=o.parent;
 const had=fsel;fsel=o?.userData.f??null;if(o){ctl.enabled=false;ren.domElement.setPointerCapture(e.pointerId);const i=amb.furn.find(i=>i.id===fsel);if(ray.ray.intersectPlane(floor,hit))fdrag={i,dx:i.x-hit.x,dz:i.z-hit.z}}
 if(o||had!==null){redo();if(fdrag){const find=id=>picks.find(g=>g.userData.f===id),{i}=fdrag;fdrag.g=find(fsel);
  fdrag.riders=amb.furn.filter(c=>c.on?.id===i.id).map(c=>({c,g:find(c.id)}))}}},true);
ren.domElement.addEventListener('pointermove',e=>{if(!fdrag)return;aim(e);if(!ray.ray.intersectPlane(floor,hit))return;const{i,g}=fdrag,x=i.x,z=i.z,nx=hit.x+fdrag.dx,nz=hit.z+fdrag.dz;
 if(!fdrag.moved){if(Math.hypot(nx-x,nz-z)<.3)return;fdrag.moved=true;if(PETS.includes(i.t)){i.on=null;g.position.y=-5.3}}
 i.x=nx;i.z=nz;fit(i);g.position.x=i.x;g.position.z=i.z;g.userData.box?.box.translate(new THREE.Vector3(i.x-x,0,i.z-z));for(const r of fdrag.riders){resolve(r.c);r.g.position.x=r.c.x;r.g.position.z=r.c.z}});
for(const n of['pointerup','pointercancel'])ren.domElement.addEventListener(n,()=>{if(fdrag){if(fdrag.moved&&PETS.includes(fdrag.i.t))attach(fdrag.i);fdrag=null;redo()}
});
for(const n of['pointerup','pointercancel'])ren.domElement.addEventListener(n,()=>{if(drag){drag=null;save()}ctl.enabled=true});
function size(){if(busy||!sv.clientWidth)return;let w=sv.clientWidth,h=sv.clientHeight;
 if(tab==='amb'){h=Math.min(h,w*9/16);w=h*16/9} // encuadre igual al exportado
 ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.setSize(w,h,false);Object.assign(ren.domElement.style,{width:w+'px',height:h+'px',position:'absolute',left:(sv.clientWidth-w)/2+'px',top:(sv.clientHeight-h)/2+'px'});cam.aspect=w/h;cam.updateProjectionMatrix()}
new ResizeObserver(size).observe(sv);
const VIEW={pc:[[9,4,20],[0,0,0]],setup:[[0,10,17],[0,0,0]],amb:[[108,88,108],[-1,3,-1]]};
$('tabs').onclick=e=>{const t=e.target.closest('button')?.dataset.t;if(!t||busy)return;tab=t;cam.fov=t==='amb'?14:40;cam.far=500;for(const b of $('tabs').children)b.setAttribute('aria-pressed',b.dataset.t===t);
 $('st').hidden=t==='rack';$('rk').style.display=t==='rack'?'':'none';if(t==='rack')return;cam.position.set(...VIEW[t][0]);if(t==='amb')cam.position.multiplyScalar(zoom());ctl.target.set(...VIEW[t][1]);build();panel();size();ctl.update()};
const clock=new THREE.Clock();let time=0;
ren.setAnimationLoop(()=>{const dt=clock.getDelta();if(busy||tab==='rack')return;time+=Math.min(dt,.1);const p=(time/3.84)%1;
 ctl.update();anim.forEach(f=>f(p));
 if(tab==='amb'&&amb.spin&&fsel===null){const s=cam.position.clone();base=s;sway(p);ren.render(scene,cam);cam.position.copy(s);base=null}else ren.render(scene,cam)});
downloader.then(d=>{dl=d;if(tab==='amb')panel()});
addEventListener('restore',()=>{loadPC();setup=store('hl3d-setup')||mkDef();setup.items=setup.items.filter(i=>ITEMS[i.t]);amb=rawAmb();normalizeAmb();fsel=null;if(tab!=='rack'){build();panel()}});

// ---------- tema ----------
const themeBtn=()=>$('theme').textContent=document.documentElement.dataset.theme==='dark'?'☀︎ Claro':'☾ Oscuro';themeBtn();
$('theme').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('hl3d-theme',t)}catch{}themeBtn();dispatchEvent(new Event('themechange'))};
addEventListener('themechange',()=>{if(tab!=='rack'&&!busy)build()});
