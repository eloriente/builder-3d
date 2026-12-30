import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
// Los elementos nuevos van siempre al final para no alterar selecciones guardadas. Precios y medidas orientativos.
const cs=(n,f,gpu,p,col=0x23272f)=>({n,f,gpu,p,col});
const bd=(n,s,r,f,p)=>({n,s,r,f,p});const cp=(n,s,w,p,ig=1)=>({n,s,w,p,ig});const gp=(n,w,l,p,fans=2)=>({n,w,l,p,fans});
export const C={
case:['Caja',[cs('ITX compacta',['ITX'],300,110),cs('mATX media',['ITX','mATX'],340,80),cs('ATX torre',['ITX','mATX','ATX'],400,100),cs('ATX torre blanca',['ITX','mATX','ATX'],380,120,0xe9e9e6),cs('Full tower',['ITX','mATX','ATX'],450,180),cs('ITX aluminio',['ITX'],330,160,0x9aa0a8)]],
board:['Placa base',[bd('AM5 B650 mATX DDR5','AM5','DDR5','mATX',140),bd('AM5 B650 ITX DDR5','AM5','DDR5','ITX',210),bd('AM4 B550 ATX DDR4','AM4','DDR4','ATX',110),bd('LGA1700 B760 ATX DDR5','1700','DDR5','ATX',150),bd('AM5 X870 ATX DDR5','AM5','DDR5','ATX',260),bd('AM4 B450 mATX DDR4','AM4','DDR4','mATX',70),bd('LGA1700 B760 mATX DDR4','1700','DDR4','mATX',115),bd('LGA1851 B860 mATX DDR5','1851','DDR5','mATX',150),bd('LGA1851 Z890 ATX DDR5','1851','DDR5','ATX',270)]],
cpu:['Procesador',[cp('Ryzen 5 7600','AM5',88,200),cp('Ryzen 7 7800X3D','AM5',162,380),cp('Ryzen 5 5600','AM4',76,120,0),cp('Core i5-14600K','1700',181,260),cp('Ryzen 5 9600X','AM5',88,230),cp('Ryzen 7 9800X3D','AM5',162,480),cp('Ryzen 9 9950X','AM5',230,600),cp('Ryzen 5 5600G','AM4',88,120),cp('Ryzen 7 5700X3D','AM4',142,230,0),cp('Core i7-14700K','1700',253,380),cp('Core Ultra 5 245K','1851',159,300),cp('Core Ultra 7 265K','1851',250,380)]],
cool:['Refrigeración',[{n:'Aire 1 torre',max:130,p:35,type:'air',t:1},{n:'Aire doble torre',max:220,p:80,type:'air',t:2},{n:'Líquida 240',max:250,p:110,type:'aio',t:2},{n:'Líquida 360',max:320,p:150,type:'aio',t:3},{n:'Perfil bajo',max:95,p:45,type:'low',t:1},{n:'De serie',max:90,p:0,type:'low',t:1}]],
ram:['Memoria',[{n:'16 GB DDR4',r:'DDR4',k:2,p:45},{n:'32 GB DDR4',r:'DDR4',k:2,p:80},{n:'32 GB DDR5',r:'DDR5',k:2,p:120},{n:'64 GB DDR5 (4 módulos)',r:'DDR5',k:4,p:230},{n:'64 GB DDR4 (4 módulos)',r:'DDR4',k:4,p:150},{n:'16 GB DDR5',r:'DDR5',k:2,p:70},{n:'64 GB DDR5 (2 módulos)',r:'DDR5',k:2,p:220},{n:'96 GB DDR5',r:'DDR5',k:2,p:330}]],
gpu:['Gráfica',[gp('Sin gráfica',0,0,0),gp('GTX 1650 Super',100,230,100),gp('RTX 4060',115,245,300),gp('RTX 4070 Super',220,300,620,3),gp('RTX 4090',450,340,1900,3),gp('RTX 3060 12GB',170,240,280),gp('Intel Arc B580',190,270,270),gp('RX 7600',165,220,260),gp('RTX 4060 Ti',160,250,400),gp('RX 9070 XT',304,320,700,3),gp('RTX 5070',250,300,600),gp('RTX 5080',360,340,1100,3),gp('RTX 5090',575,360,2300,3)]],
disk:['Disco principal',[{n:'NVMe 1 TB',p:75,k:'nvme'},{n:'NVMe 2 TB',p:140,k:'nvme'},{n:'HDD 4 TB',p:100,k:'hdd'},{n:'NVMe 500 GB',p:45,k:'nvme'},{n:'NVMe 4 TB',p:280,k:'nvme'},{n:'SSD SATA 1 TB',p:70,k:'ssd'}]],
disk2:['Disco secundario',[{n:'Ninguno',p:0},{n:'HDD 4 TB',p:100,k:'hdd'},{n:'HDD 8 TB',p:180,k:'hdd'},{n:'SSD SATA 1 TB',p:70,k:'ssd'},{n:'NVMe 2 TB',p:140,k:'nvme'}]],
psu:['Fuente',[{n:'450 W',w:450,p:50},{n:'650 W',w:650,p:85},{n:'850 W',w:850,p:125},{n:'1000 W',w:1000,p:170},{n:'550 W',w:550,p:65},{n:'750 W',w:750,p:105},{n:'1200 W',w:1200,p:230}]],
fans:['Ventiladores de caja',[{n:'3 ventiladores',p:25,k:3},{n:'Sin extra',p:0,k:0},{n:'6 ventiladores',p:55,k:6}]]};
export const DEFAULT={case:1,board:0,cpu:0,cool:0,ram:2,gpu:2,disk:0,disk2:0,psu:1,fans:0};

export function check(part){const [c,b,cpu,co,r,g,ps,d2]=['case','board','cpu','cool','ram','gpu','psu','disk2'].map(part),err=[];
 const need=Math.round((cpu.w+g.w+90)*1.3);
 if(cpu.s!==b.s)err.push('El procesador no encaja en el socket de la placa.');
 if(r.r!==b.r)err.push(`La placa necesita memoria ${b.r}.`);
 if(r.k===4&&b.f==='ITX')err.push('Las placas ITX suelen tener solo 2 ranuras de RAM.');
 if(!c.f.includes(b.f))err.push(`La placa ${b.f} no cabe en la caja.`);
 if(g.l>c.gpu)err.push('La gráfica es demasiado larga para la caja.');
 if(cpu.w>co.max)err.push('La refrigeración se queda corta.');
 if(co.t===3&&c.f.at(-1)!=='ATX')err.push('El radiador de 360 no suele caber en esa caja.');
 if(co.n==='Aire doble torre'&&c.f.at(-1)==='ITX')err.push('La doble torre no suele caber en cajas ITX.');
 if(ps.w<need)err.push(`Fuente justa: se recomiendan ${need} W.`);
 if(!g.w&&!cpu.ig)err.push('Este procesador no tiene gráfica integrada y no hay dedicada.');
 return {err,need}}

const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.45,metalness:.4,...o});
const glow=c=>M(c,{emissive:c,emissiveIntensity:1.1});
function R(g,w,h,d,m,x=0,y=0,z=0,r=.06){const o=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.1,h/2.1,d/2.1)),m.isMaterial?m:M(m));o.position.set(x,y,z);g.add(o);return o}
function Cy(g,r,h,m,x,y,z,axis='z'){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,24),m.isMaterial?m:M(m));if(axis==='z')o.rotation.x=Math.PI/2;if(axis==='x')o.rotation.z=Math.PI/2;o.position.set(x,y,z);g.add(o);return o}
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function text(g,str,w,x,y,z,color='#fff'){const map=tex(512,80,c=>{c.font='700 48px system-ui';c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(str,256,42,500)});const p=new THREE.Mesh(new THREE.PlaneGeometry(w,w*80/512),new THREE.MeshBasicMaterial({map,transparent:true}));p.position.set(x,y,z);g.add(p);return p}
function tag(g,str,x,y,z){const map=tex(512,96,c=>{c.font='600 40px system-ui';const w=Math.min(490,c.measureText(str).width+36);c.fillStyle='#20242cee';c.beginPath();c.roundRect(256-w/2,14,w,68,18);c.fill();c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(str,256,50,460)});const s=new THREE.Sprite(new THREE.SpriteMaterial({map,depthTest:false}));s.scale.set(3.4,.64,1);s.position.set(x,y,z);g.add(s)}
// ventilador con marco, aspas curvas y aro luminoso
function fan(g,anim,r,x,y,z,color,speed=6){const f=new THREE.Group();f.position.set(x,y,z);g.add(f);
 f.add(new THREE.Mesh(new THREE.TorusGeometry(r,r*.09,10,40),M(0x14161b)));const l=new THREE.Mesh(new THREE.TorusGeometry(r*.88,r*.035,8,40),glow(color));l.position.z=.04;f.add(l);
 const rot=new THREE.Group();f.add(rot);const s=new THREE.Shape();s.moveTo(0,0);s.quadraticCurveTo(r*.55,r*.05,r*.62,r*.55);s.quadraticCurveTo(r*.3,r*.78,r*.02,r*.8);s.quadraticCurveTo(r*.18,r*.4,0,0);
 const geo=new THREE.ShapeGeometry(s),mat=M(0x3a404c,{side:2,transparent:true,opacity:.92});for(let k=0;k<7;k++){const b=new THREE.Mesh(geo,mat);b.rotation.z=k*Math.PI*2/7;b.rotation.y=.25;rot.add(b)}
 Cy(f,r*.22,.12,0x1b1e25,0,0,.02);anim.push(p=>rot.rotation.z=-p*Math.PI*2*speed);return f}
function cable(g,pts,color,r=.05){const curve=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));g.add(new THREE.Mesh(new THREE.TubeGeometry(curve,32,r,8),M(color,{metalness:0,roughness:.8})))}
function pcbTexture(){return tex(512,512,c=>{c.fillStyle='#14231c';c.fillRect(0,0,512,512);c.strokeStyle='#2f5a45';c.lineWidth=2;for(let i=0;i<150;i++){const x=(i*97)%512,y=(i*61)%512,l=20+(i*13)%90;c.beginPath();c.moveTo(x,y);c.lineTo(x+l,y);c.lineTo(x+l+18,y+18);c.stroke();c.fillStyle='#b9a15a';c.fillRect(x-2,y-2,5,5)}})}

export function buildPC({world,anim,part,price,view,led}){
 const c=part('case'),b=part('board'),g=part('gpu'),co=part('cool'),{err}=check(part);
 const big=c.f.at(-1)==='ATX',cw=big?9:c.f.at(-1)==='mATX'?8:7,ch=big?10:9.2,ex=view.explode?1:0;
 const layer=(z,name,at)=>{const l=new THREE.Group();l.position.z=ex*z;world.add(l);if(view.labels&&name)tag(l,name,...at);return l};
 // caja: fondo, marco, patas y cristal
 const box=layer(-1.2),cm=M(c.col,{metalness:.55,roughness:.4});
 R(box,cw,ch,.18,cm,0,0,-1.55);for(const y of[-ch/2,ch/2])R(box,cw+.2,.28,3.4,cm,0,y,0);for(const x of[-cw/2,cw/2]){R(box,.24,ch,.24,cm,x,0,1.55);R(box,.24,ch,.24,cm,x,0,-1.55)}
 R(box,.12,ch,3,M(c.col,{transparent:true,opacity:.35}),-cw/2,0,0);
 for(const x of[-cw/2+.8,cw/2-.8])for(const z of[-1.1,1.1])Cy(box,.3,.3,0x111318,x,-ch/2-.28,z,'y');
 Cy(box,.14,.08,glow(led),cw/2-.6,ch/2+.17,1,'y');
 if(!ex){const glass=new THREE.Mesh(new THREE.PlaneGeometry(cw,ch),new THREE.MeshStandardMaterial({color:0x9fc4e8,transparent:true,opacity:.07,metalness:1,roughness:.05,depthWrite:false}));glass.position.z=1.68;box.add(glass)}
 for(let k=0;k<part('fans').k;k++){const front=k<3,f=fan(box,anim,.95,cw/2-.55,1.9-(k%3)*2.05+(front?0:0),front?.55:-.75,led,4);f.rotation.y=-Math.PI/2}
 // placa base
 const k={ITX:.74,mATX:.86,ATX:1}[b.f],bw=5.6*k+(b.f==='ITX'?.4:0),bh=b.f==='ITX'?4.4:6.6*k,bx=-cw/2+.5+bw/2,top=ch/2-.7,by=top-bh/2;
 const mb=layer(0,b.n,[bx-bw*.55,top+.75,0]);
 const pcb=new THREE.Mesh(new THREE.BoxGeometry(bw,bh,.14),[M(0x14231c),M(0x14231c),M(0x14231c),M(0x14231c),new THREE.MeshStandardMaterial({map:pcbTexture(),roughness:.6,metalness:.2}),M(0x14231c)]);pcb.position.set(bx,by,-1.25);mb.add(pcb);
 const sx=bx-bw*.1,sy=top-1.55;
 R(mb,.55,bh*.34,.55,0x3b414d,bx-bw/2+.35,top-bh*.19,-.92);R(mb,bw*.45,.5,.5,0x3b414d,sx,top-.35,-.95);
 for(let i=0;i<9;i++)R(mb,.06,bh*.33,.05,0x8b929e,bx-bw/2+.12+i*.06,top-bh*.19,-.62,.01);
 R(mb,1.4,1.4,.1,0x9ca3af,sx,sy,-1.13);for(let i=0;i<10;i++)Cy(mb,.09,.26,0xb8bec8,sx-.85,sy-.7+i*.16,-1.05);
 for(let i=0;i<4;i++)R(mb,.12,2.5,.12,0x111318,sx+1.15+i*.2,sy,-1.14,.02);
 R(mb,.35,1.1,.35,0x0f1115,bx+bw/2-.22,sy-.2,-1.02);for(let i=0;i<3;i++)R(mb,.3,.22,.3,0x2a2f38,bx+bw/2-.2,by-bh*.25-i*.3,-1.04);
 const py=by-bh*.08;for(let i=0;i<(b.f==='ITX'?1:3);i++)R(mb,bw*.68,.14,.16,0x15171c,bx-bw*.1,py-i*.75,-1.12,.02);
 R(mb,1.1,1.1,.28,M(0x4b5260,{metalness:.8}),bx+bw*.26,by-bh*.33,-1.05,.12);text(mb,b.s,.8,bx+bw*.26,by-bh*.33,-.9);
 // procesador y refrigeración
 const cpu=layer(1.3,part('cpu').n,[sx,sy+1.2,0]);R(cpu,.9,.9,.12,M(0xd5d9df,{metalness:.9,roughness:.25}),sx,sy,-1.04,.02);text(cpu,part('cpu').n.split(' ').pop(),.8,sx,sy,-.97,'#222');
 const cl=layer(2.8,co.n,[sx,sy-1.4,1]),fins=M(0xc3c9d2,{metalness:.85,roughness:.3});
 if(co.type==='air'){const towers=co.t===2?[-.62,.62]:[0];for(const dx of towers)for(let i=0;i<20;i++)R(cl,co.t===2?.8:1.5,.035,1.7,fins,sx+dx,sy-.8+i*.085,-.05,.01);
  for(const dx of towers)for(const z of[-.6,-.1,.4])Cy(cl,.07,1.9,M(0xc8844a,{metalness:.9}),sx+dx,sy,z,'y');fan(cl,anim,.8,sx,sy,.95,led,7)}
 else if(co.type==='low'){R(cl,.9,.9,.2,0xc8844a,sx,sy,-.88);for(let i=0;i<14;i++)R(cl,.045,1.5,.45,fins,sx-.7+i*.108,sy,-.55,.01);fan(cl,anim,.75,sx,sy,-.18,led,8)}
 else{Cy(cl,.68,.4,0x15171c,sx,sy,-.75);const ring=new THREE.Mesh(new THREE.TorusGeometry(.55,.05,8,36),glow(led));ring.position.set(sx,sy,-.52);cl.add(ring);text(cl,'AIO',.8,sx,sy,-.53);
  const n=co.t,rw=Math.min(n*1.75,cw-.6),ry=ch/2-.5;R(cl,rw,.55,1.5,0x1b1e25,0,ry+ex*1.5,.35);for(let i=0;i<30;i++)R(cl,.03,.56,1.4,0x49505c,-rw/2+.2+i*(rw-.4)/29,ry+ex*1.5,.36,.01);
  const fr=Math.min(.8,rw/n/2.1);for(let i=0;i<n;i++){const f=fan(cl,anim,fr,-rw/2+rw/n*(i+.5),ry-.45+ex*1.5,.35,led,6);f.rotation.x=Math.PI/2}
  for(const d of[-.2,.2])cable(cl,[[sx+d,sy+.6,-.7],[sx+1.2+d,sy+1.2,.5],[rw/2-.3+d,ry-.2+ex*1.5,.6]],0x14161b,.11)}
 // memoria
 const r=part('ram'),ram=layer(2,r.n,[sx+1.6,sy+1.75,0]);
 for(let i=0;i<r.k;i++){const x=sx+1.15+(r.k===2?i*2+1:i)*.2;R(ram,.09,2.35,.5,0x14532d,x,sy,-.88,.01);R(ram,.15,2.3,.42,M(0x2b303a,{metalness:.7}),x,sy,-.76,.04);R(ram,.13,2.2,.1,glow(led),x,sy,-.49,.03)}
 // gráfica
 if(g.l){const len=g.l/55,gx=bx-bw/2+.15+len/2,gy=py-.45,gl=layer(3.4,g.n,[gx,gy-1.2,0]),h=g.w>300?1.25:.95;
  R(gl,len,.14,1.95,M(0x3a404c,{metalness:.8}),gx,gy+h/2,-.15,.04);R(gl,len-.1,.08,1.8,0x14532d,gx,gy+h/2-.14,-.2,.02);
  R(gl,len,h*.55,1.9,0x23272f,gx,gy,-.15,.14);for(let i=0;i<Math.floor(len*6);i++)R(gl,.04,.3,1.75,0x8b929e,gx-len/2+.15+i*.16,gy+h/2-.28,-.2,.01);
  const fr=Math.min(.78,len/g.fans/2.15);for(let i=0;i<g.fans;i++){const f=fan(gl,anim,fr,gx-len/2+len/g.fans*(i+.5),gy-h*.28-.06,-.1,led,8);f.rotation.x=Math.PI/2}
  R(gl,len*.8,.07,.05,glow(led),gx,gy+.1,.83,.02);text(gl,g.n,Math.min(2.6,len*.8),gx,gy-.12,.82);
  R(gl,.08,1.5,2,M(0xb8bec8,{metalness:.9}),gx-len/2-.08,gy,-.15,.02);
  if(g.w>75){R(gl,.5,.2,.3,0x111318,gx+len*.2,gy+h/2+.1,.55);for(let i=0;i<4;i++)cable(gl,[[gx+len*.2-.18+i*.12,gy+h/2+.2,.55],[cw/2-1.4+i*.08,gy+.9,.9],[cw/2-1.5+i*.1,-ch/2+1.7,.4]],i%2?0x2a2f38:0x7b8494,.04)}}
 // almacenamiento
 const drive=(k,l,x,y,z,n)=>{if(k==='nvme'){R(l,1.5,.36,.07,0x111827,x,y,z,.02);R(l,1,.34,.09,M(0x6b7280,{metalness:.8}),x+.15,y,z+.05,.02);text(l,'NVMe',.6,x+.15,y,z+.11)}else{R(l,1.7,k==='hdd'?.7:.35,1.4,M(k==='hdd'?0x9ca3af:0x23272f,{metalness:.7}),x,y,z);text(l,n,1.3,x,y,z+.71,k==='hdd'?'#222':'#fff')}};
 const d1=part('disk'),d2=part('disk2'),st=layer(2.2,d1.n,[bx-1.6,by-bh*.34-.6,0]);
 if(d1.k==='nvme')drive('nvme',st,bx-bw*.18,py+.42,-1.08);else drive(d1.k,st,cw/2-1.2,-ch/2+2.6,.3,d1.n);
 if(d2.k==='nvme')drive('nvme',st,bx-bw*.18,by-bh*.4,-1.08);else if(d2.k)drive(d2.k,st,cw/2-1.2,-ch/2+1.7,.3,d2.n);
 // fuente y cableado
 const ps=layer(1.8,'Fuente '+part('psu').n,[-cw/2+1.9,-ch/2+2,1]),px=-cw/2+1.8,yy=-ch/2+.95;
 R(ps,3,1.55,2.5,0x1b1e25,px,yy,0,.1);text(ps,part('psu').n,1.8,px,yy,1.27);R(ps,3.01,.08,2.51,glow(led),px,yy-.5,0,.02);
 for(let i=0;i<6;i++)cable(ps,[[px+1.4,yy+.2,-.4+i*.09],[bx+bw/2+.4,yy+1.2,-.7],[bx+bw/2+.25,sy-.9+i*.09,-.6],[bx+bw/2-.3,sy-.7+i*.16,-.95]],i%2?0x2a2f38:0x7b8494,.035);
 if(err.length)R(world,cw+.3,.12,.12,glow(0xef4444),0,ch/2+.3,1.6,.04)}
