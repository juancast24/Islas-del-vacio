/* entrega 3: lobby, ajustes, créditos, orden de naves y salida */
(()=>{
const AUTOR='Juan Manuel Castillo Robles';
const leer=(k,d)=>{try{return localStorage.getItem(k)??d}catch(e){return d}},poner=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const css=document.createElement('style');css.textContent='.lb{position:fixed;inset:0;z-index:85;background:radial-gradient(circle at 50% 30%,#15294d,#040a16 70%);color:#fff;font:15px/1.4 system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:safe center;gap:10px;overflow:auto;padding:14px;text-align:center}.lb h1{margin:0;color:#ffd27a;font-size:26px}.lb button,.lb select{background:#14243c;border:2px solid #3c6ea8;border-radius:12px;color:#fff;font:15px system-ui;padding:10px 16px}.lb .fila{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;align-items:center}.lb .av{padding:6px;width:132px}.lb .av img{width:116px;height:150px;object-fit:contain;display:block}.lb .sel{border-color:#ffb52e;box-shadow:0 0 12px #ffb52e88}.lb .ir{background:#c97a0c;border-color:#ffd27a;font-size:19px;padding:12px 44px}';document.head.append(css);
const el=(t,txt,padre,cls)=>{const e=document.createElement(t);if(txt)e.textContent=txt;if(cls)e.className=cls;if(padre)padre.append(e);return e};
const boton=(txt,f,padre,cls)=>{const b=el('button',txt,padre,cls);b.onclick=e=>{e.stopPropagation();f(b);b.blur()};return b};
const panel=z=>{const v=el('div','',document.body,'lb');if(z)v.style.zIndex=z;return v};
/* pausa: retiene los cuadros mientras hay lobby o pestaña oculta */
const raf=window.requestAnimationFrame.bind(window);let pausa=false,cola=[];
window.requestAnimationFrame=f=>pausa?(cola.push(f),0):raf(f);
function pausar(v){pausa=v;for(const k in keys)keys[k]=false;jx=jy=0;if(A)v?A.suspend():A.resume();if(!v){const c=cola;cola=[];c.forEach(raf)}}
/* gráficos: se quedan en lo que elija el jugador */
const NIV={bajo:[.7,0],medio:[1,1024],alto:[1.25,2048],ultra:[2,4096]},refl=REF.refK.value;let gfx=leer('graficos','alto');if(!NIV[gfx])gfx='alto';
function graficar(n){gfx=n;poner('graficos',n);const[pr,sombra]=NIV[n];R.setPixelRatio(Math.min(devicePixelRatio,pr));R.setSize(innerWidth,innerHeight);R.render(S,cam);
 graficos.bajo=!sombra;sun.castShadow=!!sombra;REF.refK.value=sombra?refl:0;if(sombra){sun.shadow.mapSize.set(sombra,sombra);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}}
graficar(gfx);
/* sonido por categorías */
const son={naves:leer('s_naves','1')==='1',juego:leer('s_juego','1')==='1',ui:leer('s_ui','1')==='1',musica:leer('s_musica','1')==='1'};
window.__son=k=>son[k];
addEventListener('keydown',e=>{if(e.code!=='KeyM'||e.repeat)return;const x=!Object.values(son).some(y=>y);for(const k in son){son[k]=x;poner('s_'+k,x?'1':'0')}mezclar();say(x?'Sonido encendido':'Sonido apagado')});
const tono=tone,ruido=burst;tone=(...a)=>{if(son.juego)tono(...a)};burst=(...a)=>{if(son.juego)ruido(...a)};
let aplicado=null;function mezclar(){const N=window.NAUDIO;if(!N)return;const clave=son.naves+'|'+son.juego;if(clave===aplicado)return;aplicado=clave;
 for(const[nodos,on,destino]of[[[N.casco],son.naves,N.pos.entrada],[[N.zumbido,N.sub,N.servo.g],son.naves,snd.out],[[N.viento.g,N.agua.g],son.juego,snd.out]])for(const n of nodos){n.disconnect();if(on)n.connect(destino)}}
setInterval(mezclar,500);
let ac;addEventListener('click',e=>{if(document.getElementById('lobby')||!son.ui||!e.target.closest('button'))return;const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=ac||new C();ac.resume();const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=660;g.gain.setValueAtTime(.08,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+.07);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.08)},true);
/* ajustes */
window.__climaNo=leer('clima','1')!=='1';
function ajustes(){const v=panel(88);el('h1','Ajustes',v);
  const carpeta=(t,abierta)=>{const d=el('details','',v,'carpeta');d.open=!!abierta;el('summary',t,d);return d},
   fila=(t,d)=>{const f=el('div','',d,'opcion');el('span',t,f);return f},
   opcion=(t,valor,cambiar,d)=>{const b=boton(valor(),()=>{cambiar();b.textContent=valor()},fila(t,d));return b},
   sn=x=>x?'Sí':'No';
  const g=carpeta('Gráficos',true),sel=el('select','',fila('Calidad',g));for(const n in NIV){const o=el('option',n[0].toUpperCase()+n.slice(1),sel);o.value=n}sel.value=gfx;sel.onchange=()=>graficar(sel.value);
  const so=carpeta('Sonido'),nombres={juego:'Juego',naves:'Naves',ui:'Interfaz',musica:'Música'},bs={};
  const fijar=(k,x)=>{son[k]=x;poner('s_'+k,x?'1':'0');mezclar()},general=()=>Object.values(son).some(x=>x),
   pintar=()=>{for(const k in nombres)bs[k].textContent=sn(son[k]);todos.textContent=sn(general())};
  for(const k in nombres)bs[k]=opcion(nombres[k],()=>sn(son[k]),()=>fijar(k,!son[k]),so);
  const todos=opcion('Todo el sonido',()=>sn(general()),()=>{const x=!general();for(const k in son)fijar(k,x)},so);
  so.addEventListener('click',pintar);
  const mando=[...document.querySelectorAll('button')].find(b=>b.textContent.startsWith('Mando:'));
  if(mando){const nom=()=>mando.textContent.includes('joystick')?'Joystick':'Botones';opcion('Mando',nom,()=>mando.click(),carpeta('Controles'))}
  const ju=carpeta('Juego');for(const[n,ver,cambiar]of window.__op||[])opcion(n,()=>sn(ver()),cambiar,ju);
  opcion('Clima',()=>sn(!window.__climaNo||!!window.__multi),()=>{if(window.__multi)return say('En multijugador el clima es el mismo para todos.');window.__climaNo=!window.__climaNo;poner('clima',window.__climaNo?'0':'1')},ju);
  const guardar=[...document.querySelectorAll('button')].find(b=>b.textContent==='Guardar');
  if(guardar)boton('Guardar partida',()=>guardar.click(),carpeta('Partida'));
  const rojo=b=>(b.style.cssText+=';background:#8f1d1d;border-color:#ff6a5a;flex:none',b);
  rojo(boton('Eliminar datos de la partida',()=>{const c=panel(95);c.setAttribute('role','alertdialog');
   el('h1','¿Estás seguro de eliminar tus datos?',c);el('p','Se borran coins, minerales, mejoras, bases, misiones y posición. No se puede deshacer.',c).style.maxWidth='340px';
   const f=el('div','',c,'fila');rojo(boton('Sí',borrar,f));boton('No',()=>c.remove(),f)},v));
  const listo=boton('Listo',()=>v.remove(),v,'ir');
  listo.style.cssText+=';position:fixed;right:max(12px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));padding:9px 22px;font-size:16px;z-index:2';
  const hojas=[...v.querySelectorAll('details.carpeta')],barra=el('div','',v,'fila'),tabs=[];v.insertBefore(barra,hojas[0]);v.style.justifyContent='flex-start';v.style.paddingTop='58px';
  const borrarB=[...v.children].find(b=>b.textContent==='Eliminar datos de la partida');
  if(borrarB){let p=hojas.find(h=>h.firstElementChild.textContent==='Partida');if(!p){p=carpeta('Partida');hojas.push(p)}p.append(borrarB)}
  const ver=i=>hojas.forEach((h,j)=>{h.open=true;h.style.display=i===j?'':'none';tabs[j].classList.toggle('sel',i===j)});
  hojas.forEach((h,i)=>{h.firstElementChild.style.display='none';tabs[i]=boton(h.firstElementChild.textContent,()=>ver(i),barra)});ver(0)}
function borrar(){const claves=['islas-vacio-save','islas-ancla','islas-economia','islas-bases','ultimaBase','nave','avatar','islas-sacadas','islas-tiempo','islas-orbitas','islas-salto'];
  try{Storage.prototype.setItem=()=>{};for(const k of claves)localStorage.removeItem(k)}catch(e){return say('Este navegador no permite borrar los datos.')}
  location.reload()}
/* créditos */
function creditos(){const v=panel(88);el('h1','Desarrollador',v);
 for(const t of['Islas del Vacío es desarrollado por '+AUTOR+'.','© 2026 '+AUTOR+'. Todos los derechos reservados.','Prohibido copiar, modificar, distribuir o divulgar este juego o cualquier parte de él sin autorización previa y por escrito del autor.','Las versiones de prueba son confidenciales: los testers no deben compartir el enlace, capturas ni videos sin permiso.'])el('p',t,v).style.cssText='max-width:420px;margin:0';
 el('p','El Dubstep nunca muere.',v).style.cssText='max-width:420px;margin:0;font-style:italic';
 boton('Volver',()=>v.remove(),v,'ir')}
/* salir */
function salir(){try{save()}catch(e){}pausar(true);if(ac)ac.suspend();window.close();
 const v=panel(99);el('h1','Partida guardada. ¡Hasta pronto!',v);el('p','Cierra esta pestaña o la app. Si la dejas abierta, puede seguir usando memoria y batería en segundo plano.',v).style.maxWidth='380px';
 boton('Volver a jugar',()=>location.reload(),v)}
/* avatares: retratos dibujados desde el modelo real */
function retrato(datos,listo){try{new THREE.GLTFLoader().parse(datos().slice().buffer,'',g=>{const r=new THREE.WebGLRenderer({antialias:true,alpha:true}),e=new THREE.Scene(),c=new THREE.PerspectiveCamera(30,232/300,.01,100);r.setSize(232,300);r.outputEncoding=THREE.sRGBEncoding;
 e.add(new THREE.HemisphereLight(0xffffff,0x334466,1.3),g.scene);const caja=new THREE.Box3().setFromObject(g.scene),m=caja.getCenter(new THREE.Vector3()),t=caja.getSize(new THREE.Vector3()),d=Math.max(t.y,t.x*1.3)*2.1;
 c.position.set(m.x+d*.35,m.y+d*.1,m.z+d);c.lookAt(m);r.render(e,c);listo(r.domElement.toDataURL());r.dispose();r.forceContextLoss()})}catch(e){}}
/* lobby */
let jugando=false,avatar=leer('avatar','dino'),puesto=null;if(!AVATARES[avatar])avatar='dino';
const oculto=()=>[...document.body.children].find(d=>d.tagName==='DIV'&&d.firstElementChild&&d.firstElementChild.textContent==='Elige tu avatar');
function entrar(v){const a=AVATARES[avatar];
 if(!jugando){const o=oculto();if(o){o.querySelectorAll('button')[Object.keys(AVATARES).indexOf(avatar)].click();if(o.isConnected)return setTimeout(()=>entrar(v),400)}}
 else if(avatar!==puesto)vestir(a.datos(),a.esc,()=>{for(const m of llamas)m.position.set(m.position.x,a.llama[0],a.llama[1])});
 jugando=true;puesto=avatar;poner('avatar',avatar);v.remove();pausar(false);audio()}
function lobby(){if(document.getElementById('lobby'))return;const v=panel();v.id='lobby';if(jugando)pausar(true);
 el('small','V de Prueba · Build 120',v).id='version';
 el('h1','Islas del Vacío',v);const f=el('div','',v,'fila'),cartas={};
 for(const[k,a]of Object.entries(AVATARES)){const b=cartas[k]=boton('',()=>{avatar=k;for(const n in cartas)cartas[n].classList.toggle('sel',n===k)},f,'av'+(k===avatar?' sel':'')),img=el('img','',b);el('span',a.nombre,b);img.alt=a.nombre;if(a.img)img.src=a.img;retrato(a.datos,u=>img.src=u)}
 boton(jugando?'Continuar':'Jugar',()=>entrar(v),v,'ir');
 const g=el('div','',v,'fila');boton('Ajustes',ajustes,g);boton('Desarrollador',creditos,g);boton('Salir',salir,g)}
/* menú del juego */
const barra=document.getElementById('arriba')||el('div','',document.body);
if(!barra.id)barra.style.cssText='position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:20;display:flex;gap:6px';
boton('Ajustes',ajustes,barra);boton('Lobby',()=>{try{save()}catch(e){}lobby()},barra);
document.addEventListener('visibilitychange',()=>{if(!jugando||document.getElementById('lobby'))return;if(document.hidden){try{save()}catch(e){}pausar(true)}else pausar(false)});
/* hangar: de la nave más pequeña a la más grande (eslora del modelo) */
const ORDEN=['bote','abejita','crab','colibri','manta','tejon','mamut','corsario','juggernaut','crucero'],antes=pintar;
pintar=()=>{antes();const h=document.querySelector('h2');const caja=[...document.querySelectorAll('h2')].find(x=>x.textContent==='Hangar').parentElement,cerrar=caja.lastElementChild;
 const puesto=e=>{const i=ORDEN.findIndex(k=>FLOTA[k]&&e.textContent.includes(FLOTA[k].name));return i<0?99:i};
 caja.querySelectorAll('h3').forEach(x=>x.remove());[...caja.children].filter(e=>e.tagName!=='H2'&&e!==cerrar).sort((a,b)=>puesto(a)-puesto(b)).forEach(e=>caja.insertBefore(e,cerrar))};
lobby();
})();
