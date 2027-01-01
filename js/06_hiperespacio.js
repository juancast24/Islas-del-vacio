function hiperespacio(mover){const c=document.createElement('canvas'),x=c.getContext('2d');c.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:60;touch-action:none';document.body.append(c);
 c.width=innerWidth;c.height=innerHeight;const W=c.width,H=c.height,R=Math.hypot(W,H)/2,est=Array.from({length:420},()=>({a:Math.random()*6.283,d:Math.random(),v:.4+Math.random()}));
 let t0=null,movido=false;try{tone(60,900,1.4,'sawtooth',.25);setTimeout(()=>sfx.explosion(),1400)}catch(e){}
 const paso=now=>{t0??=now;const t=(now-t0)/1000,k=Math.min(1,t/1.4);x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);
  x.fillStyle=`rgba(2,4,16,${Math.min(1,t*1.2)*(t>3.4?Math.max(0,(4-t)/.6):1)})`;x.fillRect(0,0,W,H);x.translate(W/2,H/2);
  if(t>1.4&&t<3.4){const g=x.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,'#dff4ffdd');g.addColorStop(.25,'#3d8bff66');g.addColorStop(1,'#10065000');x.fillStyle=g;x.fillRect(-W/2,-H/2,W,H)}
  x.globalAlpha=t>3.4?Math.max(0,(4-t)/.6):1;x.lineCap='round';
  for(const e of est){e.d=(e.d+e.v*(.002+k*k*k*.03))%1;const r0=e.d*e.d*R+8,l=2+k*k*k*r0*.8,a=e.a+(t>1.4?(t-1.4)*.15:0);x.strokeStyle=e.v>1?'#ffffff':'#8fc4ff';x.lineWidth=.6+e.d*2.2;x.beginPath();x.moveTo(Math.cos(a)*r0,Math.sin(a)*r0);x.lineTo(Math.cos(a)*(r0+l),Math.sin(a)*(r0+l));x.stroke()}
  x.globalAlpha=1;const luz=Math.max(0,1-Math.abs(t-1.45)/.25,1-Math.abs(t-3.35)/.25);if(luz){x.fillStyle=`rgba(255,255,255,${luz})`;x.fillRect(-W/2,-H/2,W,H)}
  if(t>1.5&&!movido){movido=true;mover()}if(t<4)requestAnimationFrame(paso);else c.remove()};requestAnimationFrame(paso)}
(()=>{const c=document.createElement('canvas'),x=c.getContext('2d');c.id='galaxia';c.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:45;background:#030818f2;touch-action:none;display:none';document.body.append(c);
 const bar=document.createElement('div');bar.style.cssText='position:fixed;right:10px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:46;display:none;gap:8px';document.body.append(bar);
 let z=1,px=0,py=0,abierto=false,puntos=[],mov=0;const dedos=new Map();
 const zoom=f=>{z=clamp(z+Math.log(f)/Math.log(12),0,1.5);if(z<.5)px=py=0};
 const boton=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='width:64px;height:48px;font-size:16px';b.onclick=f;bar.append(b)};
 boton('−',()=>zoom(.08));boton('+',()=>zoom(12));boton('✕',()=>ver(false));
 function ver(v){abierto=v;z=1;px=py=0;c.style.display=v?'block':'none';bar.style.display=v?'flex':'none';if(v)dibujar()}
 function dibujar(){if(!abierto)return;const W=c.width=innerWidth,H=c.height=innerHeight,m=Math.min(W,H),sg=m/330000,ss=m/90000,s=sg*Math.pow(ss/sg,z<.5?z*.6:z),t=clamp((z-.5)*2,0,1);
  const cg={x:(CENTROS[0].x+CENTROS[1].x+CENTROS[2].x)/3,z:(CENTROS[0].z+CENTROS[1].z+CENTROS[2].z)/3},cs={x:CENTROS[actual].x+SOL.x*.6,z:CENTROS[actual].z+SOL.z*.6};
  const cx=cg.x+(cs.x-cg.x)*t,cz=cg.z+(cs.z-cg.z)*t,P=(a,b)=>[W/2+(a-cx)*s+px,H/2+(b-cz)*s+py];puntos=[];
  const punto=(p,r,col,txt,sub)=>{x.fillStyle=col;x.beginPath();x.arc(p[0],p[1],r,0,7);x.fill();if(txt){x.fillStyle='#eaf4ff';x.fillText(txt,p[0],p[1]+r+14);if(sub){x.fillStyle='#8fb8dd';x.fillText(sub,p[0],p[1]+r+28)}}};
  x.textAlign='center';x.font='13px system-ui';
  const yo=P(ship.position.x+CENTROS[actual].x,ship.position.z+CENTROS[actual].z);
  if(z<.55){SISTEMAS.forEach((S,i)=>{const p=P(CENTROS[i].x,CENTROS[i].z);if(i===destino){x.strokeStyle='#ffb52e';x.setLineDash([6,6]);x.beginPath();x.moveTo(...yo);x.lineTo(...p);x.stroke();x.setLineDash([])}
    punto(p,i===actual?13:10,'#'+new THREE.Color(S.luz).getHexString(),S.nombre,i===actual?'Estás aquí':i===destino?'Destino':'Toca para elegir');puntos.push({p,i})});const bh=window.__agujero;if(bh){const p=P(bh.centro.x,bh.centro.z);x.strokeStyle='#ffb52e';x.lineWidth=3;x.beginPath();x.arc(p[0],p[1],11,0,7);x.stroke();x.lineWidth=1;punto(p,8,'#000','Agujero negro',(ship.position.clone().add(CENTROS[actual]).distanceTo(bh.centro)/1000).toFixed(1)+' km')}}
  else{const sol=P(SOL.x+CENTROS[actual].x,SOL.z+CENTROS[actual].z);
    if(dentro){for(const d of defs){const p=P(d.pos.x+CENTROS[actual].x,d.pos.z+CENTROS[actual].z);x.strokeStyle='#7fc8ff33';x.beginPath();x.arc(sol[0],sol[1],Math.hypot(p[0]-sol[0],p[1]-sol[1]),0,7);x.stroke()}
     for(const d of defs)punto(P(d.pos.x+CENTROS[actual].x,d.pos.z+CENTROS[actual].z),Math.max(5,d.r*s),'#'+new THREE.Color(d.sky).getHexString(),d.name,(ship.position.distanceTo(d.pos)/1000).toFixed(1)+' km')}
    punto(sol,14,'#ffd36a','Sol')}
  x.fillStyle='#4dffb0';x.beginPath();x.arc(yo[0],yo[1],5,0,7);x.fill();x.fillText('Tú',yo[0],yo[1]-10);
  x.fillStyle='#eaf4ff';x.font='bold 16px system-ui';x.fillText(z<.55?'Mapa galáctico':dentro?SISTEMAS[actual].nombre:'Espacio profundo',W/2,30);x.font='12px system-ui';x.fillText('Pellizca o usa − y + para cambiar de vista',W/2,50);
  requestAnimationFrame(dibujar)}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);dedos.set(e.pointerId,[e.clientX,e.clientY]);if(dedos.size===1)mov=0};
 c.onpointermove=e=>{const a=dedos.get(e.pointerId);if(!a)return;const o=[...dedos].find(d=>d[0]!==e.pointerId);if(o){const d0=Math.hypot(a[0]-o[1][0],a[1]-o[1][1]),d1=Math.hypot(e.clientX-o[1][0],e.clientY-o[1][1]);if(d0>0&&d1>0)zoom(d1/d0);mov=99}else{px+=e.clientX-a[0];py+=e.clientY-a[1];mov+=Math.abs(e.clientX-a[0])+Math.abs(e.clientY-a[1])}dedos.set(e.pointerId,[e.clientX,e.clientY])};
 c.onpointerup=c.onpointercancel=e=>{dedos.delete(e.pointerId);if(mov<10&&z<.55)for(const q of puntos)if(q.i!==actual&&Math.hypot(e.clientX-q.p[0],e.clientY-q.p[1])<44){destino=q.i;rotulo()}};
 c.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?1.25:.8)};
 addEventListener('keydown',e=>{if(e.code==='KeyP'&&!e.repeat)ver(!abierto)});
 const b=document.createElement('button');b.textContent='Mapa';b.onclick=()=>ver(true);const top=document.getElementById('arriba');if(top)top.append(b);else{b.style.cssText='position:fixed;z-index:20;left:50%;top:92px;transform:translateX(-50%)';document.body.append(b)}})();
