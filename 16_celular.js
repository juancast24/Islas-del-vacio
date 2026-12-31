/* entrega 1: mando, gestos del navegador e instalación en iPhone */
(()=>{
let modo='joystick';try{modo=localStorage.getItem('mando')||modo}catch(e){}
const barra=document.getElementById('arriba'),mando=document.createElement('button');
const poner=()=>{window.MANDO=modo;document.body.classList.toggle('mj',modo==='joystick'&&document.body.classList.contains('movil'));mando.textContent=modo==='joystick'?'Mando: joystick':'Mando: botones'};
mando.onclick=e=>{e.stopPropagation();modo=modo==='joystick'?'botones':'joystick';try{localStorage.setItem('mando',modo)}catch(x){}poner()};
if(barra&&document.body.classList.contains('movil'))barra.append(mando);poner();
for(const t of['gesturestart','gesturechange','dblclick'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});
let ultimo=0;document.addEventListener('touchend',e=>{const t=Date.now();if(t-ultimo<350&&!e.target.closest('button,input,select,a'))e.preventDefault();ultimo=t},{passive:false});
const gira=document.createElement('div');gira.id='gira';gira.textContent='Gira el celular para jugar mejor';document.body.append(gira);
const iphone=/iPhone|iPod/.test(navigator.userAgent),instalado=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
function guia(){if(document.getElementById('guia'))return;const v=document.createElement('div');v.id='guia';
 v.style.cssText='position:fixed;inset:0;z-index:90;background:#040a16f7;color:#fff;font:15px/1.5 sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:10px;overflow:auto;padding:16px;text-align:center';
 v.innerHTML='<b style="font-size:19px">Juega a pantalla completa</b><div style="text-align:left;max-width:340px">1. Abre este enlace en <b>Safari</b>.<br>2. Toca <b>Compartir</b> (cuadro con flecha; puede estar dentro del menú •••).<br>3. Elige <b>Añadir a pantalla de inicio</b>.<br>4. Abre el juego desde el icono nuevo.</div><small>Instálalo antes de jugar: la partida guardada puede no pasar de Safari a la app.</small>';
 const b=document.createElement('button');b.textContent='Seguir en el navegador';b.style.cssText='padding:12px 20px;border-radius:10px;border:1px solid #7fc8ff;background:#14243c;color:#fff;font-size:15px';
 b.onclick=()=>{v.remove();try{sessionStorage.setItem('sinGuia','1')}catch(e){}};v.append(b);document.body.append(v)}
if(iphone&&!instalado){for(const b of document.querySelectorAll('button'))if(b.textContent==='Pantalla'){b.textContent='Instalar';b.onclick=guia}
 let visto=false;try{visto=!!sessionStorage.getItem('sinGuia')}catch(e){}if(!visto)guia()}
})();
