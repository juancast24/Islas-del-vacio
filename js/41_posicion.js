/* al volver a entrar apareces donde te desconectaste */
(()=>{const K='islas-lugar';let listo=false;
function anotar(){if(!listo||muerto)return;try{localStorage.setItem(K,JSON.stringify({s:actual,g:ship.position.clone().add(CENTROS[actual]).toArray(),q:ship.quaternion.toArray(),
 nor:land&&!land.body&&land.nor?land.nor.toArray():null}))}catch(e){}}
const irA=s=>{if(s===actual&&dentro)return;if(dentro)descargar();cargar(s)};
const base=aparecer;
aparecer=function(ultima){
 let d=null;if(!ultima&&!listo)try{d=JSON.parse(localStorage.getItem(K))}catch(e){}
 /* al reaparecer en otro sistema, retirar antes los planetas del actual */
 if(ultima){let b=null;try{b=JSON.parse(localStorage.getItem('ultimaBase'))}catch(e){}if(b&&b.s!==actual&&dentro)descargar()}
 base(ultima);listo=true;if(!d||!d.g)return;
 try{if(d.s!==actual)irA(d.s);
  ship.position.fromArray(d.g).sub(CENTROS[actual]);ship.quaternion.fromArray(d.q);camQ.copy(ship.quaternion);speed=vy=0;vel.set(0,0,0);
  const p=ship.position.clone();land=d.nor?{t:1,from:p.clone(),to:p,q0:ship.quaternion.clone(),q1:ship.quaternion.clone(),nor:new THREE.Vector3().fromArray(d.nor),body:null}:null;
  say('Apareces donde te desconectaste.')}catch(e){console.warn(e)}};
setInterval(anotar,2000);addEventListener('pagehide',anotar);document.addEventListener('visibilitychange',()=>{if(document.hidden)anotar()});
window.__olvidarLugar=()=>{listo=false;localStorage.removeItem(K)};
})();
