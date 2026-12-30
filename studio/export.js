// Exportación del ambiente a PNG o GIF.
import * as THREE from 'three';
import {$,amb,busy,setBusy,setFsel,tab} from './state.js';
import {GIFEncoder,applyPalette,quantize} from 'gifenc';
import {anim,cam,ctl,ren,scene,size} from './stage.js';
import {build} from './build.js';
import {downloads,panel} from './panels.js';
let base=null;
export const sway=(p,from)=>{if(tab==='amb'&&amb.spin&&from){const a=Math.sin(p*Math.PI*2)*.07,v=from.clone().sub(ctl.target).applyAxisAngle(THREE.Object3D.DEFAULT_UP,a);cam.position.copy(ctl.target).add(v);cam.lookAt(ctl.target)}};
function frame(p){anim.forEach(f=>f(p));sway(p,base);ren.render(scene,cam)}
export async function exportar(gif){if(busy)return;setBusy(true);const say=t=>$('exp')&&($('exp').textContent=t),[W,H]=gif?[640,360]:[1920,1080],k=.5; // se renderiza al doble y se reduce para suavizar bordes

 setFsel(null);build();panel();base=cam.position.clone();say('Generando…');
 try{ren.setPixelRatio(1);ren.setSize(W/k,H/k,false);cam.aspect=16/9;cam.updateProjectionMatrix();
  let blob;const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';const grab=p=>{frame(p);x.drawImage(ren.domElement,0,0,W,H)};
  if(!gif){grab(0);blob=await new Promise(r=>c.toBlob(r,'image/png'))}
  else{const enc=GIFEncoder(),N=48;
   for(let f=0;f<N;f++){grab(f/N);const px=x.getImageData(0,0,W,H).data,pal=quantize(px,256);enc.writeFrame(applyPalette(px,pal),W,H,{palette:pal,delay:80});say(`Generando GIF… ${Math.round((f+1)/N*100)} %`);await new Promise(r=>setTimeout(r))}
   enc.finish();blob=new Blob([enc.bytes()],{type:'image/gif'})}
  const dl=downloads();if(!dl)say('Aquí no se puede descargar; ábrela en Claude.');else{await dl.save({filename:gif?'mi-setup.gif':'mi-setup.png',data:blob});say('Listo.')}
 }catch(e){say('No se ha guardado: '+(e?.message||'cancelado'))}
 cam.position.copy(base);base=null;setBusy(false);size()}
