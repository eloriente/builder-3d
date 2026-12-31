// Eventos de la pestaña Proxmox: importar, buscar y seleccionar.
import * as THREE from 'three';
import {$,tab,store} from './state.js';
import {cam,picks,ren} from './stage.js';
import {view,picked,setPicked,parseScan,serviceList} from './server.js';
import {build} from './build.js';
import {panel} from './panels.js';

const redo=()=>{build();panel()};
const reload=scan=>{if(scan)store('hl3d-srv',scan);else localStorage.removeItem('hl3d-srv');dispatchEvent(new Event('restore'))};

$('side').addEventListener('input',e=>{if(tab!=='srv'||e.target.dataset.sq===undefined)return;view.query=e.target.value.trim();$('svcs').innerHTML=serviceList();build()});
$('side').addEventListener('change',async e=>{if(tab!=='srv')return;const d=e.target.dataset;
 if(d.sv){view[d.sv]=e.target.checked;redo()}
 if(d.sfile!==undefined){const file=e.target.files[0];if(!file)return;
  try{reload(parseScan(await file.text()));$('smsg').textContent='Servidor importado.'}catch(err){$('smsg').textContent='No se ha podido importar: '+err.message;e.target.value=''}}});
$('side').addEventListener('click',e=>{if(tab!=='srv')return;const button=e.target.closest('[data-pg],[data-sdo]');if(!button)return;
 if(button.dataset.sdo==='clear')return reload(null);
 setPicked({g:+button.dataset.pg,c:+button.dataset.pc});redo()});

addEventListener('srvdata',()=>{if(tab!=='srv')return;
 if(document.activeElement?.dataset.sq!==undefined){$('svcs').innerHTML=serviceList();build()}else redo()});

const ray=new THREE.Raycaster();let down=null;
ren.domElement.addEventListener('pointerdown',e=>{if(tab==='srv')down=[e.clientX,e.clientY]},true);
ren.domElement.addEventListener('pointerup',e=>{if(tab!=='srv'||!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;down=null;
 const r=ren.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),cam);
 let o=ray.intersectObjects(picks,true).find(h=>!h.object.isSprite)?.object;while(o&&!o.userData.pick)o=o.parent;
 const next=o?{...o.userData.pick}:null;if(next||picked){setPicked(next);redo()}});
