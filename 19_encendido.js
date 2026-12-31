/* entrega 4: encendido, flotación, última base y pantalla de muerte */
(()=>{
const boton=(t,f,p,css)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{f();b.blur()};b.style.cssText='background:#14243ce6;border:2px solid #3c6ea8;border-radius:12px;color:#fff;font:14px system-ui;padding:9px 14px;'+(css||'');p.append(b);return b};
const barra=document.createElement('div');barra.id='energia';barra.style.cssText='position:fixed;left:14px;bottom:calc(165px + env(safe-area-inset-bottom));flex-direction:column;z-index:21;display:none;gap:8px;white-space:nowrap';document.body.append(barra);
let posada=false,flota=false,recogido=false,off=0,caida=0,clave='';
const grande=()=>['mamut','corsario','juggernaut','crucero'].includes(nave);
const bOn=boton('',()=>{toggleEngine();if(on){audio();tone(70,420,1.2,'sawtooth',.18);burst(200,900,1,.2)}else{flota=false;tone(300,50,.8,'sawtooth',.15)}},barra);
const bTren=boton('',()=>{recogido=!recogido;flota=false;burst(500,120,.7,.25)},barra);
const bFlota=boton('',()=>{if(!on)return say('Enciende la nave primero.');flota=!flota;burst(500,120,.7,.25)},barra);
window.__trenArriba=false;window.__antig=()=>grande()?flota&&on:null;
/* altura al estar en tierra: flotando sube, sin tren baja hasta apoyar el casco */
window.__altura=dt=>{let meta=0;if(flota&&on)meta=4;else if(recogido&&modelo){if(!caida){ship.updateMatrixWorld(true);const inv=ship.matrixWorld.clone().invert(),min=o=>{const c=new THREE.Box3();o.traverse(m=>{if(m.isMesh){m.geometry.computeBoundingBox();c.union(m.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(m.matrixWorld)))}});return c.min.y};caida=Math.max(.01,min(modelo)-min(legs))}meta=-caida}
 off+=(meta-off)*Math.min(1,dt*(meta<off?5:2));ship.position.addScaledVector(new THREE.Vector3(0,1,0).applyQuaternion(ship.quaternion),off)};
function luces(){for(const raiz of[modelo,...flames.map(f=>f.userData.core)])if(raiz)raiz.traverse(o=>{if(o.isLight){const u=o.userData;u.c0=u.c0||o.color.clone();o.color.copy(u.c0).multiplyScalar(on?1:0)}
 else if(o.isMesh)for(const m of[].concat(o.material)){const u=m.userData;if(m.emissive){if(u.e0===undefined)u.e0=m.emissiveIntensity;m.emissiveIntensity=on?u.e0:0}else if(m.isMeshBasicMaterial&&!m.transparent){u.c0=u.c0||m.color.clone();m.color.copy(u.c0).multiplyScalar(on?1:.12)}}})}
setInterval(()=>{if(clave!==nave){clave=nave;recogido=false;off=caida=0;flota=!land&&on}if(!on)flota=false;if(!land&&posada&&on&&grande())flota=true;posada=!!land;if(!land){recogido=false;off=caida=0}window.__trenArriba=flota||recogido;luces();
 const ver=ship.visible&&!av.on&&!muerto&&!document.getElementById('lobby');barra.style.display=ver?'flex':'none';
 bOn.hidden=on&&Math.abs(speed)>3;bOn.textContent=on?'⏻ Apagar':'⏻ Encender';bTren.hidden=!(land&&grande());bFlota.hidden=!grande();bTren.textContent=recogido?'Bajar tren':'Recoger tren';bFlota.textContent=flota?'Antigravedad: sí':'Antigravedad: no'},150);
/* última base visitada */
setInterval(()=>{if(!atBase||av.on||muerto)return;const P=near(),i=defs.indexOf(P);if(i<0)return;try{localStorage.setItem('ultimaBase',JSON.stringify({s:actual,i,u:ship.position.clone().sub(P.pos).normalize().toArray()}))}catch(e){}},1000);
/* muerte */
window.__muerte=revivir=>{const v=document.createElement('div');v.style.cssText='position:fixed;inset:0;z-index:84;background:#1a0505f2;color:#fff;font:15px system-ui;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;text-align:center;padding:16px';
 v.innerHTML='<h1 style="margin:0;color:#ff7a5c">Has muerto</h1><p style="margin:0">Tu nave quedó destruida y perdiste la carga.</p>';document.body.append(v);
 const menu=t=>[...document.querySelectorAll('button')].find(b=>b.textContent===t)?.click();
 boton('Reaparecer',()=>{v.remove();revivir()},v);boton('Lobby',()=>menu('Lobby'),v);boton('Ajustes',()=>menu('Ajustes'),v)};
/* precarga las miniaturas del hangar para que no haya pantallazo al abrirlo */
setTimeout(()=>{try{pintar()}catch(e){}},1500);
})();
