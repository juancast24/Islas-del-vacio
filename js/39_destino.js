/* indicadores de estaciones y destino fijado */
(()=>{
const nueva=color=>{const d=document.createElement('div');d.className='m';d.style.color=color;d.style.display='none';d.style.pointerEvents='none';document.body.append(d);return d};
const dist=d=>d<1000?(d|0)+' m':(d/1000).toFixed(1)+' km';
let fijo=null;try{fijo=JSON.parse(localStorage.getItem('islas-fijado'))}catch(e){}
const guardarF=()=>{try{localStorage.setItem('islas-fijado',JSON.stringify(fijo))}catch(e){}};
/* posición real del objeto si está cargado; si no, la del mapa (coordenadas globales) */
function global(){const n=fijo.n,k=fijo.k,c=k>=0?CENTROS[k]:null;
 const s=SITIOS.find(t=>t.e.nombre===n);if(s)return s.g;
 const e=extras[k]&&extras[k].est.find(e=>e.nombre===n);if(e)return e.G.position.clone().add(c);
 if(k===actual){const p=defs.find(p=>p.name===n);if(p)return p.pos.clone().add(c)}
 return new THREE.Vector3(...fijo.p)}
const local=()=>global().clone().sub(CENTROS[actual]);
const quitar=document.createElement('button');quitar.textContent='✕ Quitar destino';
quitar.style.cssText='position:fixed;z-index:23;left:50%;transform:translateX(-50%);top:calc(48px + env(safe-area-inset-top));padding:5px 12px;border-radius:10px;border:1px solid #6effb0;background:#0d2a20e6;color:#fff;font:12px system-ui;display:none';
document.body.append(quitar);
window.__quitarDestino=()=>{if(!fijo)return;fijo=null;guardarF();say('Destino quitado.')};
window.__fijarDestino=(n,k,p)=>{fijo={n,k,p};guardarF();if(k>=0&&k!==actual){destino=k;try{rotulo()}catch(e){}}say('Destino fijado: '+n)};
quitar.onclick=()=>{__quitarDestino();quitar.blur()};
const marca=nueva('#6effb0'),etiquetas=new Map();
function poner(el,pos,html,siempre){const v=pos.clone().sub(ship.position).setLength(1000).add(cam.position).project(cam),atras=v.z>1;
 if(!siempre&&atras){el.style.display='none';return}
 const x=atras?(v.x>0?-1:1):v.x,y=atras?-v.y:v.y;el.style.display='';el.innerHTML=html;
 el.style.left=Math.max(.07,Math.min(.93,(x+1)/2))*innerWidth+'px';el.style.top=Math.max(.14,Math.min(.82,(1-y)/2))*innerHeight+'px'}
(function paso(){requestAnimationFrame(paso);const fuera=!!document.getElementById('lobby'),vistas=new Set();
 if(!fuera&&dentro&&extras[actual])for(const e of extras[actual].est){if(fijo&&fijo.n===e.nombre)continue;
  const d=ship.position.distanceTo(e.G.position);if(d<500)continue;
  if(!etiquetas.has(e))etiquetas.set(e,nueva('#ff9a7a'));poner(etiquetas.get(e),e.G.position,'▣<br>'+e.nombre+'<br>'+dist(d));vistas.add(e)}
 for(const[e,el]of etiquetas)if(!vistas.has(e))el.style.display='none';
 quitar.style.display=fijo&&!fuera?'':'none';
 if(!fijo||fuera){marca.style.display='none';return}
 const p=local();poner(marca,p,'◆<br>'+fijo.n+'<br>'+dist(ship.position.distanceTo(p)),true)})();
const antes=window.__marcas;window.__marcas=m=>{antes&&antes(m);if(fijo)m(local(),'#6effb0',13,fijo.n)};
window.__nombreEst=c=>{const e=[...(extras[actual]?extras[actual].est:[]),...SITIOS.map(t=>t.e)].find(e=>e.G.position===c||e.G.position.equals(c));return e?e.nombre:'Estación'};
})();
