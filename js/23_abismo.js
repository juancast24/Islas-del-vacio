/* entrega 8: espacio oscuro, polvo, escombros y abismo */
(()=>{
const V3=THREE.Vector3,L=2400,azar=()=>new V3(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(L);
const lienzo=document.createElement('canvas');lienzo.width=lienzo.height=128;const x=lienzo.getContext('2d'),g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(120,110,160,.5)');g.addColorStop(1,'rgba(60,50,90,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
const tex=new THREE.CanvasTexture(lienzo),cosas=[],meter=o=>{o.position.copy(ship.position).add(azar());S.add(o);cosas.push(o);return o};
for(let i=0;i<14;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthWrite:false,opacity:.35,fog:false}));s.scale.setScalar(250+Math.random()*450);meter(s)}
const roca=new THREE.MeshStandardMaterial({color:0x2a2730,roughness:1,flatShading:true}),geo=new THREE.DodecahedronGeometry(1);
for(let i=0;i<40;i++){const o=meter(new THREE.Mesh(geo,roca));o.scale.set(2+Math.random()*7,1+Math.random()*4,2+Math.random()*6);o.rotation.set(Math.random()*6,Math.random()*6,0);o.userData.r=(o.scale.x+o.scale.z)/2}
const pts=[];for(let i=0;i<900;i++){const p=azar().multiplyScalar(.3);pts.push(p.x,p.y,p.z)}
const polvo=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(pts,3)),new THREE.PointsMaterial({color:0x8a8fb0,size:1.2,transparent:true,opacity:.6,depthWrite:false}));polvo.frustumCulled=false;S.add(polvo);
const sombra=document.createElement('div');sombra.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:1;background:radial-gradient(circle,transparent 25%,#000 85%);opacity:0;transition:opacity 2s';document.body.append(sombra);
const aviso=document.createElement('div');aviso.style.cssText='position:fixed;left:50%;top:176px;transform:translateX(-50%);z-index:21;color:#ffd27a;font:700 13px system-ui;text-shadow:0 0 4px #000;pointer-events:none;white-space:nowrap';document.body.append(aviso);
let dentroT=0,antes=performance.now(),golpe=0;
(function paso(){requestAnimationFrame(paso);const now=performance.now(),dt=Math.min((now-antes)/1000,.05);antes=now;
 const p=ship.position,libre=!defs.some(P=>p.distanceTo(P.pos)<P.r*2.5),
 abismo=libre&&Math.min(...[...CENTROS,...(window.__refugios||[])].map(c=>c.distanceTo(p.clone().add(CENTROS[actual]))))>30000&&!muerto&&!av.on&&!land&&defs.every(P=>p.distanceTo(P.pos)>9000)&&!(window.__estaciones?__estaciones():[]).some(c=>c.distanceTo(p)<3000);
 window.__abismo=abismo;golpe-=dt;
 for(const o of cosas){o.visible=libre&&(o.isSprite||abismo);const d=o.position.clone().sub(p);
  for(const k of['x','y','z'])if(Math.abs(d[k])>L/2)o.position[k]-=Math.sign(d[k])*L;
  if(o.visible&&!o.isSprite&&golpe<=0&&!av.on&&o.position.distanceTo(p)<o.userData.r+Math.min(hullB,8)){golpe=1.5;hull-=12*T.dmg;speed*=.4;shake=.8;say('¡Choque con escombros!')}}
 polvo.visible=libre;polvo.position.set(Math.round(p.x/300)*300,Math.round(p.y/300)*300,Math.round(p.z/300)*300);
 dentroT=abismo?dentroT+dt:0;sombra.style.opacity=abismo?.85:0;
 const protegido=window.__mej&&__mej('rad');if(dentroT>45&&!protegido)hull-=1.5*dt;
 aviso.textContent=abismo&&dentroT>45&&!protegido?'☠ Radiación del abismo: sal ya':''})();
})();
