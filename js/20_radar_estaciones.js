/* entrega 5: radar con relieve y zoom; estaciones lejos, sólidas e iluminadas */
(()=>{
/* radar */
const ZOOM=[.25,.5,1,2,4];let iz=2;window.RZ=1;
const caja=document.createElement('div');caja.style.cssText='position:fixed;z-index:22;display:flex;gap:4px';document.body.append(caja);
for(const[t,d]of[['−',-1],['+',1]]){const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-label',d>0?'Acercar radar':'Alejar radar');b.style.cssText='width:36px;height:30px;border-radius:8px;border:1px solid #7fc8ff;background:#14243ce6;color:#fff;font:18px system-ui';
 b.onclick=e=>{e.stopPropagation();iz=Math.max(0,Math.min(4,iz+d));window.RZ=ZOOM[iz];say('Radar ×'+ZOOM[iz]);b.blur()};caja.append(b)}
const suelo=document.createElement('canvas');suelo.width=suelo.height=36;const sx=suelo.getContext('2d');let hecho=0,clave='';
window.__relieve=(ctx,P,O,Rt,F,C,R0)=>{const rango=900/window.RZ,k=P.name+window.RZ,t=performance.now();
 if(t-hecho>600||k!==clave){hecho=t;clave=k;const base=O.clone().sub(P.pos),N=36;
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const d=base.clone().addScaledVector(Rt,((i+.5)/N*2-1)*rango).addScaledVector(F,(1-(j+.5)/N*2)*rango).normalize(),h=surface(P,d)-P.r;let c;
   if(P.haz==='lava'&&h<2)c='#d9481c';else if(P.haz!=='lava'&&hayAgua(P,d))c='#1d5f9e';else{const l=Math.max(18,Math.min(72,30+h*.5));c='hsl('+(h>40?30:105)+','+(h>40?14:28)+'%,'+l+'%)'}
   sx.fillStyle=c;sx.fillRect(i,j,1,1)}}
 ctx.save();ctx.beginPath();ctx.arc(C,C,R0,0,7);ctx.clip();ctx.globalAlpha=.8;ctx.drawImage(suelo,C-R0,C-R0,R0*2,R0*2);ctx.restore()};
setInterval(()=>{const m=document.getElementById('map');if(document.getElementById('lobby')){caja.style.display='none';return}
 if(av.on&&!muerto)drawMap(av.esp?near():av.P,av.esp?1e9:0);
 const r=m.getBoundingClientRect(),ver=r.width&&m.style.visibility!=='hidden';caja.style.display=ver?'flex':'none';caja.style.left=Math.max(4,r.right-76)+'px';caja.style.top=Math.min(innerHeight-34,r.bottom+2)+'px'},300);
/* estaciones */
window.__estaciones=()=>{const l=[];if(extras[actual])for(const e of extras[actual].est)l.push(e.G.position);for(const t of SITIOS)if(t.G.visible)l.push(t.G.position);return l};
const vistas=new WeakSet(),DIR=new THREE.Vector3(.3,.95,.1);
function alumbrar(e){if(vistas.has(e))return;vistas.add(e);e.G.traverse(o=>{if(o.isMesh)for(const m of[].concat(o.material))if(m.emissive&&m.emissive.getHex()===0&&m.color){m.emissive.copy(m.color).multiplyScalar(.35)}})}
/* casco sólido: muelle, columna y anillo */
function chocar(c){const p=ship.position,x=p.x-c.x,y=p.y-c.y,z=p.z-c.z,h=Math.hypot(x,z)||.01,m=Math.min(hullB,12)+1;let n=null,q=0;
 if(h<100+m&&y<0&&y>-10-m){n=[0,-1,0];q=y+10+m}
 else if(h<32+m&&y<=-10&&y>-185){n=[x/h,0,z/h];q=32+m-h}
 else{const a=h-190,b=y+70,d=Math.hypot(a,b)||.01;if(d<13+m){n=[x/h*a/d,b/d,z/h*a/d];q=13+m-d}}
 if(n){p.x+=n[0]*q;p.y+=n[1]*q;p.z+=n[2]*q;speed*=.6;vy=0}}
(function paso(){requestAnimationFrame(paso);const E=extras[actual];
 if(E)E.est.forEach((e,i)=>{if(e.propia)return;const P=defs[i+1];e.G.position.copy(P.pos).addScaledVector(DIR,P.r*[3.6,3.4][i]);alumbrar(e)});
 for(const t of SITIOS)if(t.G.visible)alumbrar(t.e);
 if(av.on||muerto||(land&&land.body))return;
 for(const c of __estaciones()){if(window.__megaPos===c)continue;if(ship.position.distanceTo(c)>260)continue;shake=0;if(!land)chocar(c)}})();
})();
