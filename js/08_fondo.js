(()=>{const v=document.createElement('div');v.id='fondo';document.body.append(v);let dentroAgua=null;
S.traverse(o=>{if(o.userData.agua&&o.material)o.material.side=THREE.DoubleSide});
const mirar=()=>{const P=near(),d=cam.position.clone().sub(P.pos),a=d.length();d.normalize();const bajo=a<marDe(P)&&hayAgua(P,d);if(bajo!==dentroAgua){dentroAgua=bajo;v.style.display=bajo?'block':'none';if(bajo)P.root.traverse(o=>{if(o.userData.agua)o.material.side=THREE.DoubleSide})}requestAnimationFrame(mirar)};mirar()})();
