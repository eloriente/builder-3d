// Productos reales para el rack. Los consumos son orientativos: `ref` marca los que tienen el máximo publicado por el fabricante.
// base: tipo de equipo (frontal y comportamiento). dim: medidas en mm [ancho, alto, fondo] de lo que va sobre bandeja.
const p=(brand,name,base,lo,hi,extra={})=>({brand,name,base,lo,hi,...extra});
export const PRODUCTS=[
 p('Ubiquiti','Cloud Gateway Ultra','router',4,6,{dim:[142,30,128],ref:true}),
 p('Ubiquiti','Dream Machine Pro','router',20,33,{h:1,ref:true}),
 p('Ubiquiti','Switch Lite 16 PoE','switch',9,15,{dim:[192,44,185],ref:true,note:'sin contar PoE'}),
 p('Ubiquiti','Switch Pro 24 PoE','switch',25,50,{h:1,ref:true,note:'sin contar PoE'}),
 p('Synology','DS224+ (2 bahías)','nas2',6,15,{dim:[108,165,232]}),
 p('Synology','DS923+ (4 bahías)','nas',10,35,{dim:[199,166,223]}),
 p('Synology','RS1221+ (8 bahías, 2U)','jbod',25,60,{h:2}),
 p('QNAP','TS-464 (4 bahías)','nas',12,38,{dim:[170,168,226]}),
 p('Raspberry Pi','Raspberry Pi 5','pi',4,12,{dim:[85,30,56]}),
 p('Lenovo','ThinkCentre M920q Tiny','mini',12,38,{dim:[179,35,183]}),
 p('Dell','OptiPlex Micro','mini',12,35,{dim:[178,36,182]}),
 p('HP','EliteDesk 800 Mini','mini',9,35,{dim:[177,34,175]}),
 p('Genérico','Mini PC Intel N100','mini',7,20,{dim:[130,42,130]}),
 p('Dell','PowerEdge R730 (2U)','server2',80,300,{h:2}),
];

// medidas habituales de torres, en mm [ancho, alto, fondo]
export const TOWERS=[['ITX compacta',[185,290,370]],['Micro-ATX',[210,380,400]],['ATX semitorre',[230,470,460]],['Torre completa',[240,560,560]]];
