// Pestaña Proxmox: datos importados, escena 3D y panel.
import * as THREE from 'three';
import {B,Cy,M,anim,glow,picks,scene,world} from './stage.js';
import {css,store} from './state.js';
import {tag} from './network.js';

const GB=1024**3;
const c=(name,image,ports='',state='running')=>({name,image,ports,state});
const g=(id,name,type,maxmem,docker=[],status='running',ip='')=>({id,name,type,node:'pve',status,cpu:.08,maxcpu:4,mem:maxmem*GB*.6,maxmem:maxmem*GB,maxdisk:64*GB,ips:ip?[ip]:[],docker,note:''});
const EXAMPLE={example:true,date:'',nodes:[{name:'pve',status:'online',cpu:.12,maxcpu:12,mem:19*GB,maxmem:32*GB}],
 guests:[g(100,'media','lxc',8,[c('plex','plexinc/pms-docker','32400'),c('sonarr','linuxserver/sonarr','8989'),c('radarr','linuxserver/radarr','7878')],'running','192.168.1.20'),
  g(101,'docker-vm','vm',12,[c('nextcloud','nextcloud','8080'),c('immich','immich-server','2283'),c('nginx-proxy','nginx-proxy-manager','80, 443'),c('mealie','mealie','9925','exited')],'running','192.168.1.21'),
  g(102,'pihole','lxc',1,[],'running','192.168.1.2'),g(103,'windows-pruebas','vm',8,[],'stopped')],
 storage:[{name:'local-lvm',node:'pve',used:180*GB,total:480*GB},{name:'datos',node:'pve',used:5200*GB,total:8000*GB}]};

export let srv;
export const view={stopped:true,labels:true,query:''};
export let picked=null; // {g:id} o {g:id,c:índice}
export const setPicked=v=>picked=v;
export let live=false;
const load=()=>{if(live){picked=null;return}const saved=store('hl3d-srv');srv=saved?.guests?saved:EXAMPLE;picked=null};
load();
addEventListener('restore',load);

const esc=s=>String(s??'').replace(/[&<>"']/g,x=>`&#${x.charCodeAt(0)};`);
const num=v=>Number.isFinite(+v)?+v:0,text=(v,max=120)=>String(v??'').replace(/[<>"`]/g,'').slice(0,max);
// valida y limpia lo que venga del archivo
export function parseScan(raw){const d=JSON.parse(raw);if(d?.app!=='builder-3d-proxmox'||!Array.isArray(d.guests))throw new Error('no es un archivo de proxmox-scan.py');
 return{date:text(d.date,30),
  nodes:(d.nodes??[]).slice(0,16).map(n=>({name:text(n.name,40),status:text(n.status,12),cpu:num(n.cpu),maxcpu:num(n.maxcpu),mem:num(n.mem),maxmem:num(n.maxmem)})),
  guests:d.guests.slice(0,200).map(x=>({id:num(x.id),name:text(x.name,60),type:x.type==='vm'?'vm':'lxc',node:text(x.node,40),status:text(x.status,12),cpu:num(x.cpu),maxcpu:num(x.maxcpu),mem:num(x.mem),maxmem:num(x.maxmem),maxdisk:num(x.maxdisk),note:text(x.note,160),
   ips:(x.ips??[]).slice(0,8).map(i=>text(i,45)),docker:(x.docker??[]).slice(0,100).map(k=>({name:text(k.name,60),image:text(k.image),state:text(k.state,16),ports:text(ports(k.ports),200)}))})),
  storage:(d.storage??[]).slice(0,32).map(s=>({name:text(s.name,40),node:text(s.node,40),used:num(s.used),total:num(s.total)}))}}

const size=b=>b>=1024*GB?(b/1024/GB).toFixed(1)+' TB':(b/GB).toFixed(b<10*GB?1:0)+' GB';
export const matches=(x,k)=>{const q=view.query.toLowerCase();if(!q)return true;const hit=o=>`${o.name} ${o.image??''} ${o.ports??''}`.toLowerCase().includes(q);return k?hit(x)||hit(k):hit(x)||x.docker.some(hit)};
// puertos publicados, sin repetir las variantes IPv4 e IPv6
export const ports=s=>[...new Set(String(s).split(',').map(p=>p.trim().replace(/^(0\.0\.0\.0|\[?::\]?):/,'').replace(/->.*$/,'')).filter(Boolean))].join(', ');

// ---------- 3D ----------
const CELL=4.8,TILE=3.2;
export function serverScene(){
 scene.background=new THREE.Color(css('--scene'));
 world.add(new THREE.HemisphereLight(0xffffff,0x6b6258,1.9));const sun=new THREE.DirectionalLight(0xffffff,1.3);sun.position.set(8,16,10);world.add(sun);
 world.add(new THREE.GridHelper(80,80,css('--grid'),css('--grid')));
 const names=[...new Set([...srv.nodes.map(n=>n.name),...srv.guests.map(x=>x.node)])];
 const blocks=names.map(name=>{const guests=srv.guests.filter(x=>x.node===name&&(view.stopped||x.status==='running')),disks=srv.storage.filter(s=>s.node===name);
  const cols=Math.max(2,Math.ceil(Math.sqrt(guests.length)),Math.ceil(disks.length/2)),rows=Math.max(1,Math.ceil(guests.length/cols));
  return{name,guests,disks,cols,rows,w:cols*CELL+1,d:rows*CELL+4}});
 let x0=-(blocks.reduce((a,b)=>a+b.w+2,-2))/2;
 for(const n of blocks){const info=srv.nodes.find(i=>i.name===n.name),cx=x0+n.w/2,back=-n.d/2;
  B(world,n.w,.3,n.d,0x39424f,cx,.15,0);
  const nl=tag(info?[n.name,`${info.maxcpu} hilos · ${size(info.mem)} de ${size(info.maxmem)}`]:[n.name],1);nl.position.set(cx,.8,n.d/2+1.2);world.add(nl);
  n.disks.forEach((s,k)=>{const x=x0+1.2+k*(n.w-2.4)/Math.max(1,n.disks.length-1||1),z=back+1.6,used=s.total?Math.min(1,s.used/s.total):0,h=2.4;
   Cy(world,.75,h,M(0x9ca3af,{transparent:true,opacity:.28}),x,.3+h/2,z);if(used)Cy(world,.68,h*used,used>.85?0xef4444:0x38bdf8,x,.3+h*used/2,z);
   if(view.labels){const t=tag([s.name,`${size(s.used)} de ${size(s.total)}`],0);t.position.set(x,.3+h+.7,z);world.add(t)}});
  n.guests.forEach((q,k)=>{const x=x0+.5+CELL*(k%n.cols+.5),z=back+3.6+CELL*(Math.floor(k/n.cols)+.5),on=q.status==='running',dim=!matches(q),sel=picked&&picked.g===q.id;
   const h=.5+Math.min(3,Math.sqrt(q.maxmem/GB)*.55),group=new THREE.Group();group.position.set(x,.3,z);group.userData.pick={g:q.id};
   const color=!on?0x9ca3af:q.type==='vm'?0x8b5cf6:0x0d9488,opacity=dim?.15:on?1:.4;
   B(group,TILE,h,TILE,M(color,{transparent:opacity<1,opacity,emissive:sel&&picked.c===undefined?0xff8a3d:0,emissiveIntensity:.5}),0,h/2);
   if(on&&!dim){const lamp=B(group,.2,.2,.08,glow(0x22ff88),TILE/2-.35,h-.3,TILE/2+.03);anim.push(t=>lamp.visible=Math.sin(t*Math.PI*4+q.id)>-.7)}
   const per=Math.max(3,Math.ceil(Math.sqrt(q.docker.length))),step=(TILE-.3)/per;let top=h;
   q.docker.forEach((d,j)=>{const up=d.state==='running',hidden=!matches(q,d),s=new THREE.Group(),me=sel&&picked.c===j,side=Math.min(.7,step*.75);s.userData.pick={g:q.id,c:j};
    s.position.set(-(TILE-.3)/2+step*(j%per+.5),h,-(TILE-.3)/2+step*(Math.floor(j/per)+.5));
    B(s,side,side,side,M(up?0x38bdf8:0xef4444,{transparent:hidden||dim,opacity:hidden||dim?.15:1,emissive:me?0xff8a3d:0,emissiveIntensity:.8}),0,side/2+.03);group.add(s);picks.push(s);top=h+side+.03;
    if(me||view.query&&!hidden){const t=tag([d.name],0);t.position.set(s.position.x,h+side+.6,s.position.z);group.add(t)}});
   if(view.labels&&!dim){const t=tag([q.name,`${q.type.toUpperCase()} ${q.id} · ${size(q.maxmem)}`],0);t.position.set(0,.35,TILE/2+.7);group.add(t)}
   world.add(group);picks.push(group)});
  x0+=n.w+2}
}

// ---------- panel ----------
export function serviceList(){const rows=srv.guests.flatMap(q=>q.docker.map((d,j)=>({q,d,j}))).filter(({q,d})=>matches(q,d)&&(view.stopped||q.status==='running'));
 return rows.map(({q,d,j})=>`<button class="svc" data-pg="${q.id}" data-pc="${j}"><span class="${d.state==='running'?'ok':'err'}">●</span> ${esc(d.name)}<small>${esc(q.name)}${d.ports?' · '+esc(ports(d.ports)):''}</small></button>`).join('')||'<p class="note">No hay contenedores que coincidan.</p>'}
export function serverPanel(){
 const on=srv.guests.filter(q=>q.status==='running'),all=srv.guests.flatMap(q=>q.docker),sum=(list,k)=>list.reduce((a,x)=>a+x[k],0),ram=sum(srv.nodes,'maxmem');
 const q=srv.guests.find(x=>x.id===picked?.g),d=q&&picked.c!==undefined?q.docker[picked.c]:null,rows=list=>`<dl>${list.map(([a,b])=>`<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>`;
 const detail=d?rows([['Contenedor',d.name],['Imagen',d.image],['Estado',d.state],['Puertos',ports(d.ports)||'sin publicar'],['Está en',q.name],['IP',q.ips[0]??'desconocida']])
  :q?rows([['Nombre',q.name],['Tipo',`${q.type==='vm'?'VM':'LXC'} ${q.id}`],['Estado',q.status],['CPU',`${(q.cpu*100).toFixed(0)} % de ${q.maxcpu}`],['RAM',q.status==='running'?`${size(q.mem)} de ${size(q.maxmem)}`:size(q.maxmem)],['Disco',size(q.maxdisk)],['IP',q.ips.join(', ')||'desconocida'],['Contenedores',q.docker.length]])+(q.note?`<p class="note">${esc(q.note)}</p>`:'')
  :'<p class="note">Haz clic en una VM, un LXC o un contenedor.</p>';
 return `${srv.example?'<p class="note"><b>Esto es un ejemplo.</b> Importa tu servidor abajo.</p>':`<p class="note">${live?`<b>Automático.</b> Último escaneo: ${esc(srv.date)}.`:`Foto del ${esc(srv.date)}. No se actualiza sola.`}</p>`}
 <h2>Resumen</h2>${rows([['VMs y LXC encendidos',`${on.length} de ${srv.guests.length}`],['Contenedores activos',`${all.filter(x=>x.state==='running').length} de ${all.length}`],['RAM usada',`${size(sum(srv.nodes,'mem'))} de ${size(ram)}`],['RAM asignada',size(sum(on,'maxmem'))]])}
 <h2>Seleccionado</h2>${detail}
 <h2>Servicios</h2><input type="search" data-sq placeholder="Buscar nombre, imagen o puerto" value="${esc(view.query)}" aria-label="Buscar servicio"><div id="svcs">${serviceList()}</div>
 ${live?'':`<h2>Importar</h2><ol class="note"><li>Copia <code>proxmox-scan.py</code> del repositorio a tu Proxmox.</li><li>Como root: <code>python3 proxmox-scan.py</code></li><li>Trae aquí el <code>proxmox.json</code> que genera.</li></ol>
 <label class="file">Importar proxmox.json<input type="file" accept=".json,application/json" data-sfile hidden></label> ${srv.example?'':'<button data-sdo="clear">Volver al ejemplo</button>'}<p id="smsg" role="status"></p>`}
 <h2>Vista</h2><label class="chk"><input type="checkbox" data-sv="stopped" ${view.stopped?'checked':''}>Mostrar apagados</label><label class="chk"><input type="checkbox" data-sv="labels" ${view.labels?'checked':''}>Nombres</label>
 <p class="note">Morado: VM · verde: LXC · gris: apagado. La altura indica la RAM. Los cubos son contenedores (rojo si están parados).</p>
 <div class="row"><button data-do="png">Imagen PNG</button><button data-do="gif">GIF en bucle</button></div><p id="exp" role="status"></p>`}

// en Docker, auto-proxmox.sh deja aquí el escaneo más reciente
let last='';
async function poll(){try{const r=await fetch('live/proxmox.json',{cache:'no-store'});if(!r.ok)return;
  const body=await r.text();if(body===last)return;srv=parseScan(body);last=body;live=true;window.liveScan=srv;dispatchEvent(new Event('srvdata'))}catch{/* sin datos en directo */}}
poll();setInterval(poll,60000);
