import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
import {T,GROUPS,SIZES,SERVICES} from './data/rack.js';
import {capture} from './capture.js';
import {downloader} from './download.js';
import {builtPC} from './built.js';
import {PRODUCTS,TOWERS} from './data/products.js';
let S={size:12,width:19,items:[],sel:null,mode:'build',load:30,amb:23,price:.15,next:1};
// medidas tal y como queda colocado (tumbado intercambia alto y ancho)
const placed=i=>{const[w,h,d]=i.dim;return i.flat?[h,w,d]:[w,h,d]};
const RAIL=()=>S.width===10?222:450; // ancho útil en mm
const unitsFor=mm=>Math.max(1,Math.ceil(mm/44.45));
const def=i=>{const d=T[i.t];return{...d,n:i.name??d.n,h:i.dim?unitsFor(placed(i)[1]):i.h??d.h,m:i.dim?+(placed(i)[0]<=222):d.m,lo:i.lo??d.lo,hi:i.hi??d.hi,c:i.col??d.c,wh:i.wh??(i.t==='upsm'?50:i.t==='ups'?200:0)}};
const example=()=>{const mk=(t,u,svc=[])=>({id:S.next++,t,u,svc});S.size=12;S.width=19;S.items=[mk('ups',0),mk('gpu',2,['Plex','arr-stack','Nextcloud','Immich','Docker','Nginx Proxy Manager','Crafty','Mealie']),mk('nas',7),mk('switch',10),mk('router',11)];S.sel=S.items[1].id};

const view=$('view'),ren=new THREE.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));view.prepend(ren.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(42,1,.1,400),ctl=new OrbitControls(cam,ren.domElement);ctl.enableDamping=true;
scene.add(new THREE.HemisphereLight(0xffffff,0x6b6258,1.9));const sun=new THREE.DirectionalLight(0xffffff,1.3);sun.position.set(5,10,8);scene.add(sun);
let grid;function theme(){scene.background=new THREE.Color(css('--scene'));if(grid){scene.remove(grid);grid.dispose()}grid=new THREE.GridHelper(40,40,css('--grid'),css('--grid'));scene.add(grid)}
const world=new THREE.Group();scene.add(world);
const U=.6,DP=3.4;let W=5;
const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.5,metalness:.35,...o});
function box(g,w,h,d,c,x=0,y=0,z=0,o){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c,o));m.position.set(x,y,z);g.add(m);return m}
function canvas(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function label(text,w=2.6){const map=canvas(512,96,x=>{x.font='600 44px system-ui';x.textAlign='center';x.textBaseline='middle';const tw=Math.min(480,x.measureText(text).width)+32;x.fillStyle='#1f242dde';x.beginPath();x.roundRect(256-tw/2,12,tw,72,20);x.fill();x.fillStyle='#fff';x.fillText(text,256,50,480)});
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map,depthTest:false}));s.scale.set(w,w*96/512,1);return s}
function plate(g,text,w,x,y,z){const map=canvas(384,64,c=>{c.font='600 40px system-ui';c.fillStyle='#fff';c.textBaseline='middle';c.fillText(text,4,34,376)});
 const p=new THREE.Mesh(new THREE.PlaneGeometry(w,w/6),new THREE.MeshBasicMaterial({map,transparent:true}));p.position.set(x,y,z);g.add(p)}
let meshes=[],packets=[],air=[],leds=[],spins=[],outage=0;
const led=(g,x,y,z,c=0x22ff88)=>leds.push(box(g,.07,.07,.04,c,x,y,z,{emissive:c,emissiveIntensity:1.3}));
function fan(g,r,x,y,z){const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.035,8,28),mat(0x9ca3af));ring.position.set(x,y,z);g.add(ring);const f=new THREE.Group();f.position.set(x,y,z);for(let k=0;k<3;k++){const b=box(f,r*1.8,r*.28,.02,0x4b5563);b.rotation.z=k*Math.PI/3}g.add(f);spins.push(f)}
// detalles del frontal: ocupan la mitad derecha, el nombre va a la izquierda
function face(g,d,hh){const z=DP/2-.12,x0=-W*.03,x1=W/2-.18,w=x1-x0,mid=(x0+x1)/2,f=d.face;
 if(f.startsWith('ports')){const n=+f.slice(5),cols=n>8?n/2:n,rows=n>8?2:1,s=w/cols;for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){const x=x0+s*(k+.5),y=rows>1?(r?-.11:.11):0;box(g,s*.72,.15,.05,0x0b0d10,x,y,z);if((k+r)%3===0)led(g,x,y+.1,z+.01)}}
 if(f==='net'){for(let k=0;k<4;k++)box(g,.2,.18,.05,0x0b0d10,x0+.2+k*.27,-.04,z);for(let k=0;k<4;k++)led(g,x1-.1-k*.14,.06,z)}
 if(f.startsWith('bays')){const n=+f.slice(4),s=w/n;for(let k=0;k<n;k++){const x=x0+s*(k+.5);box(g,s*.85,hh*.72,.05,0x151922,x,0,z);box(g,s*.55,.07,.06,0x9ca3af,x,hh*.2,z+.01);led(g,x,-hh*.25,z+.04)}}
 if(f==='server'){for(let k=0;k<16;k++)box(g,.04,hh*.6,.04,0x0b0d10,x0+k*w*.045,0,z);led(g,x1-.1,0,z);led(g,x1-.28,0,z,0x38bdf8)}
 if(f==='tower'){const n=w>2?3:2,r=Math.min(hh*.3,w/n*.4);for(let k=0;k<n;k++)fan(g,r,x0+w/n*(k+.5),0,z+.05);led(g,x1,hh*.4,z)}
 if(f==='fans'){for(let k=0;k<3;k++)fan(g,Math.min(.22,w/7),x0+w/3*(k+.5),0,z+.05)}
 if(f==='mini'){box(g,w*.6,hh*.7,.1,0x9ca3af,mid,0,z);for(let k=0;k<3;k++)box(g,.14,.08,.06,0x0b0d10,mid-.3+k*.2,-.05,z+.05);led(g,mid+w*.22,.04,z+.08,0x38bdf8)}
 if(f==='pi'){for(let k=0;k<4;k++){const x=x0+w/4*(k+.5);box(g,w/4*.8,hh*.6,.08,0x15803d,x,0,z);box(g,.16,.1,.06,0xd1d5db,x-.08,-.04,z+.05);led(g,x+.14,.08,z+.06,0xff4444)}}
 if(f==='ups'){box(g,w*.35,hh*.55,.05,0x0f766e,x0+w*.25,0,z,{emissive:0x0f766e,emissiveIntensity:.6});const b=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.08,20),mat(0xd1d5db));b.rotation.x=Math.PI/2;b.position.set(x0+w*.65,0,z);g.add(b);led(g,x1-.1,0,z)}
 if(f==='pdu'){for(let k=0;k<5;k++){const x=x0+w/5*(k+.5);box(g,w/6,.3,.05,0xe7e5e4,x,0,z);box(g,.05,.1,.06,0x111111,x-.06,0,z);box(g,.05,.1,.06,0x111111,x+.06,0,z)}}
 if(f==='cable')for(let k=0;k<5;k++){const t=new THREE.Mesh(new THREE.TorusGeometry(.18,.03,8,20,Math.PI),mat(0x111111));t.position.set(x0+w/5*(k+.5),0,z);t.rotation.x=Math.PI/2;g.add(t)}}

// equipo que no es de rack: apoyado en una bandeja, con su tamaño real
function freeStanding(g,i,d,hh,sel,color){const[mw,mh,md]=placed(i),bw=Math.min(W,mw*W/RAIL()),bh=Math.min(hh-.04,mh*U/44.45),bd=Math.min(DP-.3,md*DP/600),front=(DP-.3)/2,floor=-hh/2+.06;
 box(g,W,.06,DP-.3,0x6b7280,0,-hh/2+.03,0);
 const body=box(g,bw,bh,bd,color,0,floor+bh/2,front-bd/2,sel),y=floor+bh/2,z=front+.02,f=d.face,flatBox=bh<.7;
 box(g,.08,bh*.8,.04,d.c,-bw/2+.08,y,z);
 if(f==='tower'){const tall=bh>bw,n=2,r=Math.min(tall?bw*.3:bh*.3,tall?bh*.14:bw*.14);for(let k=0;k<n;k++)fan(g,r,tall?0:bw*(.08+k*.28),tall?floor+bh*(.22+k*.34):y,z+.04);led(g,bw/2-.14,floor+bh-.14,z)}
 else if(f.startsWith('bays')){const n=+f.slice(4),s=(bw-.24)/n;for(let k=0;k<n;k++){const x=-bw/2+.16+s*(k+.5);box(g,s*.82,bh*.6,.04,0x151922,x,floor+bh*.36,z);led(g,x,floor+bh*.12,z+.03)}}
 else{const n=f.startsWith('ports')?8:3,s=bw*.5/n;for(let k=0;k<n;k++)box(g,s*.7,Math.min(.14,bh*.35),.04,0x0b0d10,s*(k+.5),y-bh*.05,z);led(g,bw/2-.12,y+bh*.22,z)}
 const pw=Math.min(bw*(flatBox?.45:.9),2);plate(g,d.n,pw,-bw/2+.16+pw/2,flatBox?y:floor+bh-.16,z+.03);
 return body}
const load=()=>S.load/100;
const watts=i=>{const d=def(i);return d.lo+(d.hi-d.lo)*load()};
const total=()=>S.items.reduce((a,i)=>a+watts(i),0);
const temp=i=>{const d=def(i);if(!d.hi)return S.amb;const near=S.items.filter(o=>o!==i&&o.u<=i.u+d.h&&i.u<=o.u+def(o).h).reduce((a,o)=>a+watts(o),0);return S.amb+Math.sqrt(watts(i)/d.h)*3.2+near*.035+i.u*.15};
const heatColor=t=>new THREE.Color().setHSL(Math.max(0,Math.min(.62,.62*(1-(t-25)/40))),.8,.5);
const upsMin=()=>{const wh=S.items.reduce((a,i)=>a+def(i).wh,0),w=total();return wh&&w?wh/w*60*.85:0};

function build(){
 world.traverse(o=>{o.geometry?.dispose?.();o.material?.map?.dispose();o.material?.dispose?.()});world.clear();meshes=[];packets=[];air=[];leds=[];spins=[];
 W=S.width===10?3:5;const H=S.size*U;
 for(const x of[-W/2-.12,W/2+.12])for(const z of[-DP/2,DP/2]){box(world,.18,H+.3,.18,0x2f3640,x,(H+.3)/2,z);if(z>0)for(let u=0;u<S.size;u++)box(world,.06,.06,.02,0xd6d3d1,x,.15+u*U+U/2,z+.1)}
 for(const y of[.05,H+.32]){box(world,W+.5,.1,DP+.25,0x3b434f,0,y,0)}
 for(const i of S.items){const d=def(i),hh=d.h*U,g=new THREE.Group();g.position.y=.15+i.u*U+hh/2;
  const sel=S.sel===i.id?{emissive:0xff8a3d,emissiveIntensity:.35}:{};
  if(i.dim){const body=freeStanding(g,i,d,hh,sel,S.mode==='heat'?heatColor(temp(i)):0x2a303a);body.userData.id=i.id;meshes.push(body)}else{
  const body=d.face==='shelf'?box(g,W,.1,DP-.3,0x6b7280,0,-hh/2+.08,0,sel):box(g,W,hh-.05,DP-.3,S.mode==='heat'?heatColor(temp(i)):0x2a303a,0,0,0,sel);body.userData.id=i.id;meshes.push(body);
  box(g,.12,hh-.08,.05,d.c,-W/2+.1,0,DP/2-.12);
  face(g,d,hh);plate(g,d.n,W*.4,-W/2+.25+W*.2,d.face==='shelf'?0:0,DP/2-.09)}
  world.add(g);
  (i.svc||[]).forEach((n,k)=>{const t=label(n,2);t.position.set(W/2+1.3+Math.floor(k/6)*2,g.position.y+(2.5-(k%6))*.4,0);world.add(t)})}
 if(S.mode==='net'){
  const router=S.items.find(i=>i.t==='router'||i.t==='fw');const y=i=>.15+i.u*U+def(i).h*U/2;
  const cloud=new THREE.Vector3(-W/2-4,H+1.2,0);const c=new THREE.Mesh(new THREE.IcosahedronGeometry(.8,1),mat(0x3b82f6,{wireframe:true}));c.position.copy(cloud);world.add(c);
  const cl=label('Internet');cl.position.copy(cloud).y+=1.2;world.add(cl);
  if(router){const sw=S.items.find(i=>i.t==='switch'||i.t==='sw8')||router;const rp=new THREE.Vector3(-W/2-.2,y(router),DP/2),sp=new THREE.Vector3(-W/2-.2,y(sw),DP/2);
   const link=(a,b,c,n)=>{const m=a.clone().lerp(b,.5);m.x-=1.6;m.z+=1;const curve=new THREE.QuadraticBezierCurve3(a,m,b);
    world.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(30)),new THREE.LineBasicMaterial({color:c})));
    for(let k=0;k<n;k++)packets.push({p:box(world,.14,.14,.14,c,0,0,0,{emissive:c,emissiveIntensity:.8}),curve,o:k/n})};
   const n=1+Math.round(load()*8);link(cloud,rp,0x3b82f6,n);if(sw!==router)link(rp,sp,0x14b8a6,n);
   S.items.filter(i=>def(i).host).forEach(i=>link(sp,new THREE.Vector3(-W/2-.2,y(i),DP/2),def(i).c,n))}}
 if(S.mode==='heat')for(let k=0;k<90;k++){const p=box(world,.06,.06,.25,0x38bdf8);p.userData={x:(Math.random()-.5)*W*.95,y:.3+Math.random()*H,o:Math.random()};air.push(p)}
 panel();
}
function panel(){
 const w=total(),kwh=w*730/1000,used=S.items.reduce((a,i)=>a+def(i).h,0),hot=S.items.length?Math.max(...S.items.map(temp)):S.amb,m=upsMin();
 $('stats').innerHTML=[['Ocupación',used+' / '+S.size+'U'],['Consumo',w.toFixed(0)+' W'],['Al mes',kwh.toFixed(0)+' kWh'],['Coste/mes',(kwh*S.price).toFixed(2)+' €'],['Punto más caliente',hot.toFixed(0)+' °C'],['Autonomía SAI',m?m.toFixed(0)+' min':'sin SAI']].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');
 $('loadv').textContent=S.load+' %';$('ambv').textContent=S.amb+' °C';
 const i=S.items.find(i=>i.id===S.sel),el=$('sel');
 if(!i){el.innerHTML='<p class="note">Haz clic en un equipo del rack para editarlo.</p>';return}
 const d=def(i),num=(f,l,v,min,max)=>`<label>${l}<input type="number" data-f="${f}" value="${v}" min="${min}" max="${max}"></label>`;
 el.innerHTML=`<label>Nombre<input data-f="name" maxlength="28" value="${esc(d.n)}"></label><div class="two">${i.dim?'':num('h','Altura (U)',d.h,1,10)}<label>Color<br><input type="color" data-f="col" value="${d.c}"></label>${num('lo','W en reposo',d.lo,0,3000)}${num('hi','W máximo',d.hi,0,3000)}</div>${d.face==='ups'?num('wh','Batería (Wh)',d.wh,0,20000):''}${sizeFields(i)}
 <p class="note">Ahora: ${watts(i).toFixed(0)} W · ${temp(i).toFixed(0)} °C</p><div class="row"><button data-a="1">Subir</button><button data-a="-1">Bajar</button><button data-a="c">Duplicar</button><button data-a="0">Quitar</button></div>`+
 (d.host?'<h2>Servicios</h2><div class="two">'+SERVICES.map(n=>`<label class="chk"><input type="checkbox" data-s value="${n}" ${i.svc.includes(n)?'checked':''}>${n}</label>`).join('')+'</div>':'');
}
// tamaño físico: para torres y cualquier equipo que vaya sobre bandeja
function sizeFields(i){if(!i.dim&&T[i.t].face!=='tower'&&i.t!=='custom')return'';
 const match=i.dim?TOWERS.findIndex(([,m])=>m.join()===i.dim.join()):-1;
 const select=`<label>Tamaño<select data-size><option value="">Formato rack (por U)</option>${TOWERS.map(([n],k)=>`<option value="${k}" ${k===match?'selected':''}>Torre ${n}</option>`).join('')}<option value="custom" ${i.dim&&match<0?'selected':''}>Medidas propias</option></select></label>`;
 if(!i.dim)return select;
 const cm=(k,l)=>`<label>${l} (cm)<input type="number" data-dim="${k}" value="${i.dim[k]/10}" min="2" max="80" step="0.5"></label>`,[w,h,dp]=placed(i);
 return select+`<div class="two">${cm(1,'Alto')}${cm(0,'Ancho')}${cm(2,'Fondo')}</div><label class="chk"><input type="checkbox" data-flat ${i.flat?'checked':''}>Tumbado</label><p class="note">Ocupa ${unitsFor(h)}U.</p>`+
 (w>RAIL()?`<p class="err">✕ No cabe: mide ${w/10} cm de ancho y el rack admite ${RAIL()/10} cm.</p>`:'')+(dp>600&&S.width===19||dp>300&&S.width===10?'<p class="err">✕ Puede sobresalir por fondo.</p>':'')}
// cambia tamaño u orientación; si no cabe donde está, lo mueve a un hueco libre
function resize(i,change){const next={...i,...change},h=def(next).h;let u=free(i.u,h,i)?i.u:0;while(u<=S.size&&!free(u,h,i))u++;
 if(u>S.size){say(`No hay ${h}U libres para ese tamaño: haz hueco o usa un rack mayor.`);return}Object.assign(i,change,{u})}
const free=(u,h,skip)=>u>=0&&u+h<=S.size&&S.items.every(o=>o===skip||u+h<=o.u||u>=o.u+def(o).h);
const say=t=>$('msg').textContent=t;
const HELP={build:'Arrastra para girar · rueda para zoom · clic para editar un equipo',net:'Tráfico desde Internet hasta cada equipo. Necesitas un router o firewall.',heat:'Azul = fresco, rojo = caliente. Prueba a juntar o separar equipos.',power:'Corte de luz simulado.'};
const save=()=>{try{localStorage.setItem('hl3d',JSON.stringify(S))}catch{}};
const refresh=()=>{build();save()};
function place(i){const h=def(i).h;let u=0;while(u<S.size&&!free(u,h))u++;if(u>=S.size){say('No hay hueco: quita algo o usa un rack mayor.');return}i.u=u;S.items.push(i);S.sel=i.id;say(HELP[S.mode]);refresh()}
const fits=p=>S.width===19||(p.dim?p.dim[0]<=222:T[p.base].m);
const productList=()=>PRODUCTS.map((p,k)=>[p,k]).filter(([p])=>fits(p)).map(([p,k])=>`<button data-prod="${k}" title="${p.ref?'Consumo máximo del fabricante':'Consumo orientativo'}">${p.name}<small>${p.brand} · ${p.dim?unitsFor(p.dim[1]):p.h}U · ${p.lo}-${p.hi} W${p.ref?' ✓':''}</small></button>`).join('');
const fromProduct=p=>({id:S.next++,t:p.base,u:0,svc:[],name:p.name,lo:p.lo,hi:p.hi,...(p.dim?{dim:[...p.dim]}:{h:p.h})});
function filterProducts(){const q=$('find').value.trim().toLowerCase();for(const b of $('cat').querySelectorAll('[data-prod]'))b.hidden=!b.textContent.toLowerCase().includes(q)}
function catalog(){const c=$('cat');c.innerHTML=`<h2>Productos reales</h2><input id="find" type="search" placeholder="Buscar marca o modelo" aria-label="Buscar producto"><div class="cat">${productList()}</div><p class="note">✓ consumo máximo publicado por el fabricante; el resto es orientativo. PoE no incluido.</p>`+Object.entries(GROUPS).map(([n,l])=>{const list=l.filter(k=>S.width===19||T[k].m);return list.length?`<h2>${n}</h2><div class="cat">${list.map(k=>`<button data-add="${k}">${T[k].n}<small>${T[k].h}U · ${T[k].hi?T[k].lo+'-'+T[k].hi+' W':'pasivo'}</small></button>`).join('')}</div>`:''}).join('')+(S.width===19?'<button class="wide" data-add="mypc">+ Mi PC (el de la pestaña PC)</button>':'')+'<button class="wide" data-add="custom">+ Equipo personalizado</button>'}
$('cat').oninput=e=>e.target.id==='find'&&filterProducts();
$('cat').onclick=e=>{const b=e.target.closest('[data-add],[data-prod]');if(!b)return;if(b.dataset.prod!==undefined)return place(fromProduct(PRODUCTS[+b.dataset.prod]));place(b.dataset.add==='mypc'?myPC():{id:S.next++,t:b.dataset.add,u:0,svc:[]})};
const myPC=()=>{const{sel,led,dim}=builtPC();const gpu=sel.gpu,cpu=sel.cpu;return{id:S.next++,t:'gpu',u:0,svc:[],name:'Mi PC',lo:gpu.w?55:35,hi:Math.round(cpu.w+gpu.w+90),col:led,dim:[...dim],flat:!fitsSomewhere(unitsFor(dim[1]))}};
const fitsSomewhere=h=>Array.from({length:S.size},(_,u)=>u).some(u=>free(u,h));
$('sel').onclick=e=>{const a=e.target.dataset.a;if(a===undefined)return;const i=S.items.find(i=>i.id===S.sel);
 if(a==='c')return place({...i,id:S.next++,svc:[...i.svc]});const d=+a,h=def(i).h;
 if(!d){S.items=S.items.filter(o=>o!==i);S.sel=null}else{const u=i.u+d;if(free(u,h,i))i.u=u;else{const o=S.items.find(o=>o!==i&&(d>0?o.u===i.u+h:o.u+def(o).h===i.u));
  if(o){if(d>0){o.u=i.u;i.u=o.u+def(o).h}else{i.u=o.u;o.u=i.u+h}}}}refresh()};
$('sel').onchange=e=>{const i=S.items.find(i=>i.id===S.sel),f=e.target.dataset.f,v=e.target.value;
 const{size,dim,flat}=e.target.dataset;
 if(size!==undefined){resize(i,v===''?{dim:undefined,flat:false,h:undefined}:{dim:[...(v==='custom'?i.dim??TOWERS[1][1]:TOWERS[+v][1])]});return refresh()}
 if(dim!==undefined){const next=[...i.dim];next[+dim]=Math.max(20,Math.min(800,Math.round(+v*10)||next[+dim]));resize(i,{dim:next});return refresh()}
 if(flat!==undefined){resize(i,{flat:e.target.checked});return refresh()}
 if(e.target.dataset.s!==undefined)i.svc=e.target.checked?[...i.svc,v]:i.svc.filter(n=>n!==v);
 else if(f==='name')i.name=v.trim()||undefined;else if(f==='col')i.col=v;
 else if(f==='h'){const h=Math.max(1,Math.min(10,Math.round(+v)||1));if(free(i.u,h,i))i.h=h;else say('No hay espacio libre encima para esa altura.')}
 else if(f)i[f]=Math.max(0,+v||0);refresh()};
function setMode(m){S.mode=m;outage=0;for(const b of $('modes').children)b.setAttribute('aria-pressed',b.dataset.m===m);say(HELP[m]);refresh()}
$('modes').onclick=e=>e.target.dataset.m&&setMode(e.target.dataset.m);
for(const[id,k]of[['load','load'],['amb','amb'],['price','price']])$(id).oninput=e=>{S[k]=+e.target.value;outage=0;refresh()};
const frameRack=()=>{const H=S.size*U,dist=Math.max(13,H*1.7);ctl.target.set(0,H/2+.2,0);cam.position.set(dist*.45,H/2+dist*.3,dist*.85);ctl.update()};
$('size').innerHTML=[10,19].map(w=>`<optgroup label="${w===10?'Mini rack 10″':'Rack 19″'}">${SIZES.filter(s=>s[0]===w).map(([,u])=>`<option value="${w}-${u}">${w}″ · ${u}U</option>`).join('')}</optgroup>`).join('');
const syncSize=()=>{$('size').value=S.width+'-'+S.size;catalog()};
$('size').onchange=e=>{const[w,u]=e.target.value.split('-').map(Number);
 const bad=S.items.some(i=>i.u+def(i).h>u)?'Hay equipos por encima de esa altura.':w===10&&S.items.some(i=>!def(i).m)?'Hay equipos de 19″ que no caben en un mini rack. Quítalos o usa "Vaciar".':'';
 if(bad){syncSize();return say(bad)}S.width=w;S.size=u;syncSize();refresh();frameRack()};
$('preset').onclick=()=>{example();syncSize();refresh();frameRack()};
$('clear').onclick=()=>{S.items=[];S.sel=null;refresh()};
let down;ren.domElement.onpointerdown=e=>down=[e.clientX,e.clientY];
ren.domElement.onpointerup=e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;const r=ren.domElement.getBoundingClientRect(),ray=new THREE.Raycaster();
 ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),cam);S.sel=ray.intersectObjects(meshes)[0]?.object.userData.id??null;refresh()};
new ResizeObserver(()=>{const w=view.clientWidth,h=view.clientHeight;if(!w)return;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}).observe(view);
addEventListener('themechange',()=>{theme();build()});
// foto o GIF del rack: los movimientos dan vueltas completas para que el bucle cierre
let exporting=false;
function still(p){
 packets.forEach(k=>k.p.position.copy(k.curve.getPoint((k.o+p)%1)));
 air.forEach(a=>a.position.set(a.userData.x,a.userData.y,DP/2+1-((a.userData.o+p*2)%1)*(DP+2)));
 spins.forEach((f,k)=>f.rotation.z=p*Math.PI*8);
 leds.forEach((l,k)=>l.visible=Math.sin(p*Math.PI*12+k*1.7)>-.6);
 ren.render(scene,cam)}
async function exportRack(gif){if(exporting)return;exporting=true;const note=m=>$('rexp').textContent=m,selected=S.sel;note('Generando…');
 S.sel=null;build();const home=cam.position.clone();cam.position.sub(ctl.target).multiplyScalar(1.15).add(ctl.target);cam.lookAt(ctl.target);
 try{const blob=await capture({renderer:ren,camera:cam,gif,frame:still,progress:n=>note(`Generando GIF… ${n} %`)});
  const dl=await downloader;if(!dl)note('Aquí no se puede descargar.');else{await dl.save({filename:'mi-rack.'+(gif?'gif':'png'),data:blob});note('Listo.')}
 }catch(e){note('No se ha guardado: '+(e?.message||'cancelado'))}
 cam.position.copy(home);S.sel=selected;ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.setSize(view.clientWidth,view.clientHeight);cam.aspect=view.clientWidth/view.clientHeight;cam.updateProjectionMatrix();exporting=false;build()}
$('rpng').onclick=()=>exportRack(false);$('rgif').onclick=()=>exportRack(true);
const clock=new THREE.Clock();let t=0;
ren.setAnimationLoop(()=>{if(exporting)return;const dt=Math.min(clock.getDelta(),.1);t+=dt;ctl.update();
 packets.forEach(k=>k.p.position.copy(k.curve.getPoint((k.o+t*.35)%1)));
 air.forEach(p=>p.position.set(p.userData.x,p.userData.y,DP/2+1-((p.userData.o+t*(.2+load()*.6))%1)*(DP+2)));
 let off=false;
 if(S.mode==='power'){outage+=dt;const m=upsMin(),sim=outage*2;off=sim>=m;say(off?(m?`SAI agotado a los ${m.toFixed(0)} min. Todo apagado.`:'Sin SAI: todo se apaga al instante.'):`Sin luz · minuto ${sim.toFixed(0)} de ${m.toFixed(0)} con batería`)}
 if(!off)spins.forEach(f=>f.rotation.z+=dt*(3+load()*14));
 leds.forEach((l,k)=>{l.visible=!off&&Math.sin(t*(2+load()*14)+k*1.7)>-.6});
 ren.render(scene,cam)});
function start(saved,framed){if(saved?.items)S=saved;else{try{const s=JSON.parse(localStorage.getItem('hl3d'));s?.items?S=s:example()}catch{example()}}
 S.width??=19;S.items=S.items.filter(i=>T[i.t]);$('load').value=S.load;$('amb').value=S.amb;$('price').value=S.price;theme();syncSize();setMode(S.mode);if(framed!==S.width+'-'+S.size)frameRack()}
addEventListener('restore',()=>{const framed=S.width+'-'+S.size;S={size:12,width:19,items:[],sel:null,mode:'build',load:30,amb:23,price:.15,next:1};start(null,framed)});
window.claude?.hot?.snapshot(()=>S);
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data);
