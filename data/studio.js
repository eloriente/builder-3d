// Catálogos de Setup y Ambiente. Para añadir algo nuevo basta con ampliar estas listas
// (y dibujarlo en studio/setup.js o studio/ambient.js).
export const ITEMS={mon24:'Monitor 24"',mon27:'Monitor 27"',uw:'Ultrawide 34"',vert:'Monitor vertical',tower:'Torre PC',laptop:'Portátil',kb:'Teclado',mouse:'Ratón',lamp:'Flexo',spk:'Altavoz',mic:'Micrófono',plant:'Planta',rack:'Mini rack',mug:'Taza'};
export const FUR={desk:['Mesa (tu setup)',0,0],sofa:['Sofá',5,2.1],bed:['Cama',4,5.2],table:['Mesa baja',2.3,1.4],rug:['Alfombra',5.5,4],vinyl:['Tocadiscos',3,1.4],rack:['Mini rack',1.6,1.2],lamp:['Lámpara',1.4,1.4],plant:['Planta',1,1],cat:['Gato',1.6,1.1],person:['Personaje',1.3,1.3],dog:['Perro',1.8,1.3],dogbed:['Cama de perro',2.3,1.9],tower:['Torre para gatos',1.9,1.9],dresser:['Cómoda',3,1.3],cubes:['Estantería de cubos',2.4,1.1],night:['Mesita de noche',1.3,1.2]};
export const PLAIN={dresser:{col:'#f2efe8',cols:2,rows:3},cubes:{col:'#f2efe8',cols:2,rows:2},night:{col:'#c79a6b',cols:1,rows:2}};
export const CELL=2.2;
export const opt=i=>({...PLAIN[i.t],...i});
export const PETS=['cat','dog'],POSES=['Dormido','Sentado','Tumbado','De pie'],PETCOL={cat:'#e8964a',dog:'#b98a5a'};
export const HAIR=['Corto','Largo','Moño','Gorra'];
export const WALL=[['Crema',0xe8cf9f],['Salvia',0xb9ceb0],['Azul',0xaebfd8],['Terracota',0xd9a088],['Gris',0x9aa0ac]];
export const FLOOR=[['Roble',0xb97a4e],['Nogal',0x7a5038],['Claro',0xd8b68a],['Gris',0x80808a]];
export const WOOD=[['Roble',0xa9784f],['Nogal',0x5a3a28],['Blanco',0xdfe3e8],['Negro',0x202329]];
export const mkDef=()=>({w:16,d:7,wood:0,sel:null,next:20,items:[['uw',0,-1.6],['vert',-4.6,-1.3,.35],['tower',6.2,-.8],['kb',-.3,1.5],['mouse',2.6,1.6],['lamp',-6.8,-1.8],['spk',3.7,-2],['plant',7,2],['mug',-4.5,1.4]].map(([t,x,z,r=0],i)=>({id:i,t,x,z,r}))});
export const mkFur=()=>[['desk',-11.3,1,Math.PI/2],['vinyl',-6,-12.4],['rack',-.5,-12],['sofa',8,-11.4],['rug',7,-4.5],['table',7,-4.5],['bed',10,7],['cat',10,9],['plant',-13.5,-12],['plant',14,-5],['plant',-13.5,12],['lamp',14,-12]].map(([t,x,z,r=0],i)=>({id:i,t,x,z,r}));
