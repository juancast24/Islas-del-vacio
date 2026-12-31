/* música del lobby y de ajustes (archivos en bucle) y ambiente del espacio */
(()=>{
let ac=null,sonando=null,actual_=null;const pistas={lobby:{},ajustes:{}};
const quiere=k=>{try{return localStorage.getItem(k)!=='0'}catch(e){return true}};
const bajar=(p,url)=>p.baja=fetch(url).then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).catch(e=>console.warn('Sin música',url,e));
bajar(pistas.lobby,'assets/audio/musica_lobby.mp3');bajar(pistas.ajustes,'assets/audio/musica_ajustes.mp3');
const toca=()=>{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;if(!ac){ac=new C();for(const p of Object.values(pistas))p.baja.then(d=>d&&ac.decodeAudioData(d,b=>p.buf=b))}if(ac.state==='suspended'&&!document.hidden)ac.resume()};
for(const e of['pointerdown','touchend','keydown'])addEventListener(e,toca,true);
setInterval(()=>{if(!ac)return;
 /* Ajustes manda sobre el lobby; dentro de la partida solo suena en Ajustes */
 const enAjustes=[...document.querySelectorAll('h1')].some(h=>h.textContent==='Ajustes');
 let quiero=enAjustes?'ajustes':document.getElementById('lobby')?'lobby':null;
 if(!quiere('s_musica')||document.hidden||!(quiero&&pistas[quiero].buf))quiero=null;
 if(quiero===actual_)return;
 if(sonando){const{f,v}=sonando;v.gain.setTargetAtTime(0,ac.currentTime,.2);f.stop(ac.currentTime+1);sonando=null}
 actual_=quiero;if(!quiero)return;
 const f=ac.createBufferSource(),v=ac.createGain();f.buffer=pistas[quiero].buf;f.loop=true;v.gain.value=.7;f.connect(v);v.connect(ac.destination);f.start();sonando={f,v}},200);
window.__musica=()=>({estado:ac&&ac.state,pista:actual_});
/* ambiente del espacio */
let E=null,proximo=4;
function montar(){const g=A.createGain();g.gain.value=0;g.connect(snd.out);const capa=(hz,tipo,vol,ritmo)=>{const o=A.createOscillator(),v=A.createGain(),l=A.createOscillator(),p=A.createGain();o.type=tipo;o.frequency.value=hz;v.gain.value=vol;l.frequency.value=ritmo;p.gain.value=vol*.8;l.connect(p);p.connect(v.gain);o.connect(v);v.connect(g);o.start();l.start();return v};
 /* acorde hondo que respira */
 for(const[hz,vol,r]of[[73.4,.05,.043],[110,.03,.031],[146.8,.016,.057],[220.5,.007,.023]])capa(hz,'sine',vol,r);
 const hondo=A.createGain();hondo.gain.value=0;hondo.connect(g);for(const hz of[41.2,43.7]){const o=A.createOscillator(),v=A.createGain();o.frequency.value=hz;v.gain.value=.09;o.connect(v);v.connect(hondo);o.start()}
 E={g,hondo}}
/* sonidos sueltos: balizas lejanas, cantos y crujidos en el vacío */
function suelto(fondo){const t=A.currentTime,o=A.createOscillator(),g=A.createGain();o.connect(g);g.connect(E.g);const r=Math.random();
 let dur;if(fondo>.5&&r<.5){dur=1.6;o.type='sawtooth';o.frequency.setValueAtTime(58,t);o.frequency.exponentialRampToValueAtTime(31,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.5)}
 else if(r<.55){dur=4;const h=300+Math.random()*250;o.frequency.setValueAtTime(h,t);o.frequency.linearRampToValueAtTime(h*1.5,t+1.6);o.frequency.linearRampToValueAtTime(h*.8,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035,t+1.4)}
 else{dur=1.4;o.frequency.value=[880,1174,1318,1760][Math.random()*4|0];g.gain.setValueAtTime(.035,t)}
 g.gain.exponentialRampToValueAtTime(.0005,t+dur);o.start(t);o.stop(t+dur)}
setInterval(()=>{if(!A||!snd)return;if(!E)montar();
 const P=near(),alt=cam.position.distanceTo(P.pos)-P.r,vacio=!dentro?1:clamp((alt/P.r-.25)/.5,0,1);
 const g=ship.position.clone().add(CENTROS[actual]),fondo=clamp((Math.min(...CENTROS.map(c=>c.distanceTo(g)))-30000)/25000,0,1);
 const on=quiere('s_juego')&&!document.getElementById('lobby')&&!document.hidden;
 E.g.gain.setTargetAtTime(on?vacio*.9:0,A.currentTime,1.2);E.hondo.gain.setTargetAtTime(fondo,A.currentTime,2);
 if(on&&vacio>.6&&(proximo-=.5)<=0){proximo=(fondo>.5?4:7)+Math.random()*8;suelto(fondo)}window.__vacio=vacio},500);
})();
