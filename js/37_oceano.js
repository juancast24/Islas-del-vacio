/* nado, vuelo en el espacio, vidrio (agua, hielo, arena), buceo en Abisal y profundidad */
(()=>{
const V3=THREE.Vector3,q0=new THREE.Quaternion();let q=false,fase=0;
const hondura=pos=>{if(!window.defs&&typeof defs==='undefined')return 0;for(const P of defs)if(P.sea){const r=pos.distanceTo(P.pos),W=P.r+2.5;if(r<W&&r>P.r-140)return W-r}return 0};
/* poses: se aplican justo antes de dibujar y se deshacen después */
window.__pose=dt=>{q=false;if(!av.on||!J.muslo_I)return;const nada=!av.esp&&document.body.classList.contains('nada');if(!nada&&!(av.esp&&!av.suelo))return;
 const mueve=Math.abs(jx)+Math.abs(jy)>0.1||keys.KeyW||keys.KeyS;fase+=dt*(nada?(mueve?7:2.5):1.4);q0.copy(heroe.quaternion);q=heroe.position.clone();
 for(const[l,s]of[['I',1],['D',-1]]){const w=Math.sin(fase+(s>0?0:Math.PI));
  if(nada){J['brazo_'+l].rotation.x=mueve?-1.6+w*1.5:-.5+w*.3;J['brazo_'+l].rotation.z=s*(mueve?.35:1+w*.35);J['muslo_'+l].rotation.x=w*(mueve?.55:.3);J['pierna_'+l].rotation.x=.25+Math.max(0,-w)*.6}
  else{J['brazo_'+l].rotation.x=-.35+w*.18;J['brazo_'+l].rotation.z=s*(1.15+w*.12);J['muslo_'+l].rotation.x=-.25+w*.22;J['pierna_'+l].rotation.x=.55-w*.18}}
 const inc=nada?(mueve?1.15:.25):(mueve?.9:.2)+Math.sin(fase*.5)*.12,eje=new V3(0,1,0).applyQuaternion(heroe.quaternion);
 heroe.position.addScaledVector(eje,1);heroe.rotateX(inc);if(!nada)heroe.rotateZ(Math.sin(fase*.35)*.18);heroe.position.addScaledVector(new V3(0,1,0).applyQuaternion(heroe.quaternion),-1)};
window.__posePost=()=>{if(q){heroe.quaternion.copy(q0);heroe.position.copy(q)}};
/* vidrio */
const flujo=[],hielo=[],mugre=[],chorros=[],burbujas=[];let antesMojado=false;const az=Math.random;
const borde=(W,H)=>{const a=az()*6.283,k=.62+az()*.45;return[W/2+Math.cos(a)*W*.62*k,H/2+Math.sin(a)*H*.62*k]};
window.__vidrio=(x,W,H,u,C,v,cerca,dt)=>{const bajo=hondura(cam.position)>.3,nieve=(C.nieve||0)*cerca,arena=(C.arena||0)*cerca,lluvia=(C.lluvia||0)*cerca;
 if(nieve>.05&&!bajo&&hielo.length<130&&az()<nieve*dt*25){const[a,b]=borde(W,H);hielo.push({a,b,r:(8+az()*22)*u,g:0,o:az()*6})}
 if(arena>.05&&!bajo&&mugre.length<220&&az()<arena*dt*30)mugre.push({a:az()*W,b:az()*H,r:(2+az()*az()*22)*u,k:.15+az()*.3});
 const lava=bajo||lluvia>.2;
 if(bajo){if(!window.__enCabina){const k=Math.max(0,Math.min(.5,(hondura(cam.position)-12)/110)),g=x.createRadialGradient(W/2,H*.5,H*.15,W/2,H*.5,Math.max(W,H)*.7);
  g.addColorStop(0,'rgba(10,70,100,'+(.06+k*.5)+')');g.addColorStop(1,'rgba(0,14,32,'+(.2+k)+')');x.fillStyle=g;x.fillRect(0,0,W,H)} /* en cabina hay aire: sin filtro azul */
  /* láminas de agua que el vidrio aparta hacia los bordes; el centro queda libre */
  if(v>2&&flujo.length<46&&az()<dt*(10+v))flujo.push({a:az()*6.283,r:.5+az()*.2,g:.6+az()*1.8,m:.7+az()*.8,e:0})}
 for(let i=flujo.length-1;i>=0;i--){const f=flujo[i];f.e+=dt;f.r+=dt*(.18+Math.min(1,v/35)*.7);if(!bajo||f.e>f.m||f.r>1.5){flujo.splice(i,1);continue}
  const pt=r=>[W/2+Math.cos(f.a)*W*.5*r,H*.52+Math.sin(f.a)*H*.5*r+(r-.5)*(r-.5)*H*.12],[a1,b1]=pt(f.r),[a0,b0]=pt(f.r-.09),al=Math.sin(Math.PI*f.e/f.m)*.3;
  x.strokeStyle='rgba(200,240,255,'+al+')';x.lineWidth=f.g*u*2;x.beginPath();x.moveTo(a0,b0);x.lineTo(a1,b1);x.stroke();x.fillStyle='rgba(255,255,255,'+al*1.6+')';x.beginPath();x.arc(a1,b1,f.g*u*1.3,0,7);x.fill()}
 x.lineCap='round';
 for(let i=hielo.length-1;i>=0;i--){const h=hielo[i];h.g=Math.min(1,h.g+dt*.3);if(nieve<.05||bajo)h.r-=dt*(bajo?25:2.5)*u;if(h.r<2){hielo.splice(i,1);continue}
  const R=h.r*h.g,gr=x.createRadialGradient(h.a,h.b,0,h.a,h.b,R*1.4);gr.addColorStop(0,'rgba(225,242,255,.42)');gr.addColorStop(1,'rgba(200,228,255,0)');x.fillStyle=gr;x.fillRect(h.a-R*1.4,h.b-R*1.4,R*2.8,R*2.8);
  x.strokeStyle='rgba(245,252,255,.65)';x.lineWidth=u;x.beginPath();for(let j=0;j<6;j++){const t=h.o+j*1.047,ex=Math.cos(t),ey=Math.sin(t);x.moveTo(h.a,h.b);x.lineTo(h.a+ex*R,h.b+ey*R);for(const s of[-.7,.7]){const m=h.a+ex*R*.55,n=h.b+ey*R*.55;x.moveTo(m,n);x.lineTo(m+Math.cos(t+s)*R*.35,n+Math.sin(t+s)*R*.35)}}x.stroke()}
 for(let i=mugre.length-1;i>=0;i--){const m=mugre[i];if(lava){m.k-=dt*(bajo?.5:.08);m.b+=dt*30*u}if(m.k<=0){mugre.splice(i,1);continue}x.fillStyle='rgba(150,108,62,'+m.k+')';x.beginPath();x.ellipse(m.a,m.b,m.r,m.r*.7,m.a%3,0,7);x.fill()}
 /* agua que el vidrio repele al salir: gotas que resbalan y se juntan dejando estela */
 if(antesMojado&&!bajo)for(let i=0;i<90;i++)chorros.push({a:az()*W,b:az()*H,r:(1.5+az()*4)*u,vy:0,t:az()*.9});antesMojado=bajo;
 for(let i=chorros.length-1;i>=0;i--){const c=chorros[i];c.t-=dt;if(c.t<0){c.vy+=dt*(140+c.r*40)*u;const emp=Math.min(1,v/120)*260*u,dx=c.a-W/2,dy=c.b-H*.6,n=Math.hypot(dx,dy)||1;c.a+=(dx/n*emp+Math.sin(c.b*.06)*14*u)*dt;c.b+=(c.vy+dy/n*emp)*dt}
  if(bajo||c.b>H+20||c.b<-20||c.a<-20||c.a>W+20){chorros.splice(i,1);continue}
  x.strokeStyle='rgba(190,225,255,.25)';x.lineWidth=c.r;x.beginPath();x.moveTo(c.a,c.b);x.lineTo(c.a,c.b-Math.min(50*u,c.vy*.14));x.stroke();
  x.fillStyle='rgba(140,190,235,.35)';x.beginPath();x.arc(c.a,c.b,c.r,0,7);x.fill();x.fillStyle='rgba(255,255,255,.85)';x.beginPath();x.arc(c.a-c.r*.3,c.b-c.r*.35,c.r*.28,0,7);x.fill()}
 if(bajo&&az()<dt*(3+v*.5)&&burbujas.length<60)burbujas.push({a:az()*W,b:H*(.4+az()*.6),r:(1+az()*3.5)*u});
 for(let i=burbujas.length-1;i>=0;i--){const b=burbujas[i];b.b-=dt*70*u;b.a+=(b.a-W/2)*dt*Math.min(1,v/60);if(b.b<0||!bajo){burbujas.splice(i,1);continue}x.strokeStyle='rgba(215,245,255,.7)';x.lineWidth=u;x.beginPath();x.arc(b.a,b.b,b.r,0,7);x.stroke()}};
/* oscuridad por profundidad (nunca total) */
const velo=document.createElement('div');velo.style.cssText='position:fixed;inset:0;z-index:1;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 55%,#02182c88,#000814 75%);transition:opacity .4s';document.body.append(velo);
/* minerales acuáticos y misiones de buceo en Abisal */
const TIPOS=[['Perla abisal',0xf4e9ff,60],['Coral de cobalto',0x2f7bff,90],['Nódulo de manganeso',0xc77a4a,130]],K='islas-buceo';
let M={hay:0,meta:0,tipo:0,pago:0};try{Object.assign(M,JSON.parse(localStorage.getItem(K)))}catch(e){}
const guardar=()=>{try{localStorage.setItem(K,JSON.stringify(M))}catch(e){}},nodos=[];
const P=defs.find(p=>p.name==='Abisal');
if(P)for(let i=0,n=0;i<4000&&n<45;i++){const y=1-2*((i*.618034)%1),a=i*2.39996,s=Math.sqrt(1-y*y),d=new V3(s*Math.cos(a),y,s*Math.sin(a)),h=relieve(P,d);if(h>P.r-18)continue;
 const t=n%3,m=new THREE.Mesh(t===0?new THREE.SphereGeometry(1.6,12,8):t===1?new THREE.ConeGeometry(1.4,5,6):new THREE.DodecahedronGeometry(2),new THREE.MeshStandardMaterial({color:TIPOS[t][1],emissive:TIPOS[t][1],emissiveIntensity:.7,roughness:.35}));
 m.position.copy(d).multiplyScalar(h+1.5).add(P.pos);m.visible=false;S.add(m);nodos.push({m,t,vuelve:0});n++}
const caja=document.createElement('div');caja.style.cssText='position:fixed;left:50%;top:calc(6px + env(safe-area-inset-top));transform:translateX(-50%);z-index:4;display:none;flex-direction:column;align-items:center;gap:6px;background:#06243acc;color:#eaf6ff;border:1px solid #5fd8ff;border-radius:10px;padding:3px 8px;font:600 11px system-ui;text-align:center;pointer-events:none;white-space:nowrap';
const txt=document.createElement('span'),btn=0;caja.append(txt);document.body.append(caja);
window.__buceo=(cont,boton,L,refrescar)=>{if(!L)return;const o=M.origen;
 if(!M.meta)TIPOS.forEach((t,i)=>{const q=3+i;boton('🤿 '+q+' de '+t[0]+' · Abisal (Sistema Solar, buceo) · '+q*t[2]+' coins',()=>{M={hay:0,meta:q,tipo:i,pago:q*t[2],origen:{s:L.s,n:L.n,est:L.est}};guardar();refrescar()},cont)});
 else{const aqui=!o||o.n===L.n&&o.est===L.est&&(o.est||o.s===L.s);
  if(M.hay>=M.meta&&aqui)boton('🤿 Entregar '+M.meta+' de '+TIPOS[M.tipo][0]+' (+'+M.pago+')',()=>{credits+=M.pago;M={hay:0,meta:0,tipo:0,pago:0};guardar();try{save()}catch(e){}refrescar()},cont);
  else boton('🤿 En curso: '+TIPOS[M.tipo][0]+' '+M.hay+'/'+M.meta+' · Abisal'+(o?' · entregar en '+o.n:'')+' (toca para abandonar)',()=>{M={hay:0,meta:0,tipo:0,pago:0};guardar();refrescar()},cont)}};
const luzCab=new THREE.PointLight(0xffd7a0,0,10,1.2);ship.add(luzCab);
setInterval(()=>{const seca=window.__enCabina&&hondura(cam.position)>.3;luzCab.intensity=seca?2.2:0;if(seca){ship.updateMatrixWorld();luzCab.position.copy(ship.worldToLocal(cam.position.clone()));luzCab.position.y+=.5/ship.scale.y}
 if(!P)return;const yo=av.on?av.pos:ship.position,enLobby=!!document.getElementById('lobby'),cerca=!enLobby&&yo.distanceTo(P.pos)<P.r+120,prof=enLobby?0:hondura(yo);
 velo.style.opacity=enLobby||window.__enCabina?0:Math.max(0,Math.min(.62,(hondura(cam.position)-12)/90));
 const ahora=Date.now(),puede=av.on||nave==='crab'||nave==='manta';let aviso='';
 for(const n of nodos){n.m.visible=cerca&&ahora>n.vuelve;if(!n.m.visible)continue;n.m.rotation.y+=.05;
  if(puede&&prof>3&&yo.distanceTo(n.m.position)<(av.on?6:16)){n.vuelve=ahora+180000;n.m.visible=false;if(M.meta&&n.t===M.tipo&&M.hay<M.meta){M.hay++;say(TIPOS[n.t][0]+' '+M.hay+'/'+M.meta)}else{credits+=Math.round(TIPOS[n.t][2]/3);say(TIPOS[n.t][0]+' vendido: +'+Math.round(TIPOS[n.t][2]/3)+' coins')}guardar()}}
 if(cerca){let m=1e9,o;for(const n of nodos)if(n.m.visible&&(!M.meta||n.t===M.tipo)){const d=yo.distanceTo(n.m.position);if(d<m){m=d;o=n}}if(o)aviso=' · '+TIPOS[o.t][0]+' a '+Math.round(m)+' m'}
 const ver=!enLobby&&(cerca&&prof>1||M.meta>0&&cerca);caja.style.display=ver?'flex':'none';if(!ver)return;
 txt.textContent=(M.meta?TIPOS[M.tipo][0]+' '+M.hay+'/'+M.meta:'Buceo libre')+(prof>1?' · fondo '+Math.round(prof)+' m':'')+aviso;
},200);
})();
