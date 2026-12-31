// Convierte cada <h2> de los paneles laterales en un acordeón y recuerda cuáles están abiertos.
const OPEN=['Formato de rack','Red','Equipo seleccionado','Resumen estimado','Resultado','Componentes','Añadir','Seleccionado','Ambiente','Muebles','Nodo seleccionado','Resumen','Servicios','Importar'];
let saved={};try{saved=JSON.parse(localStorage.getItem('hl3d-acc'))||{}}catch{}
const isOpen=k=>saved[k]??OPEN.includes(k);
function fold(box){for(const h of [...box.children].filter(e=>e.tagName==='H2')){
 const d=document.createElement('details'),s=document.createElement('summary');d.className='acc';d.dataset.acc=s.textContent=h.textContent;d.open=isOpen(d.dataset.acc);d.append(s);
 while(h.nextSibling&&h.nextSibling.tagName!=='H2'&&!(h.nextSibling.dataset&&['mypc','custom'].includes(h.nextSibling.dataset.add)))d.append(h.nextSibling);
 h.replaceWith(d)}}
const run=()=>{document.querySelectorAll('aside,#cat,#sel').forEach(fold);
 for(const d of document.querySelectorAll('details.part[data-acc]:not([data-ready])')){d.dataset.ready=1;d.open=isOpen(d.dataset.acc)}};
new MutationObserver(run).observe(document.body,{childList:true,subtree:true});run();
document.addEventListener('toggle',e=>{const k=e.target.dataset?.acc;if(!k)return;saved[k]=e.target.open;try{localStorage.setItem('hl3d-acc',JSON.stringify(saved))}catch{}},true);
