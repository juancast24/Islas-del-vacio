if(!window.SIN3D){
(()=>{const h=document.getElementById('help'),x=document.createElement('button');x.id='cerrar';x.textContent='✕';x.setAttribute('aria-label','Cerrar ayuda');x.onclick=()=>h.hidden=true;h.prepend(x);
if(!document.body.classList.contains('movil'))return;
x.remove();h.innerHTML=h.innerHTML.replace('Toca Ayuda para cerrar.','Toca ✕ para cerrar.').replace('▲ ▼','Avanzar y Frenar');h.prepend(x);
const acc=document.createElement('div');acc.id='acc';document.body.append(acc);
const top=document.getElementById('arriba'),k=c=>document.querySelector(`[data-k="${c}"]`),por=t=>[...top.children].find(b=>b.textContent===t);
const fuegos=[...document.querySelectorAll('.pad .fuego')],fuego=fuegos[0],pinzas=por('Pinzas');
const put=(b,r,y,s,t)=>{if(!b)return;const d=b.style.display;b.style.cssText=`right:${r}px;bottom:${y}px;width:${s}px;height:${s}px;display:${d}`;if(t)b.textContent=t;acc.append(b)};
const viejo=k('KeyF').parentElement;
put(k('KeyF'),0,0,86,'Minar');put(k('KeyW'),94,0,68,'Avanzar');put(k('KeyS'),170,0,56,'Frenar');put(k('Space'),2,96,62,'Subir');put(k('KeyC'),72,82,58,'Bajar');put(k('ShiftLeft'),142,78,58,'Turbo');put(fuego,76,148,60);put(k('KeyL'),148,146,58,'Aterrizar');put(pinzas,6,168,58);
viejo.hidden=true;viejo.style.display='none';
const m=document.createElement('button');m.id='menu';m.textContent='☰';m.setAttribute('aria-label','Menú');document.body.append(m);
m.onclick=()=>top.classList.toggle('abierto');top.addEventListener('click',()=>top.classList.remove('abierto'));
const ver=()=>{if(pinzas)pinzas.hidden=nave!=='crab'};ver();setInterval(ver,300)})();
}
