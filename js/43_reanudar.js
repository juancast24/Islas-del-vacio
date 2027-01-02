/* Al volver, reaparecer donde se quedó: estación, base espacial, suelo o espacio abierto.
   Las estaciones y planetas se mueven, por eso se guarda la posición relativa a lo que se estaba tocando. */
(()=>{const T3=THREE,KEY='islas-ancla';let pendiente=null,quieto=null,desde=performance.now();
try{pendiente=JSON.parse(localStorage.getItem(KEY))}catch(e){}
const sitios=()=>{const l=[];const est=extras[actual]&&extras[actual].est||[];est.forEach((e,i)=>l.push({t:'est',i,G:e.G}));
 SITIOS.forEach((s,i)=>l.push({t:'sitio',i,G:s.e.G}));(window.__bases&&__bases.lista||[]).forEach((b,i)=>b.G&&l.push({t:'base',i,G:b.G}));return l};
function guardar(){if(pendiente||muerto||madre||window.__copiloto)return;const q=ship.quaternion.toArray();let d;
 const s=land&&land.body&&sitios().find(x=>x.G===land.body);
 if(s)d={t:s.t,i:s.i,l:land.to.toArray(),q:land.q1.toArray()};
 else{const P=near(),r=ship.position.clone().sub(P.pos);
  if(land&&!land.body)d={t:'suelo',n:P.name,l:r.toArray(),q};
  else{/* en vuelo: junto a una estación o base se guarda relativo a ella */
   const c=sitios().find(x=>x.G.position.distanceTo(ship.position)<400);
   d=c?{t:c.t,i:c.i,vuelo:1,l:ship.position.clone().sub(c.G.position).toArray(),q}:{t:'espacio',p:ship.position.clone().add(CENTROS[actual]).toArray(),q}}}
 d.k=actual;try{localStorage.setItem(KEY,JSON.stringify(d))}catch(e){}}
function restaurar(d){if(d.k!==actual){descargar();cargar(d.k)}
 const q=new T3.Quaternion().fromArray(d.q),v=new T3.Vector3().fromArray(d.l||d.p),parado=(to,nor,body)=>{land={t:1,from:to.clone(),to,q0:q,q1:q,nor,body}};
 if(d.t==='espacio'){v.sub(CENTROS[actual]);ship.position.copy(v);land=null}
 else if(d.t==='suelo'){const P=defs.find(p=>p.name===d.n);if(!P)return true;ship.position.copy(P.pos).add(v);parado(ship.position.clone(),v.clone().normalize(),null)}
 else{const s=sitios().find(x=>x.t===d.t&&x.i===d.i);if(!s||!s.G.parent||(d.t==='est'&&!s.G.position))return false;
  ship.position.copy(v).applyQuaternion(s.G.quaternion).add(s.G.position);if(d.vuelo)land=null;else parado(v.clone(),new T3.Vector3(0,1,0),s.G)}
 ship.quaternion.copy(q);camQ.copy(q);speed=vy=0;vel.set(0,0,0);pull.set(0,0,0);
 if(!land)quieto={d,p:ship.position.clone()};return true}
(function paso(){requestAnimationFrame(paso);
 if(pendiente){/* espera a que existan las estaciones y bases, ya colocadas en su órbita */
  const t=performance.now()-desde;if(t>1500){let ok=false;try{ok=restaurar(pendiente)}catch(e){console.warn(e)}if(ok||t>8000)pendiente=null}return}
 if(!quieto)return;
 /* en el vacío la nave queda quieta hasta que el piloto toque un control */
 if(land||av.on||muerto||Math.abs(speed)>1||['KeyW','KeyS','Space','KeyC','KeyA','KeyD'].some(k=>keys[k])){quieto=null;return}
 const s=quieto.d.vuelo&&sitios().find(x=>x.t===quieto.d.t&&x.i===quieto.d.i);
 if(s)ship.position.fromArray(quieto.d.l).add(s.G.position);else ship.position.fromArray(quieto.d.p).sub(CENTROS[actual]);
 vy=0;vel.set(0,0,0);pull.set(0,0,0)})();
setInterval(guardar,2000);addEventListener('pagehide',guardar);
})();
