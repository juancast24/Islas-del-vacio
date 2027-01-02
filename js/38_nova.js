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
function construir(){
 /* plaza central de atraque */
 suelo(0,0,100,100);cartel('PLAZA CENTRAL',0,18,0);for(const x of[-46,46])for(const z of[-46,46]){caja(x,7,z,4,14,4);pon(M,new T.SphereGeometry(1.5,8,6),luzM,x,15,z)}
 /* pasillos cerrados al norte y al sur */
 for(const s of[-1,1]){suelo(0,s*80,14,60);for(const x of[-7,7]){caja(x,2,s*80,1,4,60);caja(x,7,s*80,.5,6,60,vidrio)}caja(0,11,s*80,16,2,60)}
 /* puentes abiertos con barandas al este y al oeste */
 for(const s of[-1,1]){suelo(s*75,0,50,14);for(const z of[-7,7]){caja(s*75,1,z,50,2,.6);for(let x=55;x<=95;x+=20)caja(s*x,6,z,1,12,1)}}
 sala(0,-135,60,50,18,'SE','CENTRO DE MANDO');consola(0,-152,26,5);consola(-20,-135,5,14);consola(20,-145,5,10);caja(0,1,-130,10,2,10,metal);pon(M,new T.SphereGeometry(4,14,10),vidrio,0,6,-130);
 suelo(49,-135,38,12);for(const z of[-141,-129])caja(49,1,z,38,2,.6);
 sala(93,-135,50,40,14,'O','COMUNICACIONES');consola(112,-135,4,24);consola(93,-152,20,4);
 caja(93,32,-135,3,34,3);for(const y of[30,40,48])pon(M,new T.BoxGeometry(18,.8,.8),metal,93,y,-135);pon(M,new T.SphereGeometry(12,20,10,0,6.283,0,1.1),panel,108,26,-150).rotation.x=2.4;
 sala(0,135,60,50,18,'N','TALLER');for(const x of[-22,22])for(const z of[125,148])consola(x,z,8,5);caja(0,1.5,145,14,3,20,panel);caja(0,14,145,50,1.5,2,rojo);
 /* hangares: frente sur abierto para entrar con la nave */
 for(const[s,nombre]of[[1,'HANGAR A'],[-1,'HANGAR B']]){const x=s*135;suelo(x,0,70,70);pared(x,-35,70,26,0,false);pared(x-s*35,0,70,26,1,true);pared(x+s*35,0,70,26,1,false);
  caja(x,27,0,72,2,72);cartel(nombre,x,32,36);for(const dx of[-34,34])pon(M,new T.BoxGeometry(1,26,1),luzM,x+dx,13,35);for(const dz of[-22,-10])caja(x+s*28,2,dz,6,4,6,panel)}
 /* estructura inferior */
 for(let i=0;i<6;i++)pon(M,new T.CylinderGeometry(40-i*5,46-i*5,22,12),i%3===1?rojo:metal,0,-16-i*23,0);
 for(const[x,z,w,d]of[[0,0,270,8],[0,0,8,270]])pon(M,new T.BoxGeometry(w,6,d),metal,x,-12,z);
 for(const s of[-1,1])for(let i=0;i<3;i++)pon(M,new T.BoxGeometry(24,1,90),panel,s*(70+i*34),-22,-60)}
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
 const e=est();if(!e)return;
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
