// Monta en 3D la vista activa.
import * as THREE from 'three';
import {anim,clear,envMap,scene,world} from './stage.js';
import {css,part,pc,price,tab} from './state.js';
import {desk} from './setup.js';
import {buildPC as pcModel} from '../pc.js';
import {room} from './ambient.js';
import {netScene} from './network.js';
import {serverScene} from './server.js';
export function pcScene(){scene.background=new THREE.Color(css('--scene'));
 world.add(new THREE.HemisphereLight(0xffffff,0x55504a,.9));const d=new THREE.DirectionalLight(0xffffff,1.6);d.position.set(6,9,12);world.add(d);
 pcModel({world,anim,part,price,view:pc.view,led:pc.view.led})}
export function build(){clear();scene.environment=tab==='pc'?envMap:null;if(tab==='srv')serverScene();else if(tab==='net')netScene();else if(tab==='pc')pcScene();else if(tab==='setup'){scene.background=new THREE.Color(css('--scene'));world.add(new THREE.HemisphereLight(0xdbeafe,0x2a241f,1.8));const d=new THREE.DirectionalLight(0xffffff,1.6);d.position.set(5,10,8);d.castShadow=true;Object.assign(d.shadow.camera,{left:-12,right:12,top:12,bottom:-12});world.add(d);desk()}else room()}
