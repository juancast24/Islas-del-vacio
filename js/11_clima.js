/* === Clima y vida: ciclo, lluvia, nieve, arena, rayos, viento y superficies mojadas === */
(()=>{const T3=THREE,U={t:{value:0},viento:{value:0},moja:{value:0},nieva:{value:0}};
/* [lluvia, nieve, arena, rayos, viento] */
const TIPOS={despejado:['Despejado',0,0,0,0,.25],ventoso:['Viento fuerte',0,0,0,0,1],lluvia:['Lluvia',1,0,0,0,.5],tormenta:['Tormenta eléctrica',1,0,0,1,.9],nieve:['Nevada',0,1,0,0,.3],ventisca:['Ventisca',0,1,0,0,1.2],arena:['Tormenta de arena',0,0,1,0,1.3],seca:['Tormenta seca',0,0,0,1,.8]};
const ciclo=P=>P.flora==='hielo'?['despejado','nieve','ventoso','ventisca']:P.haz==='arena'?['despejado','ventoso','arena']:P.haz==='lava'?['despejado','ventoso','seca']:P.haz==='tormenta'?['lluvia','tormenta','despejado','tormenta']:P.name==='Ferrox'?['despejado','ventoso','arena']:['despejado','lluvia','ventoso','tormenta'];
const estados=new Map(),estado=P=>{let e=estados.get(P);if(!e){e={l:ciclo(P),i:0,resta:40+Math.random()*40,v:[0,0,0,0,.25],moja:0,nieva:P.flora==='hielo'?.35:0};estados.set(P,e)}return e};
/* sombreado: mojado, nieve acumulada y vegetación que se mece */
const hechos=new WeakSet();
function parche(m,veg){if(!m||hechos.has(m)||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial))return;hechos.add(m);const antes=m.onBeforeCompile,clave=m.customProgramCacheKey();
 m.onBeforeCompile=(s,r)=>{antes.call(m,s,r);Object.assign(s.uniforms,{cT:U.t,cViento:U.viento,cMoja:U.moja,cNieva:U.nieva});
  if(veg)s.vertexShader='uniform float cT,cViento;\n'+s.vertexShader.replace('#include <project_vertex>',`{float h=max(0.,position.y);float f=0.;
#ifdef USE_INSTANCING
f=instanceMatrix[3].x*.37+instanceMatrix[3].z*.23;
#endif
float o=(sin(cT*2.1+f)+.45*sin(cT*5.3+f*1.7)+.6)*cViento*.13*min(h*h,2.5);transformed.x+=o;transformed.z+=o*.45;}
#include <project_vertex>`);
  s.fragmentShader='uniform float cMoja,cNieva;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=1.-.42*cMoja;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.83,.9),cNieva*.6);').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.38,cMoja);')};
 m.customProgramCacheKey=()=>clave+'|clima'+(veg?'v':'');m.needsUpdate=true}
function preparar(P){P.root.traverse(o=>{if(!o.isMesh||o===P.atm||o===P.clouds||o.userData.agua)return;const veg=!!(o.isInstancedMesh&&(o.geometry.userData.v||o.material.isMeshLambertMaterial));for(const m of[].concat(o.material))parche(m,veg)});
 for(const o of S.children)if(o.isInstancedMesh&&o.material.isMeshLambertMaterial)parche(o.material,true)}
/* partículas alrededor de la cámara */
const G=new T3.Group();S.add(G);
function particulas(n,lineas,vert,color){const v=lineas?2:1,p=new Float32Array(n*v*3),e=new Float32Array(n*v);
 for(let i=0;i<n;i++){const a=[Math.random(),Math.random(),Math.random()];for(let k=0;k<v;k++){p.set(a,(i*v+k)*3);e[i*v+k]=k}}
 const g=new T3.BufferGeometry().setAttribute('position',new T3.BufferAttribute(p,3)).setAttribute('e',new T3.BufferAttribute(e,1));
 const m=new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:U.t,w:U.viento,a:{value:0},c:{value:new T3.Color(color)},domos:{value:window.__domos||(window.__domos=[0,1,2].map(()=>new T3.Vector4()))}},
  vertexShader:'uniform float t,w;uniform vec4 domos[3];varying float fuera;attribute float e;void main(){vec3 s=position;'+vert+'vec4 m=modelViewMatrix*vec4(q,1.);'+(lineas?'':'gl_PointSize=clamp((60.+s.x*50.)/-m.z,1.5,9.);')+'gl_Position=projectionMatrix*m;vec3 wp=(modelMatrix*vec4(q,1.)).xyz;fuera=1e5;for(int i=0;i<3;i++)if(domos[i].w>0.)fuera=min(fuera,distance(wp,domos[i].xyz)-domos[i].w);}',
  fragmentShader:'uniform float a;uniform vec3 c;varying float fuera;void main(){if(fuera<0.)discard;'+(lineas?'':'if(length(gl_PointCoord-.5)>.5)discard;')+'gl_FragColor=vec4(c,a);}'});
 const o=lineas?new T3.LineSegments(g,m):new T3.Points(g,m);o.frustumCulled=false;o.renderOrder=8;G.add(o);return o}
const lluvia=particulas(1100,true,'vec3 q=vec3(mod(s.x*70.+t*w*9.,70.)-35.,mod(s.y*45.-t*38.,45.)-18.,s.z*70.-35.);q+=e*vec3(w*.35,-1.5,0.);',0xa9c8ee),
 nieve=particulas(1300,false,'vec3 q=vec3(mod(s.x*60.+t*w*6.+sin(t+s.z*30.),60.)-30.,mod(s.y*35.-t*(2.+s.z*2.),35.)-14.,mod(s.z*60.+cos(t*.7+s.x*30.),60.)-30.);',0xf4f8ff),
 arena=particulas(1500,true,'vec3 q=vec3(mod(s.x*80.+t*(28.+s.y*16.),80.)-40.,s.y*s.y*26.-8.+sin(t*2.+s.z*40.),s.z*80.-40.);q.x+=e*2.2;',0xd9a860);
/* rayo y sonido */
const rayo=new T3.Line(new T3.BufferGeometry().setAttribute('position',new T3.BufferAttribute(new Float32Array(16*3),3)),new T3.LineBasicMaterial({color:0xeaf2ff,fog:false}));rayo.frustumCulled=false;rayo.visible=false;G.add(rayo);
let vida=0,espera=4,ruido=null;
function caer(){const p=rayo.geometry.attributes.position,a=Math.random()*6.28,d=80+Math.random()*180;let x=Math.cos(a)*d,z=Math.sin(a)*d;for(let i=0;i<16;i++){p.setXYZ(i,x,170-i*12,z);x+=(Math.random()-.5)*14;z+=(Math.random()-.5)*14}p.needsUpdate=true;vida=.22;setTimeout(()=>{tone(75,28,1.1,'sawtooth',.22)},d*4)}
function sonido(v){if(!ruido){if(!snd||!A)return;const b=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const s=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();s.buffer=b;s.loop=true;f.type='lowpass';g.gain.value=0;s.connect(f);f.connect(g);g.connect(snd.out);s.start();ruido={f,g}}
 ruido.g.gain.value=(v[0]*.11+v[2]*.14+v[4]*.035)*.35*(!window.__son||window.__son('juego'));ruido.f.frequency.value=v[0]?3200:v[2]?900:420}
const tag=document.createElement('div');tag.id='clima';tag.style.cssText='position:fixed;z-index:4;left:50%;top:calc(26px + env(safe-area-inset-top));transform:translateX(-50%);padding:2px 10px;border-radius:12px;background:#08142466;color:#dfeaff;font:11px system-ui;white-space:nowrap;pointer-events:none';document.body.append(tag);
const boton=document.createElement('button');boton.textContent='Clima';boton.className='apie-ok';(document.getElementById('arriba')||document.body).append(boton);
let actual=null,repaso=0;boton.onclick=()=>{if(window.__multi)return say('En multijugador el clima es el mismo para todos.');if(actual){actual.i++;actual.resta=90;say('Clima: '+TIPOS[actual.l[actual.i%actual.l.length]][0])}};
window.__forzarClima=(P,n)=>{const e=estado(P);e.l=[n];e.i=0;e.resta=999};
const Y=V(0,1,0),gris=new T3.Color(),arenoso=new T3.Color(0x9a6b38);
window.__clima=(dt,P)=>{U.t.value+=dt;const e=estado(P),rel=cam.position.clone().sub(P.pos),r=rel.length(),arriba=rel.divideScalar(r);
 const alt=r-nivel(P,arriba),cerca=clamp(1.4-alt/(P.r*.3),0,1),mar=P.sea&&r<P.r+2.5;actual=cerca>0?e:null;
 if(window.__multi)e.i=Math.floor(Date.now()/75000)+P.name.length;else if((e.resta-=dt)<=0){e.i++;e.resta=60+Math.random()*60}
 const obj=TIPOS[window.__climaNo&&!window.__multi?'despejado':e.l[e.i%e.l.length]];for(let k=0;k<5;k++)e.v[k]=damp(e.v[k],obj[k+1],.45,dt);
 const[ll,ni,ar,ry,vi]=e.v;
 e.moja=clamp(e.moja+dt*(ll>.3?ll*.09:-.025),0,1);e.nieva=clamp(e.nieva+dt*(ni>.3?.02:-.012),P.flora==='hielo'?.35:0,.85);
 U.viento.value=vi*cerca;U.moja.value=e.moja*cerca;U.nieva.value=e.nieva*cerca;
 if(cerca>0&&(repaso-=dt)<=0){repaso=1.5;preparar(P)}
 G.position.copy(cam.position);G.quaternion.setFromUnitVectors(Y,arriba);G.visible=cerca>0&&!mar;
 lluvia.material.uniforms.a.value=ll*cerca*.5;nieve.material.uniforms.a.value=ni*cerca*.9;arena.material.uniforms.a.value=ar*cerca*.85;
 for(const o of[lluvia,nieve,arena])o.visible=o.material.uniforms.a.value>.02;
 /* cielo y niebla según el clima; las nubes no se tocan */
 const nublado=Math.max(ll,ni*.6,ry*.8)*cerca;if(nublado>.01){const l=S.background.r*.3+S.background.g*.6+S.background.b*.1;S.background.lerp(gris.setRGB(l*.6,l*.66,l*.75),nublado*.75);amb.intensity*=1-.22*nublado}
 if(ar>.01)S.background.lerp(arenoso,ar*cerca*.7);
 const niebla=(ll*.0028+ni*.006+ar*.016)*cerca;if(niebla>.0002){if(!S.fog)S.fog=new T3.FogExp2(S.background,0);S.fog.color.copy(S.background);S.fog.density=Math.max(S.fog.density,niebla)}
 if(typeof veil!=='undefined'&&Math.max(nublado,ar*cerca)>.01){veil.material.uniforms.c.value.copy(S.background);veil.visible=true;veil.material.uniforms.o.value=Math.max(veil.material.uniforms.o.value,Math.max(nublado*.55,ar*cerca*.75))}
 if(ry*cerca>.4&&(espera-=dt)<=0){espera=3+Math.random()*7;caer();if(!av.on&&!land&&alt<200&&Math.random()<.12){hull-=8;say('¡Te alcanzó un rayo!')}}
 vida-=dt;rayo.visible=vida>0&&Math.random()<.85;if(vida>0)flash=Math.max(flash,vida*3);
 sonido(e.v.map(x=>x*cerca));
 tag.style.display=cerca>.2&&!window.__climaNo?'':'none';tag.textContent=P.name+' · '+obj[0];
 window.__estadoClima={lluvia:ll,nieve:ni,arena:ar,viento:vi,moja:e.moja,cerca}};
})();
