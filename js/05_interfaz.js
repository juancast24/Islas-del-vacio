if(!window.SIN3D){
(()=>{const b=document.createElement('button');b.id='salto2';
b.onclick=()=>{if(carga<100)return say('Motor de salto recargando: '+Math.floor(carga)+'%');if(destino===actual&&dentro)return say('Elige otro sistema con el botón Ir.');
 if(land||muerto||(dentro&&defs.some(P=>ship.position.distanceTo(P.pos)<P.r*2.5)))return say('Sal de la atmósfera para saltar.');
 carga=0;const k=destino;say('Salto espacial hacia '+SISTEMAS[k].nombre+'.');hiperespacio(()=>{dPrev=null;speed=0;vel.set(0,0,0);ship.position.copy(CENTROS[k]).sub(CENTROS[actual]).add(V(0,6000,22000))})};
const acc=document.getElementById('acc');if(acc){b.style.cssText='right:150px;bottom:210px;width:56px;height:56px';acc.append(b);const m=document.createElement('style');m.textContent='.movil #msg{bottom:calc(286px + env(safe-area-inset-bottom))!important}@media(orientation:landscape){.movil #msg{bottom:10px!important}}';document.head.append(m)}
else{b.style.cssText='position:fixed;z-index:20;left:50%;top:52px;transform:translateX(-50%)';document.body.append(b)}
setInterval(()=>b.textContent=carga<100?Math.floor(carga)+'%':'Salto',500)})();
}
