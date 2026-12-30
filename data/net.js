// Mapa de red: tipos de nodo y red de ejemplo. Añade un tipo aquí y aparecerá en el panel.
export const NODES={internet:'Internet',router:'Router',firewall:'Firewall',switch:'Switch',ap:'Punto de acceso',server:'Servidor',vm:'VM / contenedor',nas:'NAS',pi:'Raspberry Pi',pc:'PC',laptop:'Portátil',phone:'Móvil',tv:'Televisión',iot:'Dispositivo IoT',camera:'Cámara',vps:'VPS'};

export const mkNet=()=>({
  vlans:[{id:1,name:'Gestión',color:'#64748b'},{id:10,name:'Casa',color:'#3b82f6'},{id:20,name:'Servidores',color:'#22c55e'},{id:30,name:'IoT',color:'#f59e0b'}],
  nodes:[
    // id, tipo, nombre, IP, VLAN, conectado a, x, z, extras
    [0,'internet','Internet','',1,null,0,-12],
    [1,'router','Router','192.168.1.1',1,0,0,-6],
    [2,'switch','Switch','192.168.1.2',1,1,0,-2],
    [3,'server','Servidor','192.168.20.10',20,2,-7,1,{ts:true,tun:true,svc:'Docker, Plex, Nextcloud'}],
    [4,'nas','NAS','192.168.20.20',20,2,-3,3],
    [5,'pc','PC sobremesa','192.168.10.10',10,2,2,3],
    [6,'ap','WiFi','192.168.1.3',1,2,7,0],
    [7,'laptop','Portátil','192.168.10.11',10,6,5,5,{ts:true}],
    [8,'phone','Móvil','192.168.10.12',10,6,9,5,{ts:true}],
    [9,'tv','Televisión','192.168.10.13',10,6,11,1],
    [10,'iot','Hub domótica','192.168.30.10',30,2,-10,5],
    [11,'camera','Cámara','192.168.30.11',30,10,-8,8],
  ].map(([id,t,name,ip,vlan,up,x,z,extra={}])=>({id,t,name,ip,vlan,up,x,z,svc:'',ts:false,tun:false,port:false,...extra})),
  sel:null,next:12,view:{labels:true,ips:true,traffic:true,tun:true,ts:true,focus:''}
});
