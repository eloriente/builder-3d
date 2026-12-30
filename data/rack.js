// Catálogo del rack: equipos, grupos, tamaños y servicios.
// n nombre, h altura U, lo/hi W, c color, m cabe en 10", host admite servicios, face frontal
export const D0=(n,h,lo,hi,c,face,m=1,host=0)=>({n,h,lo,hi,c,face,m,host});
export const T={router:D0('Router',1,8,15,'#3b82f6','net'),fw:D0('Firewall',1,10,25,'#ef4444','net'),
sw8:D0('Switch 8p',1,6,14,'#0ea5a4','ports8'),switch:D0('Switch 24p',1,12,30,'#14b8a6','ports24',0),patch:D0('Patch panel',1,0,0,'#64748b','ports12'),
pdu:D0('Regleta PDU',1,0,0,'#475569','pdu'),shelf:D0('Bandeja',1,0,0,'#78716c','shelf'),blank:D0('Panel ciego',1,0,0,'#57534e','blank'),cable:D0('Pasacables',1,0,0,'#57534e','cable'),fans:D0('Ventiladores',1,4,12,'#38bdf8','fans'),kvm:D0('KVM IP',1,3,8,'#8b5cf6','net'),
mini:D0('Mini PC',1,8,45,'#a78bfa','mini',1,1),pi:D0('Raspberry Pi x4',1,10,28,'#e11d48','pi',1,1),jetson:D0('Jetson / IA',1,7,25,'#76b900','mini',1,1),
nas2:D0('NAS 2 bahías',2,12,30,'#22c55e','bays2',1,1),nas:D0('NAS 4 bahías',2,25,55,'#22c55e','bays4',1,1),jbod:D0('JBOD 8 discos',2,40,90,'#16a34a','bays8',0),
server:D0('Servidor 1U',1,60,220,'#f59e0b','server',0,1),server2:D0('Servidor 2U',2,90,350,'#d97706','server',0,1),gpu:D0('Torre GPU',4,55,280,'#84cc16','tower',0,1),
upsm:D0('SAI mini',1,3,6,'#94a3b8','ups'),ups:D0('SAI 900W',2,8,12,'#94a3b8','ups',0),custom:D0('Mi equipo',1,10,40,'#f97316','mini',1,1)};
export const GROUPS={Red:['router','fw','sw8','switch','patch','kvm'],Cómputo:['mini','pi','jetson','server','server2','gpu'],Almacenamiento:['nas2','nas','jbod'],'Energía y accesorios':['upsm','ups','pdu','fans','shelf','cable','blank']};
export const SIZES=[...[4,8,12].map(u=>[10,u]),...[6,9,12,15,18,24,32,42].map(u=>[19,u])];
export const SERVICES=['Plex','Jellyfin','arr-stack','Nextcloud','Immich','Docker','Nginx Proxy Manager','Crafty','Mealie','Home Assistant','Pi-hole','Grafana','LLM local'];
