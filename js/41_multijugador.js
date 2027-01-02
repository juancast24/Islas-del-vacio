/* Multijugador fase 1: nombre y servidor en el lobby, otros pilotos, chat global y panel social */
(()=>{
/* Cambia esta dirección por la de tu servidor en Render */
const SERVIDOR=/^(localhost|127\.)/.test(location.hostname)?'http://localhost:2567':'https://islas-del-vacio-servidor.onrender.com';
const leer=k=>{try{return localStorage.getItem(k)||''}catch(e){return''}},pon=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const el=(t,css,txt,padre)=>{const e=document.createElement(t);if(css)e.style.cssText=css;if(txt)e.textContent=txt;padre&&padre.append(e);return e};
const CAJA='background:#0b1830ee;color:#eaf4ff;border:1px solid #4a7fb0;border-radius:10px;font:13px system-ui;';
let sala=null,conectando=false,gente=[],srv=+leer('mp_srv')||0;const otros=new Map(),hist=new Map(),RETRASO=130,V=()=>new THREE.Vector3();
/* lobby */
const fila=el('div','display:flex;flex-direction:column;gap:6px;align-items:center;margin:4px');
const nombre=el('input',CAJA+'padding:9px;width:220px;text-align:center;user-select:text','',fila);nombre.placeholder='Tu nombre';nombre.maxLength=16;nombre.value=leer('mp_nombre');nombre.oninput=()=>pon('mp_nombre',nombre.value);
const lista=el('select',CAJA+'padding:9px;width:240px','',fila),aviso=el('small','color:#ffd27a','',fila);
['Jugar sin conexión','Servidor 1','Servidor 2'].forEach((t,i)=>{el('option','',t,lista).value=i});lista.value=srv;
lista.onchange=()=>{srv=+lista.value;pon('mp_srv',srv);if(sala){sala.leave();sala=null;window.__multi=false;window.__mpDrones=false}contar()};
async function contar(){if(!document.getElementById('lobby'))return;const t=setTimeout(()=>aviso.textContent='Despertando servidor…',2500);
 try{const r=await(await fetch(SERVIDOR+'/estado')).json();[1,2].forEach(i=>lista.options[i].textContent='Servidor '+i+' ('+r[i]+'/'+r.max+')');aviso.textContent=''}catch(e){aviso.textContent='Servidor no disponible: '+SERVIDOR}clearTimeout(t)}
async function conectar(){if(!srv||sala||conectando)return;conectando=true;say('Conectando al servidor '+srv+'…');
 try{const c=new Colyseus.Client(SERVIDOR.replace(/^http/,'ws'));const av_=document.querySelector('#lobby .av.sel')||null,i=av_?[...av_.parentNode.children].indexOf(av_):+leer('mp_av');pon('mp_av',i);
  sala=await c.joinOrCreate('sala',{srv,nombre:nombre.value,avatar:i===1?'clasico':'dino'});
  sala.onMessage('mundo',m=>{gente=m;const t=performance.now();for(const p of m)if(p.p){const h=hist.get(p.id)||[];h.push({t,p:p.p,q:p.q,a:actual});if(h.length>12)h.shift();hist.set(p.id,h)}});sala.onMessage('chat',m=>linea(m));sala.onMessage('invitacion',n=>{inv.firstChild.textContent=n+' te invita a su grupo';inv.style.display='block'});sala.onMessage('drones',a=>{window.__mpDrones=true;window.__netDrones&&__netDrones(a)});sala.onMessage('muerto',m=>__netMuerto(m.id,m.por===sala.sessionId));sala.onMessage('dtiro',m=>__netTiro(m.o,m.v));sala.onLeave(codigo=>{sala=null;window.__multi=false;window.__mpDrones=false;say('Te desconectaste del servidor (código '+codigo+').')});
  window.__multi=true;window.__mpSala=sala;sala.onMessage('disparo',m=>window.__trazo&&__trazo(m));for(const k in ang)ang[k]=0;say('Conectado al servidor '+srv+'.')}
 catch(e){say('No se pudo entrar: servidor lleno o apagado.')}conectando=false}
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#lobby button.ir'))conectar()},true);
/* chat y social */
const fijo=(e,i)=>(e.id=i,e);
const barra=el('div','position:fixed;left:8px;top:46%;z-index:30;display:none;flex-direction:column;gap:6px','',document.body);
fijo(barra,'mpBarra');
const boton=(t,f)=>{const b=el('button',CAJA+'width:42px;height:42px;font-size:18px',t,barra);b.type='button';b.onclick=f;return b};
const chat=el('div',CAJA+'position:fixed;left:56px;top:28%;width:min(280px,70vw);z-index:30;display:none;padding:8px','',document.body);
const log=el('div','height:130px;overflow:auto;touch-action:pan-y','',chat),form=el('form','display:flex;gap:4px;margin-top:6px','',chat),ent=el('input',CAJA+'flex:1;min-width:0;padding:7px;user-select:text','',form);ent.maxLength=160;ent.placeholder='Chat global';let aGrupo=false;const canal=el('button',CAJA,'🌐');canal.type='button';form.prepend(canal);canal.onclick=()=>{aGrupo=!aGrupo;canal.textContent=aGrupo?'👥':'🌐';ent.placeholder=aGrupo?'Chat de grupo':'Chat global'};el('button',CAJA,'Enviar',form);
form.onsubmit=e=>{e.preventDefault();if(sala&&ent.value.trim())sala.send(aGrupo?'chatg':'chat',ent.value);ent.value=''};
for(const t of['keydown','keyup'])ent.addEventListener(t,e=>e.stopPropagation());
const social=el('div',CAJA+'position:fixed;left:56px;top:28%;min-width:200px;z-index:30;display:none;padding:8px;white-space:pre-line','',document.body);
fijo(chat,'mpChat');fijo(social,'mpSocial');
let nuevos=0;function linea({de,msg,g}){const p=el('div','overflow-wrap:anywhere'+(g?';color:#7fffd0':de?'':';color:#8fb4d8'),(g?'[Grupo] ':'')+(de?de+': ':'')+msg,log);while(log.children.length>60)log.firstChild.remove();log.scrollTop=1e6;if(chat.style.display==='none')bc.textContent='💬'+(++nuevos)}
const bc=boton('💬',()=>{social.style.display='none';chat.style.display=chat.style.display==='none'?'block':'none';nuevos=0;bc.textContent='💬';log.scrollTop=1e6});
boton('👥',()=>{chat.style.display='none';social.style.display=social.style.display==='none'?'block':'none'});
/* invitación y lista social */
const inv=el('div',CAJA+'position:fixed;left:50%;top:22%;transform:translateX(-50%);z-index:31;display:none;padding:10px;text-align:center','',document.body);el('div','margin-bottom:8px','',inv);
for(const[t,ok]of[['Aceptar',true],['Rechazar',false]])el('button',CAJA+'padding:8px 14px;margin:0 4px',t,inv).onclick=()=>{sala&&sala.send('responder',ok);inv.style.display='none'};
let firma='';function pintarSocial(){const yo=gente.find(p=>p.id===sala.sessionId);if(!yo)return;
 const f=srv+JSON.stringify(gente.map(p=>[p.id,p.nombre,p.nave,p.pie,p.g,p.en]));if(f===firma)return;firma=f;social.textContent='';
 el('div','font-weight:700','Servidor '+srv+' · '+gente.length+'/8',social);const miG=yo.g?gente.filter(p=>p.g===yo.g).length:1;
 for(const p of gente){const r=el('div','display:flex;gap:8px;align-items:center;justify-content:space-between;margin-top:5px','',social),mio=yo.g&&p.g===yo.g;
  el('span',mio?'color:#7fffd0':'',(p===yo?'★ ':mio?'👥 ':'• ')+p.nombre+(p.nave?' · '+(p.pie?'a pie':(FLOTA[p.nave]||{}).name||p.nave):''),r);
  if(p!==yo&&!p.g&&miG<3)el('button',CAJA,'Invitar',r).onclick=()=>sala.send('invitar',p.id);
  if(p!==yo&&mio&&!p.pie&&!p.en&&!yo.en)el('button',CAJA,'Abordar',r).onclick=()=>{sala.send('abordar',p.id);social.style.display='none'}}
 if(yo.g)el('button',CAJA+'margin-top:8px;width:100%','Salir del grupo',social).onclick=()=>sala.send('salir')}
/* otros jugadores */
const cargador=new THREE.GLTFLoader(),cache={};
const RUTA=k=>k==='dino'?'assets/pilotos/dino.glb':k==='clasico'?'assets/pilotos/astronauta_clasico.glb':'assets/naves/'+k+'.glb';
function modelo(k,grupo){const F=FLOTA[k];if(F&&F.hacer){try{const h=F.hacer();grupo.add(h.scene||h);return}catch(e){}}
 (cache[k]=cache[k]||new Promise((ok,no)=>cargador.load(RUTA(k),ok,undefined,no))).then(g=>{const m=g.scene.clone(true);if(F)m.scale.setScalar(.6*F.esc);else m.scale.setScalar(k==='clasico'?1:.75);grupo.add(m)})
 .catch(()=>grupo.add(new THREE.Mesh(new THREE.ConeGeometry(1.5,4,8).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:0x7fc8ff}))))}
function crear(p){const o={g:new THREE.Group(),clave:'',tag:el('div','position:fixed;transform:translate(-50%,-100%);z-index:3;pointer-events:none;color:#7fffd0;font:600 12px system-ui;text-shadow:0 0 4px #000;white-space:nowrap;text-align:center','',document.body)};S.add(o.g);otros.set(p.id,o);return o}
const quitar=(o,id)=>{S.remove(o.g);o.tag.remove();otros.delete(id)};
const meta=V(),q=new THREE.Quaternion(),qb=new THREE.Quaternion(),v=V();
(function tic(){requestAnimationFrame(tic);const jugando=!document.getElementById('lobby'),vivos=new Set();
 if(sala)for(const p of gente){if(p.id===sala.sessionId||!p.p||p.en)continue;vivos.add(p.id);const o=otros.get(p.id)||crear(p),k=p.pie?p.avatar:p.nave;
  const h=hist.get(p.id);if(!h)continue;const t=performance.now()-RETRASO;let i=h.length-1;while(i>0&&h[i-1].t>t)i--;
  const B=h[i],A=h[i-1]||B,u=B.t>A.t?Math.max(0,Math.min(1.5,(t-A.t)/(B.t-A.t))):1;
  meta.fromArray(A.p).lerp(v.fromArray(B.p),u).sub(CENTROS[actual]);q.fromArray(A.q).slerp(qb.fromArray(B.q),Math.min(1,u));
  if(o.clave!==k){o.clave=k;o.g.clear();o.g.position.copy(meta);modelo(k,o.g)}
  o.g.position.copy(meta);o.g.quaternion.copy(q);
  const d=o.g.position.distanceTo(ship.position);o.g.visible=d<60000;v.copy(o.g.position).project(cam);const ver=jugando&&v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1;
  o.tag.style.display=ver?'block':'none';if(ver){o.tag.style.left=(v.x+1)/2*innerWidth+'px';o.tag.style.top=((1-v.y)/2*innerHeight-22)+'px';const mio=window.__companeros&&window.__companeros.some(c=>c.id===p.id);o.tag.style.color=mio?'#ffd27a':'#7fffd0';o.tag.textContent=(mio?'👥 ':'')+p.nombre+' · '+(d>1500?(d/1000).toFixed(1)+' km':Math.round(d)+' m')}}
 otros.forEach((o,id)=>{if(!vivos.has(id))quitar(o,id)})})();
setInterval(()=>{const l=document.getElementById('lobby');if(l&&!fila.isConnected){const b=l.querySelector('button.ir');if(b)b.before(fila)}
 barra.style.display=sala&&!l?'flex':'none';if(!sala||l){chat.style.display=social.style.display='none'}
 window.__mpGente=sala?gente:[];if(!sala){window.__mpSala=null;inv.style.display='none';window.__companeros=[];return}pintarSocial();
 const mg=(gente.find(p=>p.id===sala.sessionId)||{}).g;window.__companeros=mg?gente.filter(p=>p.g===mg&&p.id!==sala.sessionId&&p.p):[];
 const pie=!!av.on,pos=(pie?av.pos:ship.position).clone().add(CENTROS[actual]);
 sala.send('estado',{p:pos.toArray(),q:(pie?heroe:ship).quaternion.toArray(),nave,pie,s:!!(pie||gente.some(p=>p.id===sala.sessionId&&p.en)||(window.__seguro&&__seguro()))})},50);
setInterval(contar,5000);setTimeout(contar,500);
})();
