/* entrega 9: bases construibles, planetaria y espacial */
(()=>{
const T3=THREE,KB='islas-bases',COSTE={suelo:{total:20,ast:0,n:'Base planetaria'},espacio:{total:25,ast:10,n:'Base espacial'}};
let lista=[];try{lista=JSON.parse(localStorage.getItem(KB))||[]}catch(e){}
const grabar=()=>{try{localStorage.setItem(KB,JSON.stringify(lista.map(b=>b.d||b)))}catch(e){}save()};
lista=lista.map(d=>({d}));
const mat=(c,o)=>new T3.MeshStandardMaterial({color:c,roughness:.55,metalness:.45,flatShading:true,...o}),luz=c=>new T3.MeshBasicMaterial({color:c});
const casco=mat(0xc7ced6),oscuro=mat(0x2f3743),naranja=mat(0xe8791f),roca=mat(0x6a625c,{metalness:.05,roughness:.95}),panel=mat(0x1b2c55,{emissive:0x0a1430}),
 vidrio=mat(0x7fd4ff,{transparent:true,opacity:.2,depthWrite:false,side:T3.DoubleSide,roughness:.05}),cian=luz(0x5fe8ff),calido=luz(0xffd9a0);
const pon=(G,geo,m,x=0,y=0,z=0)=>{const o=new T3.Mesh(geo,m);o.position.set(x,y,z);G.add(o);return o},caja=(x,y,z)=>new T3.BoxGeometry(x,y,z),cil=(a,b,h,n=24)=>new T3.CylinderGeometry(a,b,h,n);
/* hábitat común: puerta hacia +z, interior amueblado */
function habitat(G,x){const H=new T3.Group();H.position.x=x;G.add(H);pon(H,cil(6,6.2,.24,32),oscuro,0,.02);
 for(let i=0;i<20;i++){const a=i/20*Math.PI*2;if(Math.cos(a)>.9)continue;const s=Math.sin(a),c=Math.cos(a);
  pon(H,caja(1.82,1.3,.25),casco,s*5.6,.75,c*5.6).rotation.y=a;pon(H,caja(1.82,1.5,.1),vidrio,s*5.6,2.15,c*5.6).rotation.y=a;pon(H,caja(1.84,.3,.34),casco,s*5.6,3.05,c*5.6).rotation.y=a;pon(H,caja(.16,3.2,.34),naranja,Math.sin(a+.157)*5.6,1.6,Math.cos(a+.157)*5.6).rotation.y=a+.157}
 pon(H,new T3.SphereGeometry(5.7,32,10,0,Math.PI*2,0,Math.PI/2),vidrio,0,3.15).scale.y=.48;pon(H,new T3.TorusGeometry(5.65,.16,8,48),naranja,0,3.2).rotation.x=Math.PI/2;
 for(const s of[-1,1]){pon(H,caja(.3,3.2,.5),naranja,s*1.9,1.6,5.25);pon(H,caja(.08,2.4,.06),cian,s*1.72,1.4,5.52)}pon(H,caja(4.1,.4,.5),casco,0,3.3,5.25);
 /* cama, mesa, consola y almacén */
 pon(H,caja(1.5,.45,2.6),oscuro,-3.6,.35,-1.6);pon(H,caja(1.4,.2,2.3),mat(0x3f7fb5,{metalness:0}),-3.6,.68,-1.55);pon(H,caja(1.1,.22,.5),casco,-3.6,.82,-2.5);
 pon(H,cil(.9,.9,.1),casco,2.8,.95,1);pon(H,cil(.15,.25,.85,8),oscuro,2.8,.5,1);
 pon(H,caja(2.6,1,.8),oscuro,0,.6,-4.4);pon(H,caja(2.2,1,.05),cian,0,1.75,-4.6).rotation.x=-.18;
 for(let i=0;i<3;i++){pon(H,caja(1,1.5,.9),casco,3.5,.85,-3+i*1.15).rotation.y=-.5;pon(H,caja(.05,.9,.5),naranja,3.05,.9,-3+i*1.15+.2).rotation.y=-.5}
 for(let i=0;i<6;i++){const a=i*Math.PI/3;pon(H,new T3.SphereGeometry(.14,8,8),calido,Math.sin(a)*5.2,3,Math.cos(a)*5.2)}
 pon(H,cil(.08,.08,3.5,6),oscuro,0,7.4);pon(H,new T3.SphereGeometry(.25,8,8),luz(0xff4030),0,9.2)}
function construir(tipo,caida=1.9){const G=new T3.Group();
 if(tipo==='suelo'){habitat(G,0);pon(G,cil(8,7,1,32),casco,0,-.52);pon(G,cil(6.6,4.5,7,12),oscuro,0,-4.5);
  /* rampa a la medida del terreno */
  const h=Math.max(.5,Math.min(7,caida)),L=h*2.4;pon(G,caja(3.4,.3,Math.hypot(L,h)+.4),oscuro,0,-h/2-.12,7.8+L/2).rotation.x=Math.atan2(h,L);
  for(const s of[-1,1]){pon(G,cil(.12,.12,2.4,6),oscuro,s*7,.9,-2);pon(G,caja(3,.1,2),panel,s*7.4,2.2,-2).rotation.z=-s*.35}}
 else{const g=new T3.IcosahedronGeometry(1,3),p=g.attributes.position,v=new T3.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=1+.16*Math.sin(v.x*9+v.z*5)*Math.cos(v.y*7-v.x*4);v.multiplyScalar(k);p.setXYZ(i,v.x*25,v.y<0?v.y*17:v.y*2,v.z*23)}g.computeVertexNormals();
  pon(G,g,roca,0,-2.6);pon(G,cil(22,22,.6,40),oscuro,0,-.32);habitat(G,-10);
  pon(G,cil(8,8,.12,32),casco,11,.02);pon(G,new T3.TorusGeometry(7,.14,6,48),cian,11,.12).rotation.x=Math.PI/2;
  for(let i=0;i<16;i++){const a=i*Math.PI/8;pon(G,new T3.SphereGeometry(.25,8,8),i%2?cian:calido,Math.sin(a)*21.3,.25,Math.cos(a)*21.3)}
  const llamas=[];for(const[x,z]of[[-10,0],[9,8],[9,-8]]){pon(G,cil(2.2,3.4,5,16),oscuro,x,-18,z);pon(G,new T3.TorusGeometry(3,.3,8,24),cian,x,-20.4,z).rotation.x=Math.PI/2;
   llamas.push(pon(G,new T3.ConeGeometry(2.3,9,16,1,true).rotateX(Math.PI),new T3.MeshBasicMaterial({color:0x6fd8ff,transparent:true,opacity:.55,blending:T3.AdditiveBlending,depthWrite:false}),x,-25,z))}
  const campo=pon(G,new T3.SphereGeometry(28,32,12,0,Math.PI*2,0,Math.PI/2),new T3.MeshBasicMaterial({color:0x5fd8ff,wireframe:true,transparent:true,opacity:.07,blending:T3.AdditiveBlending,depthWrite:false}));
  campo.visible=false;G.userData={llamas,campo}}
 return G}
/* colocar en la escena según sistema y planeta */
const planeta=d=>d.s===actual&&defs.find(P=>P.name===d.p);
function situar(b){const d=b.d;if(!b.G){b.G=construir(d.tipo,d.h);S.add(b.G)}const G=b.G;
 if(d.tipo==='suelo'){const P=dentro&&planeta(d);G.visible=!!P;if(!P)return;const u=V(...d.u);G.position.copy(u).multiplyScalar(d.r).add(P.pos);G.quaternion.setFromUnitVectors(V(0,1,0),u).multiply(new T3.Quaternion().setFromAxisAngle(V(0,1,0),d.y))}
 else{G.userData.base=1;G.position.set(...d.g).sub(CENTROS[actual]);G.quaternion.identity();G.visible=G.position.distanceTo(ship.position)<30000}
 G.updateMatrixWorld()}
const aLocal=(b,p)=>p.clone().sub(b.G.position).applyQuaternion(b.G.quaternion.clone().invert());
const arribaDe=b=>V(0,1,0).applyQuaternion(b.G.quaternion);
const yo=()=>av.on?av.pos:ship.position;
const cerca=r=>lista.find(b=>b.G&&b.G.visible&&yo().distanceTo(b.G.position)<r);
/* enganches con las colisiones, la gravedad y el atraque del juego */
window.__solidosBase=()=>lista.filter(b=>b.G&&b.G.visible&&yo().distanceTo(b.G.position)<110).map(b=>b.G);
window.__soporteBase=p=>{for(const b of lista){if(!b.G||!b.G.visible||b.d.tipo!=='espacio')continue;const l=aLocal(b,p);if(Math.hypot(l.x,l.z)<24&&l.y>-2&&l.y<26)return{u:arribaDe(b),h:l.y-.1,g:8,nombre:'Mi base espacial'}}return null};
window.__atracarBase=()=>{for(const b of lista){if(!b.G||!b.G.visible||b.d.tipo!=='espacio')continue;const l=aLocal(b,ship.position);if(l.length()>70||l.y<0)continue;
  if(Math.abs(speed)>40){say('Demasiado rápido para posarte.');return true}const f=V(0,0,1).applyQuaternion(ship.quaternion);
  land={t:0,from:l,to:V(11,clear,0),q0:ship.quaternion.clone(),q1:new T3.Quaternion().setFromAxisAngle(V(0,1,0),Math.atan2(f.x,f.z)),nor:V(0,1,0),body:b.G};pull.set(0,0,0);say('Posándote en tu base.');return true}return false};
let antesB=performance.now();
(function campo(){requestAnimationFrame(campo);const n=performance.now(),dt=Math.min((n-antesB)/1000,.05);antesB=n;
 if(av.on)return;for(const b of lista){if(!b.G||!b.G.visible||b.d.tipo!=='espacio')continue;const l=aLocal(b,ship.position);
  if(land){if(land.body===b.G)fuel=Math.min(100,fuel+25*dt),hull=Math.min(100,hull+15*dt);continue}
  if(l.length()>90||l.y<-2)continue;if(Math.abs(speed)>45)speed*=.95;vy=0;pull.set(0,0,0);
  if(keys.Space)ship.position.y+=20*dt;else if(!keys.KeyW&&Math.hypot(l.x,l.z)<24&&l.y>clear)ship.position.y-=Math.min(12*dt,l.y-clear);
  {const q=new T3.Quaternion().setFromUnitVectors(V(0,1,0).applyQuaternion(ship.quaternion),V(0,1,0));ship.quaternion.premultiply(new T3.Quaternion().slerp(q,1-Math.exp(-3*dt)))}}})();
function choqueNave(b){if(land||av.on||!b.G.visible)return;const l=aLocal(b,ship.position),m=Math.max(2.5,Math.min(clear,8)),antes=l.clone();
 const fuera=(cx,cz,R,y0,y1)=>{const dx=l.x-cx,dz=l.z-cz,h=Math.hypot(dx,dz);if(h<R+m&&l.y>y0&&l.y<y1){if(y1-l.y<R+m-h)l.y=y1;else{const k=(R+m)/Math.max(h,.1);l.x=cx+dx*k;l.z=cz+dz*k}}};
 if(b.d.tipo==='suelo')fuera(0,0,7,-8,9);
 else{fuera(-10,0,6,-1,9);const h=Math.hypot(l.x,l.z);if(h<23&&l.y<clear&&l.y>-6)l.y=clear;else if(l.y<=-6){const c=V(0,-10,0),d=l.clone().sub(c);if(d.length()<22+m)l.copy(c).add(d.setLength(22+m))}}
 if(l.distanceToSquared(antes)>1e-4){ship.position.copy(l.applyQuaternion(b.G.quaternion).add(b.G.position));speed*=.9;vel.multiplyScalar(.7)}}
/* panel: construir y almacén */
let v=null,fantasma=null,pend=null;
const cerrar=()=>{v&&v.remove();v=null};
const boton=(t,f,p)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='background:#14243c;border:2px solid #3c6ea8;border-radius:12px;color:#fff;font:14px system-ui;padding:10px 14px;max-width:340px';b.onclick=()=>{f();b.blur()};p.append(b);return b};
const texto=(t,p,c)=>{const d=document.createElement('div');d.textContent=t;d.style.cssText=c||'';p.append(d)};
function sitio(){const p=yo(),P=near(),alt=p.distanceTo(P.pos)-P.r;
 if(dentro&&alt<Math.max(60,P.r*.08)){if(!av.on&&!(land&&land.t>=1))return{error:'Aterriza o baja de la nave para construir en el planeta.'};return{tipo:'suelo',P}}
 if(!dentro||alt>P.r*.4)return{tipo:'espacio'};return{error:'Baja al suelo o aléjate del planeta para construir.'}}
function propuesta(tipo,bloqueo){const f=cam.getWorldDirection(V()),dist=tipo==='suelo'?(av.on?19:24):(av.on?45:60);
  if(bloqueo)return{tipo,s:actual,libre:yo().clone().addScaledVector(f,dist),error:bloqueo};
  if(tipo==='espacio')return{tipo,s:actual,g:yo().clone().addScaledVector(f,dist).add(CENTROS[actual]).toArray()};
  const P=near(),u0=yo().clone().sub(P.pos).normalize();f.addScaledVector(u0,-f.dot(u0));
  if(f.lengthSq()<.01){av.on?f.copy(av.fwd):f.set(0,0,1).applyQuaternion(ship.quaternion);f.addScaledVector(u0,-f.dot(u0))}f.normalize();
  const u=yo().clone().addScaledVector(f,dist).sub(P.pos).normalize();
  let error=P.haz!=='lava'&&hayAgua(P,u)?'No puedes construir sobre el agua.':'';
  const t1=V(0,1,0).cross(u).normalize(),t2=u.clone().cross(t1);let max=-1e9,min=1e9;
  for(let i=0;i<8;i++){const a=i*Math.PI/4,d=u.clone().multiplyScalar(P.r).addScaledVector(t1,Math.cos(a)*8).addScaledVector(t2,Math.sin(a)*8).normalize(),h=radio(P,d);max=Math.max(max,h);min=Math.min(min,h)}
  if(!error&&max-min>6)error='El terreno está muy inclinado aquí.';
  /* la puerta queda mirando al jugador */
  const qb=new T3.Quaternion().setFromUnitVectors(V(0,1,0),u),hacia=yo().clone().sub(u.clone().multiplyScalar(max).add(P.pos)).applyQuaternion(qb.clone().invert());
  const yaw=Math.atan2(hacia.x,hacia.z),frente=V(Math.sin(yaw),0,Math.cos(yaw)).applyQuaternion(qb),pie=u.clone().multiplyScalar(P.r).addScaledVector(frente,14).normalize();
  return{tipo,s:actual,p:P.name,u:u.toArray(),r:max+.15,y:yaw,h:max+.15-radio(P,pie),error}}
const eco=()=>window.__eco;
function falta(tipo){const c=COSTE[tipo],e=eco(),t=e.total(),a=e.inv()[e.AST]||0;return t<c.total?'Te faltan '+(c.total-t)+' de minerales.':a<c.ast?'Te faltan '+(c.ast-a)+' de '+e.AST+'.':''}
function mover(){if(!pend)return;const x=sitio(),tipo=x.tipo||pend.d.tipo,d=propuesta(tipo,x.error);
  if(pend.G&&pend.d.tipo!==tipo){S.remove(pend.G);pend.G=null}pend.d=d;
  const nuevo=!pend.G;if(nuevo){pend.G=construir(tipo,d.h);pend.G.traverse(o=>{if(o.isMesh)o.material=pend.m});S.add(pend.G)}
  if(d.libre){pend.G.visible=true;pend.G.position.copy(d.libre)}else situar(pend);
  if(!d.error&&lista.some(b=>b.G&&b.G.visible&&b.G.position.distanceTo(pend.G.position)<140))d.error='Ya hay una base muy cerca.';
  pend.m.color.setHex(d.error?0xff6a4a:0x5fe8ff);pend.aviso.textContent=d.error||COSTE[tipo].n+': lista para colocar.'}
function empezar(){const x=sitio();if(x.error)return say(x.error);const f=falta(x.tipo);if(f)return say(f);if(lista.length>=3)return say('Ya tienes 3 bases. Desmonta una.');
  cerrar();quitarFantasma();
  fantasma=document.createElement('div');fantasma.style.cssText='position:fixed;z-index:60;left:50%;top:22%;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:10px;width:min(92vw,360px)';document.body.append(fantasma);
  boton('✔ Colocar',()=>{mover();const{error,libre,...d}=pend.d;if(error)return say(error);const c=COSTE[d.tipo],f=falta(d.tipo);quitarFantasma();if(f)return say(f);eco().gastar(c.total,c.ast);const b={d:{...d,alm:{}}};lista.push(b);situar(b);grabar();tone(400,900,.4,'sine',.25);say(c.n+' construida.')},fantasma);
  boton('✖ Cancelar',quitarFantasma,fantasma);
  const aviso=document.createElement('div');aviso.style.cssText='width:100%;text-align:center;color:#fff;font:13px system-ui;text-shadow:0 0 4px #000';fantasma.append(aviso);
  pend={d:{tipo:x.tipo},aviso,m:new T3.MeshBasicMaterial({color:0x5fe8ff,wireframe:true,transparent:true,opacity:.25,depthWrite:false})};mover()}
function quitarFantasma(){if(pend){pend.G&&S.remove(pend.G);pend=null}fantasma&&fantasma.remove();fantasma=null}
function abrir(){if(v)return cerrar();if(!eco())return;quitarFantasma();v=document.createElement('div');
 v.style.cssText='position:fixed;inset:0;z-index:66;background:#040a16f2;color:#fff;font:14px/1.5 system-ui;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:8px;padding:16px';document.body.append(v);
 const e=eco(),inv=o=>Object.entries(o).filter(x=>x[1]>0).map(([k,q])=>q+' '+k).join(', ')||'vacío';
 texto('BASES',v,'color:#ffd27a;font-weight:700');texto('Bodega: '+inv(e.inv()),v);
 const s=sitio();for(const[t,c]of Object.entries(COSTE))boton((t==='suelo'?'⌂ ':'◉ ')+c.n+' · '+c.total+' minerales'+(c.ast?' ('+c.ast+' de '+e.AST+')':''),()=>{if(s.tipo!==t)return say(t==='suelo'?'Construye esta en la superficie de un planeta.':'Construye esta en el espacio, lejos de un planeta.');empezar()},v).style.opacity=s.tipo===t?1:.5;
 if(s.error)texto(s.error,v,'color:#ff9a7a');
 const b=cerca(75);if(b){window.__panelModulos&&__panelModulos(b,v,boton,texto,()=>{cerrar();abrir()},grabar);texto('Almacén de esta base: '+inv(b.d.alm),v,'margin-top:8px');
  boton('⬇ Guardar la bodega aquí',()=>{for(const[k,q]of Object.entries(e.inv())){b.d.alm[k]=(b.d.alm[k]||0)+q}e.vaciar();grabar();cerrar();abrir()},v);
  boton('⬆ Sacar del almacén',()=>{let libre=capT()-cargo;for(const k in b.d.alm){const q=Math.min(libre,b.d.alm[k]);if(q>0){e.sumar(k,q);b.d.alm[k]-=q;libre-=q}}grabar();cerrar();abrir()},v);
  boton('Desmontar (recuperas la mitad)',()=>{if((b.d.mods||[]).some(Boolean))return say('Quita primero las ampliaciones.');if(Object.values(b.d.alm).some(q=>q>0))return say('Vacía primero el almacén.');const q=Math.min(capT()-cargo,COSTE[b.d.tipo].total>>1);e.sumar(e.AST,q);S.remove(b.G);lista.splice(lista.indexOf(b),1);grabar();cerrar()},v)}
 boton('Cerrar',cerrar,v)}
const menu=document.createElement('button');menu.textContent='⌂ Bases';menu.className='apie-ok';menu.onclick=()=>{abrir();menu.blur()};(document.getElementById('arriba')||document.body).append(menu);
addEventListener('keydown',e=>{if(e.code==='KeyP'&&!e.repeat)abrir()});
/* radar */
const marcas=window.__marcas;window.__marcas=mark=>{marcas&&marcas(mark);for(const b of lista)if(b.G&&b.G.visible)mark(b.G.position,'#5fe8ff',11,'Mi base',2000)};
/* cada cuadro */
let reloj=0;const antes=window.__naves;
window.__naves=(dt,...r)=>{antes&&antes(dt,...r);reloj+=dt;mover();
 for(const b of lista){situar(b);if(!b.G.visible)continue;const u=b.G.userData;if(u.llamas){for(const f of u.llamas)f.scale.y=1+.15*Math.sin(reloj*21+f.position.x);u.campo.rotation.y+=dt*.05}
  choqueNave(b);if(yo().distanceTo(b.G.position)<35){fuel=Math.min(100,fuel+6*dt);hull=Math.min(100,hull+4*dt)}}};
window.__bases={lista,empezar,abrir};
})();
