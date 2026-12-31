if(!window.SIN3D){
(()=>{for(const b of document.querySelectorAll('#acc button'))if(b.textContent==='Pinzas')b.dataset.pinzas=1;
const zoom=f=>camZoom=clamp(camZoom*f,.35,3),top=document.getElementById('arriba');
const tecla=(t,f,cierra)=>{const b=document.createElement('button');b.textContent=t;b.onclick=e=>{if(!cierra)e.stopPropagation();f()};top.append(b)};
if(top){tecla('Zoom +',()=>zoom(.85));tecla('Zoom −',()=>zoom(1.18));
 if(![...top.children].some(b=>b.textContent==='Mapa'))tecla('Mapa',()=>{const m=document.getElementById('map');m.style.visibility='';m.classList.toggle('big')},true)}
/* pellizco con dos dedos sobre la pantalla 3D */
const dedos=new Map();let antes=0;
addEventListener('pointerdown',e=>{if(e.target===R.domElement)dedos.set(e.pointerId,[e.clientX,e.clientY])},true);
addEventListener('pointermove',e=>{if(!dedos.has(e.pointerId))return;dedos.set(e.pointerId,[e.clientX,e.clientY]);if(dedos.size!==2)return;const[a,b]=[...dedos.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(antes&&d)zoom(antes/d);antes=d},true);
for(const t of['pointerup','pointercancel'])addEventListener(t,e=>{dedos.delete(e.pointerId);antes=0},true)})();
}
