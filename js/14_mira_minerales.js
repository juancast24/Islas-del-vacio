/* mira de minerales */
(()=>{const d=document.createElement('div');d.style.cssText='position:fixed;width:54px;height:54px;margin:-27px 0 0 -27px;border:2px solid #6effb0;border-radius:50%;pointer-events:none;z-index:2;display:none;box-shadow:0 0 8px #6effb0';
 d.innerHTML=['left:25px;top:-9px;width:2px;height:14px','left:25px;bottom:-9px;width:2px;height:14px','top:25px;left:-9px;height:2px;width:14px','top:25px;right:-9px;height:2px;width:14px'].map(c=>'<i style="position:absolute;background:#6effb0;'+c+'"></i>').join('')+'<span style="position:absolute;top:66px;left:-20px;width:94px;text-align:center;font:700 11px sans-serif;color:#6effb0;text-shadow:0 0 3px #000"></span>';
 document.body.append(d);const v=new THREE.Vector3();
 (function paso(){requestAnimationFrame(paso);let n=null,dist=0;
  if(av.on&&av.esp)n=av.roca;
  else if(av.on){let b=25;for(const q of nodes)if(q.P===av.P&&!q.rock&&q.hp>0){const x=q.w.distanceTo(av.pos);if(x<b){b=x;n=q}}dist=b}
  else if(T.mina&&!land){let b=75;for(const q of nodes)if(q.hp>0){const x=q.w.distanceTo(ship.position)-(q.rock?q.r:0);if(x<b){b=x;n=q}}dist=b}
  if(n&&n.hp>0)v.copy(n.w).project(cam);
  if(!n||!(n.hp>0)||v.z>1||Math.abs(v.x)>1||Math.abs(v.y)>1){d.style.display='none';return}
  d.style.display='block';d.style.left=(v.x+1)*innerWidth/2+'px';d.style.top=(1-v.y)*innerHeight/2+'px';
  d.style.transform=keys.KeyF?'scale('+(1+.12*Math.sin(performance.now()/70))+')':'';
  d.lastChild.textContent=(n.rich?'RARO':'MINERAL')+(dist>0?' · '+Math.round(dist)+' m':'')})()})();
/* Corsario: velas que ondean, timón, brújula y sonidos de galeón */
var timon=null,aguja=null;
(()=>{const U={t:{value:0}};let antes=null,cruje=3,vela=2,campana=0,tiro=0;
function velas(m){if(m.userData.velas)return;m.userData.velas=1;m.traverse(o=>{const x=o.material;if(!x||!/vela/i.test(x.name)||x.userData.v)return;x.userData.v=1;x.side=THREE.DoubleSide;x.onBeforeCompile=s=>{s.uniforms.tv=U.t;s.vertexShader='uniform float tv;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.z+=sin(tv*2.1+position.x*.8+position.y*.55)*.22*smoothstep(0.,1.,abs(fract(position.y*.17)-.5)*2.);')};x.customProgramCacheKey=()=>'velas';x.needsUpdate=true})}
let ult=performance.now();(function paso(n){requestAnimationFrame(paso);const dt=Math.min(.05,(n-ult)/1000||0);ult=n;U.t.value+=dt*(1+Math.abs(speed)/80);
 const mio=nave==='corsario';if(mio&&modelo)velas(modelo);if(!mio){antes=nave;return}
 if(timon){const giro=(keys.KeyA?1:0)-(keys.KeyD?1:0);timon.rotation.z+=(giro*1.4-timon.rotation.z)*Math.min(1,dt*4)}
 if(aguja)aguja.rotation.y=-new THREE.Euler().setFromQuaternion(ship.quaternion,'YXZ').y;
 if(av.on||muted||!snd||!(!window.__son||window.__son('naves')))return;
 if(antes!==nave){antes=nave;campana=2;tiro=0}
 if(campana>0){tiro-=dt;if(tiro<=0){campana--;tiro=.42;tone(880,870,1.3,'sine',.16);tone(1318,1300,.9,'sine',.07)}}
 cruje-=dt;if(cruje<=0){cruje=2.5+Math.random()*4;const f=70+Math.random()*60;tone(f,f*1.6,.35,'sawtooth',.025);tone(f*1.5,f*.9,.5,'triangle',.02,.18)}
 vela-=dt;if(vela<=0){vela=1.6+Math.random()*3;if(Math.abs(speed)>15)burst(900,180,.5,.05+Math.min(.08,Math.abs(speed)/2500),'bandpass')}})(ult)})();
