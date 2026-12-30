// Habitación, personaje, mascotas y muebles de la vista Ambiente.
import * as THREE from 'three';
import {B,Cy,M,anim,glow,picks,scene,setWorld,world} from './stage.js';
import {CELL,FLOOR,PETCOL,PETS,PLAIN,WALL,opt} from '../data/studio.js';
import {amb,busy,fsel,setup} from './state.js';
import {attach,foot,resolve} from './placement.js';
import {desk,item} from './setup.js';
export function room(){const t=amb.time,night=t===2,sky=[0xa8d8ff,0xffa86b,0x141b45][t];scene.background=new THREE.Color([0xf4e1a6,0xe9b384,0x1d2142][t]);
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
export function figure(sit){const c=new THREE.Group(),h=amb.ch,hc=h.hairc;c.scale.setScalar(h.size);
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
export function animal(i){const g=new THREE.Group(),dog=i.t==='dog',pose=i.pose??(dog?2:0),col=i.col??PETCOL[i.t],fur=M(col),dark=M(new THREE.Color(col).multiplyScalar(.65)),ink=M(0x1d1a1a);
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
export function plain(g,i){const{col,cols,rows}=opt(i),m=M(col,{roughness:.75,metalness:0}),line=M(new THREE.Color(col).multiplyScalar(.6)),V=(w,h,d,c,x=0,y=0,z=0)=>B(g,w,h,d,c,x,y,z);
 if(i.t==='cubes'){const w=cols*CELL+.25,h=rows*CELL+.25,D=2.1;
  for(let r=0;r<=rows;r++)V(w,.25,D,m,0,.125+r*CELL);
  for(let c=0;c<=cols;c++)V(.25,h,D,m,-w/2+.125+c*CELL,h/2);return}
 const night=i.t==='night',w=night?2.6:6,dh=night?.9:1.3,legs=.6,h=rows*dh,D=night?2.2:2.4,n=night?1:cols;
 for(const x of[-w/2+.25,w/2-.25])for(const z of[-D/2+.25,D/2-.25])V(.25,legs,.25,line,x,legs/2,z);
 V(w,h,D,m,0,legs+h/2);V(w+.2,.2,D+.15,m,0,legs+h+.1);
 for(let r=0;r<rows;r++)for(let c=0;c<n;c++){const x=-w/2+w/n*(c+.5),y=legs+dh*(r+.5);V(w/n-.12,dh-.12,.08,line,x,y,D/2);V(w/n-.24,dh-.24,.1,m,x,y,D/2+.04);V(.55,.12,.14,0x3a3a3f,x,y+dh*.18,D/2+.14)}}
export function furniture(t,i){const g=new THREE.Group(),all=world;setWorld(g);const V=(w,h,d,c,x=0,y=0,z=0)=>B(g,w,h,d,c,x,y,z),night=amb.time;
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
 if(t==='desk'){const d=new THREE.Group();d.position.y=5.3;g.add(d);setWorld(d);desk();
  B(d,setup.w-1,.12,.12,glow(amb.rgb),0,-.45,-setup.d/2+.1);
  for(const x of[-5,0,5]){const p=new THREE.PointLight(amb.rgb,night===2?22:5,12,2);p.position.set(x,.8,-setup.d/2-.3);d.add(p);anim.push(q=>p.intensity=(night===2?22:5)*(1+.12*Math.sin(q*Math.PI*2+x)))}
  if(amb.person!==false&&amb.ch.pose===0){const c=figure(true);c.position.set(0,-5.3,setup.d/2+.6);d.add(c)}}
 if(t==='person'&&amb.person!==false)g.add(figure(false));
 setWorld(all);return g}
