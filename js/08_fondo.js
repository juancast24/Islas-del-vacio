(()=>{const v=document.createElement('div');v.id='fondo';document.body.append(v);let dentroAgua=null;
S.traverse(o=>{if(o.userData.agua&&o.material)o.material.side=THREE.DoubleSide});
const mirar=()=>{const P=near(),d=cam.position.clone().sub(P.pos),a=d.length();d.normalize();const bajo=a<marDe(P)&&hayAgua(P,d);if(bajo!==dentroAgua){dentroAgua=bajo;if(bajo)P.root.traverse(o=>{if(o.userData.agua)o.material.side=THREE.DoubleSide})}const velo=bajo&&!window.__enCabina?'block':'none';if(v.style.display!==velo)v.style.display=velo;requestAnimationFrame(mirar)};mirar()})();
