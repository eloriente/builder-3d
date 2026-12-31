// Exportación de Ambiente y Red a PNG o GIF.
import * as THREE from 'three';
import {capture} from '../capture.js';
import {$,amb,busy,setBusy,setFsel,tab} from './state.js';
import {anim,cam,ctl,ren,scene,size} from './stage.js';
import {net} from './network.js';
import {build} from './build.js';
import {downloads,panel} from './panels.js';

export const sway=(p,from)=>{if((tab==='amb'&&amb.spin||tab==='srv')&&from){const a=Math.sin(p*Math.PI*2)*.07,v=from.clone().sub(ctl.target).applyAxisAngle(THREE.Object3D.DEFAULT_UP,a);cam.position.copy(ctl.target).add(v);cam.lookAt(ctl.target)}};

export async function exportar(gif){if(busy)return;setBusy(true);const say=t=>$('exp')&&($('exp').textContent=t),selected=net.sel;
 setFsel(null);if(tab==='net')net.sel=null;build();panel();const base=cam.position.clone();say('Generando…');
 try{const blob=await capture({renderer:ren,camera:cam,gif,progress:n=>say(`Generando GIF… ${n} %`),frame:p=>{anim.forEach(f=>f(p));sway(p,base);ren.render(scene,cam)}});
  const dl=downloads();if(!dl)say('Aquí no se puede descargar; ábrela en Claude.');else{await dl.save({filename:({net:'mi-red.',srv:'mi-servidor.'}[tab]??'mi-setup.')+(gif?'gif':'png'),data:blob});say('Listo.')}
 }catch(e){say('No se ha guardado: '+(e?.message||'cancelado'))}
 cam.position.copy(base);setBusy(false);size();if(tab==='net'){net.sel=selected;build()}}
