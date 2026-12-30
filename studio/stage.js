// Renderizador, cámara y utilidades de geometría que comparten las escenas.
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import * as THREE from 'three';
import {$,busy,tab} from './state.js';
export const sv=$('sv'),ren=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.shadowMap.enabled=true;sv.append(ren.domElement);
export const envMap=new THREE.PMREMGenerator(ren).fromScene(new RoomEnvironment(),.04).texture;
export const scene=new THREE.Scene();
export const cam=new THREE.PerspectiveCamera(40,16/9,.1,300);
export const ctl=new OrbitControls(cam,ren.domElement);ctl.enableDamping=true;ctl.maxPolarAngle=1.55;
export const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.6,metalness:.15,...o});
export const glow=c=>M(c,{emissive:c,emissiveIntensity:1.2});
export function B(g,w,h,d,m,x=0,y=0,z=0){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m.isMaterial?m:M(m));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o}
export function Cy(g,r,h,m,x=0,y=0,z=0,r2=r){const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r2,h,24),m.isMaterial?m:M(m));o.position.set(x,y,z);o.castShadow=true;g.add(o);return o}
export let world=new THREE.Group(),anim=[],picks=[];scene.add(world);
export const setWorld=g=>world=g;
export function clear(){world.traverse(o=>{o.geometry?.dispose?.();for(const m of[o.material].flat()){m?.map?.dispose?.();m?.dispose?.()}o.shadow?.dispose?.()});world.clear();anim=[];picks=[]}
export function screen(g,w,h,y,hue){const c=document.createElement('canvas');c.width=256;c.height=Math.round(256*h/w);const x=c.getContext('2d');x.fillStyle=`hsl(${hue},45%,10%)`;x.fillRect(0,0,c.width,c.height);
 for(let i=0;i<c.height/12;i++){x.fillStyle=`hsl(${(hue+i*47)%360},70%,65%)`;x.fillRect(10+(i%3)*14,8+i*12,30+(i*73)%150,4)}
 const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tx}));p.position.set(0,y,.09);g.add(p)}
export function size(){if(busy||!sv.clientWidth)return;let w=sv.clientWidth,h=sv.clientHeight;
 if(tab==='amb'){h=Math.min(h,w*9/16);w=h*16/9} // encuadre igual al exportado
 ren.setPixelRatio(Math.min(devicePixelRatio,2));ren.setSize(w,h,false);Object.assign(ren.domElement.style,{width:w+'px',height:h+'px',position:'absolute',left:(sv.clientWidth-w)/2+'px',top:(sv.clientHeight-h)/2+'px'});cam.aspect=w/h;cam.updateProjectionMatrix()}
new ResizeObserver(size).observe(sv);
