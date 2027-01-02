/* Mapa 3D interactivo (el del manual) dentro del juego, con tus bases en vivo */
(()=>{
const css=document.createElement('style');css.textContent=`#mapaJuego{position:fixed;inset:0;z-index:95;background:#050a12;color:#eaf4ff;display:none;flex-direction:column;gap:6px;font:13px system-ui;padding:calc(8px + env(safe-area-inset-top)) calc(8px + env(safe-area-inset-right)) calc(8px + env(safe-area-inset-bottom)) calc(8px + env(safe-area-inset-left))}
#mapaBarra{display:flex;flex-wrap:wrap;gap:6px}#mapaBarra button,#mapaCerrar{font:600 13px system-ui;color:#fff;background:#14243c;border:1px solid #4a7fb0;border-radius:10px;padding:7px 11px;touch-action:manipulation}
#mapaCerrar{align-self:flex-end;background:#c97a0c}#mapa3d{flex:1;min-height:0;width:100%;touch-action:none!important}#mapaInfo{margin:0;min-height:2.6em;text-align:center}#mapaLista{display:none}`;document.head.append(css);
const v=document.createElement('div');v.id='mapaJuego';v.innerHTML='<button type="button" id="mapaCerrar">✕ Cerrar</button><div id="mapaBarra"></div><canvas id="mapa3d"></canvas><p id="mapaInfo"></p><div id="mapaLista"></div>';
let motor=null;
window.__mapa3d=()=>{if(!v.isConnected)document.body.append(v);v.style.display='flex';if(motor)motor.abrir();else{motor=crear();motor.abrir()}};
v.querySelector('#mapaCerrar').onclick=()=>{v.style.display='none';motor&&motor.cerrar()};
function crear(){

const $=id=>document.getElementById(id),add=(a,b)=>a.map((v,i)=>v+b[i]),mul=(a,k)=>a.map(v=>v*k),km=(a,b)=>(Math.hypot(...add(a,mul(b,-1)))/1000).toFixed(1)+' km';
// Datos tomados del código del juego (Build 120). 1 unidad = 1 m
const C=[[0,0,0],[220000,10000,-60000],[60000,-15000,-230000],[-180000,20000,90000]],SIS=['Sistema Solar','Sistema Ámbar','Sistema Boreal','Sistema Nova'],S0=[0,-1500,0];
const sitio=[S0,[-5600,1100,6400],[6800,-900,-5200]],lejos=q=>add(add(mul(add(q,mul(S0,-1)),2.8),S0),[0,-560,0]);
const PL=[[['Verdania',[0,-1500,0],1400,'#4f8a3c'],['Ferrox',[5200,900,6800],1100,'#a34e28'],['Glacia',[-6500,1500,4200],900,'#9cc4dc'],['Pyra',[11000,3000,-2000],1000,'#ff5a12','lava'],['Myca',[-4000,-800,-9000],1200,'#8d6ad0','esporas'],['Dunara',[-12500,-1000,-3000],1300,'#d9ae67','arena',1],['Abisal',[3000,-2500,14500],1500,'#2b78a8','tormenta']]];
for(const s of[[['Oasis',1400,'#8a9a4a','arena',1],['Cobria',1150,'#9a4458'],['Brasa',950,'#ff5a12','lava']],[['Aurelia',1400,'#2f9a7a'],['Cristalia',1100,'#b0a8e0'],['Marea',1300,'#2b78a8','tormenta']]])PL.push(s.map((q,i)=>[q[0],lejos(sitio[i]),q[1]*1.4,q[2],q[3],q[4]]));
PL.push([['Nova Menor',[0,-9560,-12000],840,'#9cc4dc']]);
const O=[],orb=[],lista=[];
const nuevo=(tipo,n,k,p,r,col,extra,ref)=>{const o={tipo,n,k,p:add(p,ref||C[k]),r,col,extra};O.push(o);return o};
const luna=(k,P,n,r,d,a,t)=>{const c=add(P[1],C[k]);orb.push({c,d,t});nuevo('Luna',n,k,add(P[1],[Math.cos(a)*d,Math.sin(a)*d*t,Math.sin(a)*d]),r,'#b9b6ae','Orbita '+P[0])};
PL.forEach((ps,k)=>{
 nuevo('Sol','Sol',k,[27547,20660,16069],2400,'#ffe27a');
 ps.forEach(p=>nuevo('Planeta',p[0],k,p[1],p[2],p[3],p[4]?'Peligro: '+p[4]:'').aro=p[5]);
 const n={};const nom=P=>{n[P[0]]=(n[P[0]]||0)+1;return'Luna '+['I','II'][n[P[0]]-1]+' de '+P[0]};
 if(!k)[[0,150,3600],[1,120,2500],[1,180,3500],[2,110,2400],[3,130,2500],[4,100,2200],[5,170,3600],[5,90,2900],[6,140,3200]].forEach(([j,r,d],i)=>luna(k,ps[j],nom(ps[j]),r*1.4,d*1.4,i*1.9+1,.15+i*.12));
 else ps.forEach((P,j)=>luna(k,P,nom(P),154+j*42,P[2]*2.4+j*300,k+j*2,.15+j*.15));
 [['Puerto Helios','Muelle Ceres'],['Fragua Ámbar','Depósito 7'],['Faro Boreal','Atalaya'],[]][k].forEach((s,j)=>{const P=ps[j+1];nuevo('Estación',s,k,add(P[1],mul([.3,.95,.1],P[2]*[3.6,3.4][j])),0,'#ff9a7a','Junto a '+P[0])});
 nuevo('Asteroides','Cinturón principal',k,[0,1020,0],325,'#c48bff','Incluye rocas ricas');
 (k<3?[[0,1],[1,2],[2,0]]:[]).forEach(([a,b])=>nuevo('Asteroides','Cúmulo '+ps[a][0]+'–'+ps[b][0],k,add(mul(add(ps[a][1],ps[b][1]),.5),[0,900,0]),550,'#c48bff','Agrupación de asteroides'));
});
[[0,1,'Estación Umbral'],[1,2,'Refugio Ciego'],[2,0,'La Última Boya']].forEach(([a,b,n])=>nuevo('Estación',n,-1,[0,9000,0],0,'#ff9a7a','Espacio profundo, entre '+SIS[a]+' y '+SIS[b],mul(add(C[a],C[b]),.5)));
nuevo('Estación','Megaestación Nova',3,[0,0,0],0,'#9fd8ff','');
$('mapaLista').innerHTML=SIS.concat('Espacio profundo').map((s,i)=>{const k=i<4?i:-1,de=t=>O.filter(o=>o.k===k&&o.tipo===t).map(o=>o.n).join(', ');return'<p><strong>'+s+'</strong></p><ul>'+[['Planeta','Planetas'],['Luna','Lunas'],['Estación','Estaciones'],['Asteroides','Asteroides']].filter(([t])=>de(t)).map(([t,x])=>'<li>'+x+': '+de(t)+'</li>').join('')+'</ul>'}).join('');

const cv=$('mapa3d'),x=cv.getContext('2d');let t,d,yaw=.6,pit=.6,sel,W,H,pend=0;
const pedir=()=>{if(!pend)pend=requestAnimationFrame(dibuja)};
function proy(p){const q=add(p,mul(t,-1)),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pit),sp=Math.sin(pit),X=q[0]*cy-q[2]*sy,Z=q[0]*sy+q[2]*cy,Y=q[1]*cp+Z*sp,z=Z*cp-q[1]*sp,D=d*3;if(D+z<D*.15)return null;const f=D/(D+z),s=Math.min(W,H)/2/d*f;return{x:W/2+X*s,y:H/2-Y*s,z,s}}
function circulo(c,r,eje,col,guion,tilt){x.beginPath();let antes=false;for(let i=0;i<=72;i++){const a=i/72*Math.PI*2,u=Math.cos(a)*r,v=Math.sin(a)*r,p=proy(add(c,eje===0?[u,v*(tilt||0),v]:eje===1?[u,v,0]:[0,u,v]));if(p){antes?x.lineTo(p.x,p.y):x.moveTo(p.x,p.y)}antes=!!p}x.strokeStyle=col;x.setLineDash(guion?[6,5]:[]);x.stroke();x.setLineDash([])}
let cajas=[];
function texto(s,px,py,col,f){x.font=(f||'12px')+' system-ui';const w=x.measureText(s).width,b=[px-w/2,py-11,w,14];if(cajas.some(c=>b[0]<c[0]+c[2]&&c[0]<b[0]+b[2]&&b[1]<c[1]+c[3]&&c[1]<b[1]+b[3]))return;cajas.push(b);x.textAlign='center';x.lineWidth=3;x.strokeStyle='#050a12';x.strokeText(s,px,py);x.fillStyle=col;x.fillText(s,px,py)}
// Abismo: polvo y nubes fuera de los 30 km, más densos hacia los 55 km
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),puff=document.createElement('canvas');puff.width=puff.height=64;
{const q=puff.getContext('2d'),g=q.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(160,110,225,.5)');g.addColorStop(.5,'rgba(105,70,170,.22)');g.addColorStop(1,'rgba(60,40,110,0)');q.fillStyle=g;q.fillRect(0,0,64,64)}
let semilla=7,verPolvo=true;const azar=()=>(semilla=semilla*16807%2147483647)/2147483647,polvo=[];
const fuera=p=>C.every(c=>dist(p,c)>30000)&&O.every(o=>o.tipo==='Planeta'?dist(p,o.p)>9000:o.tipo!=='Estación'||dist(p,o.p)>3000);
function sembrar(n,punto,tam){for(let i=0,j=0;i<n&&j<n*20;j++){const p=punto();if(!fuera(p))continue;i++;const a=Math.min(1,.35+(Math.min(...C.map(c=>dist(p,c)))-30000)/25000*.65);polvo.push({p,a,r:tam?tam*(.6+azar()):0})}}
const capa=(c,a,b)=>()=>{const u=azar()*2-1,g=azar()*6.283,q=a+(b-a)*azar(),h=Math.sqrt(1-u*u);return add(c,[h*Math.cos(g)*q,u*q,h*Math.sin(g)*q])};
C.forEach(c=>{sembrar(130,capa(c,34000,70000),11000);sembrar(600,capa(c,30100,70000))});
const caja=()=>[-130000+azar()*480000,-80000+azar()*160000,-360000+azar()*490000];
sembrar(260,caja,30000);sembrar(900,caja);
function nubes(){const huecos=C.map(c=>proy(c)).filter(Boolean);x.fillStyle='#b79ae8';
 for(const m of polvo){const p=proy(m.p);if(!p)continue;const R=Math.min(m.r*p.s,90);if(p.x<-R||p.x>W+R||p.y<-R||p.y>H+R)continue;
  let a=m.a;for(const h of huecos)a*=Math.min(1,Math.max(0,(Math.hypot(p.x-h.x,p.y-h.y)-30000*h.s-R*.5)/(R*.5+6)));
  if(a<=0)continue;x.globalAlpha=a;m.r?x.drawImage(puff,p.x-R,p.y-R,R*2,R*2):x.fillRect(p.x,p.y,1.6,1.6)}
 x.globalAlpha=1}
/* datos en vivo: bases construidas y posición del jugador */
function vivo(){for(let i=O.length-1;i>=0;i--)if(O[i].vivo){if(sel===O[i])sel={clave:O[i].n};O.splice(i,1)}
 let bs=[];try{bs=JSON.parse(localStorage.getItem('islas-bases'))||[]}catch(e){}
 const pon=(tipo,n,k,p,col,extra)=>{const o={tipo,n,k,p,r:0,col,extra,vivo:1};O.push(o);if(sel&&sel.clave===n)sel=o};
 bs.forEach((b,i)=>{let p=b.g,en='en el espacio';if(b.tipo==='suelo'){const P=O.find(o=>o.tipo==='Planeta'&&o.n===b.p);if(!P)return;p=add(P.p,mul(b.u,b.r));en='en '+b.p}
  if(p)pon('Base','Mi base '+(i+1),b.s,p,'#4dffb0','Construida '+en)});
 (window.__companeros||[]).forEach(p=>{let k=0,m=1e18;C.forEach((c,i)=>{const d=Math.hypot(p.p[0]-c[0],p.p[1]-c[1],p.p[2]-c[2]);if(d<m){m=d;k=i}});pon('Tú','👥 '+p.nombre,k,p.p.slice(),'#ffd27a','Compañero de grupo')});
 pon('Tú','Tú',actual,add([ship.position.x,ship.position.y,ship.position.z],C[actual]),'#ffffff','Tu posición ahora')}
function dibuja(){pend=0;vivo();x.clearRect(0,0,W,H);cajas=[];x.lineWidth=1;
 if(verPolvo&&d>15000)nubes();
 C.forEach((c,k)=>{for(const e of[0,1,2]){circulo(c,30000,e,e?'#b36bff44':'#c48bff',!e);if(d>45000)circulo(c,86000,e,e?'#73e4ff22':'#73e4ff99',!e)}
  const a=proy(add(c,[0,0,-30000]));if(a&&d<120000)texto('Abismo (30 km)',a.x,a.y,'#d3a6ff');
  if(d>45000){const l=proy(add(c,[0,0,86000]));if(l)texto('Límite (86 km)',l.x,l.y,'#73e4ff')}});
 if(d>90000)C.forEach((c,k)=>{const b=C[(k+1)%C.length],p=proy(c),q=proy(b),m=proy(mul(add(c,b),.5));if(p&&q&&m){x.strokeStyle='#ffffff22';x.beginPath();x.moveTo(p.x,p.y);x.lineTo(q.x,q.y);x.stroke();texto(km(c,b),m.x,m.y+16,'#8195ad')}});
 if(d<30000)for(const o of orb)circulo(o.c,o.d,0,'#ffffff22',0,o.t);
 const v=O.map(o=>{const p=proy(o.p);o.s=p&&p.x>-60&&p.x<W+60&&p.y>-60&&p.y<H+60?p:null;return o}).filter(o=>o.s).sort((a,b)=>b.s.z-a.s.z);
 for(const o of v){const{x:px,y:py,s}=o.s,r=Math.max(o.r*s,o.tipo==='Planeta'?3:o.tipo==='Sol'?4:2);o.rp=r;x.fillStyle=o.col;x.beginPath();
  if(o.tipo==='Base'){x.fillRect(px-5,py-5,10,10);x.strokeStyle='#fff';x.strokeRect(px-7,py-7,14,14)}
  else if(o.tipo==='Tú'){x.moveTo(px,py-9);x.lineTo(px+7,py+7);x.lineTo(px-7,py+7);x.fill()}
  else if(o.tipo==='Estación'){const m=5;x.moveTo(px,py-m);x.lineTo(px+m,py);x.lineTo(px,py+m);x.lineTo(px-m,py);x.fill()}
  else if(o.tipo==='Asteroides'){for(let i=0;i<18;i++){const a=i*2.4,q=Math.sqrt(i/18)*Math.max(o.r*s,6);x.fillRect(px+Math.cos(a)*q,py+Math.sin(a)*q*.5,2,2)}}
  else{const g=x.createRadialGradient(px-r*.4,py-r*.4,0,px,py,r*1.2);g.addColorStop(0,'#fff');g.addColorStop(.35,o.col);g.addColorStop(1,o.tipo==='Sol'?o.col:'#08111f');x.fillStyle=g;x.arc(px,py,r,0,7);x.fill();
   if(o.aro){x.strokeStyle='#c9b089';x.beginPath();x.ellipse(px,py,r*1.8,r*.5,0,0,7);x.stroke()}}
  if(o===sel){x.strokeStyle='#fff';x.beginPath();x.arc(px,py,Math.max(o.tipo==='Asteroides'?o.r*s:r,7)+4,0,7);x.stroke()}}
 if(d>90000)C.forEach((c,k)=>{const p=proy(add(c,[0,34000,0]));if(p)texto(SIS[k],p.x,p.y,'#fff','700 14px')});
 const tope={'Tú':1e9,Base:1e9,Planeta:90000,'Estación':90000,Asteroides:45000,Luna:12000,Sol:90000};
 for(const tipo of Object.keys(tope))for(const o of v)if(o.tipo===tipo&&(o===sel||d<tope[tipo]||o.k<0))texto(o.n,o.s.x,o.s.y-o.rp-7,o.tipo==='Estación'?'#ffb8a0':o.tipo==='Asteroides'?'#d8b5ff':'#f4f8ff')}
const vista=k=>{sel=null;t=k<0?mul(C.reduce(add),1/3):C[k].slice();d=k<0?210000:36000;$('mapaInfo').textContent='Toca un objeto para ver sus datos; tócalo otra vez para acercarte.';pedir()};
const zoom=f=>{d=Math.min(330000,Math.max(2500,d*f));pedir()};
[['Universo',()=>vista(-1)],...SIS.map((s,k)=>[s.replace('Sistema ',''),()=>vista(k)]),['Polvo',()=>{verPolvo=!verPolvo;pedir()}],['+',()=>zoom(.7)],['−',()=>zoom(1.4)]].forEach(([n,f])=>{const b=document.createElement('button');b.type='button';b.className='key';b.textContent=n;b.onclick=f;$('mapaBarra').append(b)});
const dedos=new Map();let mov=0;
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);dedos.set(e.pointerId,[e.offsetX,e.offsetY]);if(dedos.size===1)mov=0};
cv.onpointermove=e=>{const a=dedos.get(e.pointerId);if(!a)return;const b=[e.offsetX,e.offsetY];if(dedos.size===1){yaw+=(b[0]-a[0])*.008;pit=Math.min(1.55,Math.max(-1.55,pit+(b[1]-a[1])*.008))}else{const o=[...dedos].find(q=>q[0]!==e.pointerId)[1],n=Math.hypot(b[0]-o[0],b[1]-o[1]);if(n)zoom(Math.hypot(a[0]-o[0],a[1]-o[1])/n);mov=99}mov+=Math.hypot(b[0]-a[0],b[1]-a[1]);dedos.set(e.pointerId,b);pedir()};
cv.onpointerup=e=>{dedos.delete(e.pointerId);if(mov>8||dedos.size)return;let m=18,h;for(const o of O)if(o.s){const n=Math.hypot(o.s.x-e.offsetX,o.s.y-e.offsetY)-o.rp;if(n<m){m=n;h=o}}if(!h)return;
 if(h===sel){t=h.p.slice();d=h.tipo==='Planeta'?9000:5000}sel=h;
 $('mapaInfo').textContent=[h.n,h.tipo,h.k<0?'':SIS[h.k]+', a '+km(h.p,C[h.k])+' del centro',h.tipo==='Planeta'||h.tipo==='Luna'?'radio '+Math.round(h.r)+' m':'',h.extra].filter(Boolean).join(' · ');pedir()};
cv.onpointercancel=e=>dedos.delete(e.pointerId);
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?1.15:.87)},{passive:false});
new ResizeObserver(()=>{const k=devicePixelRatio||1;W=cv.clientWidth;H=cv.clientHeight;cv.width=W*k;cv.height=H*k;x.setTransform(k,0,0,k,0,0);pedir()}).observe(cv);
const ir=document.createElement('button');ir.type='button';ir.className='key';ir.textContent='Fijar destino';
ir.onclick=()=>{if(!sel||!sel.p||sel.tipo==='Tú'){$('mapaInfo').textContent='Toca primero una estación, planeta u otro objeto.';return}
 __fijarDestino(sel.n,sel.k,sel.p.slice());$('mapaInfo').textContent='Destino fijado: '+sel.n};
const no=document.createElement('button');no.type='button';no.className='key';no.textContent='Quitar destino';no.onclick=()=>{__quitarDestino();$('mapaInfo').textContent='Sin destino fijado.'};$('mapaBarra').append(no);
$('mapaBarra').append(ir);
vista(actual);let reloj=0;
return{abrir(){vista(actual);reloj=setInterval(pedir,500)},cerrar(){clearInterval(reloj)}};
}
})();
