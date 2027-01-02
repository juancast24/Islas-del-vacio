/* audio espacial */
if(!window.SIN3D)(()=>{
/* motor: [onda, Hz base, armónico, turbina Hz, vol turbina, chorro Hz, vol chorro, pulso Hz, fondo pulso, inercia s, volumen, golpe] */
const PERFIL={abejita:['sawtooth',190,1.5,2400,.05,3000,.09,38,.3,.18,.09,.3],bote:['triangle',96,2.01,1150,.035,1300,.07,19,.35,.25,.10,.3],colibri:['sawtooth',150,1.5,2600,.07,3400,.11,34,.2,.18,.09,.35],
 manta:['sine',82,1.5,720,.09,900,.14,7,.15,.5,.17,.55],crab:['sawtooth',48,1.51,430,.03,300,.16,11,.4,.6,.15,.7],
 tejon:['square',37,1.5,260,.02,240,.18,16,.65,.8,.12,.8],mamut:['sawtooth',31,1.02,150,.02,130,.3,4,.55,1.3,.17,1],
 juggernaut:['sawtooth',44,1.51,290,.06,360,.38,6,.35,1.1,.22,1.1],crucero:['sawtooth',55,2.98,330,.13,480,.55,2.6,.25,1.3,.34,1.4],corsario:['triangle',38,1.498,420,.1,620,.3,1.4,.5,.8,.26,.9]};
let N,rpm=0,prendido=false,prev={},calor=0,sig=0,charla=2,alarma=0,ultimo=[null,0],voces=0;
const G=(v,a)=>{const g=A.createGain();g.gain.value=v;g.connect(a);return g},F=(t,f,a,q=1)=>{const x=A.createBiquadFilter();x.type=t;x.frequency.value=f;x.Q.value=q;x.connect(a);return x},
 O=(t,f,a)=>{const o=A.createOscillator();o.type=t;o.frequency.value=f;o.connect(a);o.start();return o},R_=a=>{const s=A.createBufferSource();s.buffer=snd.buf;s.loop=true;s.connect(a);s.start(0,Math.random());return s},
 A_=(p,v,t=.08)=>p.setTargetAtTime(v,A.currentTime,t);
function montaje(){for(const n of[snd.eg,snd.rum.g,snd.his.g,snd.air.g,snd.out])n.disconnect();
 const comp=A.createDynamicsCompressor();comp.threshold.value=-18;comp.connect(A.destination);
 const maestro=F('lowpass',20000,comp,.5);snd.out.connect(maestro);
 /* reverberación: respuesta con caída exponencial */
 const L=A.sampleRate*2.2|0,ir=A.createBuffer(2,L,A.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*(1-i/L)**3}
 const conv=A.createConvolver();conv.buffer=ir;const envio=G(.08,conv);conv.connect(maestro);snd.out.connect(envio);
 /* nave propia: motor → casco → posición 3D */
 const pos=espacial(snd.out),casco=F('peaking',120,pos.entrada,3),vol=G(0,casco),pulso=G(1,vol),filtro=F('lowpass',300,pulso);
 const o1=O('sawtooth',48,filtro),o2=O('sawtooth',72,G(.5,filtro)),lfo=A.createOscillator(),prof=A.createGain();prof.gain.value=.3;lfo.connect(prof);prof.connect(pulso.gain);lfo.start();
 const tg=G(0,casco),turb=O('sine',600,tg),turb2=O('triangle',904,G(.35,tg)),jg=G(0,casco),jet=F('bandpass',400,jg,.8);R_(jet);
 const bucle=(tipo,f,q)=>{const g=G(0,snd.out),fl=F(tipo,f,g,q);R_(fl);return{g,fl}},zumbido=G(0,snd.out);O('sine',60,zumbido);O('sine',121,G(.4,zumbido));
 const sub=G(0,snd.out),subo=O('sine',34,sub);
 N={maestro,envio,pos,casco,vol,pulso,filtro,o1,o2,lfo,prof,tg,turb,turb2,jg,jet,viento:bucle('bandpass',420,.6),agua:bucle('lowpass',650,4),servo:bucle('bandpass',1400,9),zumbido,sub,subo};window.NAUDIO=N}
function espacial(destino){const p=A.createPanner(),f=F('lowpass',18000,p),g=G(1,f);p.panningModel='equalpower';p.distanceModel='inverse';p.refDistance=22;p.rolloffFactor=1.1;p.connect(destino);return{entrada:g,f,p}}
function situar(e,w){const d=w.clone().sub(cam.position),p=e.p;if(p.positionX){A_(p.positionX,d.x,.03);A_(p.positionY,d.y,.03);A_(p.positionZ,d.z,.03)}else p.setPosition(d.x,d.y,d.z);
 /* oclusión: relieve entre la fuente y el oyente */
 const P=near();let tapado=false;if(d.length()>40)for(const k of[.3,.6]){const q=cam.position.clone().addScaledVector(d,k).sub(P.pos),l=q.length();if(l<P.r*1.3&&l<surface(P,q.normalize())-1)tapado=true}
 e.f.frequency.value=tapado?600:18000/(1+d.length()/250)}
/* un disparo de sonido: tono o ruido, con posición opcional */
function voz({f0=200,f1=f0,d=.2,v=.2,t='sine',ruido=false,w=null,espera=0,q=1,at=.02,k='naves'}){if(!N||muted||voces>40||document.getElementById('lobby')||window.__son&&!window.__son(k))return;const a=A.currentTime+espera,g=A.createGain();
 let s,dest=snd.out;if(w){const e=espacial(snd.out);situar(e,w);dest=e.entrada;setTimeout(()=>e.p.disconnect(),(d+espera+2.5)*1000)}
 if(ruido){s=A.createBufferSource();s.buffer=snd.buf;s.loop=true;const fl=A.createBiquadFilter();fl.type=ruido;fl.Q.value=q;fl.frequency.setValueAtTime(f0,a);fl.frequency.exponentialRampToValueAtTime(f1,a+d);s.connect(fl);fl.connect(g)}
 else{s=A.createOscillator();s.type=t;s.frequency.setValueAtTime(f0,a);s.frequency.exponentialRampToValueAtTime(f1,a+d);s.connect(g)}
 g.gain.setValueAtTime(.001,a);g.gain.exponentialRampToValueAtTime(v,a+Math.min(at,d*.7));g.gain.exponentialRampToValueAtTime(.001,a+d);g.connect(dest);voces++;s.onended=()=>voces--;s.start(a);s.stop(a+d+.05)}
const golpeMetal=(v,k=1,espera=0)=>{for(const m of[1,2.76,5.4])voz({f0:110*k*m,f1:104*k*m,d:.5/m+.1,v:v/m,t:'triangle',espera});voz({f0:900,f1:90,d:.15,v,ruido:'lowpass',espera})};
const ARMA={ligera:w=>{voz({f0:1500,f1:240,d:.09,v:.12,t:'square'});voz({f0:5000,f1:900,d:.07,v:.12,ruido:'highpass'})},
 pesada:()=>{voz({f0:420,f1:38,d:.34,v:.3,t:'sawtooth'});voz({f0:1800,f1:120,d:.3,v:.35,ruido:'lowpass'});voz({f0:70,f1:30,d:.45,v:.4})},
 torpedo:()=>{golpeMetal(.2,.8);voz({f0:250,f1:1500,d:.9,v:.22,ruido:'bandpass',q:3});voz({f0:120,f1:520,d:.8,v:.1,t:'triangle'})},
 blaster:()=>{voz({f0:180,f1:1900,d:.14,v:.12,t:'sawtooth'});voz({f0:1900,f1:60,d:.5,v:.3,t:'square',espera:.13});voz({f0:3000,f1:100,d:.45,v:.3,ruido:'bandpass',espera:.13})}};
const DUR={abejita:1,bote:.9,colibri:1.1,manta:1.7,crab:1.6,tejon:1.9,mamut:2.6,juggernaut:2.8,crucero:3.5};let giroM=0;
function secuencia(si,hz,thz,vm,peso){const D=DUR[nave]||1.6,clic=(t,f=2400)=>voz({f0:f,f1:f*.6,d:.04,v:.12,t:'square',espera:t}),
 aire_=(f0,f1,d,v,t=0,at=.05)=>voz({f0,f1,d,v,ruido:'bandpass',q:2,espera:t,at}),ton=(f0,f1,d,v,t=0,o='sawtooth',at=.05)=>voz({f0,f1,d,v,t:o,espera:t,at});
 if(['bote','colibri','manta'].includes(nave)){ /* ligeras: relés, turbina que sube y chispazo */
  if(si){clic(0);clic(.09,3200);ton(thz*.12,thz*1.25,D,.09,.12,'sine',D*.6);ton(thz*.18,thz*1.9,D,.035,.12,'triangle',D*.6);aire_(300,thz*2.5,D,.1,.15,D*.7);
   voz({f0:1600,f1:120,d:.25,v:.3,ruido:'lowpass',espera:D*.62});ton(hz*.8,hz*2.4,.5,vm,D*.62)}
  else{clic(0,1500);aire_(3000,400,.5,.14);ton(thz*1.2,thz*.08,D*1.3,.1,.05,'sine');ton(hz*2,hz*.3,D*.8,vm*.7);clic(D*1.1,900);clic(D*1.35,800)}}
 else if(peso<1.05||nave==='mamut'){ /* industriales: bomba, motor de arranque que toma vueltas y tos de ignición */
  if(si){ton(120,310,.6,.07,0,'square',.2);let t=.35;for(let i=0;i<7;i++){ton(hz*1.6,hz*.8,.13,vm*(.7+i*.08),t);aire_(500,180,.1,.14,t);t+=.24-i*.025}
   voz({f0:900,f1:50,d:.7,v:.5,ruido:'lowpass',espera:t});ton(hz*.7,hz*3.2,.45,vm*1.4,t);ton(hz*3.2,hz*1.3,.8,vm,t+.45);ton(thz*.4,thz,D*.7,.05,t,'triangle',.5)}
  else{clic(0,700);ton(hz*2.2,hz*1.1,.5,vm);let t=.35;for(let i=0;i<5;i++){ton(hz*1.1,hz*.6,.14,vm*(1-i*.15),t);t+=.14+i*.07}golpeMetal(.18*peso,.8,t);aire_(4500,900,D*.6,.11,t+.1)}}
 else{ /* capitales: energía, acoples y propulsores que encienden uno tras otro */
  if(si){ton(40,220,D,.12,0,'sine',D*.7);ton(200,1400,D*.8,.035,.2,'triangle',D*.5);for(let i=0;i<3;i++){golpeMetal(.16,.55,.15+i*.35);clic(.3+i*.35,1800)}
   for(let i=0;i<3;i++){const t=D*.5+i*.36;voz({f0:700,f1:60,d:.9,v:.45,ruido:'lowpass',espera:t});ton(hz*.8,hz*2.6,.7,vm*.7,t)}
   aire_(150,900,D,.22,D*.55,D*.5);ton(hz*.9,hz*1.8,D,vm,D*.6,'sawtooth',D*.4)}
  else{for(let i=0;i<3;i++){const t=i*.42;voz({f0:500,f1:50,d:.6,v:.4,ruido:'lowpass',espera:t});golpeMetal(.12,.5,t+.1)}
   ton(hz*2.4,hz*.35,D*1.2,vm,0,'sawtooth');ton(1100,70,D*1.3,.05,.2,'triangle');ton(180,28,D,.14,D*.4,'sine');aire_(5000,500,1.4,.16,D*.75);golpeMetal(.3,.4,D*1.15)}}}
const emitir=emit;emit=(p,...r)=>{ultimo=[p.clone(),r[0]];if(r[0]===12&&r[2]===0xffa050){const P=near(),mar=(P.sea||P.rio)&&p.distanceTo(P.pos)<P.r+4;
  voz(mar?{f0:2200,f1:300,d:.5,v:.25,ruido:'bandpass',w:p,k:'juego'}:P.flora==='hielo'?{f0:3800,f1:1500,d:.2,v:.25,t:'triangle',w:p,k:'juego'}:{f0:700,f1:90,d:.25,v:.3,ruido:'lowpass',w:p,k:'juego'})}
 if(r[0]===14)voz({f0:1100,f1:200,d:.18,v:.3,ruido:'bandpass',w:p,k:'juego'});return emitir(p,...r)};
sfx.disparo=()=>{const tipo=ultimoTiro();ARMA[tipo]();calor+=tipo==='ligera'?.035:tipo==='torpedo'?.2:.11;
 if(tipo==='torpedo')golpeMetal(.12,2.2,.95);if(calor>=1){calor=.55;voz({f0:6000,f1:900,d:1.3,v:.2,ruido:'highpass'});voz({f0:880,f1:880,d:.12,v:.15,t:'square'});say('Armas sobrecalentadas.')}};
const ultimoTiro=()=>keys.KeyY&&T.blaster&&!keys.KeyT?'blaster':T.tipo||'ligera';
sfx.explosion=()=>{const w=ultimo[0];voz({f0:2500,f1:40,d:2.2,v:.7,ruido:'lowpass',w,k:'juego'});voz({f0:95,f1:22,d:1.8,v:.6,w,k:'juego'});voz({f0:600,f1:70,d:1.4,v:.25,ruido:'bandpass',espera:.35,w,k:'juego'})};
sfx.golpe=v=>{const k=Math.min(1,.25+v/200);golpeMetal(.4*k,.7);voz({f0:70,f1:28,d:.6,v:.6*k})};
addEventListener('click',e=>{if(e.target.closest('button'))voz({f0:1300,f1:1800,d:.05,v:.06,t:'square',k:'ui'})});
let antes=performance.now();
setInterval(()=>{const ahora=performance.now(),dt=Math.min((ahora-antes)/1000,.2);antes=ahora;if(!A||!snd||A.state!=='running')return;if(!N)montaje();
 const P=near(),oyente=av.on?av.pos:ship.position,up=oyente.clone().sub(P.pos).normalize(),dist=oyente.distanceTo(P.pos),alt=dist-surface(P,up),aire=dist<P.r*1.35?Math.min(1,P.air)*clamp(1-alt/(P.r*.35),0,1):0;
 const nivelAgua=P.haz!=='lava'&&(P.sea?P.r+2.5:P.rio?P.r-4:0),sumergido=!!nivelAgua&&cam.position.distanceTo(P.pos)<nivelAgua&&surface(P,up)<nivelAgua,cab=!!window.__enCabina;
 const l=A.listener,f=V(0,0,-1).applyQuaternion(cam.quaternion),u=V(0,1,0).applyQuaternion(cam.quaternion);if(l.forwardX){for(const[k,v]of[['forwardX',f.x],['forwardY',f.y],['forwardZ',f.z],['upX',u.x],['upY',u.y],['upZ',u.z]])A_(l[k],v,.03)}else l.setOrientation(f.x,f.y,f.z,u.x,u.y,u.z);
 /* mezcla según contexto */
 let base=false;try{base=!!atBase}catch(e){}
 A_(snd.out.gain,muted?0:.9);A_(N.maestro.frequency,sumergido?450:cab?5200:aire<.05?2400:20000,.2);A_(N.envio.gain,sumergido?.35:base?.4:cab?.14:aire>.3?.07:.02,.4);
 /* motor */
 const M=PERFIL[nave]||PERFIL.crab,[onda,hz,arm,thz,tv,jhz,jv,phz,pf,inercia,vm,peso]=M,activo=!!on&&ship.visible&&!av.on,v=Math.abs(speed);
 if(activo!==prendido){prendido=activo;secuencia(activo,hz,thz,vm,peso)}
 const D=DUR[nave]||1.6;giroM=clamp(giroM+(activo?dt/D:-dt/(D*1.2)),0,1);const vuelta=giroM*giroM*(3-2*giroM);
 const gas=jy<-.2||keys.KeyW||keys.ShiftLeft||keys.Space?1:0,meta=activo?clamp(.12+v/260+gas*.35+(keys.ShiftLeft?.25:0),0,1.2):0;rpm+=(meta-rpm)*(1-Math.exp(-dt/(inercia*(meta<rpm?1.6:1))));
 let carga=0;try{carga=clamp(cargo/capT(),0,1)}catch(e){}
 const k=(1+rpm*1.5)*(1-.1*carga)*(.3+.7*vuelta),lleno=(.35+rpm*.65)*vuelta;N.o1.type=N.o2.type=onda;
 A_(N.o1.frequency,hz*k);A_(N.o2.frequency,hz*arm*k);A_(N.filtro.frequency,hz*5+rpm*(hz*14+300));A_(N.vol.gain,vm*lleno*(cab?.7:1));
 A_(N.lfo.frequency,phz*(.7+rpm*1.3));A_(N.prof.gain,pf*(1-rpm*.5));A_(N.turb.frequency,thz*(.55+rpm*1.1),inercia/2);A_(N.turb2.frequency,thz*1.507*(.55+rpm*1.1),inercia/2);
 A_(N.tg.gain,tv*lleno*(aire>.05?1:.35));A_(N.jet.frequency,jhz*(.6+rpm*1.8));const turbo=activo&&!!keys.ShiftLeft;A_(N.jg.gain,jv*rpm*(aire>.05?.6+aire*.6:.45)*(1+carga*.3)*(turbo?1.7:1),.15);
 if(turbo&&!prev.turbo){voz({f0:250,f1:2600,d:.6+inercia*.5,v:.22,ruido:'bandpass',q:2});voz({f0:hz*2,f1:hz*5,d:.7+inercia*.4,v:.14,t:'sawtooth'})}
 A_(N.casco.frequency,hz*2.5);A_(N.casco.gain,clamp(rpm*9+carga*4+(v>150?aire*8:0),0,16));
 N.pos.p.refDistance=Math.max(22,cam.position.distanceTo(ship.position));situar(N.pos,ship.position);N.pos.f.frequency.value=18000;if(!cab&&!av.on){const cola=cam.position.clone().sub(ship.position).normalize().dot(V(0,0,-1).applyQuaternion(ship.quaternion));N.pos.entrada.gain.value=1+.35*cola}else N.pos.entrada.gain.value=1;
 A_(N.sub.gain,activo?peso*peso*.09*rpm+(v>180?aire*.15:0):0,.3);A_(N.subo.frequency,22+18/peso+rpm*14);
 /* viento, agua, clima */
 const C=window.__estadoClima||{},vel=av.on?0:v;A_(N.viento.g.gain,sumergido?0:aire*(.012+clamp(vel/300,0,1)*.11+(C.viento||0)*.045+(C.arena||0)*.05)*(cab?.4:1),.4);A_(N.viento.fl.frequency,280+vel*4+Math.sin(ahora/1700)*120);
 A_(N.agua.g.gain,sumergido?.3:nivelAgua&&surface(P,up)<nivelAgua+2&&dist<nivelAgua+40?.09*(1-clamp((dist-nivelAgua)/40,0,1)):0,.4);A_(N.agua.fl.frequency,450+Math.sin(ahora/420)*250);
 if((C.lluvia||0)>.6&&Math.random()<dt/14){voz({f0:900,f1:40,d:3.5,v:.25,ruido:'lowpass',k:'juego'})}
 /* cabina y sistemas */
 A_(N.zumbido.gain,cab?.012+.006*peso:0,.3);if(cab&&Math.random()<dt/5)voz({f0:1200+Math.random()*900,d:.07,v:.035,t:'square'});
 const g=gear,h=typeof hatch!=='undefined'&&hatch?hatch.rotation.x:0,mueve=Math.abs(g-(prev.g??g))+Math.abs(h-(prev.h??h))>.002&&ship.visible;
 A_(N.servo.g.gain,mueve?.12:0,.04);A_(N.servo.fl.frequency,900+peso*-300+g*700);if(prev.mueve&&!mueve)golpeMetal(.22*peso,1.4/peso);
 const posado=!!land&&land.t>=1;if(prev.posado===false&&posado){golpeMetal(.35*peso,.6/peso);voz({f0:80/peso,f1:25,d:.7*peso,v:.5});voz({f0:300,f1:140,d:.5,v:.08,t:'sawtooth',espera:.15});voz({f0:5000,f1:700,d:.9,v:.12,ruido:'highpass',espera:.2})}
 if(prev.posado&&!posado&&!av.on){voz({f0:150,f1:1400,d:1+inercia,v:.25*peso,ruido:'lowpass'});voz({f0:hz,f1:hz*3,d:1+inercia,v:vm,t:'sawtooth'})}
 prev={g,h,mueve,posado,turbo};
 /* alarmas y armas */
 calor=Math.max(0,calor-dt*.22);alarma-=dt;if(!av.on&&hull<35&&alarma<0){alarma=hull<15?.45:1.3;voz({f0:760,f1:760,d:.18,v:.14,t:'square'});voz({f0:560,f1:560,d:.2,v:.14,t:'square',espera:.2})}
},50);
})();
