/* parabrisas y sombra del sol */
(()=>{const T=THREE,SOL_K={value:1},dir=new T.Vector3(),d=new T.Vector3();
/* cuánto sol llega a un punto: 0 en el lado oscuro de un planeta */
function luz(p){let k=1;dir.copy(sun.position).sub(sun.target.position).normalize();
 for(const P of defs){const s=P.sunDir||dir;d.copy(p).sub(P.pos);const b=d.dot(s);if(b>=P.r*.15)continue;
  const h=Math.sqrt(Math.max(0,d.lengthSq()-b*b)),x=clamp((h-P.r*.96)/(P.r*.1),0,1),sombra=x*x*(3-2*x);
  k=Math.min(k,sombra+(1-sombra)*clamp(b/(P.r*.15),0,1))}return k}
const BUSCA='getDirectionalDirectLightIrradiance( directionalLight, geometry, directLight );';
function parchar(o){for(const m of[].concat(o.material||[])){if(m.userData.sol||!(m.isMeshStandardMaterial||m.isMeshPhongMaterial))continue;m.userData.sol=1;
 const antes=m.onBeforeCompile,clave='sol|'+antes.toString();
 m.onBeforeCompile=(sh,ren)=>{antes.call(m,sh,ren);sh.uniforms.solK=SOL_K;
  sh.fragmentShader='uniform float solK;\n'+sh.fragmentShader.replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace(BUSCA,BUSCA+'directLight.color*=solK;'))};
 m.customProgramCacheKey=()=>clave;m.needsUpdate=true}}
setInterval(()=>{ship.traverse(parchar);S.traverse(o=>{if(o.layers.mask===2)parchar(o)});
 /* domos de las bases */
 const D=window.__domos;if(!D)return;const l=((window.__bases||{}).lista||[]).filter(b=>b.G&&b.G.visible);
 D.forEach((v,i)=>{const b=l[i];if(!b)return v.set(0,0,0,0);const c=b.G.localToWorld(new T.Vector3(b.d.tipo==='suelo'?0:-10,1.5,0));v.set(c.x,c.y,c.z,6.2)})},300);
(function paso(){requestAnimationFrame(paso);SOL_K.value+=(luz(ship.position)-SOL_K.value)*.08})();
/* parabrisas: se dibuja entre el mundo y la cabina, así el marco tapa las gotas */
const c=document.createElement('canvas'),x=c.getContext('2d'),esc=new T.Scene(),ojo=new T.OrthographicCamera(-1,1,1,-1,0,1);
let tex,gotas=[],resto=[0,0,0],ult=performance.now();
const malla=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false}));esc.add(malla);
function medir(){c.width=Math.ceil(innerWidth*.6);c.height=Math.ceil(innerHeight*.6);if(tex)tex.dispose();tex=new T.CanvasTexture(c);tex.minFilter=T.LinearFilter;tex.generateMipmaps=false;tex.encoding=T.sRGBEncoding;malla.material.map=tex;malla.material.needsUpdate=true;gotas=[]}
const bola=(a,b,r,col)=>{x.fillStyle=col;x.beginPath();x.arc(a,b,r,0,7);x.fill()};
window.__parabrisas=()=>{if(c.width!==Math.ceil(innerWidth*.6)||c.height!==Math.ceil(innerHeight*.6))medir();
 const ahora=performance.now(),dt=Math.min(.05,(ahora-ult)/1000);if(ahora-ult>500)gotas=[];ult=ahora;
 const W=c.width,H=c.height,u=Math.min(W,H)/400,C=window.__estadoClima||{},cerca=C.cerca||0,v=Math.abs(speed);
 const bajo=(window.__domos||[]).some(q=>q.w&&Math.hypot(cam.position.x-q.x,cam.position.y-q.y,cam.position.z-q.z)<q.w);
 [(C.lluvia||0)*(25+v*.25),(C.nieve||0)*(14+v*.15),(C.arena||0)*(50+v*.4)].forEach((n,t)=>{resto[t]+=bajo?0:n*cerca*dt;
  for(;resto[t]>=1;resto[t]--)if(gotas.length<170)gotas.push({t,x:Math.random()*W,y:Math.random()*H,r:(t===2?.8+Math.random()*2.2:2+Math.random()*(t?3:4.5))*u,e:0,m:t===2?.7+Math.random():1.6+Math.random()*2})});
 x.clearRect(0,0,W,H);
 if((C.arena||0)*cerca>.05&&!bajo){x.fillStyle='rgba(166,112,62,'+C.arena*cerca*.13+')';x.fillRect(0,0,W,H)}
 gotas=gotas.filter(g=>(g.e+=dt)<g.m&&g.x>-20&&g.x<W+20&&g.y>-20&&g.y<H+20);
 for(const g of gotas){const a=Math.min(1,(g.m-g.e)*1.5),dx=g.x-W/2,dy=g.y-H*.55,n=Math.hypot(dx,dy)||1,emp=Math.min(1,v/220)*(g.t===1?.5:1)*220*u;
  const vx=dx/n*emp,vy=dy/n*emp+(g.t===0?28*u*g.r/(4*u):g.t===1?6*u:0);if(g.e>.15){g.x+=vx*dt;g.y+=vy*dt}
  if(g.e<.16){x.strokeStyle=g.t===2?'rgba(225,180,130,.8)':'rgba(220,238,255,.8)';x.lineWidth=u;x.beginPath();x.arc(g.x,g.y,g.r*(1+g.e*12),0,7);x.stroke()}
  if(g.t===0){x.strokeStyle='rgba(185,215,255,'+.28*a+')';x.lineWidth=g.r*.8;x.lineCap='round';x.beginPath();x.moveTo(g.x,g.y);x.lineTo(g.x-vx*.09,g.y-vy*.25);x.stroke();
   bola(g.x,g.y,g.r,'rgba(150,195,245,'+.35*a+')');bola(g.x-g.r*.3,g.y-g.r*.35,g.r*.3,'rgba(255,255,255,'+.85*a+')')}
  else if(g.t===1){bola(g.x,g.y,g.r*(1+g.e*.3),'rgba(245,249,255,'+.55*a+')')}else bola(g.x,g.y,g.r,'rgba(190,140,90,'+.8*a+')')}
 /* destello del sol, solo si no está detrás del planeta */
 const k=SOL_K.value;if(k>.05){dir.copy(sun.position).sub(sun.target.position).normalize();d.copy(cam.position).addScaledVector(dir,500).project(cam);
  if(d.z<1&&Math.abs(d.x)<1.3&&Math.abs(d.y)<1.3){const a=(d.x+1)*W/2,b=(1-d.y)*H/2,R_=Math.max(W,H)*.55,g=x.createRadialGradient(a,b,0,a,b,R_),f=k*(1-.7*(C.lluvia||0)*cerca);
   g.addColorStop(0,'rgba(255,244,214,'+.55*f+')');g.addColorStop(.2,'rgba(255,224,160,'+.18*f+')');g.addColorStop(1,'rgba(255,210,140,0)');x.fillStyle=g;x.fillRect(0,0,W,H)}}
 window.__vidrio&&__vidrio(x,W,H,u,C,v,cerca,dt);tex.needsUpdate=true;R.render(esc,ojo)};
})();
