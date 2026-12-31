// Panel lateral de PC, Setup y Ambiente.
import {$,amb,check,fsel,opts,part,pc,price,setup,tab} from './state.js';
import {C} from '../data/pc.js';
import {FLOOR,FUR,HAIR,ITEMS,PETCOL,PETS,PLAIN,POSES,WALL,WOOD,opt} from '../data/studio.js';
import {SURF} from './placement.js';
import {downloader} from '../download.js';
import {netPanel} from './network.js';
import {serverPanel} from './server.js';
let dl=null;
export const downloads=()=>dl;
downloader.then(d=>{dl=d;if(tab==='amb')panel()});
export let lastKey='';
export function panel(){const s=$('side'),key=tab+(tab==='amb'?fsel??'':''),top=key===lastKey?s.scrollTop:0;lastKey=key;queueMicrotask(()=>setTimeout(()=>s.scrollTop=top));
 if(tab==='net')s.innerHTML=netPanel();
 if(tab==='srv')s.innerHTML=serverPanel();
 if(tab==='pc'){const{err,need}=check(),tot=Object.keys(C).reduce((a,k)=>a+price(k),0);
  s.innerHTML='<h2>Resultado</h2><dl><dt>Total orientativo</dt><dd>'+tot+' €</dd><dt>Fuente recomendada</dt><dd>'+need+' W</dd></dl>'+(err.length?err.map(e=>`<p class="err">✕ ${e}</p>`).join(''):'<p class="ok">✓ Sin incompatibilidades detectadas</p>')
  +`<h2>Vista</h2><label class="chk"><input type="checkbox" data-v="explode" ${pc.view.explode?'checked':''}>Vista explotada</label><label class="chk"><input type="checkbox" data-v="labels" ${pc.view.labels?'checked':''}>Etiquetas</label><label>Color LED <input type="color" data-v="led" value="${pc.view.led}"></label><h2>Componentes</h2>`
  +Object.entries(C).map(([k,[n,l]])=>`<details class="part" data-acc="pc-${k}"><summary><span>${n}<small>${part(k).n} · ${price(k)} €</small></span></summary><label><select data-k="${k}" aria-label="${n}">${opts(l.map(o=>o.n),pc.sel[k])}</select></label><span class="price">Precio € <input type="number" min="0" data-p="${k}" value="${price(k)}"></span></details>`).join('')+'<p class="note">Comprobación básica; precios y medidas de ejemplo. Verifica las fichas antes de comprar.</p>'}
 if(tab==='setup'){const i=setup.items.find(i=>i.id===setup.sel);
  s.innerHTML=`<h2>Añadir</h2><div class="cat">${Object.entries(ITEMS).map(([k,n])=>`<button data-add="${k}">${n}</button>`).join('')}</div>
  <h2>Seleccionado</h2>${i?`<b>${ITEMS[i.t]}</b><div class="row" style="margin-top:8px"><button data-do="l">⟲ Girar</button><button data-do="r">⟳ Girar</button><button data-do="x">Quitar</button></div>`:'<small>Haz clic en un objeto y arrástralo.</small>'}
  <h2>Mesa</h2><label>Ancho<input type="range" data-s="w" min="10" max="22" value="${setup.w}"></label><label>Fondo<input type="range" data-s="d" min="5" max="10" value="${setup.d}"></label><label>Acabado<select data-s="wood">${opts(WOOD.map(w=>w[0]),setup.wood)}</select></label><button data-do="reset">Restaurar ejemplo</button>`}
 if(tab==='amb'){s.innerHTML=`${(i=>i?`<div class="picked"><b>${FUR[i.t][0]}</b>`+(PETS.includes(i.t)?`<label>Postura<select data-pet="pose">${opts(POSES,i.pose??(i.t==='dog'?2:0))}</select></label><label>Dónde está<select data-pet="on"><option value="">En el suelo</option>${amb.furn.filter(o=>SURF[o.t]&&(o.t!=='tower'||i.t==='cat')).flatMap(o=>SURF[o.t].map((p,lv)=>`<option value="${o.id}:${lv}" ${i.on?.id===o.id&&i.on.lv===lv?'selected':''}>${o.t==='tower'?'Torre, '+['base','nivel 1','nivel 2','arriba'][lv]:'Sobre: '+FUR[o.t][0]}</option>`)).join('')}</select></label><label>Color<br><input type="color" data-pet="col" value="${i.col??PETCOL[i.t]}"></label>`:'')+(PLAIN[i.t]?(o=>`<label>Color<br><input type="color" data-pet="col" value="${o.col}"></label>`+(i.t==='cubes'?`<div class="two">${[['cols','Columnas',5],['rows','Alturas',4]].map(([k,n,m])=>`<label>${n}<select data-pet="${k}">${Array.from({length:m},(_,x)=>`<option ${o[k]===x+1?'selected':''}>${x+1}</option>`).join('')}</select></label>`).join('')}</div>`:`<label>Cajones en altura<select data-pet="rows">${[1,2,3,4].map(x=>`<option ${o.rows===x?'selected':''}>${x}</option>`).join('')}</select></label>`))(opt(i)):'')+`<div class="row" style="margin:8px 0"><button data-fdo="turn">⟳ Girar</button><button data-fdo="del">Quitar</button><button data-fdo="ok">Listo</button></div></div>`:'')(amb.furn.find(o=>o.id===fsel))}<h2>Ambiente</h2><p style="color:var(--mute)">Usa la mesa que montes en Setup.</p><label>Momento<select data-a="time">${opts(['Día','Atardecer','Noche'],amb.time)}</select></label><label>Color LED <input type="color" data-a="rgb" value="${amb.rgb}"></label>
  <label><input type="checkbox" data-a="rain" ${amb.rain?'checked':''}> Lluvia</label><label><input type="checkbox" data-a="spin" ${amb.spin?'checked':''}> Cámara en movimiento</label>
  <label>Pared<select data-a="wall">${opts(WALL.map(w=>w[0]),amb.wall)}</select></label><label>Suelo<select data-a="floor">${opts(FLOOR.map(w=>w[0]),amb.floor)}</select></label>
  <h2>Tamaño de la habitación</h2><label>Ancho<input type="range" data-r="rw" min="24" max="44" step="2" value="${amb.rw}"></label><label>Fondo<input type="range" data-r="rd" min="22" max="40" step="2" value="${amb.rd}"></label>
  <h2>Personaje</h2><label class="chk"><input type="checkbox" data-a="person" ${amb.person!==false?'checked':''}>Mostrar</label><label>Postura<select data-c="pose">${opts(['Sentado en la mesa','De pie (arrástralo)'],amb.ch.pose)}</select></label><label>Tamaño<input type="range" data-c="size" min="0.8" max="1.3" step="0.05" value="${amb.ch.size}"></label><label>Peinado<select data-c="hair">${opts(HAIR,amb.ch.hair)}</select></label>
  <div class="two">${[['hairc','Pelo'],['skin','Piel'],['shirt','Camiseta'],['pants','Pantalón']].map(([k,n])=>`<label>${n}<br><input type="color" data-c="${k}" value="${amb.ch[k]}"></label>`).join('')}</div><label class="chk"><input type="checkbox" data-c="phones" ${amb.ch.phones?'checked':''}>Cascos</label>
  <h2>Muebles</h2><p style="color:var(--mute)">Arrástralos en la habitación.</p>
  <div class="cat">${Object.entries(FUR).filter(([k])=>k!=='person').map(([k,v])=>`<button data-fadd="${k}">+ ${v[0]}</button>`).join('')}</div><p><button data-fdo="reset">Restaurar distribución</button></p>
  <h2>Exportar (16:9)</h2><div class="row"><button data-do="png">Imagen PNG</button><button data-do="gif">GIF en bucle</button></div><p id="exp">${dl?'':'La descarga solo funciona con la página abierta en Claude.'}</p>`}}
