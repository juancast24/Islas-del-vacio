/* trenes reforzados (Juggernaut y Corsario) y ancla */
(()=>{const orig=makeLegs,met=(c,r=.45,m=.6)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const pz=(g,geo,mat,x,y,z)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;g.add(o);return o},cil=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,14),caja=(a,b,c)=>new THREE.BoxGeometry(a,b,c);
const DIS={juggernaut:{p:[[-2.8,3.6],[2.8,3.6],[-2.8,-4.2],[2.8,-4.2]],alto:2.8,r:.85,casco:0x3c424c,acento:0x8c1a14},corsario:{p:[[0,4.5],[-2,-4.5],[2,-4.5]],alto:2,r:.65,casco:0x25232a,acento:0xa8822f}};
function rayo(o,d){const rc=new THREE.Raycaster(ship.localToWorld(o),d.applyQuaternion(ship.quaternion)),h=hullMesh&&rc.intersectObject(hullMesh,true)[0];return h?ship.worldToLocal(h.point.clone()):null}
function armar(D){legs.clear();ship.updateMatrixWorld(true);const E=T.esc,r=D.r,cm=met(D.casco),am=met(D.acento,.35,.7),ac=met(0xaab4c0,.2,.85),go=met(0x14161a,.85,.2);clear=hullB+D.alto;
 for(const[x0,z0]of D.p){const x=x0*E,z=z0*E,h=rayo(new THREE.Vector3(x,-60,z),new THREE.Vector3(0,1,0)),y=h?h.y:-hullB*.6,largo=y+clear,base=new THREE.Group();base.position.set(x,y,z);legs.add(base);
  pz(base,caja(r*3.2,r*.8,r*4.2),cm,0,r*.2,0);pz(base,caja(r*3.4,r*.18,r*.5),am,0,0,r*1.8);
  const fuera=pz(base,cil(r*.9,r*.8,1),cm,0,0,0),dentro=pz(base,cil(r*.5,r*.5,1),ac,0,0,0),aro=pz(base,cil(r,r,r*.45),am,0,0,0),
  bra=[-1,1].map(l=>pz(base,cil(r*.2,r*.2,1),ac,0,0,0)),pie=new THREE.Group();base.add(pie);
  pz(pie,cil(r*.75,r*.75,r*.8),am,0,r*.8,0);pz(pie,caja(r*3,r*.5,r*4),cm,0,r*.45,0);pz(pie,caja(r*3.3,r*.22,r*4.3),go,0,r*.11,0);
  for(const l of[-1,1]){const u=pz(pie,caja(r*2.4,r*.35,r*1.1),am,0,r*.55,l*r*2.3);u.rotation.x=l*.28}
  base.userData={tren:g=>{const L=Math.max(.3,largo*g);base.visible=g>.02;fuera.scale.y=L*.55;fuera.position.y=-L*.275;dentro.scale.y=L*.55;dentro.position.y=-L*.7;aro.position.y=-L*.55;pie.position.y=-L;
   bra.forEach((b,i)=>{const s=i?1:-1,a=new THREE.Vector3(0,0,s*r*1.9),f=new THREE.Vector3(0,-L*.55,s*r*.6),d=f.clone().sub(a);b.position.copy(a).add(f).multiplyScalar(.5);b.scale.y=d.length();b.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())})}}}
 
 for(const l of legs.children)l.userData.tren(typeof gear==='number'?gear:1)}
function ancla(oro,hierro){const bb=new THREE.Box3().setFromObject(hullMesh),zf=ship.worldToLocal(bb.getCenter(new THREE.Vector3())).z+40;let p=null;
 for(const y of[0,-1,1,-2,2,3]){const h=rayo(new THREE.Vector3(0,y,zf+40),new THREE.Vector3(0,0,-1));if(h&&(!p||h.z>p.z))p=h}
 if(!p)return;const g=new THREE.Group();g.position.set(0,p.y,p.z+.7);legs.add(g);
 pz(g,new THREE.TorusGeometry(.6,.2,8,20),oro,0,0,-.2);const baja=Math.max(1,p.y+clear-4.4),n=Math.ceil(baja/.55)+1,esl=[];
 for(let i=0;i<n;i++){const e=pz(g,new THREE.TorusGeometry(.32,.09,6,12),hierro,0,0,0);e.rotation.y=i%2?Math.PI/2:0;esl.push(e)}
 const a=new THREE.Group();g.add(a);pz(a,new THREE.TorusGeometry(.4,.12,8,16),oro,0,0,0);pz(a,cil(.22,.26,3),hierro,0,-1.8,0);pz(a,caja(2.2,.28,.28),hierro,0,-.8,0);
 const u=pz(a,new THREE.TorusGeometry(1.35,.24,8,24,Math.PI),hierro,0,-2,0);u.rotation.z=Math.PI;for(const l of[-1,1]){const pt=pz(a,new THREE.ConeGeometry(.45,.9,4),oro,l*1.35,-1.65,0);pt.rotation.z=-l*.2}
 g.userData={tren:k=>{const d=.5+baja*k;a.position.y=-d;esl.forEach((e,i)=>{e.position.y=-i*.55;e.visible=i*.55<d})}}}
/* si el tren cambia de altura con la nave posada, la nave sube o baja con él */
makeLegs=function(){const antes=clear;orig();if(DIS[nave]&&hullMesh)armar(DIS[nave]);const d=clear-antes;if(land&&land.nor&&d){for(const v of[land.from,land.to,ship.position])v&&v.addScaledVector(land.nor,d)}};
if(DIS[nave])makeLegs()})();
