/* entrega 10: música original del lobby (bucle) y ambiente del espacio */
(()=>{
const f=n=>440*2**((n-69)/12),COMPAS=2.5,NEGRA=COMPAS/4;
/* 8 compases en re menor: [bajo, acorde, melodía como nota,pulsos] */
const PARTE=[[38,[62,65,69],[[69,1.5],[74,.5],[77,2]]],[34,[62,65,70],[[76,1],[74,1],[70,2]]],[41,[60,65,69],[[72,1.5],[77,.5],[81,2]]],[36,[60,64,67],[[79,3],[76,1]]],
 [43,[62,67,70],[[74,1.5],[79,.5],[82,2]]],[38,[62,65,69],[[81,1],[77,1],[74,2]]],[34,[62,65,70],[[77,1],[79,1],[81,1],[82,1]]],[33,[61,64,69],[[81,3],[0,1]]]];
let buf=null;
function mesa(c){const comp=c.createDynamicsCompressor(),m=c.createGain(),conv=c.createConvolver(),envio=c.createGain(),L=c.sampleRate*2.4|0,ir=c.createBuffer(2,L,c.sampleRate);
 for(let k=0;k<2;k++){const d=ir.getChannelData(k);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*(1-i/L)**3}
 conv.buffer=ir;envio.gain.value=.3;m.gain.value=.55;m.connect(comp);m.connect(envio);envio.connect(conv);conv.connect(comp);comp.connect(c.destination);return{m,comp}}
/* nota con envolvente y filtro que se abre como un metal */
function nota(c,d,t,dur,n,vol,ataque,brillo,tipo='sawtooth'){const g=c.createGain(),lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(300,t);lp.frequency.linearRampToValueAtTime(brillo,t+ataque*1.5);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+ataque);g.gain.setValueAtTime(vol*.85,t+Math.max(ataque,dur-.1));g.gain.linearRampToValueAtTime(0,t+dur+.18);lp.connect(g);g.connect(d);
 for(const des of[-7,7]){const o=c.createOscillator();o.type=tipo;o.frequency.value=f(n);o.detune.value=des;o.connect(lp);o.start(t);o.stop(t+dur+.2)}}
function golpe(c,d,t,desde,hasta,dur,vol){const o=c.createOscillator(),g=c.createGain();o.frequency.setValueAtTime(desde,t);o.frequency.exponentialRampToValueAtTime(hasta,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(d);o.start(t);o.stop(t+dur)}
function soplo(c,d,t,dur,hz,vol,crece){if(!buf||buf.sampleRate!==c.sampleRate){buf=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const x=buf.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1}
 const s=c.createBufferSource(),h=c.createBiquadFilter(),g=c.createGain();s.buffer=buf;s.loop=true;h.type='highpass';h.frequency.value=hz;g.gain.setValueAtTime(crece?.001:vol,t);g.gain.exponentialRampToValueAtTime(crece?vol:.001,t+dur);s.connect(h);h.connect(g);g.connect(d);s.start(t);s.stop(t+dur+.02)}
function compas(c,d,t,i){const[bajo,acorde,mel]=PARTE[i%8];
 for(const n of acorde)nota(c,d,t,COMPAS,n-12,.028,.5,1500);
 nota(c,d,t,COMPAS,bajo,.09,.08,500);
 for(let k=0;k<8;k++)nota(c,d,t+k*NEGRA/2,NEGRA*.3,bajo+12+(k%4===3?7:0),k%2?.035:.06,.012,900);
 let x=0;for(const[n,p]of mel){if(n){nota(c,d,t+x*NEGRA,p*NEGRA*.93,n,.06,.05,2800);nota(c,d,t+x*NEGRA,p*NEGRA*.93,n-12,.04,.07,1700)}x+=p}
 golpe(c,d,t,f(bajo+12),f(bajo),.7,.35);golpe(c,d,t+2*NEGRA,110,55,.4,.18);golpe(c,d,t+3.5*NEGRA,110,55,.3,.14);
 for(const k of[1,3,3.75])soplo(c,d,t+k*NEGRA,.14,1800,.07);
 if(i%4===0)soplo(c,d,t,1.8,6000,.09);
 if(i%8===7){for(let k=0;k<8;k++)soplo(c,d,t+(2+k/4)*NEGRA,.11,1400,.03+k*.008);soplo(c,d,t+2*NEGRA,2*NEGRA,5000,.09,true)}}
window.__partitura={mesa,compas,COMPAS};
/* reproducción: solo mientras el lobby está abierto */
let ac=null,M=null,sig=0,n=0,sonando=false;
const quiere=k=>{try{return localStorage.getItem(k)!=='0'}catch(e){return true}};
const toca=()=>{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;if(!ac){ac=new C();M=mesa(ac)}if(ac.state==='suspended'&&!document.hidden)ac.resume()};
for(const e of['pointerdown','touchend','keydown'])addEventListener(e,()=>{if(document.getElementById('lobby'))toca()},true);
setInterval(()=>{if(!ac)return;const si=!!document.getElementById('lobby')&&quiere('s_musica')&&!document.hidden;
 if(si){if(ac.state==='suspended')ac.resume();if(!sonando){sonando=true;M=mesa(ac);n=0;sig=ac.currentTime+.1}while(sig<ac.currentTime+1.2){compas(ac,M.m,sig,n++);sig+=COMPAS}}
 else if(sonando){sonando=false;const v=M;v.m.gain.setTargetAtTime(0,ac.currentTime,.25);setTimeout(()=>v.comp.disconnect(),1600)}},200);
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
window.__musica=()=>({estado:ac&&ac.state,sonando,compases:n});
})();
