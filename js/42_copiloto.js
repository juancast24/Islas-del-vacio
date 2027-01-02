/* Fase 3: artillero en la nave de un compañero de grupo */
(()=>{
const V=()=>new THREE.Vector3(),capa=document.createElement('div');capa.style.cssText='position:fixed;inset:0;z-index:20;display:none;touch-action:none';
capa.innerHTML='<div id="copTxt" style="position:absolute;top:8px;left:50%;transform:translateX(-50%);color:#fff;background:#000a;padding:5px 10px;border-radius:8px;font:600 12px system-ui;white-space:nowrap"></div><div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);color:#7fffd0;font:32px system-ui;pointer-events:none">⌖</div><button type="button" id="copBajar" style="position:absolute;left:16px;bottom:20px;padding:12px 16px;border-radius:12px;font:600 14px system-ui">Bajarme</button><button type="button" id="copFuego" style="position:absolute;right:24px;bottom:24px;width:86px;height:86px;border-radius:50%;border:2px solid #ff6a5a;background:#3a1010cc;color:#fff;font:700 14px system-ui;touch-action:none">FUEGO</button>';
capa.id='copCapa';document.body.append(capa);
document.head.insertAdjacentHTML('beforeend','<style>body.cop>*:not(canvas):not(script):not(style):not(#copCapa):not(#mpBarra):not(#mpChat):not(#mpSocial),body.cop>canvas#map{visibility:hidden!important}</style>');const $=id=>capa.querySelector('#'+id);
let guardado=null,yaw=0,pit=.15,ult=null,fuego=false,reloj=0;const host=V(),qh=new THREE.Quaternion(),mira=V();
capa.onpointerdown=e=>{if(e.target===capa){ult=[e.clientX,e.clientY,e.pointerId];capa.setPointerCapture(e.pointerId)}};
capa.onpointermove=e=>{if(!ult||e.pointerId!==ult[2])return;yaw-=(e.clientX-ult[0])*.006;pit=Math.max(-1.2,Math.min(1.2,pit-(e.clientY-ult[1])*.005));ult=[e.clientX,e.clientY,e.pointerId]};
capa.onpointerup=capa.onpointercancel=()=>ult=null;
const f=$('copFuego');f.onpointerdown=e=>{f.setPointerCapture(e.pointerId);fuego=true};f.onpointerup=f.onpointercancel=f.onlostpointercapture=()=>fuego=false;
$('copBajar').onclick=()=>window.__mpSala&&__mpSala.send('bajar');
const trazos=[],mat=new THREE.MeshBasicMaterial({color:0xffd060}),geo=new THREE.BoxGeometry(.25,.25,5);
window.__trazo=m=>{const t=new THREE.Mesh(geo,mat);t.position.fromArray(m.o).sub(CENTROS[actual]);const d=V().fromArray(m.d).normalize();t.lookAt(t.position.clone().add(d));S.add(t);trazos.push({t,v:d.multiplyScalar(420),vida:1.4})};
window.__antesRender=dt=>{
 for(let i=trazos.length-1;i>=0;i--){const x=trazos[i];x.t.position.addScaledVector(x.v,dt);if((x.vida-=dt)<0){S.remove(x.t);trazos.splice(i,1)}}
 const sala=window.__mpSala,gente=window.__mpGente||[],yo=sala&&gente.find(p=>p.id===sala.sessionId),h=yo&&yo.en&&gente.find(p=>p.id===yo.en);
 if(!h){if(guardado){ship.position.copy(guardado.p);ship.quaternion.copy(guardado.q);ship.visible=guardado.v;heroe.visible=guardado.hv;speed=0;capa.style.display='none';document.body.classList.remove('cop');guardado=null;fuego=false}return}
 const destino=V().fromArray(h.p).sub(CENTROS[actual]);
 if(!guardado){guardado={p:ship.position.clone(),q:ship.quaternion.clone(),v:ship.visible,hv:heroe.visible,hull};host.copy(destino);yaw=0;pit=.15;capa.style.display='block';document.body.classList.add('cop');for(const k in keys)keys[k]=false}
 if(host.distanceTo(destino)>300)host.copy(destino);else host.lerp(destino,Math.min(1,dt*8));qh.slerp(new THREE.Quaternion().fromArray(h.q),Math.min(1,dt*8));
 ship.position.copy(host);ship.quaternion.copy(qh);ship.visible=false;heroe.visible=false;speed=0;hull=guardado.hull;
 const F=FLOTA[h.nave]||{},alto=5+4*(F.esc||1),arriba=V().set(0,1,0).applyQuaternion(qh);
 mira.set(Math.sin(yaw)*Math.cos(pit),Math.sin(pit),Math.cos(yaw)*Math.cos(pit)).applyQuaternion(qh);
 cam.up.copy(arriba);cam.position.copy(host).addScaledVector(arriba,alto);cam.lookAt(V().copy(cam.position).add(mira));
 reloj-=dt;if(fuego&&reloj<=0){reloj=.22;const o=cam.position.clone().addScaledVector(mira,6).addScaledVector(arriba,-1.5);sala.send('disparo',{o:o.add(CENTROS[actual]).toArray(),d:mira.toArray()})}
 $('copTxt').textContent='Artillero de '+h.nombre+' · arrastra para apuntar'};
})();
