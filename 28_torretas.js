/* torretas automáticas de las naves navales y pico de Recolectar */
(()=>{const T3=THREE,v=(x,y,z)=>new T3.Vector3(x,y,z);
/* [centro x,y,z, medio ancho x,y,z, eje de reposo x,z, largo del cañón] en coordenadas del modelo */
const POS={
 juggernaut:[[0,3.75,-1.5,1.25,.7,2.45,0,1,3.7,1.3],[0,3.5,3.2,1.25,.75,2.4,0,1,3.6,1.25],[0,3,8.5,1.25,.75,2.4,0,1,3.6,1.25],...[-1,1].map(s=>[s*4.65,1.5,-3.5,.8,.6,1.75,0,1,2.4,.8])],
 corsario:[-1,1].flatMap(s=>[-6,0,6].map(z=>[s*4.6,-.9,z,.7,.3,.3,s,0,.7])),
 crucero:[[0,10,20.8,2.6,1.45,4.8,0,1,6.4,2],[0,10.6,3.9,2.4,1.2,4.2,0,1,6.2,2.3],[-7.1,10.2,-7.2,2.3,1.3,4.3,0,1,6.4,2.2],[7.1,10.2,-7.2,2.3,1.3,4.3,0,1,6.4,2.2]]};
/* separa de la nave los triángulos de una torreta y los pone en un grupo que gira */
function cortar(raiz,[x,y,z,a,b,c,,,,dz=0]){const piv=new T3.Group();piv.position.set(x,y,z);raiz.updateMatrixWorld(true);
 const inv=raiz.matrixWorld.clone().invert(),caja=new T3.Box3(v(x-a,y-b,z+dz-c),v(x+a,y+b,z+dz+c)),mallas=[];raiz.traverse(o=>{if(o.isMesh&&o.visible&&!o.userData.torreta&&!(nave==='corsario'&&o.parent.name==='bl'))mallas.push(o)});
 for(const o of mallas){const M=inv.clone().multiply(o.matrixWorld),g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,P=g.attributes.position,fuera=[],queda=[],p=v();
  for(let i=0;i<P.count;i+=3){let dentro=true;for(let k=0;k<3&&dentro;k++)dentro=caja.containsPoint(p.fromBufferAttribute(P,i+k).applyMatrix4(M));(dentro?fuera:queda).push(i,i+1,i+2)}
  if(!fuera.length)continue;
  const sacar=ids=>{const n=new T3.BufferGeometry();for(const k in g.attributes){const A=g.attributes[k],d=new Float32Array(ids.length*A.itemSize);ids.forEach((i,j)=>{for(let q=0;q<A.itemSize;q++)d[j*A.itemSize+q]=[A.getX,A.getY,A.getZ,A.getW][q].call(A,i)});n.setAttribute(k,new T3.BufferAttribute(d,A.itemSize))}return n};
  o.geometry=sacar(queda);const t=new T3.Mesh(sacar(fuera).applyMatrix4(M).translate(-x,-y,-z),o.material);t.userData.torreta=1;t.castShadow=true;piv.add(t)}
 raiz.add(piv);return piv}
let de=null,lista=[];
/* bocas de las torretas: desde aquí sale el disparo del jugador */
window.__bocas=()=>{if(nave!=='juggernaut'&&nave!=='crucero'||!window.__mej('torretas')||de!==modelo||!lista.length)return null;
 return lista.map(t=>ship.worldToLocal(t.piv.parent.localToWorld(t.reposo.clone().applyQuaternion(t.piv.quaternion).multiplyScalar(t.largo).add(t.piv.position))).divideScalar(T.esc).toArray())};
const tiros=[],geo=new T3.SphereGeometry(.7,8,6).scale(1,1,3.5),mat=new T3.MeshBasicMaterial({color:0x7dffb0,blending:T3.AdditiveBlending,transparent:true,depthWrite:false});
let ult=performance.now();
(function paso(){requestAnimationFrame(paso);const now=performance.now(),dt=Math.min(.05,(now-ult)/1000);ult=now;
 const nv=window.__mej?window.__mej('torretas'):0,drones=window.__drones||[];
 if(nv&&POS[nave]&&modelo&&de!==modelo){const raiz=nave==='juggernaut'&&!modelo.getObjectByName('bl')?null:modelo;/* espera al rediseño */
  if(raiz){de=modelo;lista=POS[nave].map(d=>({piv:cortar(raiz,d),reposo:v(d[6],0,d[7]),largo:d[8],espera:Math.random()}))}}
 for(let i=tiros.length-1;i>=0;i--){const b=tiros[i],vivo=drones.includes(b.e),p=b.m.position;b.t-=dt;
  if(vivo){const d=b.e.m.position.clone().sub(p);if(d.length()<8+800*dt){b.e.hp-=b.dano;b.t=0;emit(p,10,25,0x7dffb0,.4)}else b.dir.copy(d.normalize())}
  p.addScaledVector(b.dir,800*dt);b.m.lookAt(p.clone().add(b.dir));if(b.t<=0){S.remove(b.m);tiros.splice(i,1)}}
 if(!nv||de!==modelo||!POS[nave]||av.on||muerto)return;
 const alcance=[0,550,700,900][nv],dano=[0,.2,.35,.55][nv],cad=[0,1.3,.95,.65][nv];
 for(const t of lista){const par=t.piv.parent,w=t.piv.getWorldPosition(v());let e=null,min=alcance,dir=null;
  for(const x of on?drones:[]){const d=x.m.position.distanceTo(w);if(d>=min||x.hp<=0)continue;const l=par.worldToLocal(x.m.position.clone()).sub(t.piv.position).normalize();
   if(nave==='corsario'?l.dot(t.reposo)<.15:l.y<-.25)continue;e=x;min=d;dir=l}
  const mira=nave!=='corsario'&&window.__puntoMira?par.worldToLocal(window.__puntoMira().p).sub(t.piv.position).normalize():t.reposo;t.piv.quaternion.slerp(new T3.Quaternion().setFromUnitVectors(t.reposo,dir||mira),1-Math.exp(-7*dt));t.espera-=dt;
  if(!e||t.espera>0||t.reposo.clone().applyQuaternion(t.piv.quaternion).angleTo(dir)>.2)continue;t.espera=cad*(.85+Math.random()*.3);
  const m=new T3.Mesh(geo,mat);m.position.copy(par.localToWorld(t.reposo.clone().applyQuaternion(t.piv.quaternion).multiplyScalar(t.largo).add(t.piv.position)));S.add(m);
  tiros.push({m,e,dano,t:2,dir:e.m.position.clone().sub(m.position).normalize()});emit(m.position,4,12,0x7dffb0,.2);
  if(!window.__son||window.__son('naves'))tone(900,300,.08,'square',.05)}})();
const PICO="url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='2.4' stroke-linecap='round'%3E%3Cpath d='M5 5c5-3 11-1 14 5M14 8L4 20'/%3E%3C/svg%3E\")";
setInterval(()=>{for(const b of document.querySelectorAll('#pie button'))if(b.textContent==='Recolectar'){for(const[k,x]of[['background-image',PICO],['background-size','58%'],['background-position','center'],['background-repeat','no-repeat'],['font-size','0']])b.style.setProperty(k,x,'important');b.setAttribute('aria-label','Recolectar')}},400);
})();
