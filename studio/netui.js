// Eventos del mapa de red: panel, arrastre de nodos y exportación.
import * as THREE from 'three';
import {NODES} from '../data/net.js';
import {T as RACK} from '../data/rack.js';
import {read} from '../store.js';
import {$,tab} from './state.js';
import {cam,ctl,picks,ren} from './stage.js';
import {net,node,below,saveNet,resetNet} from './network.js';
import {build} from './build.js';
import {panel} from './panels.js';

const redo=(p=true)=>{build();if(p)panel();saveNet()};

$('side').addEventListener('change',e=>{if(tab!=='net')return;const d=e.target.dataset,check=e.target.type==='checkbox',value=check?e.target.checked:e.target.value;
 if(d.nv){net.view[d.nv]=value;redo(false)}
 if(d.rule){net.rules={...net.rules,[d.rule]:value};redo()}
 if(d.vf){const v=net.vlans.find(v=>v.id===+d.id);v[d.vf]=d.vf==='name'?value.trim()||v.name:value;redo()}
 const n=node(net.sel);if(!d.nf||!n)return;
 if(d.nf==='vlan')n.vlan=+value;
 else if(d.nf==='up'){const up=value===''?null:+value;if(up===null||!below(up,n.id))n.up=up}
 else if(d.nf==='name')n.name=value.trim()||NODES[n.t];
 else n[d.nf]=check?value:value.trim();
 redo()});

const freeSpot=(x,z)=>{for(let r=3.5;r<30;r+=3.5)for(let k=0;k<8;k++){const a=Math.PI/2+k*Math.PI/4,p={x:Math.round(x+Math.cos(a)*r),z:Math.round(z+Math.sin(a)*r)};if(net.nodes.every(n=>Math.hypot(n.x-p.x,n.z-p.z)>=3.2))return p}return{x,z}};

$('side').addEventListener('click',e=>{if(tab!=='net')return;const d=e.target.dataset,n=node(net.sel);
 if(d.nadd){const parent=n??net.nodes.find(o=>o.t==='switch')??net.nodes.find(o=>o.t==='router')??net.nodes[0];
  const added={id:net.next++,t:d.nadd,name:NODES[d.nadd],ip:'',vlan:parent.t==='internet'?net.vlans[0].id:parent.vlan,up:parent.id,...freeSpot(parent.x,parent.z),svc:'',ts:false,tun:false,port:false};
  net.nodes.push(added);net.sel=added.id;redo()}
 if(d.vdel&&net.vlans.length>1){const id=+d.vdel;net.vlans=net.vlans.filter(v=>v.id!==id);for(const o of net.nodes)if(o.vlan===id)o.vlan=net.vlans[0].id;if(+net.view.focus===id)net.view.focus='';redo()}
 if(d.ndo==='rack'){const n=importRack();redo();$('nmsg').textContent=n?`${n} equipos traídos del rack.`:'No hay equipos nuevos que traer.'}
 if(d.ndo==='vlan'){const id=Math.max(...net.vlans.map(v=>v.id))+10;net.vlans.push({id,name:'VLAN '+id,color:'#'+new THREE.Color().setHSL(Math.random(),.65,.55).getHexString()});redo()}
 if(d.ndo==='copy'&&n){const c={...n,id:net.next++,ip:'',...freeSpot(n.x,n.z)};net.nodes.push(c);net.sel=c.id;redo()}
 if(d.ndo==='del'&&n&&n.t!=='internet'){for(const o of net.nodes)if(o.up===n.id)o.up=n.up;net.nodes=net.nodes.filter(o=>o!==n);net.sel=null;redo()}
 if(d.ndo==='reset'&&e.target.dataset.sure){resetNet();redo()}
 else if(d.ndo==='reset'){e.target.dataset.sure=1;e.target.textContent='¿Seguro? Pulsa otra vez'}});

// trae al mapa los equipos del rack que tienen red y aún no están
const KIND={router:'router',fw:'firewall',switch:'switch',sw8:'switch',nas:'nas',nas2:'nas',jbod:'nas',server:'server',server2:'server',gpu:'server',mini:'server',custom:'server',pi:'pi',jetson:'pi',kvm:'iot'};
function importRack(){const items=(read('hl3d')?.items??[]).filter(i=>KIND[i.t]&&!net.nodes.some(n=>n.rack===i.id));
 const order=['router','firewall','switch'],rank=i=>(order.indexOf(KIND[i.t])+1)||9;items.sort((a,b)=>rank(a)-rank(b));
 const first=(...types)=>types.map(t=>net.nodes.find(n=>n.t===t)).find(Boolean)??net.nodes[0];
 for(const i of items){const t=KIND[i.t],parent=t==='router'?first('internet'):t==='firewall'||t==='switch'?first('firewall','router'):first('switch','router');
  net.nodes.push({id:net.next++,rack:i.id,t,name:i.name??RACK[i.t].n,ip:'',vlan:parent.t==='internet'?net.vlans[0].id:parent.vlan,up:parent.id,...freeSpot(parent.x,parent.z),svc:(i.svc??[]).join(', '),ts:false,tun:false,port:false})}
 return items.length}

// arrastrar nodos sobre el suelo
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2(),floor=new THREE.Plane(new THREE.Vector3(0,1,0),0),hit=new THREE.Vector3();let drag=null;
const aim=e=>{const r=ren.domElement.getBoundingClientRect();mouse.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mouse,cam)};
ren.domElement.addEventListener('pointerdown',e=>{if(tab!=='net')return;aim(e);let o=ray.intersectObjects(picks,true).find(h=>!h.object.isSprite)?.object;while(o&&o.userData.n===undefined)o=o.parent;
 const had=net.sel;net.sel=o?.userData.n??null;
 if(o){ctl.enabled=false;ren.domElement.setPointerCapture(e.pointerId);const n=node(net.sel);if(ray.ray.intersectPlane(floor,hit))drag={n,dx:n.x-hit.x,dz:n.z-hit.z,x:e.clientX,y:e.clientY}}
 if(o||had!==null)redo()},true);
ren.domElement.addEventListener('pointermove',e=>{if(!drag)return;if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;aim(e);if(!ray.ray.intersectPlane(floor,hit))return;drag.moved=true;
 const clamp=v=>THREE.MathUtils.clamp(Math.round((v)*2)/2,-24,24);drag.n.x=clamp(hit.x+drag.dx);drag.n.z=clamp(hit.z+drag.dz);build()});
for(const name of['pointerup','pointercancel'])ren.domElement.addEventListener(name,()=>{if(drag){drag=null;saveNet()}});
