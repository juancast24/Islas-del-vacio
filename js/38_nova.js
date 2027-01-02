/* Sistema Nova: sol propio, megaestación y estaciones destruidas con guardias y botín */
(()=>{const T=THREE,g=CENTROS[3];
const metal=new T.MeshStandardMaterial({color:0x8a94a6,metalness:.6,roughness:.45,emissive:0x1a2030}),
 rojo=new T.MeshStandardMaterial({color:0xa83a34,emissive:0x40100c}),panel=new T.MeshStandardMaterial({color:0xc9a24a,metalness:.7,roughness:.3,emissive:0x3a2a08}),
 roto=new T.MeshStandardMaterial({color:0x4a4240,metalness:.4,roughness:.8,flatShading:true,emissive:0x140c08});
const pon=(G,geo,m,x,y,z,ry=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry;G.add(o);return o};
/* megaestación del Sistema Nova: todo lo que se ve es sólido. Caja = [x,y,z,ancho,alto,fondo] */
const cajas=[],vidrio=new T.MeshStandardMaterial({color:0x7fd8ff,transparent:true,opacity:.28,emissive:0x14384a}),
 piso=new T.MeshStandardMaterial({color:0x566072,metalness:.4,roughness:.7,emissive:0x10141c}),luzM=new T.MeshBasicMaterial({color:0x7fe4ff});
let M=null;
const caja=(x,y,z,w,h,d,m=metal)=>{pon(M,new T.BoxGeometry(w,h,d),m,x,y,z);cajas.push([x,y,z,w,h,d])};
const suelo=(x,z,w,d)=>{caja(x,-2,z,w,4,d,piso);for(const s of[-1,1])pon(M,new T.BoxGeometry(w-2,.3,.6),luzM,x,.1,z+s*(d/2-1.5))};
/* pared a lo largo de X (eje 0) o de Z (eje 1), con puerta opcional de 12 de ancho */
const pared=(x,z,largo,alto,eje,puerta,m=metal)=>{const tramo=(c,l,y,h)=>eje?caja(x,y,z+c,2,h,l,m):caja(x+c,y,z,l,h,2,m);
 if(!puerta)return tramo(0,largo,alto/2,alto);const l=(largo-12)/2;for(const s of[-1,1])tramo(s*(6+l/2),l,alto/2,alto);tramo(0,12,(alto+9)/2,alto-9)};
const cartel=(t,x,y,z)=>{const c=document.createElement('canvas');c.width=512;c.height=96;const q=c.getContext('2d');q.fillStyle='#0a1626';q.fillRect(0,0,512,96);q.fillStyle='#9fe8ff';q.font='bold 46px system-ui';q.textAlign='center';q.textBaseline='middle';q.fillText(t,256,50);
 const o=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c)}));o.scale.set(16,3,1);o.position.set(x,y,z);M.add(o)};
/* sala cerrada: puertas = lados con hueco (N,S,E,O); ventanas altas y techo */
const sala=(x,z,w,d,alto,puertas,nombre)=>{suelo(x,z,w,d);for(const[l,px,pz,largo,eje]of[['N',x,z-d/2,w,0],['S',x,z+d/2,w,0],['O',x-w/2,z,d,1],['E',x+w/2,z,d,1]]){
  const p=puertas.includes(l);pared(px,pz,largo,alto-4,eje,p);if(eje)caja(px,alto-2,pz,1,4,largo,vidrio);else caja(px,alto-2,pz,largo,4,1,vidrio)}
 caja(x,alto+1,z,w+2,2,d+2);cartel(nombre,x,alto+5,z)};
const consola=(x,z,w,d)=>{caja(x,1,z,w,2,d,rojo);pon(M,new T.BoxGeometry(w*.8,1.2,.3),luzM,x,3,z)};
const anim={};
/* carga el modelo; si el cargador es viejo lo descarga aquí, y si falla lo dice en pantalla */
const leer=async(clave,ruta)=>{if(ASSET[clave])return ASSET[clave];const r=await fetch(ruta,{cache:'no-cache'});if(!r.ok)throw new Error(ruta+' ('+r.status+')');return new Uint8Array(await r.arrayBuffer())};
function fallo(e){const d=document.createElement('div');d.style.cssText='position:fixed;z-index:90;left:8px;right:8px;bottom:8px;padding:8px;background:#7a1010;color:#fff;font:13px system-ui;border-radius:8px';d.textContent='No se pudo crear la megaestación: '+(e&&e.message||e)+' (toca para cerrar)';d.onclick=()=>d.remove();document.body.append(d)}
async function modelo(G){try{
 const col=await leer('estacion_col','assets/estaciones/megaestacion.json'),glb=await leer('estacion','assets/estaciones/megaestacion.glb');
 for(const c of JSON.parse(new TextDecoder().decode(col)))cajas.push(c);
 new T.GLTFLoader().parse(glb.slice().buffer,'',g=>{g.scene.traverse(o=>{if(o.name.startsWith('anim_'))anim[o.name]=o;if(o.isMesh)o.material.metalness=Math.min(o.material.metalness,.45)});G.add(g.scene)},fallo)
}catch(e){fallo(e)}}
/* domo presurizado: cúpula geodésica arriba y casco de cierre abajo */
const DOMO={r:240,alto:140,bajo:45,y:-7};
function domo(G){const vidrioD=new T.MeshStandardMaterial({color:0x9fdcff,transparent:true,opacity:.07,roughness:.1,metalness:.1,emissive:0x2a5a78,side:T.DoubleSide,depthWrite:false});
 const geo=new T.IcosahedronGeometry(1,3),p=geo.attributes.position,caras=[],aristas=new Map(),v=i=>new T.Vector3().fromBufferAttribute(p,i);
 for(let i=0;i<p.count;i+=3){const t=[v(i),v(i+1),v(i+2)];if(t[0].y+t[1].y+t[2].y<=0)continue;for(const q of t)q.y=Math.max(0,q.y);caras.push(t)}
 for(const[s,alto]of[[1,DOMO.alto],[-1,DOMO.bajo]]){const pos=[];
  for(const t of caras){const q=t.map(a=>new T.Vector3(a.x*DOMO.r,DOMO.y+s*a.y*alto,a.z*DOMO.r));for(const a of q)pos.push(a.x,a.y,a.z);
   for(let i=0;i<3;i++){const a=q[i],b=q[(i+1)%3],k=[a,b].map(c=>c.toArray().map(Math.round).join()).sort().join('|');aristas.set(k,[a,b])}}
  const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals();G.add(new T.Mesh(g,vidrioD))}
 /* costillas: una barra por arista, en una sola llamada de dibujo */
 const barras=new T.InstancedMesh(new T.CylinderGeometry(.55,.55,1,5),metal,aristas.size),o=new T.Object3D(),Y=new T.Vector3(0,1,0);let n=0;
 for(const[a,b]of aristas.values()){const d=b.clone().sub(a);o.position.copy(a).add(b).multiplyScalar(.5);o.scale.set(1,d.length(),1);o.quaternion.setFromUnitVectors(Y,d.normalize());o.updateMatrix();barras.setMatrixAt(n++,o.matrix)}
 barras.frustumCulled=false;G.add(barras);
 for(const[radio,m]of[[3,metal],[.8,luzM]]){const a=new T.Mesh(new T.TorusGeometry(DOMO.r,radio,6,96),m);a.rotation.x=Math.PI/2;a.position.y=DOMO.y+(m===luzM?3.5:0);G.add(a)}}
const dentroDomo=l=>{const y=l.y-DOMO.y,h=y>0?DOMO.alto:DOMO.bajo;return(l.x*l.x+l.z*l.z)/(DOMO.r*DOMO.r)+y*y/(h*h)<1};
function construir(){
 domo(M);modelo(M);
 for(const[t,x,y,z]of[['PLAZA CENTRAL',0,18,0],['CENTRO DE MANDO',0,23,-135],['COMUNICACIONES',93,46,-135],['TALLER',0,23,135],['HANGAR A',135,36,36],['HANGAR B',-135,36,36]])cartel(t,x,y,z)}
/* mecánicas: centrífugas, paneles, radar, brazo y compuertas */
function mover(l,t,dt){const A=anim,gira=(n,eje,v)=>{if(A[n])A[n].rotation[eje]=v};
 gira('anim_centrifuga','y',t*.35);gira('anim_radar','y',t*.6);
 for(const n of['E','O'])gira('anim_solar_'+n,'x',Math.sin(t*.05)*.6);
 gira('anim_brazo_base','y',Math.sin(t*.25)*1.1);gira('anim_brazo_codo','x',Math.sin(t*.4)*.5);
 for(const[n,x]of[['A',135],['B',-135]]){const abrir=Math.hypot(l.x-x,l.z-35)<110||(Math.abs(l.x-x)<35&&Math.abs(l.z)<40);
  for(const[h,s]of[['I',-1],['D',1]]){const o=A['anim_puerta_'+n+'_'+h];if(!o)continue;if(o.userData.x0===undefined)o.userData.x0=o.position.x;
   const meta=o.userData.x0+(abrir?s*33:0);o.position.x+=Math.sign(meta-o.position.x)*Math.min(Math.abs(meta-o.position.x),14*dt)}}}
const est=()=>actual===3&&dentro&&extras[3]&&M?extras[3].est[0]:null;
const local=p=>p.clone().sub(extras[3].est[0].G.position);
const bajo=(l,margen)=>{let t=null;for(const[x,y,z,w,h,d]of cajas)if(Math.abs(l.x-x)<w/2&&Math.abs(l.z-z)<d/2){const a=y+h/2;if(a<=l.y+margen&&(t===null||a>t))t=a}return t};
/* saca un cilindro (radio r, pies en l.y, altura alto) de las cajas */
const chocar=(l,r,alto,paso)=>{let toco=false;for(const[x,y,z,w,h,d]of cajas){const ax=w/2+r-Math.abs(l.x-x),az=d/2+r-Math.abs(l.z-z),top=y+h/2,base=y-h/2;
  if(ax<=0||az<=0||l.y>=top-paso||l.y+alto<=base)continue;toco=true;const av_=l.y+alto-base;
  if(av_<Math.min(ax,az))l.y-=av_;else if(ax<az)l.x+=l.x<x?-ax:ax;else l.z+=l.z<z?-az:az}return toco};
window.__soporteNova=p=>{if(!est())return null;const l=local(p),t=bajo(l,1.2);return t!==null&&l.y-t<60?{u:new T.Vector3(0,1,0),h:l.y-t,g:8,nombre:'Megaestación Nova'}:null};
window.__atracarNova=()=>{const e=est();if(!e||av.on)return false;const l=local(ship.position),t=bajo(l,0);if(t===null||l.y-t>80)return false;
 if(Math.abs(speed)>45){say('Demasiado rápido para aterrizar.');return true}const f=new T.Vector3(0,0,1).applyQuaternion(ship.quaternion),Y=new T.Vector3(0,1,0);
 land={t:0,from:l,to:new T.Vector3(l.x,t+clear,l.z),q0:ship.quaternion.clone(),q1:new T.Quaternion().setFromAxisAngle(Y,Math.atan2(f.x,f.z)),nor:Y,body:e.G};pull.set(0,0,0);say('Atracando en la megaestación.');return true};
let antesT=performance.now();
(function fisica(){requestAnimationFrame(fisica);const ahora=performance.now(),dt=Math.min((ahora-antesT)/1000,.05);antesT=ahora;
 if(!M&&extras[3]){const e=extras[3].est[0];M=e.G;M.userData.base=1;construir();window.__megaPos=e.G.position}
 const e=est();window.__domo=!!e&&dentroDomo(local(av.on?av.pos:ship.position));
 if(window.__domo!==!!fisica.antes){fisica.antes=window.__domo;say(window.__domo?'Esclusa del domo: atmósfera respirable.':'Saliendo del domo: sin atmósfera.')}
 if(!e)return;
 mover(local(av.on?av.pos:ship.position),ahora/1000,dt);
 if(av.on){const l=local(av.pos);if(chocar(l,.7,2.2,1.1))av.pos.copy(l.add(e.G.position));return}
 const l=local(ship.position);
 if(land){if(land.body===e.G)fuel=Math.min(100,fuel+25*dt),hull=Math.min(100,hull+15*dt);return}
 if(l.length()>320||l.y<-2)return;
 if(Math.abs(speed)>45)speed*=.95;vy=0;pull.set(0,0,0);
 const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0).applyQuaternion(ship.quaternion),new T.Vector3(0,1,0));ship.quaternion.premultiply(new T.Quaternion().slerp(q,1-Math.exp(-3*dt)));
 const t=bajo(l,2.5);if(t!==null&&l.y<t+clear)l.y=t+clear;if(keys.Space)l.y+=20*dt;else if(!keys.KeyW&&t!==null&&l.y>t+clear)l.y=Math.max(t+clear,l.y-12*dt);
 const p=l.clone();p.y-=clear;if(chocar(p,Math.min(clear,8),clear*2,1.5))speed*=.8;l.set(p.x,p.y+clear,p.z);ship.position.copy(l.add(e.G.position))})();
/* ruinas */
let listo={};try{listo=JSON.parse(localStorage.getItem('islas-botin'))||{}}catch(x){}
const ruinas=[['Ruina Alfa',5200,300,1500],['Ruina Beta',-2500,-600,6400],['Ruina Gamma',-6800,900,-2200]].map(([nombre,x,y,z])=>{const R=new T.Group();
 pon(R,new T.TorusGeometry(110,9,8,40,4.2),roto,0,0,0).rotation.set(1.2,.3,0);pon(R,new T.CylinderGeometry(24,34,130,9),roto,0,0,0).rotation.z=.5;
 for(let i=0;i<22;i++){const o=pon(R,new T.BoxGeometry(6+Math.random()*30,3+Math.random()*8,5+Math.random()*18),roto,(Math.random()-.5)*330,(Math.random()-.5)*150,(Math.random()-.5)*330);o.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3)}
 const caja=pon(R,new T.BoxGeometry(14,14,14),panel,60,70,0);R.visible=false;S.add(R);return{nombre,g:g.clone().add(new T.Vector3(x,y,z)),R,caja,guardias:null}});
(function paso(){requestAnimationFrame(paso);for(const r of ruinas){
 r.R.position.copy(r.g).sub(CENTROS[actual]);const d=ship.position.distanceTo(r.R.position),libre=Date.now()>(listo[r.nombre]||0);
 r.R.visible=actual===3&&d<30000;r.caja.visible=libre;r.caja.rotation.y+=.02;
 if(!r.R.visible||!libre||av.on||muerto){if(!r.R.visible)r.guardias=null;continue}
 if(!r.guardias&&d<1500&&window.__guardias){r.guardias=__guardias(r.R.position,3);say(r.nombre+': ¡guardias! Destrúyelos para reclamar el botín.')}
 if(!r.guardias)continue;const vivos=r.guardias.filter(e=>e.hp>0);
 if(vivos.some(e=>!window.__drones.includes(e))){r.guardias=null;continue}
 if(!vivos.length&&d<200){credits+=300;say('Botín de '+r.nombre+': +300 coins');listo[r.nombre]=Date.now()+6e5;r.guardias=null;save();try{localStorage.setItem('islas-botin',JSON.stringify(listo))}catch(x){}}}})();
const antes=window.__marcas;window.__marcas=m=>{antes&&antes(m);for(const r of ruinas)if(r.R.visible)m(r.R.position,'#c9a24a',9,r.nombre,900)};
})();
