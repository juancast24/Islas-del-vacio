/* ampliaciones de la base espacial: islas unidas por puentes, energía, domos y taller */
(()=>{const T=THREE,ANCLAS=6,LEJOS=50,
TIPOS={gen:{n:'Generador solar',min:12,ast:0,e:6},tal:{n:'Taller',min:18,ast:5,e:-4},
 tor:{n:'Torreta',min:20,ast:5,e:-3,req:'gen'}};
let kit=null,pidiendo=false;
function cargarKit(){if(pidiendo)return;pidiendo=true;const mal=e=>{say('No se cargaron los módulos: '+(e&&e.message||e));setTimeout(()=>pidiendo=false,8000)};
 fetch('assets/bases/modulos.glb',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('modulos.glb '+r.status);return r.arrayBuffer()}).then(b=>new T.GLTFLoader().parse(b,'',g=>kit=g.scene,mal)).catch(mal)}
const vidrio=new T.MeshStandardMaterial({color:0x9fdcff,transparent:true,opacity:.09,emissive:0x2a5a78,side:T.DoubleSide,depthWrite:false}),
 malla=new T.MeshBasicMaterial({color:0x9fdcff,wireframe:true,transparent:true,opacity:.18,depthWrite:false});
/* el vidrio no cuenta para las colisiones a pie */
function cristal(G,geo){for(const m of[vidrio,malla]){const o=new T.Mesh(geo,m);o.raycast=()=>{};G.add(o)}return G.children[G.children.length-1]}
const domo=(G,r,alto)=>{const H=new T.Group();cristal(H,new T.SphereGeometry(r,20,6,0,Math.PI*2,0,Math.PI/2));H.scale.y=alto/r;G.add(H)};
const dir=i=>{const a=i*Math.PI*2/ANCLAS+Math.PI/6;return new T.Vector3(Math.cos(a),0,Math.sin(a))};
const energia=d=>(d.mods||[]).reduce((s,t)=>s+(t?TIPOS[t].e:0),0);
function armar(b){const H=new T.Group();domo(H,23.5,14);
 (b.d.mods||[]).forEach((t,i)=>{if(!t)return;const u=dir(i),yaw=-Math.atan2(u.z,u.x);
  const p=kit.getObjectByName('mod_puente').clone();p.position.copy(u).multiplyScalar(21.5);p.rotation.y=yaw;H.add(p);
  const tubo=new T.Group();cristal(tubo,new T.CylinderGeometry(2.4,2.4,14,12,4,true,0,Math.PI).rotateZ(Math.PI/2));tubo.position.copy(u).multiplyScalar(28.5);tubo.rotation.y=yaw;H.add(tubo);
  const m=kit.getObjectByName('mod_'+t).clone();m.position.copy(u).multiplyScalar(LEJOS);m.rotation.y=-Math.PI/2-Math.atan2(u.z,u.x);H.add(m);
  const dm=new T.Group();dm.position.copy(m.position);domo(dm,15.5,11);H.add(dm)});
 return H}
const bases=()=>(window.__bases?__bases.lista:[]).filter(b=>b.d.tipo==='espacio'&&b.G&&b.G.visible);
const aLocal=(b,p)=>p.clone().sub(b.G.position).applyQuaternion(b.G.quaternion.clone().invert());
/* -1 núcleo, 0..5 módulo o su puente, null fuera */
function zona(b,l){if(Math.hypot(l.x,l.z)<23.5)return -1;const m=b.d.mods||[];
 for(let i=0;i<ANCLAS;i++){if(!m[i])continue;const u=dir(i),t=l.x*u.x+l.z*u.z,lado=Math.abs(l.x*u.z-l.z*u.x);
  if(Math.hypot(l.x-u.x*LEJOS,l.z-u.z*LEJOS)<15.5||(t>20&&t<37&&lado<2.5))return i}return null}
const yo=()=>av.on?av.pos:ship.position;
const antes=window.__soporteBase;
window.__soporteBase=p=>{for(const b of bases()){const l=aLocal(b,p);if(l.y>-2&&l.y<22&&zona(b,l)!==null)return{u:new T.Vector3(0,1,0),h:l.y,g:8,nombre:'Mi base espacial'}}return antes?antes(p):null};
window.__tallerBase=()=>{for(const b of bases()){if(energia(b.d)<0)continue;const l=aLocal(b,yo()),i=zona(b,l);if(l.y>-2&&l.y<22&&i>=0&&b.d.mods[i]==='tal')return'Mi taller'}return null};
window.__panelModulos=(b,v,boton,texto,refrescar,grabar)=>{if(b.d.tipo!=='espacio')return;const d=b.d,m=d.mods||=Array(ANCLAS).fill(null),eco=window.__eco,e=energia(d);
 texto('Ampliaciones '+m.filter(Boolean).length+'/'+ANCLAS+' · energía libre '+e,v,'margin-top:8px;color:'+(e<0?'#ff9a7a':'#8fffc0'));
 if(m.includes('tal'))texto(e<0?'Base sin energía: añade un generador.':'Taller encendido: entra al módulo y abre «Misiones y taller».',v);
 for(const[k,t]of Object.entries(TIPOS))boton('+ '+t.n+' · '+t.min+' minerales'+(t.ast?' ('+t.ast+' de '+eco.AST+')':'')+' · energía '+(t.e>0?'+':'')+t.e,()=>{const i=m.indexOf(null);
  if(t.req&&!m.includes(t.req))return say('Primero construye un '+TIPOS[t.req].n+'.');if(i<0)return say('No quedan anclajes.');if(eco.total()<t.min||(eco.inv()[eco.AST]||0)<t.ast)return say('Te faltan recursos.');eco.gastar(t.min,t.ast);m[i]=k;grabar();say(t.n+' acoplado.');refrescar()},v);
 let u=-1;m.forEach((t,i)=>{if(t)u=i});if(u>=0)boton('Quitar '+TIPOS[m[u]].n+' (recuperas la mitad)',()=>{const q=Math.max(0,Math.min(capT()-cargo,TIPOS[m[u]].min>>1));eco.sumar(eco.AST,q);m[u]=null;grabar();refrescar()},v)};
/* torreta: apunta y dispara a los drones; con la base encendida llegan incursiones mientras estás cerca */
const rayoT=new T.LineBasicMaterial({color:0x7fffd0});
function torretas(b,dt){const u=b.G.userData;if(energia(b.d)<0||!(b.d.mods||[]).includes('tor'))return;const drones=window.__drones||[];
 u.incursion=(u.incursion??20)-dt;
 if(u.incursion<=0&&yo().distanceTo(b.G.position)<150){u.incursion=75+Math.random()*45;if(!drones.length&&window.__guardias&&window.__op&&__op[0][1]()){__guardias(b.G.position,2);say('¡Incursión de drones! La torreta abre fuego.')}}
 u.ampl.traverse(o=>{if(o.name!=='anim_tor')return;o.updateWorldMatrix(true,false);const c=o.getWorldPosition(new T.Vector3()).add(new T.Vector3(0,4.4,0));
  let e=null,min=450;for(const d of drones){const r=d.m.position.distanceTo(c);if(d.hp>0&&r<min){min=r;e=d}}if(!e)return;
  const v=o.parent.worldToLocal(e.m.position.clone()).sub(o.position);o.rotation.y=Math.atan2(-v.z,v.x);
  const canon=o.children.find(h=>h.name==='anim_canon');if(canon)canon.rotation.z=Math.max(-.1,Math.atan2(v.y-4.4,Math.hypot(v.x,v.z)));
  if((o.userData.t=(o.userData.t||0)-dt)>0)return;o.userData.t=.9;e.hp-=.5;
  const raya=new T.Line(new T.BufferGeometry().setFromPoints([c,e.m.position.clone()]),rayoT);S.add(raya);setTimeout(()=>{S.remove(raya);raya.geometry.dispose()},90);
  emit(e.m.position,10,25,0x7fffd0,.4);tone(700,200,.08,'square',.05)})}
let antesT=performance.now();
(function paso(){requestAnimationFrame(paso);const n=performance.now(),dt=Math.min((n-antesT)/1000,.05);antesT=n;let aire=false;
 for(const b of bases()){if(!kit){cargarKit();continue}const u=b.G.userData,clave=(b.d.mods||[]).join();
  if(u.clave!==clave){if(u.ampl)b.G.remove(u.ampl);u.ampl=armar(b);u.clave=clave;b.G.add(u.ampl)}
  const on=energia(b.d)>=0;u.ampl.traverse(o=>{if(o.name==='anim_gen')o.rotation.y=Math.sin(n/9000)*.25;if(o.name==='anim_tal'&&on)o.position.x=Math.sin(n/2500)*5});
  torretas(b,dt);
  const l=aLocal(b,yo()),z=zona(b,l);if(z!==null&&l.y>-2&&l.y<(z<0?14:11))aire=true;
  /* la nave no atraviesa las cubiertas de los módulos */
  if(!av.on&&!land&&z>=0&&l.y<clear&&l.y>-6){ship.position.y+=clear-l.y}
  if(!av.on&&window.__tallerBase())hull=Math.min(100,hull+20*dt)}
 window.__aireBase=aire})();
})();
