// Mapa de red: estado, escena 3D y panel lateral.
import * as THREE from 'three';
import {NODES,mkNet} from '../data/net.js';
import {B,Cy,M,anim,glow,picks,scene,world} from './stage.js';
import {css,store,opts} from './state.js';

export let net;
const load=()=>{net=store('hl3d-net');if(!net?.nodes?.length||!net.vlans?.length)net=mkNet();net.nodes=net.nodes.filter(n=>NODES[n.t]);net.view={...mkNet().view,...net.view}};
load();
addEventListener('restore',load);
export const saveNet=()=>store('hl3d-net',net);
export const resetNet=()=>net=mkNet();

export const node=id=>net.nodes.find(n=>n.id===id);
const vlan=id=>net.vlans.find(v=>v.id===id)??net.vlans[0];
// ¿`id` cuelga (directa o indirectamente) de `root`? Evita conexiones en bucle.
export const below=(id,root)=>{const seen=new Set();for(let n=node(id);n&&!seen.has(n.id);n=node(n.up)){if(n.id===root)return true;seen.add(n.id)}return false};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);

// ---------- 3D ----------
export function tag(lines,y){const c=document.createElement('canvas');c.width=512;c.height=lines.length>1?150:96;const x=c.getContext('2d');
 x.font='600 44px system-ui';const w=Math.min(500,Math.max(...lines.map(l=>x.measureText(l).width))+40);x.fillStyle='#1f242de6';x.beginPath();x.roundRect(256-w/2,4,w,c.height-8,20);x.fill();
 x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(lines[0],256,50,470);if(lines[1]){x.font='36px ui-monospace,monospace';x.fillStyle='#b8c2d1';x.fillText(lines[1],256,105,470)}
 const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;const s=new THREE.Sprite(new THREE.SpriteMaterial({map,depthTest:false}));s.scale.set(4,4*c.height/512,1);s.position.y=y;s.renderOrder=1;return s}

function model(t,g){const dark=0x232a36,grey=0x9aa3b2,V=(w,h,d,c,x=0,y=0,z=0)=>B(g,w,h,d,c,x,y,z),led=(x,y,z)=>V(.1,.1,.05,glow(0x22ff88),x,y,z);
 const screen=(w,h,y,z)=>{V(w,h,.12,dark,0,y,z);V(w-.15,h-.15,.02,glow(0x1d4ed8),0,y,z+.07)};
 if(t==='internet'){for(const[x,y,r]of[[0,1.3,.9],[-.8,1,.65],[.85,1,.7],[.3,1.7,.6]]){const s=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),M(0x93c5fd));s.position.set(x,y,0);g.add(s)}return 2.9}
 if(t==='router'){V(2,.45,1.3,dark,0,.4);for(const x of[-.75,.75])Cy(g,.05,1,dark,x,1,-.45);for(let k=0;k<4;k++)led(-.45+k*.3,.4,.68);return 2}
 if(t==='firewall'){V(1.9,.6,1.3,0xb91c1c,0,.4);for(let k=0;k<3;k++)V(.4,.18,.05,0xfecaca,-.55+k*.55,.4,.68);return 1.5}
 if(t==='switch'){V(2.4,.4,1,dark,0,.35);for(let k=0;k<8;k++){V(.18,.15,.05,0x0b0d10,-.95+k*.27,.3,.52);led(-.95+k*.27,.47,.52)}return 1.3}
 if(t==='ap'){Cy(g,.8,.25,0xe5e7eb,0,.35);for(const r of[.45,.75,1.05]){const a=new THREE.Mesh(new THREE.TorusGeometry(r,.035,8,32,Math.PI/2),glow(0x38bdf8));a.rotation.z=Math.PI/4;a.position.y=.55;g.add(a)}return 2.2}
 if(t==='server'){V(1.5,2.2,1.6,dark,0,1.15);for(let k=0;k<4;k++){V(1.3,.3,.05,0x374151,0,.45+k*.45,.82);led(.45,.45+k*.45,.86)}return 2.9}
 if(t==='vm'){V(1,1,1,M(0x8b5cf6,{transparent:true,opacity:.7}),0,.75);V(.45,.45,.45,glow(0x8b5cf6),0,.75);return 1.9}
 if(t==='nas'){V(1.6,1.4,1.3,dark,0,.75);for(let k=0;k<4;k++){V(.3,1.05,.05,0x4b5563,-.54+k*.36,.75,.67);led(-.54+k*.36,.35,.71)}return 2.1}
 if(t==='pi'){V(1.3,.2,.9,0x15803d,0,.3);V(.35,.15,.35,0x111318,-.15,.45);V(.3,.25,.3,grey,.45,.5,.2);return 1.2}
 if(t==='pc'){V(.7,1.5,1.3,dark,-.85,.8);led(-.85,1.35,.67);screen(1.5,1,1,0);V(.2,.4,.15,grey,0,.35);return 2.2}
 if(t==='laptop'){V(1.5,.1,1,grey,0,.25);screen(1.5,.95,.77,-.55);return 1.8}
 if(t==='phone'){V(.65,1.3,.12,dark,0,.85);V(.55,1.1,.02,glow(0x1d4ed8),0,.85,.07);return 2}
 if(t==='tv'){screen(2.3,1.35,1.15,0);V(.9,.12,.6,dark,0,.25);V(.15,.35,.15,dark,0,.4);return 2.3}
 if(t==='iot'){Cy(g,.6,.45,0xf1f5f9,0,.45);led(0,.72,.3);return 1.4}
 if(t==='camera'){Cy(g,.08,.8,grey,0,.5);V(.7,.6,.8,0xf1f5f9,0,1.2);const l=Cy(g,.2,.15,0x111318,0,1.2,.45);l.rotation.x=Math.PI/2;return 2.1}
 if(t==='vps'){for(let k=0;k<3;k++){Cy(g,.75,.35,0x475569,0,.35+k*.45);led(0,.35+k*.45,.76)}return 2.2}
 return 1.5}

function link(a,b,color,{lift=0,packets=2,dashed=false,dim=false}={}){
 const mid=a.clone().lerp(b,.5);mid.y+=lift;const curve=new THREE.QuadraticBezierCurve3(a,mid,b);
 if(dashed){const geo=new THREE.BufferGeometry().setFromPoints(curve.getPoints(60)),line=new THREE.Line(geo,new THREE.LineDashedMaterial({color,dashSize:.4,gapSize:.25}));line.computeLineDistances();world.add(line)}
 else world.add(new THREE.Mesh(new THREE.TubeGeometry(curve,32,.07,8),M(color,{transparent:dim,opacity:dim?.2:1})));
 if(net.view.traffic&&!dim)for(let k=0;k<packets;k++){const p=B(world,.2,.2,.2,glow(color));anim.push(t=>p.position.copy(curve.getPoint((t+k/packets)%1)))}}

export function netScene(){
 scene.background=new THREE.Color(css('--scene'));
 world.add(new THREE.HemisphereLight(0xffffff,0x6b6258,1.9));const sun=new THREE.DirectionalLight(0xffffff,1.3);sun.position.set(8,16,10);world.add(sun);
 world.add(new THREE.GridHelper(50,50,css('--grid'),css('--grid')));
 const {view}=net,out=n=>view.focus!==''&&n.vlan!==+view.focus&&!net.rules?.[view.focus+'>'+n.vlan]&&n.t!=='internet';
 const at=(n,y=.3)=>new THREE.Vector3(n.x,y,n.z);
 for(const n of net.nodes){const g=new THREE.Group(),dim=out(n);g.position.set(n.x,0,n.z);g.userData.n=n.id;
  const pad=Cy(g,1.5,.12,M(n.t==='internet'?0x93c5fd:vlan(n.vlan).color,{transparent:true,opacity:dim?.15:.55}),0,.06);pad.castShadow=false;
  const h=model(n.t,g);
  if(dim)g.traverse(o=>{if(o.isMesh&&o!==pad){o.material.transparent=true;o.material.opacity=.18}});
  if(net.sel===n.id){const r=new THREE.Mesh(new THREE.TorusGeometry(1.7,.09,8,48),glow(0xff5a1f));r.rotation.x=Math.PI/2;r.position.y=.12;g.add(r)}
  if(view.labels&&!dim)g.add(tag(view.ips&&n.ip?[n.name,n.ip]:[n.name],h+.5));
  world.add(g);picks.push(g)}
 const cloud=net.nodes.find(n=>n.t==='internet');
 for(const n of net.nodes){const up=node(n.up);if(up)link(at(up),at(n),n.t==='internet'||up.t==='internet'?'#3b82f6':vlan(n.vlan).color,{dim:out(n)})}
 if(cloud)for(const n of net.nodes){if(out(n)||n===cloud)continue;
  if(view.tun&&n.tun)link(at(cloud,1.6),at(n,1.2),'#f97316',{lift:7,packets:3});
  if(n.port)link(at(cloud,1.2),at(n,.9),'#ef4444',{lift:4,dashed:true,packets:2})}
 if(view.ts){const ts=net.nodes.filter(n=>n.ts&&!out(n));ts.forEach((a,i)=>ts.slice(i+1).forEach(b=>link(at(a,1),at(b,1),'#a855f7',{lift:4,dashed:true,packets:1})))}
}

// ---------- panel ----------
export function netPanel(){
 const n=node(net.sel),v=net.view,chk=(k,label)=>`<label class="chk"><input type="checkbox" data-nv="${k}" ${v[k]?'checked':''}>${label}</label>`;
 const field=(f,label,value,max)=>`<label>${label}<input data-nf="${f}" value="${esc(value)}" maxlength="${max}"></label>`;
 const sel=!n?'<p class="note">Haz clic en un nodo para editarlo. Arrástralo para moverlo.</p>':field('name','Nombre',n.name,28)+(n.t==='internet'?'':
  `<label>Tipo<select data-nf="t">${Object.entries(NODES).filter(([k])=>k!=='internet').map(([k,l])=>`<option value="${k}" ${k===n.t?'selected':''}>${l}</option>`).join('')}</select></label>`
  +field('ip','IP',n.ip,39)
  +`<label>VLAN<select data-nf="vlan">${net.vlans.map(x=>`<option value="${x.id}" ${x.id===n.vlan?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>`
  +`<label>Conectado a<select data-nf="up"><option value="">Sin conexión</option>${net.nodes.filter(o=>!below(o.id,n.id)).map(o=>`<option value="${o.id}" ${o.id===n.up?'selected':''}>${esc(o.name)}</option>`).join('')}</select></label>`
  +field('svc','Servicios',n.svc,120)
  +[['ts','En Tailscale'],['tun','Publicado por Cloudflare Tunnel'],['port','Puerto abierto en el router']].map(([k,l])=>`<label class="chk"><input type="checkbox" data-nf="${k}" ${n[k]?'checked':''}>${l}</label>`).join('')
  +'<div class="row"><button data-ndo="copy">Duplicar</button><button data-ndo="del">Quitar</button></div>');
 const open=net.nodes.filter(o=>o.port);
 return `${open.length?`<p class="err">✕ Con puerto abierto (línea roja): ${open.map(o=>esc(o.name)).join(', ')}</p>`:'<p class="ok">✓ Ningún puerto abierto</p>'}<h2>Nodo seleccionado</h2>${sel}
 <h2>Añadir</h2><p class="note">Se conecta al nodo seleccionado.</p><div class="cat">${Object.entries(NODES).filter(([k])=>k!=='internet').map(([k,l])=>`<button data-nadd="${k}">${l}</button>`).join('')}</div>
 <h2>Desde el rack</h2><p class="note">Añade al mapa los equipos del rack que aún no estén.</p><button data-ndo="rack">Traer equipos del rack</button><p id="nmsg" role="status"></p>
 <h2>VLANs</h2>${net.vlans.map(x=>`<div class="vlan"><input type="color" data-vf="color" data-id="${x.id}" value="${x.color}" aria-label="Color"><input data-vf="name" data-id="${x.id}" value="${esc(x.name)}" maxlength="24" aria-label="Nombre"><button data-vdel="${x.id}" aria-label="Quitar VLAN" ${net.vlans.length<2?'disabled':''}>✕</button></div>`).join('')}<button data-ndo="vlan">+ VLAN</button>
 <h2>Reglas entre VLANs</h2><p class="note">Marca a quién puede acceder cada una. Al resaltar una VLAN se ven también las que alcanza. Es una anotación: no configura tu firewall.</p>
 ${net.vlans.map(a=>`<fieldset><legend>${esc(a.name)} accede a</legend>${net.vlans.filter(b=>b!==a).map(b=>`<label class="chk"><input type="checkbox" data-rule="${a.id}>${b.id}" ${net.rules?.[a.id+'>'+b.id]?'checked':''}>${esc(b.name)}</label>`).join('')}</fieldset>`).join('')}
 <h2>Vista</h2><label>Resaltar VLAN<select data-nv="focus"><option value="">Todas</option>${net.vlans.map(x=>`<option value="${x.id}" ${String(x.id)===String(v.focus)?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>
 ${chk('labels','Nombres')}${chk('ips','Direcciones IP')}${chk('traffic','Tráfico animado')}${chk('tun','Cloudflare Tunnel (naranja)')}${chk('ts','Tailscale (morado)')}
 <div class="row"><button data-do="png">Imagen PNG</button><button data-do="gif">GIF en bucle</button><button data-ndo="reset">Restaurar ejemplo</button></div><p id="exp" role="status"></p>`}
