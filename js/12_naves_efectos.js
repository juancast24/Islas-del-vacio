/* === Naves: calor, luces, daño, cabina, reentrada y polvo === */
(()=>{const T3=THREE,Y=V(0,1,0),U={t:{value:0},k:{value:0},f:{value:0}};
const punto=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.35,'#fff9');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64);return new T3.CanvasTexture(c)})();
const quemado=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');for(let i=0;i<90;i++){const a=Math.random()*6.3,d=Math.random()**2*46;x.fillStyle=`rgba(12,9,8,${.35+Math.random()*.45})`;x.beginPath();x.arc(64+Math.cos(a)*d,64+Math.sin(a)*d,3+Math.random()*14,0,7);x.fill()}
 x.strokeStyle='#ff8a30';x.lineWidth=2;for(let i=0;i<5;i++){x.beginPath();x.moveTo(64,64);x.lineTo(64+(Math.random()-.5)*60,64+(Math.random()-.5)*60);x.stroke()}return new T3.CanvasTexture(c)})();
const spr=(color,add)=>new T3.Sprite(new T3.SpriteMaterial({map:punto,color,transparent:true,depthWrite:false,blending:add?T3.AdditiveBlending:T3.NormalBlending}));
/* medidas del modelo en coordenadas de la nave */
let visto=null,caja=new T3.Box3();const luces=new T3.Group(),marcas=new T3.Group();marcas.visible=false;/* daño visual desactivado por ahora */ship.add(luces,marcas);
const L=[[0xff2020,0],[0x20ff60,0],[0xffffff,1],[0xff3010,2]].map(([c,m])=>{const s=spr(c,true);s.userData.m=m;s.renderOrder=9;luces.add(s);return s});
function medir(){ship.updateMatrixWorld(true);const inv=ship.matrixWorld.clone().invert(),b=new T3.Box3();caja.makeEmpty();
 modelo.traverse(o=>{if(!o.isMesh)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();b.copy(o.geometry.boundingBox).applyMatrix4(new T3.Matrix4().multiplyMatrices(inv,o.matrixWorld));caja.union(b)});
 const t=caja.getSize(V()),c=caja.getCenter(V()),e=clamp(t.length()*.05,.35,3);
 const ext=[null,null,null,null],nota=[p=>p.x-.12*Math.abs(p.z-c.z),p=>-p.x-.12*Math.abs(p.z-c.z),p=>-p.z-.3*Math.abs(p.x),p=>p.y-.3*Math.abs(p.x)],mejor=[-1e9,-1e9,-1e9,-1e9],p=V(),M=new T3.Matrix4();
 modelo.traverse(o=>{if(!o.isMesh||!o.visible||o.material.transparent)return;M.multiplyMatrices(inv,o.matrixWorld);const a=o.geometry.attributes.position;
  for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(M);for(let k=0;k<4;k++){const n=nota[k](p);if(n>mejor[k]){mejor[k]=n;ext[k]=p.clone()}}}});
 ext.forEach((q,i)=>{L[i].visible=!!q;if(q)L[i].position.copy(q);const e=clamp(t.length()*.075,.6,2.8);L[i].scale.setScalar(e);if(q)L[i].position.addScaledVector([V(1,0,0),V(-1,0,0),V(0,0,-1),V(0,1,0)][i],e*.3)});
 /* puntos del casco donde aparecerán los daños */
 marcas.clear();const ray=new T3.Raycaster();ray.camera=cam;
 for(let i=0;i<0;i++){const d=V(Math.random()-.5,Math.random()*.7-.15,Math.random()-.5).normalize(),o=c.clone().addScaledVector(d,t.length()),w=ship.localToWorld(o.clone());
  ray.set(w,ship.localToWorld(c.clone().add(V((Math.random()-.5)*t.x*.6,0,(Math.random()-.5)*t.z*.7))).sub(w).normalize());const h=ray.intersectObject(modelo,true).find(h=>h.object.isMesh&&h.face);if(!h)continue;
  const n=h.face.normal.clone().transformDirection(h.object.matrixWorld),m=new T3.Mesh(new T3.PlaneGeometry(1,1),new T3.MeshBasicMaterial({map:quemado,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,side:T3.DoubleSide}));
  const p=ship.worldToLocal(h.point.clone().addScaledVector(n,.04));n.applyQuaternion(ship.quaternion.clone().invert());m.position.copy(p);m.quaternion.setFromUnitVectors(V(0,0,1),n);m.rotateZ(Math.random()*6);m.scale.setScalar(clamp(t.length()*.14,.6,6)*(.7+Math.random()*.7));m.visible=false;marcas.add(m)}}
/* humo y polvo */
const humos=Array.from({length:110},()=>{const s=spr(0x888888,false);s.visible=false;s.userData={v:V(),t:0,d:1,e:1};S.add(s);return s});let sig=0;
function soplo(p,v,color,dura,tam,alfa){const s=humos[sig++%humos.length],u=s.userData;s.position.copy(p);s.material.color.copy(color);u.v.copy(v);u.t=u.d=dura;u.e=tam;u.a=alfa;s.visible=true}
/* envoltura de fuego de reentrada */
const fuego=new T3.Mesh(new T3.SphereGeometry(1,32,24),new T3.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T3.AdditiveBlending,side:T3.DoubleSide,
 vertexShader:'uniform float t,f;varying vec3 p,n,v;void main(){p=position;vec3 q=position;float cola=max(0.,-q.z);q.z-=cola*cola*(1.6+.7*sin(t*23.+q.x*9.+q.y*7.))*f;vec4 m=modelViewMatrix*vec4(q,1.);n=normalMatrix*normal;v=-m.xyz;gl_Position=projectionMatrix*m;}',
 fragmentShader:'uniform float t,f;varying vec3 p,n,v;void main(){float r=sin(p.x*13.+t*9.)*sin(p.y*11.-t*7.)*sin(p.z*8.+t*31.);float borde=1.-abs(dot(normalize(n),normalize(v)));float frente=smoothstep(.15,1.,p.z);float a=(frente*.9+borde*.7+max(0.,r)*1.3*(1.-p.z))*f*.8*smoothstep(-1.,-.2,p.z+.3*r);gl_FragColor=vec4(mix(vec3(1.,.16,.0),vec3(1.,.72,.2),frente*frente),a);}'}));
fuego.visible=false;fuego.renderOrder=9;S.add(fuego);
/* distorsión de calor: copia la imagen y la deforma tras cada tobera */
const calor=new T3.Scene(),res=new T3.Vector2();let tex=null;
const mc=new T3.ShaderMaterial({uniforms:{t:U.t,k:U.k,r:{value:res},img:{value:null}},transparent:true,depthWrite:false,side:T3.DoubleSide,
 vertexShader:'varying vec3 p;varying float h;void main(){p=position;h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float t,k;uniform vec2 r;uniform sampler2D img;varying vec3 p;varying float h;void main(){vec2 uv=gl_FragCoord.xy/r;vec2 o=vec2(sin(p.z*9.+t*31.+p.x*17.),cos(p.z*7.-t*27.+p.y*19.))*.0022*k;float cola=smoothstep(.35,.85,h)*(1.-smoothstep(.9,1.,h));gl_FragColor=vec4(texture2D(img,uv+o).rgb,.45*k*cola);}'});
const plumas=flames.map(f=>{const m=new T3.Mesh(f.geometry,mc);m.matrixAutoUpdate=false;m.frustumCulled=false;calor.add(m);return m});
const ocultos=[];
window.__calor=()=>{for(const o of ocultos)o.visible=true;ocultos.length=0;if(U.k.value<.05||cabina||!ship.visible)return;const w=R.domElement.width,h=R.domElement.height;
 if(!tex||res.x!==w||res.y!==h){tex&&tex.dispose();res.set(w,h);tex=new T3.DataTexture(null,w,h,T3.RGBFormat);tex.minFilter=tex.magFilter=T3.LinearFilter;mc.uniforms.img.value=tex}
 const esc=new T3.Matrix4().makeScale(1.25,1.25,1.35);plumas.forEach((m,i)=>{const f=flames[i];m.visible=f.visible;m.matrix.multiplyMatrices(f.matrixWorld,esc);m.matrixWorldNeedsUpdate=true});
 R.copyFramebufferToTexture(new T3.Vector2(),tex);R.autoClear=false;R.render(calor,cam);R.autoClear=true};
/* cabina en primera persona */
let cabina=false;const marco=document.createElement('div');marco.style.cssText='position:fixed;inset:0;z-index:0;pointer-events:none;display:none';
marco.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%"><path fill="#0b1118" d="M0 0H100V7Q75 2 50 2T0 7ZM0 0L13 0 3 62 0 70ZM100 0L87 0 97 62 100 70ZM0 100V74L24 70 33 77H67L76 70 100 74V100Z"/><path stroke="#5fd8ff" stroke-width=".35" fill="none" vector-effect="non-scaling-stroke" d="M0 74L24 70 33 77H67L76 70 100 74M13 0L3 62M87 0L97 62"/><path stroke="#5fd8ff88" stroke-width=".25" fill="none" d="M46 50h3M51 50h3M50 45v3M50 52v3"/></svg><div style="position:absolute;left:50%;bottom:6%;transform:translateX(-50%);color:#8fe6ff;font:700 13px monospace;white-space:nowrap;text-align:center"></div>';
document.body.prepend(marco);const datos=marco.lastChild;marco.querySelector('svg').style.display='none';
const bot=document.createElement('button');bot.textContent='Cabina';(document.getElementById('arriba')||document.body).append(bot);
function alternaCabina(){if(av.on)return say('Sube a una nave para ver su cabina.');cabina=!cabina;if(cabina)freeCam=false;say(cabina?'Vista de cabina.':'Vista exterior.')}
bot.onclick=alternaCabina;addEventListener('keydown',e=>{if(e.code==='KeyB'&&!e.repeat&&!av.on)alternaCabina()});
/* cabina física: construida dentro de cada nave, detrás de su propio parabrisas */
/* caja del vidrio [medio ancho, y abajo, y arriba, z atrás, z delante] en unidades del modelo */
const VIDRIO={abejita:[.63,0,.73,-.24,1.65],crab:[1.05,-.05,1.25,1.9,4.35],manta:[.95,.12,1.17,.3,5.3],tejon:[1.07,.1,1.6,2.6,6.3],colibri:[.6,.22,1.21,.6,5.4],mamut:[1.25,.95,2.52,3.5,6.15],
 juggernaut:[1.6,3.6,5.7,-8.4,-4.5],bote:[.68,-.55,.68,.3,1.34],crucero:[3.6,12.6,16.4,-27,-20.3]};
const TONO={abejita:0xe8a400,crab:0xc0261c,juggernaut:0x8c1a14,manta:0x2f86c0,tejon:0x6a8a2a,colibri:0x2860d0,mamut:0xd9a01f,bote:0xd97a1f,crucero:0x8fa0b8,corsario:0x8a6a2a};
let cabN=null,mandos=[],cabModelo=null,ocultosVidrio=[],lados=[];const ojoN=V(),FUERA=V();
const std3=(c,x={})=>new T3.MeshStandardMaterial({color:new T3.Color(c).convertSRGBToLinear(),roughness:.65,metalness:.25,...x});
function armar(){if(cabN)ship.remove(cabN);cabN=new T3.Group();ship.add(cabN);cabModelo=modelo;
 if(blPiloto){ojoN.copy(blPiloto).add(V(0,.92,.08));mandos=[];timon=null;lados=[];ocultosVidrio=[];pantallas=[holo(),holo()];relojHolo=0;S.traverse(o=>{if(o.isLight)o.layers.enable(1)});cabN.traverse(o=>o.layers.set(1));
  if(nave==='corsario'&&modelo){ship.updateMatrixWorld(true);const ray=new T3.Raycaster(),base=ojoN.clone(),libre=p=>[-.45,-.2,0,.2,.45].every(a=>{ray.set(ship.localToWorld(p.clone()),V(Math.sin(a),0,Math.cos(a)).applyQuaternion(ship.quaternion));ray.far=14;return !ray.intersectObject(modelo,true).some(h=>h.object.visible&&!h.object.material.transparent)});
   busca:for(let z=0;z<=34;z+=2)for(let y=0;y<=6;y+=1.5){const p=base.clone().add(V(0,y,z));if(libre(p)){ojoN.copy(p);break busca}}}
  return}
 const e=T.hacer?1:.6*T.esc,[w0,y0,y1,z0,z1]=VIDRIO[nave]||VIDRIO.crab,W=w0*e,A=(y1-y0)*e,L=(z1-z0)*e,k=clamp(W/.5,.55,1);
 ojoN.set(0,(y0+(y1-y0)*({bote:.62,juggernaut:.72,crucero:.74,crab:.77}[nave]||.8))*e,(z0+(z1-z0)*({crucero:.86,juggernaut:.96,bote:.28,crab:.46,mamut:.45}[nave]||.4))*e);
 if(nave==='corsario'&&window.__cubierta)ojoN.copy(window.__cubierta).add(V(0,1.47,.08));
 if(nave==='crucero'){ship.updateMatrixWorld(true);const caja=new T3.Box3(),inv=ship.matrixWorld.clone().invert(),ray=new T3.Raycaster();modelo.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingBox();caja.union(o.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)))}});
  const proa=V(0,3,caja.max.z*.93);for(;ojoN.y<34;ojoN.y+=1){const a=ship.localToWorld(ojoN.clone().add(V(0,0,1.8))),d=ship.localToWorld(proa.clone()).sub(a);ray.set(a,d.clone().normalize());ray.far=d.length()*.97;if(!ray.intersectObject(modelo,true).length)break}}
 mandos=[];timon=null;if(nave==='corsario'){
  ojoN.set(0,5.3*e,11.4*e);const O=ojoN,pz=(g,m,x,y,z,p=cabN)=>{const o=new T3.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o},cj=(w,h,d,m,x,y,z,p)=>pz(new T3.BoxGeometry(w,h,d),m,x,y,z,p),
   madera=std3(0x4a2c17,{metalness:.05,roughness:.8}),oscura=std3(0x24150c,{metalness:.05}),laton=std3(0xc79a45,{metalness:.85,roughness:.3}),fuego=new T3.MeshBasicMaterial({color:0xffc056}),cian=new T3.MeshBasicMaterial({color:0x5fe8ff});
  timon=new T3.Group();timon.position.set(O.x,O.y-.72,O.z+.95);cabN.add(timon);pz(new T3.TorusGeometry(.4,.04,10,40),madera,0,0,0,timon);pz(new T3.TorusGeometry(.13,.025,8,24),laton,0,0,0,timon);
  for(let i=0;i<8;i++){const g=new T3.Group();g.rotation.z=i*Math.PI/4;timon.add(g);pz(new T3.CylinderGeometry(.018,.026,.52,8),madera,0,.26,0,g);pz(new T3.SphereGeometry(.035,10,8),laton,0,.54,0,g)}
  cj(.14,.6,.14,oscura,O.x,O.y-1.1,O.z+1.03);cj(3.2,.08,2.4,oscura,O.x,O.y-1.45,O.z+.3);
  for(const l of[-1,1]){cj(.13,2.3,.13,madera,l*1.45,O.y-.3,O.z+1.3);cj(.1,.1,2,madera,l*1.45,O.y-.82,O.z+.4);for(let i=0;i<4;i++)cj(.06,.55,.06,oscura,l*1.45,O.y-1.12,O.z-.4+i*.45);
   const f=O.clone().add(V(l*1.22,.2,1.2));cj(.2,.04,.2,laton,f.x,f.y+.16,f.z);cj(.18,.04,.18,laton,f.x,f.y-.14,f.z);pz(new T3.CylinderGeometry(.065,.065,.24,8),fuego,f.x,f.y,f.z);cj(.02,.5,.02,oscura,f.x,f.y+.43,f.z)}
  cj(3.05,.14,.14,madera,0,O.y+.82,O.z+1.3);cj(.7,.2,.03,oscura,0,O.y+.68,O.z+1.24);cj(.42,.05,.035,laton,0,O.y+.68,O.z+1.22);
  pz(new T3.CylinderGeometry(.13,.16,.55,16),madera,.72,O.y-1.1,O.z+.9);pz(new T3.CylinderGeometry(.14,.14,.05,24),laton,.72,O.y-.8,O.z+.9);pz(new T3.CylinderGeometry(.115,.115,.012,24),oscura,.72,O.y-.77,O.z+.9);
  aguja=cj(.025,.01,.19,cian,.72,O.y-.755,O.z+.9);
  const cat=pz(new T3.CylinderGeometry(.045,.075,.6,14),laton,-.75,O.y-.68,O.z+.95);cat.rotation.set(1.35,0,.25);cj(.05,.5,.05,oscura,-.75,O.y-1.0,O.z+.95);
  lados=[];pantallas=[holo(),holo()];relojHolo=0;ocultosVidrio=[];S.traverse(o=>{if(o.isLight)o.layers.enable(1)});cabN.traverse(o=>o.layers.set(1));return}
 if(nave==='bote'){
  const O=ojoN,pieza=(g,m,x,y,z,padre=cabN)=>{const o=new T3.Mesh(g,m);o.position.set(x,y,z);padre.add(o);return o},tubo=(p,q,r,m,padre)=>{const d=q.clone().sub(p),o=pieza(new T3.CylinderGeometry(r,r,d.length(),10),m,0,0,0,padre);o.position.copy(p).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())};
  const oscuro=std3(0x1b2430),metal=std3(0x9aa4b0,{metalness:.7,roughness:.35}),manga=std3(0xf2f4f7,{metalness:0}),guante=std3(0x6fb7c9,{metalness:0});
  for(const l of[-1,1]){const g=new T3.Group();g.position.set(l*.17*k,O.y-.47*k,O.z+.46*k);cabN.add(g);mandos.push(g);const punta=V(0,.15*k,-.05*k);
   tubo(V(),punta,.018*k,metal,g);pieza(new T3.SphereGeometry(.048*k,14,10),guante,punta.x,punta.y,punta.z,g);
   tubo(V(l*.05*k,-.03*k,-.36*k),punta.clone().add(V(0,-.01*k,-.035*k)),.038*k,manga,g)}
  lados=[];pantallas=[holo(),holo()];relojHolo=0;
  ocultosVidrio=[];legs.traverse(o=>{if(o.isMesh&&o.geometry.type==='SphereGeometry'&&o.material.transparent)ocultosVidrio.push(o)});
  S.traverse(o=>{if(o.isLight)o.layers.enable(1)});cabN.traverse(o=>o.layers.set(1));return}
 const m1=std3(0x343c49),m2=std3(0x121821),m3=std3(TONO[nave]||0xd97a1f),mA=std3(0x2b2f36),luz=c=>new T3.MeshBasicMaterial({color:c}),Ls=[luz(0x2f9fc8),luz(0xc88a20),luz(0xc83a30)];
 const O=ojoN,caja3=(sx,sy,sz,m,x,y,z,rx=0)=>{const o=new T3.Mesh(new T3.BoxGeometry(sx,sy,sz),m);o.position.set(x,O.y+y,O.z+z);o.rotation.x=rx;cabN.add(o);return o};
 const barra=(a,b,g,m=m1)=>{const d=b.clone().sub(a),o=new T3.Mesh(new T3.CylinderGeometry(g,g,d.length(),6),m);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());cabN.add(o)};
 const a=Math.max(.3*k,W*.92),delante=Math.min(Math.max(.55*k,z1*e-O.z),nave==='crucero'?1.6:1.2);
 caja3(a*2,.04,delante+.5,m2,0,-.66*k,(delante-.5)/2);caja3(a*2,.66*k,.05,m1,0,-.33*k,-.46*k);
 for(const x of nave==='crucero'?[-1.5,0,1.5]:nave==='juggernaut'?[-.6,0,.6]:[0]){caja3(.4*k,.08*k,.36*k,mA,x,-.45*k,-.15*k);caja3(.4*k,.5*k,.08*k,mA,x,-.2*k,-.36*k);caja3(.22*k,.12*k,.07*k,m3,x,.1*k,-.38*k)}
 caja3(a*1.8,.07*k,.24*k,m1,0,-.34*k,.56*k,-.35);caja3(a*1.8,.34*k,.05,m2,0,-.52*k,.68*k);caja3(a*1.8,.02*k,.025*k,m3,0,-.305*k,.45*k);
 lados=[];for(let i=0;i<12;i++)lados.push(caja3(.03*k,.012,.03*k,Ls[i%3],-a*.6+i*a*.11,-.29*k,.53*k,-.35));
 for(const l of[-1,1]){caja3(.05,.4*k,delante+.5,m1,l*a,-.46*k,(delante-.5)/2);caja3(.1*k,.05*k,delante,m3,l*(a-.05*k),-.25*k,delante/2-.1);
  const g=new T3.Mesh(new T3.SphereGeometry(.045*k,12,8),m2);g.position.set(l*.15*k,O.y-.26*k,O.z+.36*k);cabN.add(g);barra(V(l*.19*k,O.y-.42*k,O.z+.08*k),g.position.clone(),.035*k,std3(0xd8dade))}
 /* marco del parabrisas: las aristas del vidrio real de la nave */
 ocultosVidrio=[];ship.updateMatrixWorld(true);const inv=ship.matrixWorld.clone().invert();
 modelo.traverse(o=>{if(!o.isMesh||o.material.name!=='vidrio')return;ocultosVidrio.push(o);const E=new T3.EdgesGeometry(o.geometry,28),p=E.attributes.position,M=inv.clone().multiply(o.matrixWorld);
  for(let i=0;i<p.count&&i<600;i+=2){const u=V().fromBufferAttribute(p,i).applyMatrix4(M),v=V().fromBufferAttribute(p,i+1).applyMatrix4(M);if(u.distanceTo(v)>.04&&u.clone().add(v).multiplyScalar(.5).distanceTo(O)>.4*k)barra(u,v,.008*k)}});
 if(!ocultosVidrio.length){const alto=Math.max(.3*k,y1*e-O.y+.05),F=(x,y,z)=>V(x,O.y+y,O.z+z),r=.028*k;
  for(const l of[-1,1]){barra(F(l*a,-.28*k,delante),F(l*a*.7,alto,delante*.55),r);barra(F(l*a*.7,alto,delante*.55),F(l*a*.7,alto,-.4*k),r);barra(F(l*a,-.28*k,delante),F(l*a,-.28*k,-.4*k),r)}
  barra(F(-a*.7,alto,delante*.55),F(a*.7,alto,delante*.55),r);barra(F(-a,-.28*k,delante),F(a,-.28*k,delante),r)}
 pantallas=[holo(),holo()];relojHolo=0;
 if(!ocultosVidrio.length){const g=new T3.CylinderGeometry(a*1.3,a*1.3,1.1*k,24,1,true,-.8,1.6),v=new T3.Mesh(g,cristal);v.position.set(0,O.y+.05,O.z+delante-a*1.3);cabN.add(v)}
 if(nave==='abejita'){cabN.children.forEach(o=>{if(o.isMesh)o.visible=false});modelo.traverse(o=>{if(o.isMesh&&o.material.name==='Cristal')ocultosVidrio.push(o)})}
 if(sentado){const p=sentado.clone(true);p.visible=true;p.scale.setScalar(k);p.position.set(0,O.y-.58*k,O.z-.15*k);p.traverse(o=>{if(o.name==='Astronauta_cabeza'||(o.name.startsWith('Astronauta_brazo_')&&!o.isMesh))o.visible=false});cabN.add(p);cabN.updateMatrixWorld(true);const iv=cabN.matrixWorld.clone().invert();p.traverse(o=>{if(o.isMesh&&new T3.Box3().setFromObject(o).applyMatrix4(iv).max.y>O.y-.13*k)o.visible=false})}
 S.traverse(o=>{if(o.isLight)o.layers.enable(1)});cabN.traverse(o=>o.layers.set(1))}
/* cristal: reflejos suaves sobre la forma real del parabrisas */
const cristal=new T3.ShaderMaterial({transparent:true,depthWrite:false,side:T3.DoubleSide,
 vertexShader:'varying vec3 p,n,v;void main(){p=position;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=-q.xyz;gl_Position=projectionMatrix*q;}',
 fragmentShader:'varying vec3 p,n,v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.),a=(p.x+p.y*1.4+p.z*.25),r=smoothstep(.09,0.,abs(a-.55))+.5*smoothstep(.045,0.,abs(a-.82));gl_FragColor=vec4(mix(vec3(.35,.7,1.),vec3(1.),r),.045+.2*f+.09*r);}'});
const cristalB=cristal.clone();cristalB.fragmentShader=cristal.fragmentShader.replace('.045+.2*f+.09*r','.13+.4*f+.2*r');
const originales=[];
function holo(){const c=document.createElement('canvas');c.width=512;c.height=400;const t=new T3.CanvasTexture(c),m=new T3.Mesh(new T3.PlaneGeometry(1,.78),new T3.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,depthTest:false,side:T3.DoubleSide,fog:false}));m.renderOrder=30;m.userData={x:c.getContext('2d'),t};cabN.add(m);return m}
function pintar(m,titulo,lineas){const x=m.userData.x;x.clearRect(0,0,512,400);x.fillStyle='rgba(20,90,140,.34)';x.fillRect(0,0,512,400);x.fillStyle='rgba(120,220,255,.07)';for(let y=0;y<400;y+=8)x.fillRect(0,y,512,3);
 x.strokeStyle='#7fe4ff';x.lineWidth=5;for(const[a,b,dx,dy]of[[4,4,1,1],[508,4,-1,1],[4,396,1,-1],[508,396,-1,-1]]){x.beginPath();x.moveTo(a+dx*60,b);x.lineTo(a,b);x.lineTo(a,b+dy*60);x.stroke()}
 x.fillStyle='#bff4ff';x.font='bold 36px monospace';x.fillText(titulo,24,52,464);x.fillRect(24,66,464,3);x.font='30px monospace';lineas.slice(0,8).forEach((l,i)=>x.fillText(l,24,112+i*39,464));m.userData.t.needsUpdate=true}
let pantallas=[],relojHolo=0,radar=null;
function radarHolo(k,O,vertical,abierta){if(!radar||radar.parent!==cabN){const t=new T3.CanvasTexture(document.getElementById('map')),mat=o=>new T3.MeshBasicMaterial({transparent:true,depthWrite:false,depthTest:false,side:T3.DoubleSide,fog:false,...o});
  radar=new T3.Mesh(new T3.CircleGeometry(.5,48),mat({color:0x0b3a5c,opacity:.45}));const img=new T3.Mesh(new T3.CircleGeometry(.5,48),mat({map:t,opacity:.95}));radar.renderOrder=31;img.renderOrder=32;radar.add(img);radar.userData.t=t;cabN.add(radar)}
 radar.visible=!abierta&&on;radar.userData.t.needsUpdate=true;radar.scale.setScalar((vertical?.1:.18)*k);radar.position.set(O.x,O.y-(vertical?.135:.17)*k,O.z+.58*k);radar.rotation.set(-.3,Math.PI,0,'YXZ')}
function refrescarHolo(k){if(!pantallas.length)return;const abierta=nave==='bote'&&!!hatch&&hatch.rotation.x<-.03;for(const m of pantallas)m.visible=!abierta&&on;const O=ojoN,vertical=cam.aspect<1;pantallas.forEach((m,i)=>{const l=i?-1:1;m.scale.setScalar((vertical?.17:.25)*k);m.position.set(O.x+l*(vertical?.11:.39)*k,O.y-(vertical?.25:.13)*k,O.z+.58*k);m.rotation.set(-.12,Math.PI+l*(vertical?.15:.45),0,'YXZ')});
 radarHolo(k,O,vertical,abierta);
 for(const m of pantallas)m.visible=false;if(radar)radar.visible=false;window.HOLOS={c:pantallas.map(m=>m.userData.x.canvas),abierta:abierta||!on,t:performance.now()};
 if(performance.now()<relojHolo)return;relojHolo=performance.now()+200;
 const L=$('hud').innerHTML.split(/<br\s*\/?>/).map(h=>h.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').trim()).filter(Boolean).flatMap(t=>t.length>30?t.split(' · '):[t]);
 const nav=/Espacio|Troposfera|sfera|altura|Hora|Gravedad|Velocidad|Base|Aire|Salto/i;
 pintar(pantallas[0],'NAVE',L.filter(t=>!nav.test(t)));pintar(pantallas[1],'NAVEGACIÓN',L.filter(t=>nav.test(t)))}
const capas=(n)=>ship.traverse(o=>{if(!o.isLight)o.layers.set(n)});let enCapa=false;
window.__ojo=()=>{if(!cabN||cabModelo!==modelo||cabN.userData.nave!==nave||cabN.userData.bl!==blPiloto){armar();cabN.userData.nave=nave;cabN.userData.bl=blPiloto}return ojoN};
window.__preCab=()=>{if(window.__enCabina&&cabN){capas(1);enCapa=true;cabN.visible=true}};
window.__cabFuera=()=>{if(enCapa){capas(0);for(const[o,m]of originales)o.material=m;originales.length=0;$('hud').style.visibility='';document.getElementById('map').style.visibility='';for(const o of ocultosVidrio)o.visible=true;if(cabN)cabN.visible=false;enCapa=false}};
window.__cab3d=()=>{if(!window.__enCabina||!cabN)return;
 const t=performance.now()/600;lados.forEach((l,i)=>l.visible=Math.sin(t+i*1.7)>-.7);
 cabN.visible=true;capas(1);enCapa=true;for(const o of ocultosVidrio){const vid=nave==='bote'?cristalB:cristal;if(o.material!==vid){originales.push([o,o.material]);o.material=vid}o.visible=true}refrescarHolo(clamp(VIDRIO[nave]?VIDRIO[nave][0]*(T.hacer?1:.6*T.esc)/.5:1,.55,1));$('hud').style.visibility='hidden';{const mp=document.getElementById('map');mp.style.visibility=mp.classList.contains('big')?'':'hidden'}if(sentado)sentado.visible=false;
 const dobles=[];ship.traverse(o=>{const m=o.material;if(!blPiloto&&m&&m.side===T3.DoubleSide&&!m.transparent){m.side=T3.FrontSide;dobles.push(m)}});
 const fondo=S.background,auto=R.autoClear,sombra=R.shadowMap.autoUpdate,n=cam.near,f=cam.far,mask=cam.layers.mask;
 S.background=null;R.autoClear=false;R.shadowMap.autoUpdate=false;cam.near=.03;cam.far=900;cam.layers.set(1);cam.updateProjectionMatrix();R.setRenderTarget(null);window.__parabrisas&&window.__parabrisas();R.clearDepth();
 for(const g of mandos){g.rotation.x=(Math.abs(jy)>.1?-jy:0)*.3;g.rotation.z=(Math.abs(jx)>.1?-jx:0)*.3}
 const tapados=[];if(nave==='bote')legs.traverse(o=>{const g=o.geometry;if(o.visible&&g&&g.type==='TorusGeometry'&&g.parameters.arc<6)tapados.push(o)});if(nave==='bote'){const cafe=new T3.Color('#5a3a28').convertSRGBToLinear().getHex();modelo.traverse(o=>{if(o.isMesh&&o.visible&&o.material.color&&o.material.color.getHex()===cafe)tapados.push(o)})}
 for(const c of tapados)c.visible=false;R.render(S,cam);for(const c of tapados)c.visible=true;
 S.background=fondo;R.autoClear=auto;R.shadowMap.autoUpdate=sombra;cam.near=n;cam.far=f;cam.layers.mask=mask;cam.updateProjectionMatrix();for(const m of dobles)m.side=T3.DoubleSide};
let tocando=false,reloj=0;window.__remedir=()=>{visto=null};
window.__dbg=()=>[L.map(s=>[s.visible,...s.position.toArray().map(v=>+v.toFixed(2)),+s.scale.x.toFixed(2)]),caja.min.toArray().map(v=>+v.toFixed(1)),caja.max.toArray().map(v=>+v.toFixed(1))];window.__naves=(dt,P,alt,inAtm)=>{U.t.value+=dt;reloj+=dt;
 
 if(modelo&&modelo!==visto&&modelo.parent){visto=modelo;medir()}
 const t=caja.getSize(V()),c=caja.getCenter(V()),v=Math.abs(speed),dentroNave=cabina&&!av.on;
 /* luces: fijas roja y verde, destello blanco y baliza */
 L[0].visible=L[1].visible=true;L[2].visible=reloj%1.1<.08||(reloj%1.1>.18&&reloj%1.1<.26);L[3].visible=reloj%1.6<.25;
 /* calor */
 U.k.value=damp(U.k.value,on&&!land?clamp(.35+v/220,0,1):0,6,dt);
 /* daño visible */
 const dano=clamp((100-hull)/100,0,1),n=Math.ceil(dano*marcas.children.length-.5);marcas.children.forEach((m,i)=>m.visible=i<n);
 if(n>0&&dano>.3){const m=marcas.children[Math.random()*n|0],w=ship.localToWorld(m.position.clone());
  if(Math.random()<dt*dano*14)soplo(w,up.clone().multiplyScalar(2.5),new T3.Color(dano>.65?0x222222:0x777777),1.4,t.length()*.045,.45);
  if(dano>.6&&Math.random()<dt*4)emit(w,6,9,0xffb040,.4)}
 /* fuego de reentrada */
 const f=(ship.visible?1:0)*clamp((v-100)/150,0,1)*inAtm*Math.min(1,P.air);U.f.value=damp(U.f.value,f,4,dt);fuego.visible=U.f.value>.03;
 if(fuego.visible){const dir=vel.lengthSq()>1?vel.clone().normalize():V(0,0,1).applyQuaternion(ship.quaternion);fuego.position.copy(ship.localToWorld(c.clone()));fuego.quaternion.setFromUnitVectors(V(0,0,1),dir);const r=Math.max(t.x,t.y,t.z)*.55;fuego.scale.set(r,r*.8,r);
  if(Math.random()<U.f.value*1.6)emit(ship.localToWorld(c.clone().add(V((Math.random()-.5)*t.x,(Math.random()-.5)*t.y,caja.min.z-c.z))),4,8,0xff7a20,.6)}
 /* polvo o espuma al acercarse al suelo */
 const lim=14+t.length(),cerca=clamp(1-alt/lim,0,1),mar=P.sea&&ship.position.distanceTo(P.pos)<P.r+6+alt;
 const posado=!!land&&land.t>=1,golpe=posado&&!tocando&&!land.body;tocando=posado;
 if(ship.visible&&inAtm>0&&!av.on&&(!land||!posado)&&on!==null&&cerca>0||golpe){const q=golpe?40:cerca*dt*160;
  const color=new T3.Color(mar?0xdfefff:P.mid).convertSRGBToLinear().lerp(new T3.Color(0xcfc4b0),mar?0:.45),suelo=ship.position.clone().addScaledVector(up,-Math.max(0,alt)+.4),lado=V(1,0,0).applyQuaternion(ship.quaternion);
  const mojado=window.__estadoClima?__estadoClima.moja:0;
  for(let i=0;i<q||(q%1>Math.random()&&i<1);i++){const d=lado.clone().applyAxisAngle(up,Math.random()*6.3),p=suelo.clone().addScaledVector(d,t.x*.3+Math.random()*t.x*.5);soplo(p,d.multiplyScalar(5+Math.random()*9).addScaledVector(up,1+Math.random()*2),color,.9+Math.random()*.6,1.8+t.length()*.16,.75*(1-mojado*.7))}
  if(golpe)tone(120,45,.3,'triangle',.25)}
 for(const s of humos){if(!s.visible)continue;const u=s.userData;if((u.t-=dt)<=0){s.visible=false;continue}const k=u.t/u.d;s.position.addScaledVector(u.v,dt);u.v.multiplyScalar(1-dt);s.scale.setScalar(u.e*(1.7-k));s.material.opacity=u.a*k}
 /* cabina */
 window.__enCabina=dentroNave&&!!modelo;marco.style.display=dentroNave?'':'none';marcas.visible=luces.visible=!dentroNave;
 if(!(dentroNave&&modelo)){__cabFuera();$('hud').style.visibility='';document.getElementById('map').style.visibility=''}
 if(dentroNave&&modelo){cam.position.copy(ship.localToWorld(__ojo().clone()));
  cam.quaternion.copy(ship.quaternion).multiply(new T3.Quaternion().setFromEuler(new T3.Euler(-camPitch*(freeCam||land?1:.6),Math.PI+camYaw,0,'YXZ')));
  datos.innerHTML=`VEL ${v|0} m/s · CASCO ${Math.ceil(hull)}%<br>ALT ${alt<2000?Math.max(0,alt)|0:'—'} m${gear>.99?' · TREN ABAJO':''}`}};
})();
