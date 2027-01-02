/* entrega 7: drones piratas, combate y alertas */
(()=>{
let auto=false,disparando=false;try{auto=localStorage.getItem('auto')==='1'}catch(e){}
let activos=true;try{activos=localStorage.getItem('enemigos')!=='0'}catch(e){}
const V3=THREE.Vector3,lista=[],tiros=[];window.__drones=lista;window.__guardias=(c,n)=>Array.from({length:n},(_,i)=>{const m=dron(),a=i*6.283/n;m.position.set(c.x+Math.cos(a)*180,c.y+60,c.z+Math.sin(a)*180);S.add(m);const e={m,hp:2,t:2+Math.random()*2,fase:a};lista.push(e);return e});let espera=60,antes=performance.now(),sistema=actual,pitido=0;
const casco=new THREE.MeshStandardMaterial({color:0x2a2026,metalness:.4,roughness:.5,flatShading:true}),rojo=new THREE.MeshBasicMaterial({color:0xff4030}),
 gTiro=new THREE.SphereGeometry(1,8,6);
function dron(){const g=new THREE.Group(),pon=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o)};
 pon(new THREE.ConeGeometry(2.2,8,6).rotateX(Math.PI/2),casco,0,0,0);for(const s of[-1,1]){pon(new THREE.BoxGeometry(5,.5,2.6),casco,s*3.4,0,-1.4);pon(new THREE.BoxGeometry(.6,1.6,3.4),casco,s*6,0,-1);pon(new THREE.SphereGeometry(.45,8,6),rojo,s*6,0,.9)}
 pon(new THREE.SphereGeometry(.9,10,8),rojo,0,.9,1);pon(new THREE.CircleGeometry(1.3,12).rotateY(Math.PI),rojo,0,0,-4.1);return g}
const alerta=document.createElement('div');alerta.style.cssText='position:fixed;left:50%;top:142px;transform:translateX(-50%);z-index:21;background:#400a0ad9;border:1px solid #ff5040;border-radius:8px;color:#fff;font:700 13px system-ui;padding:5px 12px;pointer-events:none;display:none;white-space:nowrap';document.body.append(alerta);
const caja=document.createElement('div');caja.style.cssText='position:fixed;width:34px;height:34px;margin:-17px 0 0 -17px;border:2px solid #ff4030;transform:rotate(45deg);z-index:2;pointer-events:none;display:none';document.body.append(caja);
const barraVida=e=>{if(!e.barra){e.barra=document.createElement('div');e.barra.className='vida';e.barra.style.cssText='position:fixed;width:44px;height:6px;margin:-30px 0 0 -22px;background:#000a;border:1px solid #fff9;z-index:2;pointer-events:none';e.barra.append(document.createElement('div'));document.body.append(e.barra)}
 const q=e.m.position.clone().project(cam),ver=q.z<1&&Math.abs(q.x)<1&&Math.abs(q.y)<1;e.barra.style.display=ver?'block':'none';e.barra.style.left=(q.x+1)*innerWidth/2+'px';e.barra.style.top=(1-q.y)*innerHeight/2+'px';e.barra.firstChild.style.cssText='height:100%;background:#ff4030;width:'+Math.max(0,e.hp/2*100)+'%'};
const quitar=(l,i)=>{l[i].barra&&l[i].barra.remove();S.remove(l[i].m);l.splice(i,1)},limpiar=()=>{while(lista.length)quitar(lista,0);while(tiros.length)quitar(tiros,0)};
/* lugar seguro: bases, estaciones y atmósfera baja */
function seguro(){if(window.__abismo)return true;const p=ship.position,P=near();if(p.distanceTo(P.base)<350||p.distanceTo(P.pos)-P.r<250)return true;return(window.__estaciones?__estaciones():[]).some(c=>c.distanceTo(p)<350)}
function paso(){requestAnimationFrame(paso);const now=performance.now(),dt=Math.min((now-antes)/1000,.05);antes=now;
 const red=!!(window.__multi&&window.__mpDrones),on_=activos||!!window.__multi;
 if(sistema!==actual||muerto||!on_){sistema=actual;limpiar();espera=Math.max(espera,40)}
 if(!on_||muerto)return ocultar();
 const jugando=!av.on&&!land&&ship.visible,refugio=!jugando||seguro();
 if(!window.__multi&&!refugio&&(espera-=dt)<=0){espera=35+Math.random()*30;const n=Math.random()<.3?2:1;
  for(let i=lista.length;i<Math.min(3,lista.length+n);i++){const m=dron();m.position.set(Math.random()-.5,(Math.random()-.5)*.4,Math.random()-.5).normalize().multiplyScalar(800).add(ship.position);S.add(m);lista.push({m,hp:2,t:2+Math.random()*2,fase:Math.random()*6})}}
 let cerca=null,min=1e9;
 for(let i=lista.length-1;i>=0;i--){const e=lista[i],p=e.m.position,d=p.distanceTo(ship.position);if(!red){if(d>2200){quitar(lista,i);continue}
  const meta=ship.position.clone();if(refugio)meta.copy(p).multiplyScalar(2).sub(ship.position);else if(d<120)meta.add(new V3(Math.cos(now/900+e.fase),Math.sin(now/1300+e.fase),Math.sin(now/900+e.fase)).multiplyScalar(220));
  const dir=meta.sub(p).normalize(),frente=new V3(0,0,1).applyQuaternion(e.m.quaternion).lerp(dir,Math.min(1,dt*1.8)).normalize();
  e.m.quaternion.setFromUnitVectors(new V3(0,0,1),frente);p.addScaledVector(frente,(d>400?95:55)*dt);
  if(!refugio&&(e.t-=dt)<=0&&d<450){e.t=1.8+Math.random();const m=new THREE.Mesh(gTiro,rojo);m.position.copy(p);S.add(m);const v=ship.position.clone().sub(p).normalize();v.x+=(Math.random()-.5)*.08;v.y+=(Math.random()-.5)*.08;tiros.push({m,v:v.normalize().multiplyScalar(260),t:2.5});tone(520,120,.18,'square',.08)}}
  else if(e.meta){p.lerp(e.meta,Math.min(1,dt*12));e.m.quaternion.slerp(e.giro,Math.min(1,dt*10))}
  /* disparos del jugador, con ayuda de puntería */
  for(const b of balas){const a=p.clone().sub(b.m.position),r=a.length();if(r<400&&b.v.clone().normalize().dot(a.clone().normalize())>.985)b.v.lerp(a.setLength(b.v.length()),Math.min(1,dt*4));
   if(r<9+b.v.length()*dt){e.hp-=b.bomba?3:(b.dano||.5);b.t=0;b.bomba=false;emit(p,12,30,0xffa040,.5)}}
  if(red){if(e.hp<e.sh){window.__mpSala&&__mpSala.send('golpe',{id:e.id,d:e.sh-e.hp});e.sh=e.hp}}
  else if(e.hp<=0){emit(p,120,70,0xff8030,1.4);sfx.explosion();credits+=20;say('Enemigo destruido: +20 coins');quitar(lista,i);save();continue}
  if(d<min){min=d;cerca=e}}
 for(let i=tiros.length-1;i>=0;i--){const t=tiros[i],p0=t.m.position.clone();t.m.position.addScaledVector(t.v,dt);t.t-=dt;
  const c=new V3();new THREE.Line3(p0,t.m.position).closestPointToPoint(ship.position,true,c);
  if(jugando&&c.distanceTo(ship.position)<Math.min(hullB,10)+3){hull-=7*T.dmg;shake=Math.min(1,shake+.25);burst(900,120,.25,.25);emit(c,10,30,0xff5030,.4);quitar(tiros,i);continue}
  if(t.t<=0)quitar(tiros,i)}
 const tirar=auto&&!(['juggernaut','corsario','crucero'].includes(nave)&&window.__mej&&window.__mej('torretas'))&&jugando&&!!T.armas&&lista.some(e=>{const f=new V3(0,0,1).applyQuaternion(ship.quaternion),r=e.m.position.clone().sub(ship.position),a=r.dot(f);return a>20&&a<450&&r.addScaledVector(f,-a).length()<7+a*.015});if(tirar){keys.KeyT=true;disparando=true}else if(disparando){keys.KeyT=false;disparando=false}
 if(!cerca||!jugando)return ocultar();
 lista.forEach(barraVida);
 alerta.style.display='block';alerta.textContent='⚠ Enemigo a '+(min|0)+' m'+(T.armas?'':' · sin armas: huye a una base o estación');
 if((pitido-=dt)<=0&&min<600){pitido=1.4;tone(880,880,.1,'square',.07)}
 const s=cerca.m.position.clone().project(cam);caja.style.display=s.z<1&&Math.abs(s.x)<1&&Math.abs(s.y)<1?'block':'none';caja.style.left=(s.x+1)*innerWidth/2+'px';caja.style.top=(1-s.y)*innerHeight/2+'px'}
window.__seguro=()=>av.on||!!land||!ship.visible||seguro();
const alta=(id,p)=>{const m=dron();m.position.copy(p);S.add(m);const e={id,m,hp:2,sh:2,meta:p.clone(),giro:new THREE.Quaternion(),nace:performance.now()};lista.push(e);return e};
window.__netDrones=arr=>{const vivos=new Set();for(const d of arr){vivos.add(d.id);const p=new V3().fromArray(d.p).sub(CENTROS[actual]);if(p.distanceTo(ship.position)>2500)continue;
  const e=lista.find(x=>x.id===d.id)||alta(d.id,p);e.meta.copy(p);e.giro.setFromUnitVectors(new V3(0,0,1),new V3().fromArray(d.f));if(d.hp<e.sh){e.hp=d.hp;e.sh=d.hp}}
 for(let i=lista.length-1;i>=0;i--){const e=lista[i];if(!vivos.has(e.id)&&performance.now()-(e.nace||0)>1500)quitar(lista,i)}};
window.__netMuerto=(id,mio)=>{const i=lista.findIndex(x=>x.id===id);if(i<0)return;const e=lista[i];e.hp=0;emit(e.m.position,120,70,0xff8030,1.4);sfx.explosion();quitar(lista,i);if(mio){credits+=20;say('Enemigo destruido: +20 coins');save()}};
window.__netTiro=(o,v)=>{const m=new THREE.Mesh(gTiro,rojo);m.position.fromArray(o).sub(CENTROS[actual]);if(m.position.distanceTo(ship.position)>1500)return;S.add(m);tiros.push({m,v:new V3().fromArray(v),t:2.5});tone(520,120,.18,'square',.08)};
const guardiasLocal=window.__guardias;window.__guardias=(c,n)=>{if(!window.__multi||!window.__mpDrones)return guardiasLocal(c,n);
 const abs=c.clone().add(CENTROS[actual]),k='g'+abs.toArray().map(x=>Math.round(x/200)).join('_');window.__mpSala&&__mpSala.send('guardias',{k,p:abs.toArray(),n});
 return Array.from({length:n},(_,i)=>lista.find(x=>x.id===k+'#'+i)||alta(k+'#'+i,c.clone().add(new V3(Math.cos(i*6.283/n)*180,60,Math.sin(i*6.283/n)*180))))};
function ocultar(){for(const e of lista)if(e.barra)e.barra.style.display='none';alerta.style.display=caja.style.display='none'}
const antesMarcas=window.__marcas;window.__marcas=mark=>{antesMarcas&&antesMarcas(mark);for(const e of lista)mark(e.m.position,'#ff3b30',10,'',900)};
{const barra=null;if(barra){const b=document.createElement('button'),p=()=>0;b.onclick=e=>{e.stopPropagation();activos=!activos;try{localStorage.setItem('enemigos',activos?'1':'0')}catch(x){}p()};p();barra.append(b)}}
const guarda=(k,x)=>{try{localStorage.setItem(k,x?'1':'0')}catch(e){}};
window.__op=[['Enemigos',()=>activos||!!window.__multi,()=>{if(window.__multi)return say('En multijugador los enemigos siempre están activos.');activos=!activos;guarda('enemigos',activos)}],['Auto apuntado',()=>auto,()=>{auto=!auto;guarda('auto',auto)}]];
paso();
})();
