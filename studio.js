// Entrada de PC, Setup y Ambiente: eventos, pestañas, animación y tema.
import * as THREE from 'three';
import {$,amb,busy,fsel,loadAmb,loadPC,loadSetup,pc,resetSetup,save,setFsel,setTab,setup,tab} from './studio/state.js';
import {PETS,PLAIN,mkFur} from './data/studio.js';
import {anim,cam,ctl,picks,ren,scene,size} from './studio/stage.js';
import {attach,fit,foot,freeSpot,host,resolve,shift,sit,syncPerson,zoom} from './studio/placement.js';
import {build} from './studio/build.js';
import './studio/netui.js';
import './studio/serverui.js';
import {saveNet} from './studio/network.js';
import {exportar,sway} from './studio/export.js';
import {panel} from './studio/panels.js';
let fdrag=null;
save();saveNet();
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
 if(d.do==='reset'){resetSetup();redo()}
 const fi=amb.furn.find(o=>o.id===fsel);
 if(d.fadd){if(d.fadd==='desk'&&amb.furn.some(o=>o.t==='desk'))return;const n={id:Date.now(),t:d.fadd,x:0,z:2,r:0};const home=PETS.includes(n.t)&&amb.furn.find(o=>o.t===(n.t==='dog'?'dogbed':'tower')&&!amb.furn.some(m=>m.on?.id===o.id));if(home){n.on=null;sit(n,home,home.t==='tower'?3:0)}else{freeSpot(n);if(PETS.includes(n.t))n.on=null}amb.furn.push(n);setFsel(n.id);redo()}
 if(d.fdo==='turn'&&fi){fi.r=(fi.r+Math.PI/(PETS.includes(fi.t)?4:2))%(Math.PI*2);if(!host(fi))fit(fi);redo(false)}
 if(d.fdo==='del'&&fi){if(fi.t==='person'){amb.ch.pose=0;amb.person=false}amb.furn=amb.furn.filter(o=>o!==fi);setFsel(null);redo()}
 if(d.fdo==='ok'){setFsel(null);redo()}
 if(d.fdo==='reset'){amb.furn=mkFur();shift(amb.rw-32,amb.rd-28);syncPerson();setFsel(null);redo()}
 if(d.do==='png')exportar(false);if(d.do==='gif')exportar(true)});
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3();let drag=null;
const aim=e=>{const r=ren.domElement.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mouse,cam)};
ren.domElement.addEventListener('pointerdown',e=>{if(tab!=='setup')return;aim(e);let o=ray.intersectObjects(picks,true)[0]?.object;while(o&&o.userData.id===undefined)o=o.parent;
 setup.sel=o?.userData.id??null;if(o){ctl.enabled=false;ren.domElement.setPointerCapture(e.pointerId);const i=setup.items.find(i=>i.id===setup.sel);ray.ray.intersectPlane(plane,hit);drag={i,dx:i.x-hit.x,dz:i.z-hit.z}}redo()},true);
ren.domElement.addEventListener('pointermove',e=>{if(!drag)return;aim(e);if(!ray.ray.intersectPlane(plane,hit))return;const{i}=drag;i.x=THREE.MathUtils.clamp(hit.x+drag.dx,-setup.w/2+.5,setup.w/2-.5);i.z=THREE.MathUtils.clamp(hit.z+drag.dz,-setup.d/2+.5,setup.d/2-.5);build()});
const floor=new THREE.Plane(new THREE.Vector3(0,1,0),5.3);
ren.domElement.addEventListener('pointerdown',e=>{if(tab!=='amb'||busy)return;aim(e);let o=ray.intersectObjects(picks,true)[0]?.object;while(o&&o.userData.f===undefined)o=o.parent;
 const had=fsel;setFsel(o?.userData.f??null);if(o){ctl.enabled=false;ren.domElement.setPointerCapture(e.pointerId);const i=amb.furn.find(i=>i.id===fsel);if(ray.ray.intersectPlane(floor,hit))fdrag={i,dx:i.x-hit.x,dz:i.z-hit.z}}
 if(o||had!==null){redo();if(fdrag){const find=id=>picks.find(g=>g.userData.f===id),{i}=fdrag;fdrag.g=find(fsel);
  fdrag.riders=amb.furn.filter(c=>c.on?.id===i.id).map(c=>({c,g:find(c.id)}))}}},true);
ren.domElement.addEventListener('pointermove',e=>{if(!fdrag)return;aim(e);if(!ray.ray.intersectPlane(floor,hit))return;const{i,g}=fdrag,x=i.x,z=i.z,nx=hit.x+fdrag.dx,nz=hit.z+fdrag.dz;
 if(!fdrag.moved){if(Math.hypot(nx-x,nz-z)<.3)return;fdrag.moved=true;if(PETS.includes(i.t)){i.on=null;g.position.y=-5.3}}
 i.x=nx;i.z=nz;fit(i);g.position.x=i.x;g.position.z=i.z;g.userData.box?.box.translate(new THREE.Vector3(i.x-x,0,i.z-z));for(const r of fdrag.riders){resolve(r.c);r.g.position.x=r.c.x;r.g.position.z=r.c.z}});
for(const n of['pointerup','pointercancel'])ren.domElement.addEventListener(n,()=>{if(fdrag){if(fdrag.moved&&PETS.includes(fdrag.i.t))attach(fdrag.i);fdrag=null;redo()}
});
for(const n of['pointerup','pointercancel'])ren.domElement.addEventListener(n,()=>{if(drag){drag=null;save()}ctl.enabled=true});
const VIEW={srv:[[0,23,17],[0,0,1]],net:[[0,22,23],[0,0,0]],pc:[[9,4,20],[0,0,0]],setup:[[0,10,17],[0,0,0]],amb:[[108,88,108],[-1,3,-1]]};
$('tabs').onclick=e=>{const t=e.target.closest('button')?.dataset.t;if(!t||busy)return;setTab(t);cam.fov=t==='amb'?14:40;cam.far=500;for(const b of $('tabs').children)b.setAttribute('aria-pressed',b.dataset.t===t);
 $('st').hidden=t==='rack';$('rk').style.display=t==='rack'?'':'none';if(t==='rack')return;cam.position.set(...VIEW[t][0]);if(t==='amb')cam.position.multiplyScalar(zoom());if(t==='net'||t==='srv')cam.position.multiplyScalar(Math.min(1.9,Math.max(1,1.3*$('sv').clientHeight/$('sv').clientWidth)));ctl.target.set(...VIEW[t][1]);build();panel();size();ctl.update()};
const clock=new THREE.Clock();let time=0;
ren.setAnimationLoop(()=>{const dt=clock.getDelta();if(busy||tab==='rack')return;time+=Math.min(dt,.1);const p=(time/3.84)%1;
 ctl.update();anim.forEach(f=>f(p));
 if(tab==='amb'&&amb.spin&&fsel===null){const s=cam.position.clone();sway(p,s);ren.render(scene,cam);cam.position.copy(s)}else ren.render(scene,cam)});
addEventListener('restore',()=>{loadPC();loadSetup();loadAmb();setFsel(null);if(tab!=='rack'){build();panel()}});

// ---------- tema ----------
const themeBtn=()=>$('theme').innerHTML=document.documentElement.dataset.theme==='dark'?'☀︎<span class="lbl"> Claro</span>':'☾<span class="lbl"> Oscuro</span>';themeBtn();
$('theme').setAttribute('aria-label','Cambiar tema');
$('theme').onclick=()=>{const t=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=t;try{localStorage.setItem('hl3d-theme',t)}catch{}themeBtn();dispatchEvent(new Event('themechange'))};
addEventListener('themechange',()=>{if(tab!=='rack'&&!busy)build()});
