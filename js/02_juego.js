'use strict';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),$=i=>document.getElementById(i),clamp=THREE.MathUtils.clamp,damp=THREE.MathUtils.damp;
const R=(()=>{for(const o of[{antialias:true},{antialias:false},{antialias:false,precision:'mediump',powerPreference:'low-power'}]){try{return new THREE.WebGLRenderer(o)}catch(e){}}
 window.SIN3D=true;const v=document.createElement('div');v.style.cssText='position:fixed;inset:0;z-index:999;background:#040a16;color:#fff;font:17px/1.5 sans-serif;display:flex;flex-direction:column;gap:16px;align-items:center;justify-content:center;text-align:center;padding:24px';
 v.innerHTML='<b>No se pudieron iniciar los gráficos 3D</b><span>Cierra otras pestañas y el navegador, y vuelve a abrir el juego en Chrome o Safari.</span>';const b=document.createElement('button');b.textContent='Reintentar';b.style.cssText='padding:12px 24px;font-size:16px';b.onclick=()=>location.reload();v.append(b);document.body.append(v);return null})();
if(!R)throw new Error('Sin gráficos 3D (WebGL)');addEventListener('pagehide',e=>{if(!e.persisted)R.forceContextLoss()});const MOV=true;R.setPixelRatio(Math.min(devicePixelRatio,1.25));R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;document.body.prepend(R.domElement);
const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,1,90000);S.background=new THREE.Color();
function size(){R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}addEventListener('resize',()=>{size();R.render(S,cam)});size();
const sunDir=V(.6,.45,.35).normalize(),sun=new THREE.DirectionalLight(0xfff0dd,2.1);sun.position.copy(sunDir);const amb=new THREE.HemisphereLight(0x9fc4ff,0x3a2c28,.2);S.add(sun,sun.target,amb);
const SOL=sunDir.clone().multiplyScalar(38000);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;sun.castShadow=true;sun.shadow.mapSize.set(MOV?1024:2048,MOV?1024:2048);
Object.assign(sun.shadow.camera,{left:-220,right:220,top:220,bottom:-220,near:100,far:2200});sun.shadow.bias=-.0005;sun.shadow.normalBias=1.2;
{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,0,128,128,128);
 g.addColorStop(0,'rgba(255,250,230,1)');g.addColorStop(.2,'rgba(255,215,130,.8)');g.addColorStop(1,'rgba(255,140,40,0)');x.fillStyle=g;x.fillRect(0,0,256,256);
 const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));halo.scale.setScalar(15000);halo.position.copy(SOL);
 S.add(halo)}
const burn=document.createElement('div');burn.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,transparent 35%,#ff6a1acc 100%)';document.body.append(burn);

/* ruido suave */
const hash=(x,y,z)=>{let h=(x*374761393+y*668265263+z*1274126177)|0;h=Math.imul(h^(h>>>13),1103515245);return((h^(h>>>16))>>>0)/4294967295};
function noise(x,y,z){const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z),l=(a,b,t)=>a+(b-a)*t,n=(i,j,k)=>hash(X+i,Y+j,Z+k);
 return l(l(l(n(0,0,0),n(1,0,0),u),l(n(0,1,0),n(1,1,0),u),v),l(l(n(0,0,1),n(1,0,1),u),l(n(0,1,1),n(1,1,1),u),v),w)}
const fbm=(p,o=5)=>{let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*noise(p.x*f,p.y*f,p.z*f);f*=2.1;a*=.5}return s};

const defs=[
 {name:'Verdania',r:1400,pos:V(0,-1500,0),low:0x4f8a3c,mid:0x3f7a3a,high:0x8a7a63,top:0xf2f6fa,sky:0x6fb2ee,amp:150,tree:0x1f5a35,value:1},
 {name:'Ferrox',r:1100,pos:V(5200,900,6800),low:0x5a2416,mid:0xa34e28,high:0xc9824a,top:0xf0c98e,sky:0xe09a6a,amp:190,value:2},
 {name:'Glacia',r:900,pos:V(-6500,1500,4200),low:0x3d6f9e,mid:0x9cc4dc,high:0xd8eaf5,top:0xffffff,sky:0xa9cdf5,amp:110,value:3},
 {name:'Pyra',r:1000,pos:V(11000,3000,-2000),low:0xff5a12,mid:0x2a1a17,high:0x3d302c,top:0x6b5a52,sky:0xc4502a,amp:230,value:4,g:21,air:.9,cut:.45,sea:0xff5a10,haz:'lava',flora:'obsidiana'},
 {name:'Myca',r:1200,pos:V(-4000,-800,-9000),low:0x3a2452,mid:0x5d3f7a,high:0x2f7a6a,top:0xb6f0c8,sky:0x8d6ad0,amp:130,value:3,g:11,air:1.3,haz:'esporas',flora:'hongo'},
 {name:'Dunara',r:1300,pos:V(-12500,-1000,-3000),low:0xb8894a,mid:0xd9ae67,high:0xb4713e,top:0xf0d9a8,sky:0xe8c27a,amp:100,value:3,g:15,air:.8,haz:'arena',flora:'cactus',ring:0xc9b089},
 {name:'Abisal',r:1500,pos:V(3000,-2500,14500),low:0x0b3550,mid:0xd8c58c,high:0x2f8a6a,top:0x8fbf9a,sky:0x4f93c4,amp:200,value:5,g:16,air:1.2,cut:.68,fondo:90,sea:0x0e5f86,haz:'tormenta',flora:'coral'}];
Object.assign(defs[1],{flora:'aguja'});Object.assign(defs[2],{flora:'hielo'});

[0,2,3,4,6].forEach(i=>defs[i].rio=true);
const TIEMPO={value:0},sm=THREE.MathUtils.smoothstep;
function surface(P,d){if(P.casters&&P.casters[0]){const m=mallaR(P,d);if(m)return m}return relieve(P,d)}
function hierba(g){g.userData.hierba=1;return g}
function empujar(P,pos,m){const l=pos.clone().sub(P.pos);let toca=false;for(const o of P.solidos||[]){const dx=l.x-o.b.x,dy=l.y-o.b.y,dz=l.z-o.b.z,lim=o.h+o.r+m;if(dx*dx+dy*dy+dz*dz>lim*lim)continue;const rel=l.clone().sub(o.b);
 const c=o.b.clone().addScaledVector(o.u,clamp(rel.dot(o.u),0,o.h)),f=l.clone().sub(c),d=f.length();if(d<o.r+m&&d>.001){l.copy(c).addScaledVector(f,(o.r+m)/d);toca=true}}if(toca)pos.copy(l).add(P.pos);return toca}
function relieve(P,d){const h=relieve0(P,d),mar=P.haz==='lava'?0:P.sea?P.r+2.5:P.rio?P.r-4:0,libre=clamp((d.angleTo(P.baseDir)-.32)/.1,0,1)*(mar?clamp((h-mar-3)/12,0,1):1);if(!libre)return h;
 const k=P.r/170,z=P.seed||0,zona=clamp((noise(d.x*k*.6+z,d.y*k*.6,d.z*k*.6)-.48)*5,0,1),paso=18,e=(h-P.r)/paso,f=e-Math.floor(e),muro=clamp((f-.35)/.3,0,1),acant=(Math.floor(e)+muro-e)*paso*zona;
 const cauce=1-Math.abs(noise(d.x*k*2.3+z,d.y*k*2.3,d.z*k*2.3)*2-1),eros=-Math.pow(cauce,5)*9*clamp((h-P.r)/25+.4,0,1);return h+(acant+eros)*libre}
function relieve0(P,d){ // radio del terreno en la dirección d
 const q=d.clone().multiplyScalar(3.2).addScalar(P.seed);let n=fbm(q,6),ridge=1-Math.abs(noise(q.x*3,q.y*3,q.z*3)*2-1);
 let h=Math.max(0,n-(P.cut||.4))*P.amp*2.2+ridge*ridge*Math.max(0,n-.5)*P.amp*1.6;
 if(P.fondo)h-=P.fondo*Math.min(1,Math.max(0,((P.cut||.4)-n)*7));
 h+=sm(noise(q.x*.8+9,q.y*.8,q.z*.8),.5,.72)*ridge*ridge*ridge*P.amp*.4;
 if(P.pico){const u=Math.max(0,1-d.angleTo(P.pico)/.17);h+=u*u*P.amp*1.4*(.7+.3*ridge)}
 if(P.rio)h=THREE.MathUtils.lerp(h,-13,1-sm(Math.abs(noise(q.x*1.3+4,q.y*1.3,q.z*1.3)-.5),.025,.1));
 const a=d.angleTo(P.baseDir),k=THREE.MathUtils.smoothstep(a,...(P.name==='Verdania'?[.2,.3]:[.05,.11]));return P.r+THREE.MathUtils.lerp(P.baseH,h,k)}

const nodes=[];
function detail(m,est=0){ // grano fino en el píxel para que el suelo no se vea plano de cerca
 m.onBeforeCompile=s=>{s.uniforms.est={value:est};s.uniforms.kT=m.userData.kT||(m.userData.kT={value:1});s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position;');
 s.fragmentShader=`varying vec3 wp;uniform float est,kT;
 float hs(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
 float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1)),f.x),f.y),f.z);}
 `+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(kT>0.){float g=(.76+.26*ns(wp*.022)+.14*ns(wp*.09)+.06*ns(wp*.35))*(1.+est*.3*sin(length(wp)*.15+ns(wp*.02)*7.));diffuseColor.rgb*=mix(1.,g,kT);}')};return m}

const NOISE='float hs(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1)),f.x),f.y),f.z);}float fb(vec3 p){float a=.5,v=0.;for(int i=0;i<5;i++){v+=a*ns(p);p*=2.1;a*=.5;}return v;}';
/* paisaje: piezas compuestas con color por vértice */
function kit(parts){const pos=[],col=[],c=new THREE.Color();for(const [g0,hex] of parts){const g=g0.index?g0.toNonIndexed():g0,a=g.attributes.position;c.set(hex).convertSRGBToLinear();
 for(let v=0;v<a.count;v++){pos.push(a.getX(v),a.getY(v),a.getZ(v));const k=.8+.2*clamp(a.getY(v)/2.5,0,1.4);col.push(c.r*k,c.g*k,c.b*k)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return g}
function rugoso(g,k){const a=g.attributes.position;for(let v=0;v<a.count;v++){const x=a.getX(v),y=a.getY(v),z=a.getZ(v),m=1+(noise(x*3.1+7,y*3.1,z*3.1)-.5)*k;a.setXYZ(v,x*m,y,z*m)}return g}
const cil=(r1,r2,h,n=6)=>new THREE.CylinderGeometry(r2,r1,h,n,2).translate(0,h/2,0),
 bola=(r,x,y,z,sy=1,det=0)=>rugoso(new THREE.IcosahedronGeometry(r,det),.5).scale(1,sy,1).translate(x,y,z),
 punta=(r,h,x,z,inc,giro,n=5)=>new THREE.ConeGeometry(r,h,n).translate(0,h/2,0).rotateZ(inc).rotateY(giro).translate(x,0,z),
 roca=()=>kit([[bola(1,0,.35,0,.7,1),0xffffff],[bola(.5,.85,.15,.3,.8),0xd4d4d4],[bola(.3,-.7,.1,-.55),0xbdbdbd]]),
 mata=hex=>kit([0,1,2,3,4,5,6].map(k=>[punta(.09,.7+(k%3)*.3,Math.cos(k*2.4)*.25,Math.sin(k*2.4)*.25,.35,-k*2.4,3),hex])),
 cristales=(h1,h2)=>kit([[punta(.45,2.8,0,0,0,0),h1],[punta(.28,1.8,.4,0,-.45,0),h2],[punta(.25,1.5,-.35,.2,.55,.3),h1],[punta(.2,1.1,0,-.4,-.6,1.6),h2]]),
 pino=()=>kit([[cil(.18,.1,1),0x5a3b28],...[0,1,2,3].map(k=>[rugoso(new THREE.ConeGeometry(.85-k*.16,.9,9,2),.45).rotateY(k).translate(0,1+k*.48,0),[0x1c4a2c,0x245a32,0x2f6c39,0x418044][k]])]),
 frondoso=()=>kit([[cil(.17,.1,1.4),0x6b4a30],[punta(.07,.8,0,0,-.8,0).translate(0,.8,0),0x6b4a30],[bola(.75,0,1.9,0,.8,1),0x4f8f3a],[bola(.5,.55,1.55,.2),0x3d7a33],[bola(.45,-.5,1.7,-.25),0x6aa844],[bola(.4,.1,2.4,.1),0x86bd52]]),
 seta=(tallo,sombrero,mota)=>kit([[cil(.28,.14,1.9,9),tallo],[new THREE.SphereGeometry(1.15,12,5,0,6.29,0,1.45).scale(1,.62,1).translate(0,1.75,0),sombrero],[cil(.15,1.12,.25,12).translate(0,1.6,0),0xe9d6ff],
  ...[0,1,2,3,4].map(k=>[bola(.13,Math.cos(k*1.7)*.62,2.33,Math.sin(k*1.7)*.62,.6),mota])]),
 cactus=()=>{const v=0x3f7f45,brazo=(l,y,h)=>[[cil(.17,.17,.65).rotateZ(-l*Math.PI/2).translate(0,y,0),v],[cil(.17,.15,h).translate(l*.65,y,0),v],[bola(.16,l*.65,y+h,0),v]];
  return kit([[cil(.34,.29,2.6,9),v],[new THREE.SphereGeometry(.29,9,5).translate(0,2.6,0),v],...brazo(1,1.1,1),...brazo(-1,1.5,.7),[bola(.13,0,2.9,0),0xff5f8a]])},
 coral=(h1,h2)=>{const parts=[],rama=(base,dir,l,r,n)=>{const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),dir),fin=base.clone().addScaledVector(dir,l);parts.push([cil(r,r*.7,l,5).applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q)).translate(base.x,base.y,base.z),n?h1:h2]);
   if(n)for(const k of[-1,1])rama(fin,dir.clone().add(V(k*.6,.2,(n%2?k:-k)*.45)).normalize(),l*.75,r*.7,n-1);else parts.push([bola(r*1.5,fin.x,fin.y,fin.z),h2])};rama(V(),V(0,1,0),.9,.22,2);return kit(parts)},
 torre=(h1,h2)=>kit([0,1,2,3,4].map(k=>[rugoso(new THREE.CylinderGeometry([.5,.42,.3,.34,.55][k],[.75,.55,.45,.3,.36][k],.6,9,1),.35).translate(0,.3+k*.58,0),k%2?h2:h1])),
 arco=(h1,h2)=>kit([[rugoso(new THREE.TorusGeometry(1.5,.34,6,14,Math.PI),.3),h1],[bola(.6,1.5,.1,0,.8),h2],[bola(.7,-1.5,.1,0,.9),h2]]);
function mallaR(P,dir){const g=P.casters[0].geometry,a=g.attributes.position,W=g.parameters.widthSegments,H=g.parameters.heightSegments;
 const u=(Math.atan2(dir.z,-dir.x)/(2*Math.PI)+1)%1,v=Math.acos(clamp(dir.y,-1,1))/Math.PI,ix=Math.floor(u*W),iy=Math.floor(v*H),ray=new THREE.Ray(V(),dir),t=V();
 for(const dy of[0,-1,1])for(const dx of[0,-1,1]){const x=(ix+dx+W)%W,y=iy+dy;if(y<0||y>=H)continue;const k=(yy,xx)=>V().fromBufferAttribute(a,yy*(W+1)+xx),p=k(y,x+1),q=k(y,x),m=k(y+1,x),n=k(y+1,x+1);
  if(ray.intersectTriangle(p,q,n,false,t)||ray.intersectTriangle(q,m,n,false,t))return t.length()}return 0}
function nieveSuave(P){const c=P.casters[0].geometry.attributes.color,a=c.array;for(let i=0;i<a.length;i++)if(a[i]>.55)a[i]=.55+(a[i]-.55)*.25;c.needsUpdate=true}
function anochecer(P){P.root.traverse(o=>{const m=o.material;if(!m||!m.isMeshStandardMaterial||m.userData.noche)return;m.userData.noche=1;const antes=m.onBeforeCompile,clave=m.customProgramCacheKey();
 m.onBeforeCompile=(sh,ren)=>{antes.call(m,sh,ren);sh.uniforms.nCentro={value:P.root.position};sh.uniforms.nSol={value:P.sunDir};
  sh.vertexShader='varying vec3 nPos;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nnPos=(modelMatrix*q).xyz;}');
  sh.fragmentShader='varying vec3 nPos;uniform vec3 nCentro,nSol;\n'+sh.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n{float dia=smoothstep(-.12,.22,dot(normalize(nPos-nCentro),nSol));reflectedLight.directDiffuse*=dia;reflectedLight.directSpecular*=dia;}')};
 m.customProgramCacheKey=()=>clave+'noche'})}
function paisaje(P,i,root,std){P.props=[];
 const put=(n,geo,minS,maxS,{tono=0xffffff,hunde=.15,grupo=30,ancho=.03,x={}}={})=>{if(MOV)n=Math.round(n*.55);if(geo.userData.hierba)n=Math.round(n*.4);
  const im=new THREE.InstancedMesh(geo,std(0xffffff,{vertexColors:true,...x}),n),o=new THREE.Object3D(),base=new THREE.Color(tono).convertSRGBToLinear(),c=new THREE.Color(),up=V(0,1,0),sal=P.props.length*997;
  for(let j=0;j<n;j++){const g=Math.floor(j/grupo)+sal,a=hash(g,i,3),b=hash(3,g,i+9),dir=g%20<9?V((a-.5)*.9,1,(b-.5)*.9).normalize():V().setFromSphericalCoords(1,Math.acos(2*a-1),b*6.283);
   dir.add(V(hash(j,sal,1)-.5,hash(j,sal,2)-.5,hash(j,sal,3)-.5).multiplyScalar(ancho*2)).normalize();
   const r=relieve(P,dir),fuera=dir.angleTo(P.baseDir)<(P.name==='Verdania'?.22:.06)||(P.sea&&r<P.r+3)||(P.rio&&r<P.r-2),h=hash(j,n,i),sc=fuera?0:minS+(maxS-minS)*h*h;
   const sc2=maxS>8&&hash(j,i,11)>.04?sc*.38:sc;o.position.copy(dir).multiplyScalar((mallaR(P,dir)||r)-sc2*(hunde+.1));o.quaternion.setFromUnitVectors(up,dir);o.rotateY(hash(j,i,7)*6.283);o.scale.set(sc2,sc2*(.8+.45*hash(i,j,5)),sc2);o.updateMatrix();im.setMatrixAt(j,o.matrix);
   if(sc2>0&&!geo.userData.hierba){if(!geo.boundingBox)geo.computeBoundingBox();const bb=geo.boundingBox,h=bb.max.y*o.scale.y;
    if(bb.max.x>2.5*bb.max.z)for(const lado of h>1.2?[-1.5,1.5]:[]){const b=V(lado*sc2,0,0).applyQuaternion(o.quaternion).add(o.position);P.solidos.push({b,u:dir.clone(),h:h*.7,r:sc2*.55})}
    else if(h>1.2)P.solidos.push({b:o.position.clone(),u:dir.clone(),h:h*.8,r:sc2*Math.min(.75,bb.max.x*(geo.userData.v?.2:.7))})}
   im.setColorAt(j,c.copy(base).multiplyScalar(.75+.45*hash(j,8,i)))}
  if(geo.userData.v)mecer(im.material,'transformed.x+=sin(T*1.6+instanceMatrix[3].x*.07+instanceMatrix[3].z*.05)*.05*position.y*position.y;');
  im.frustumCulled=false;im.receiveShadow=true;P.props.push(im);P.casters.push(im);root.add(im)};
 put(90,roca(),4,8,{tono:P.high,grupo:2,ancho:.02});put(260,roca(),1.6,3,{tono:P.high,grupo:3,ancho:.02});
 put(450,roca(),.5,1,{tono:P.high,grupo:4,ancho:.02});
 const luz=e=>({emissive:new THREE.Color(e),roughness:.35});
 switch(P.flora){
  case 'hongo':put(800,seta(0xd9cfe8,0x8a45c4,0xc8ffe0),2,8,{x:luz(0x1c0838)});put(800,seta(0xcfe8df,0x2fb8a0,0xfff0a0),1,4,{x:luz(0x05302a)});put(70,seta(0xbfb0d8,0xc0489a,0xffe8ff),14,28,{grupo:4,x:luz(0x280a30)});put(4000,vivo(hierba(mata(0x58c09a))),1,3);break;
  case 'cactus':put(900,cactus(),2,6,{grupo:10,ancho:.05});put(1800,vivo(hierba(mata(0xc9a355))),1,2.5);put(60,arco(0xb4713e,0x9a5a30),9,22,{grupo:2});put(160,torre(0xc4854a,0xe0b878),6,18,{grupo:5});break;
  case 'coral':put(900,vivo(coral(0xff5f86,0xffc2a0)),2,6);put(700,vivo(coral(0xff9a2e,0xffe58a)),1.5,4.5);put(500,vivo(coral(0x8a5cff,0x7ff0ff)),2,5);put(3500,vivo(hierba(mata(0x3fa66a))),1,3.5);put(60,arco(0xd8c58c,0x5f9a78),7,16,{grupo:2});break;
  case 'obsidiana':put(700,cristales(0x241a2c,0x3a2438),2,10,{x:{roughness:.15,metalness:.5}});put(500,cristales(0xff6a18,0xffb030),.7,3,{x:luz(0x7a2000)});put(140,torre(0x2a1a17,0x4a3028),8,24,{grupo:5});break;
  case 'aguja':put(500,torre(0x9a4a28,0xd08a50),3,9,{grupo:8});put(150,torre(0x8a3f22,0xc9824a),10,30,{grupo:5});put(70,arco(0xa34e28,0x7a3418),9,24,{grupo:2});put(2000,vivo(hierba(mata(0x9a6a3a))),.8,2.2);break;
  case 'hielo':put(900,cristales(0xcfeaff,0x7fc4f0),2,8,{x:luz(0x0a2a40)});put(120,cristales(0xe8f8ff,0x9ad8ff),10,26,{grupo:5,x:luz(0x0c3050)});put(1200,roca(),.8,3,{tono:0xf4fbff});break;
  default:put(2000,vivo(pino()),2.5,8,{grupo:60,ancho:.04});put(900,vivo(frondoso()),2,6,{grupo:25});put(5000,vivo(hierba(mata(0x6da83e))),.8,2.4,{grupo:60});
   put(900,kit([[bola(.7,0,.4,0,.75),0x3f7a34],[bola(.5,.5,.3,.2),0x5a963e]]),1,2.6);put(700,kit([[cil(.04,.03,.7,4),0x3f7a34],[bola(.2,0,.8,0,.6),0xffffff]]),1,2,{tono:0xffd34d,grupo:35,ancho:.012});}
}
/* agua, viento y fauna */
const vivo=g=>(g.userData.v=1,g);
function mecer(m,codigo){m.customProgramCacheKey=()=>codigo;m.onBeforeCompile=s=>{s.uniforms.T=TIEMPO;s.vertexShader='uniform float T;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+codigo)};return m}
const enPlataforma=(P,d)=>{if(P.name!=='Verdania'||d.y<.9)return 0;const R=(P.r+P.baseH+2.5)/d.y,x=R*d.x,z=R*d.z;return x>-70&&x<145&&z>-40&&z<220?R:0};
let sinAgua=false;const BUZOS=['crab','manta'],marDe=P=>P.haz==='lava'?0:P.sea?P.r+2.5:P.rio?P.r-4:0,hayAgua=(P,d)=>!enPlataforma(P,d)&&surface(P,d)<marDe(P)-.9;
const nivel=(P,d)=>enPlataforma(P,d)||Math.max(surface(P,d),sinAgua?0:marDe(P));
function agua(P,i,root){const col={0:[0x5fd0c0,0x0f4f7a],2:[0xbdf0f4,0x2a78a8],4:[0x6affd8,0x0c5a68],6:[0x58e0cc,0x08406a],5:[0x6fe0c8,0x11607a]}[i];if(col===undefined)return;
 const N=P.r+(P.sea?2.5:-4),g=new THREE.SphereGeometry(N,MOV?200:320,MOV?150:240),p=g.attributes.position,d=V(),prof=[];
 for(let v=0;v<p.count;v++){d.fromBufferAttribute(p,v).normalize();prof.push(N-relieve(P,d))}
 g.setAttribute('prof',new THREE.Float32BufferAttribute(prof,1));
 const m=new THREE.MeshStandardMaterial({roughness:.16,metalness:.1,transparent:true,emissive:new THREE.Color(i===4?0x043a32:0x000000)});
 m.onBeforeCompile=s=>{const c=h=>({value:new THREE.Color(h).convertSRGBToLinear()});Object.assign(s.uniforms,{T:TIEMPO,orilla:c(col[0]),fondo:c(col[1])});
  s.vertexShader='attribute float prof;varying float vp;varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position;vp=prof;');
  s.fragmentShader='uniform float T;uniform vec3 orilla,fondo;varying float vp;varying vec3 wp;\n'+s.fragmentShader
  .replace('#include <color_fragment>','#include <color_fragment>\nfloat hondo=smoothstep(0.,9.,vp);float esp=1.-smoothstep(.3,2.2,vp+sin(wp.x*.3+wp.z*.25+T*1.6)*.7);diffuseColor.rgb=mix(mix(orilla,fondo,hondo),vec3(.85),esp*.7);diffuseColor.a=max(mix(.5,.92,hondo),esp*.8);')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nvec3 ola=vec3(cos(wp.x*.23+T*1.4)+cos((wp.x+wp.z)*.11-T),cos(wp.y*.19-T*1.2),cos(wp.z*.27+T*1.1)+cos((wp.z-wp.y)*.13+T*.8));normal=normalize(normal+(viewMatrix*vec4(ola,0.)).xyz*.07*(1.-smoothstep(250.,1100.,length(vViewPosition))));')};
 const om=new THREE.Mesh(g,fxMat(m,P,0,true));om.userData.agua=1;root.add(om)}
function vida(P,i,root,std){agua(P,i,root);P.fauna=[];
 const tinta=[0xfdfbf2,0xffd9a0,0xd8f4ff,0xffb060,0x9affe0,0xfff0c0,0xff9ac8][i];
 const n=700,pos=[];for(let j=0;j<n;j++){const d=V((hash(j,i,1)-.5)*.6,1,(hash(j,i,2)-.5)*.6).normalize(),r=Math.max(surface(P,d),P.r)+2+hash(j,i,3)*26;pos.push(d.x*r,d.y*r,d.z*r)}
 const pts=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(pos,3)),mecer(new THREE.PointsMaterial({color:tinta,size:.8,transparent:true,opacity:.8,depthWrite:false}),'transformed+=vec3(sin(T*.6+position.z),sin(T*.9+position.x)*.6,cos(T*.5+position.y))*2.5;'));
 }
const bicho=new THREE.Object3D();
let estela=0;
function vida_tick(t){TIEMPO.value=t;
 if(t-estela>.06){estela=t;const P=near();if((P.rio||P.sea)&&P.haz!=='lava'){const d=ship.position.clone().sub(P.pos),alt=d.length();d.normalize();const N=P.r+(P.sea?2.5:-4);
  if(alt-N<18&&surface(P,d)<N)emit(d.multiplyScalar(N+.5).add(P.pos),5,9,0xcfefff,.6)}}for(const P of defs)for(const f of P.fauna){if(!f.im.visible)continue;
 for(let j=0;j<f.n;j++){const g=Math.floor(j/(f.tipo==='ave'?10:6)),ave=f.tipo==='ave',w=t*(ave?.045:.004)*(g%2?1:-1),
   cx=(hash(g,f.n,1)-.5)*.5,cz=(hash(g,f.n,2)-.5)*.5,rad=ave?.05+.04*hash(g,3,f.n):.012,a=w*(ave?3:6)+(ave?(j%10)*.09:j%6*1.05);
  const d=V(cx+Math.cos(a)*rad+(hash(j,5,1)-.5)*.02,1,cz+Math.sin(a)*rad+(hash(j,6,1)-.5)*.02).normalize();
  if(Math.abs(cx)<.09&&Math.abs(cz)<.09&&!ave)d.set(cx<0?cx-.12:cx+.12,1,d.z).normalize();
  const r=Math.max(surface(P,d),P.r+(P.sea?3:0));
  bicho.position.copy(d).multiplyScalar(r+(ave?35+g*7+Math.sin(t+j)*3:0));bicho.up.copy(d);
  const s=Math.sign(w),av=V(-Math.sin(a)*s,0,Math.cos(a)*s);av.addScaledVector(d,-av.dot(d)).add(bicho.position);
  bicho.lookAt(av);bicho.scale.setScalar(ave?1.6:1.5);bicho.updateMatrix();f.im.setMatrixAt(j,bicho.matrix)}
 f.im.instanceMatrix.needsUpdate=true}}
/* === gráficos: PBR, dispersión, nubes volumétricas, partículas GPU, geometría cercana, desenfoque === */
function pbr(m){if(!pbr.t){const N=256,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),img=x.createImageData(N,N),H=new Float32Array(N*N);
  for(const[f,a]of[[4,.5],[8,.25],[16,.15],[32,.1]]){const G=Array.from({length:f*f},Math.random);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const u=i*f/N,v=j*f/N,a0=u|0,b0=v|0,s=(u-a0)**2*(3-2*(u-a0)),t=(v-b0)**2*(3-2*(v-b0)),g=(p,q)=>G[(q%f)*f+p%f];H[j*N+i]+=a*((g(a0,b0)*(1-s)+g(a0+1,b0)*s)*(1-t)+(g(a0,b0+1)*(1-s)+g(a0+1,b0+1)*s)*t)}}
  const h=(i,j)=>H[((j+N)%N)*N+(i+N)%N];for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=(j*N+i)*4;img.data[k]=128+(h(i-1,j)-h(i+1,j))*900;img.data[k+1]=128+(h(i,j-1)-h(i,j+1))*900;img.data[k+2]=h(i,j)*255;img.data[k+3]=255}
  x.putImageData(img,0,0);pbr.t=new THREE.CanvasTexture(c);pbr.t.wrapS=pbr.t.wrapT=THREE.RepeatWrapping}
 const antes=m.onBeforeCompile,clave=m.customProgramCacheKey();
 m.onBeforeCompile=(s,r)=>{antes.call(m,s,r);s.uniforms.mapaP={value:pbr.t};
  s.vertexShader='varying vec3 pP,pN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npP=position;pN=normal;');
  s.fragmentShader='uniform sampler2D mapaP;'+(s.fragmentShader.includes('uniform float est,kT;')?'':'uniform float kT;')+'varying vec3 pP,pN;\n'+s.fragmentShader
  .replace('#include <roughnessmap_fragment>',`vec3 W=pow(abs(normalize(pN)),vec3(4.));W/=W.x+W.y+W.z;float cerca=(1.-smoothstep(150.,900.,length(vViewPosition)))*kT;
   vec3 tx=vec3(.5),ty=tx,tz=tx;float gr=.5;if(kT>0.){tx=texture2D(mapaP,pP.zy/48.).rgb;ty=texture2D(mapaP,pP.xz/48.).rgb;tz=texture2D(mapaP,pP.xy/48.).rgb;gr=texture2D(mapaP,(pP.xz+pP.yy)/260.).b;}float alt=tx.b*W.x+ty.b*W.y+tz.b*W.z;
   diffuseColor.rgb*=mix(1.,.78+.44*alt,cerca)*mix(1.,.9+.2*gr,kT);
   float roughnessFactor=clamp(roughness-.45*(alt-.45),.35,1.);`)
  .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {vec3 dx=vec3(0.,tx.g-.5,tx.r-.5),dy=vec3(ty.r-.5,0.,ty.g-.5),dz=vec3(tz.r-.5,tz.g-.5,0.);normal=normalize(normal+(viewMatrix*vec4(dx*W.x+dy*W.y+dz*W.z,0.)).xyz*.7*cerca);}`)};
 m.customProgramCacheKey=()=>clave+'pbr';return m}
const DISPERSION='uniform vec3 c,s,m;uniform float o,r0,r1;varying vec3 w;void main(){vec3 e=cameraPosition-m,d=normalize(w-cameraPosition);float b=dot(e,d),h1=b*b-dot(e,e)+r1*r1;if(h1<0.)discard;float t0=max(0.,-b-sqrt(h1)),t1=-b+sqrt(h1),h0=b*b-dot(e,e)+r0*r0;if(h0>0.&&-b-sqrt(h0)>0.)t1=-b-sqrt(h0);float paso=(t1-t0)/10.,E=r1-r0;vec3 suma=vec3(0.);float prof=0.;for(int i=0;i<10;i++){vec3 p=e+d*(t0+paso*(float(i)+.5));float h=max(0.,(length(p)-r0)/E),den=exp(-h*9.)*paso/E;prof+=den;float mu=dot(normalize(p),s);vec3 luz=mix(vec3(1.,.38,.14),c,smoothstep(-.05,.4,mu))*smoothstep(-.3,.15,mu);luz=mix(luz,luz*vec3(.35,.55,1.),smoothstep(.1,.5,h));suma+=luz*den*exp(-prof*1.5);}float halo=pow(max(dot(d,s),0.),24.);vec3 col=suma*7.*(.75+.25*pow(dot(d,s),2.))+vec3(1.,.8,.55)*halo*prof*2.5;gl_FragColor=vec4(col,o);}';
function nubes(P,i){const r0=P.r+P.amp*.9+25,r1=r0+75,mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,
  uniforms:{s:{value:P.sunDir.clone()},k:{value:[.5,.62,.46,.54,.43,.68,.42][i]},t:{value:new THREE.Color([0xffffff,0xf0c49a,0xe8f4ff,0x6a4a40,0xcba8ff,0xf2d8a0,0xd8e4ee][i])},cam0:{value:V()},r0:{value:r0},r1:{value:r1}},
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 s,t,cam0;uniform float k,r0,r1;varying vec3 p;
  float hs(vec3 q){q=fract(q*.3183+.1);q*=17.;return fract(q.x*q.y*q.z*(q.x+q.y+q.z));}
  float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float den(vec3 q){float h=clamp((length(q)-r0)/(r1-r0),0.,1.);float n=ns(q/170.)*.6+ns(q/65.)*.28+ns(q/24.)*.12;return smoothstep(k,k+.16,n)*4.*h*(1.-h);}
  void main(){bool fuera=length(cam0)>r1;if(fuera&&!gl_FrontFacing)discard;vec3 d=normalize(p-cam0);float b=dot(cam0,d),h1=b*b-dot(cam0,cam0)+r1*r1;if(h1<0.)discard;float a=max(0.,-b-sqrt(h1)),z=-b+sqrt(h1),h0=b*b-dot(cam0,cam0)+r0*r0;
  if(h0>0.){if(length(cam0)<r0)a=-b+sqrt(h0);else if(-b-sqrt(h0)>0.)z=-b-sqrt(h0);}z=min(z,a+420.);float paso=(z-a)/float(N),al=0.;vec3 col=vec3(0.);float j=hs(vec3(gl_FragCoord.xy,1.));
  for(int i=0;i<N;i++){vec3 q=cam0+d*(a+paso*(float(i)+j));float dn=den(q);if(dn>.01){float luz=clamp(.6+(dn-den(q+s*20.))*.9,.15,1.)*(.06+.94*smoothstep(-.2,.45,dot(normalize(q),s)));float x=(1.-al)*(1.-exp(-dn*paso*.045));col+=t*luz*x;al+=x;if(al>.95)break;}}
  if(al<.01)discard;gl_FragColor=vec4(col/al,al);}`.replace(/\bN\b/g,MOV?'8':'14')});
 const m=new THREE.Mesh(new THREE.SphereGeometry(r1,96,64),mat);m.onBeforeRender=()=>{m.worldToLocal(mat.uniforms.cam0.value.copy(cam.position));mat.uniforms.s.value.copy(P.sunDir).applyQuaternion(m.quaternion.clone().invert())};return m}
const REF={refM:{value:new THREE.Matrix4()},refT:{value:null},refK:{value:0}};
function fxMat(m,P,ss,esAgua){const antes=m.onBeforeCompile,clave=m.customProgramCacheKey();
 m.onBeforeCompile=(s,r)=>{antes.call(m,s,r);const nA=P.haz==='lava'?0:P.sea?P.r+2.5:P.rio?P.r-4:0;
  Object.assign(s.uniforms,{T:TIEMPO,sol:{value:P.sunDir},centro:{value:P.pos},nivelN:{value:nA||P.r},nA:{value:nA},bruma:{value:new THREE.Color(P.sky).convertSRGBToLinear()},ss:{value:ss}},REF);
  s.vertexShader='varying vec3 wW,lP;uniform mat4 refM;varying vec4 vR;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nlP=q.xyz;q=modelMatrix*q;wW=q.xyz;vR=refM*q;}');
  let f='uniform float nivelN,nA,ss,refK;uniform vec3 sol,centro,bruma;uniform sampler2D refT;varying vec3 wW,lP;varying vec4 vR;\n'+(s.fragmentShader.includes('uniform float T')?'':'uniform float T;\n')+s.fragmentShader;
  if(!esAgua)f=f.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   {float prof=nA-length(lP);if(prof>0.){vec2 k=lP.xz+lP.yy;float cau=pow(1.-abs(sin(k.x*.45+sin(k.y*.31+T))),5.)+pow(1.-abs(sin(k.y*.43+sin(k.x*.27-T*1.2))),5.);diffuseColor.rgb+=vec3(.2,.42,.45)*cau*exp(-prof*.16);}}`);
  s.fragmentShader=f.replace('#include <tonemapping_fragment>',`{vec3 Vd=normalize(vViewPosition);float dia=smoothstep(-.1,.3,dot(normalize(lP),sol)),fres=pow(1.-clamp(abs(dot(normal,Vd)),0.,1.),4.);
   ${esAgua?'gl_FragColor.rgb=mix(gl_FragColor.rgb,bruma*dia,fres*.5);if(refK>0.&&vR.w>0.){vec3 rf=texture2DProj(refT,vR+vec4(normal.xy*vR.w*.03,0.,0.)).rgb;gl_FragColor.rgb=mix(gl_FragColor.rgb,rf,refK*(.18+.7*fres)*(1.-smoothstep(120.,320.,length(vViewPosition))));}gl_FragColor.a=max(gl_FragColor.a,fres);'
   :'gl_FragColor.rgb+=diffuseColor.rgb*ss*dia*pow(max(dot(-Vd,mat3(viewMatrix)*sol),0.),3.);gl_FragColor.rgb+=bruma*fres*.22*dia;'}
   vec3 ray=wW-cameraPosition;float largo=min(length(ray),900.),suma=0.;vec3 d=normalize(ray);for(int i=0;i<6;i++){vec3 q=cameraPosition+d*largo*(float(i)+.5)/6.-centro;float h=max(length(q)-nivelN,0.);suma+=exp(-h/16.)*(.6+.4*sin(q.x*.035+T*.12)*sin(q.z*.04-T*.09)*sin(q.y*.03));}
   gl_FragColor.rgb=mix(gl_FragColor.rgb,bruma*(.08+.92*dia),min(.6,1.-exp(-suma/6.*largo*.0017)));}
   #include <tonemapping_fragment>`)};
 m.customProgramCacheKey=()=>clave+(esAgua?'fxa':'fx');return m}
function borde(o){o.traverse(x=>{for(const m of[].concat(x.material||[])){if(!m.isMeshStandardMaterial||m.userData.borde)continue;m.userData.borde=1;const antes=m.onBeforeCompile,clave=m.customProgramCacheKey();
 m.onBeforeCompile=(s,r)=>{antes.call(m,s,r);s.fragmentShader=s.fragmentShader.replace('#include <tonemapping_fragment>','gl_FragColor.rgb+=vec3(.35,.5,.75)*pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),3.)*.45;\n#include <tonemapping_fragment>')};
 m.customProgramCacheKey=()=>clave+'borde';m.needsUpdate=true}})}
function iniciarFx(){const F={prev:cam.position.clone(),cuadro:0};
 const N=MOV?900:2000,v=[];for(let b=0;b<7;b++){const a=b*2.4,x=Math.cos(a)*.35,z=Math.sin(a)*.35,h=.7+(b%3)*.35;v.push(x-.09,0,z,x+.09,0,z,x*2,h,z*2)}
 const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();
 F.n=N;F.mata=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),N);F.mata.frustumCulled=false;F.i=N;F.centro=V();S.add(F.mata);
 F.rt=new THREE.Scene();F.oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
 F.post=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{m:{value:null},a:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'uniform sampler2D m;uniform float a;varying vec2 u;void main(){vec2 c=u-.5,d=c*a*dot(c,c)*4.;vec3 s=vec3(0.);for(int i=0;i<6;i++)s+=texture2D(m,u-d*(float(i)/5.)).rgb;gl_FragColor=vec4(s/6.,1.);}'});
 F.rt.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),F.post));
 F.ref=new THREE.WebGLRenderTarget(384,384);F.vc=new THREE.PerspectiveCamera();REF.refT.value=F.ref.texture;return F}
function reflejar(F,P){REF.refK.value=0;const N=P.sea?P.r+2.5:P.rio?P.r-4:0;if(!N||P.haz==='lava'||graficos.bajo)return;
 const n=cam.position.clone().sub(P.pos),alto=n.length()-N;n.normalize();if(alto<.5||alto>110)return;
 const p0=P.pos.clone().addScaledVector(n,N),esp=x=>x.sub(p0).reflect(n).add(p0),vc=F.vc,fwd=V(0,0,-1).applyQuaternion(cam.quaternion);
 vc.position.copy(esp(cam.position.clone()));vc.up.set(0,1,0).applyQuaternion(cam.quaternion).reflect(n);vc.lookAt(esp(cam.position.clone().addScaledVector(fwd,100)));vc.updateMatrixWorld();vc.matrixWorldInverse.copy(vc.matrixWorld).invert();vc.projectionMatrix.copy(cam.projectionMatrix);
 REF.refM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
 const pl=new THREE.Plane().setFromNormalAndCoplanarPoint(n,p0).applyMatrix4(vc.matrixWorldInverse),c=new THREE.Vector4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant),e=vc.projectionMatrix.elements,q=new THREE.Vector4((Math.sign(c.x)+e[8])/e[0],(Math.sign(c.y)+e[9])/e[5],-1,(1+e[10])/e[14]);
 c.multiplyScalar(2/c.dot(q));e[2]=c.x;e[6]=c.y;e[10]=c.z+1;e[14]=c.w;
 const ocultos=[P.atm,P.clouds];P.root.traverse(o=>{if(o.userData.agua)ocultos.push(o)});const antes=ocultos.map(o=>o.visible);ocultos.forEach(o=>o.visible=false);
 REF.refT.value=null;R.setRenderTarget(F.ref);R.render(S,vc);R.setRenderTarget(null);REF.refT.value=F.ref.texture;ocultos.forEach((o,i)=>o.visible=antes[i]);REF.refK.value=1}
function graficos(dt,P){const F=graficos.F||(graficos.F=iniciarFx());
 const foco=av.on?av.pos:ship.position,up=foco.clone().sub(P.pos).normalize(),alto=foco.distanceTo(P.pos)-nivel(P,up);
 if(F.cuadro++%45===0){borde(ship);borde(heroe)}
 F.mata.visible=false;
 /* resplandor siempre; desenfoque solo a muy alta velocidad */
 const vel=cam.position.distanceTo(F.prev)/Math.max(dt,.001);F.prev.copy(cam.position);
 const a=vel>3000?0:clamp((vel-350)/700,0,1)*.1;
 if(!graficos.bajo&&a>.001&&!av.on){const tam=R.getDrawingBufferSize(new THREE.Vector2());
  if(!F.tex||F.tex.image.width!==tam.x||F.tex.image.height!==tam.y){if(F.tex)F.tex.dispose();F.tex=new THREE.DataTexture(null,tam.x,tam.y,THREE.RGBFormat);F.tex.minFilter=F.tex.magFilter=THREE.LinearFilter;F.tex.generateMipmaps=false;F.tex.needsUpdate=true;F.post.uniforms.m.value=F.tex;R.initTexture(F.tex)}
  R.copyFramebufferToTexture(new THREE.Vector2(),F.tex);F.post.uniforms.a.value=a;const auto=R.autoClear;R.autoClear=false;R.render(F.rt,F.oc);R.autoClear=auto}
 reflejar(F,P)}
function uniforme(m,P){
 if(!uniforme.t){const N=128,td=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=noise(x/16,y/16,1)*.5+noise(x/4,y/4,7)*.3+hash(x,y,3)*.2;td.set([v*255,v*255,v*255,255],(y*N+x)*4)}
  const t=uniforme.t=new THREE.DataTexture(td,N,N,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true}
 const antes=m.onBeforeCompile,clave=m.customProgramCacheKey(),nA=P.haz==='lava'?0:P.sea?P.r+2.5:P.rio?P.r-4:0;
 m.onBeforeCompile=(s,r)=>{antes.call(m,s,r);s.uniforms.uTri={value:uniforme.t};s.uniforms.uAgua={value:nA};
  s.vertexShader='varying vec3 uP,uN;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nuP=position;uN=normal;');
  s.fragmentShader='uniform sampler2D uTri;uniform float uAgua;varying vec3 uP,uN;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 n=normalize(uN),b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;
 #define TRI(k) (texture2D(uTri,uP.zy*k).r*b.x+texture2D(uTri,uP.xz*k).r*b.y+texture2D(uTri,uP.xy*k).r*b.z)
 float f=TRI(.11),g=TRI(.017),h=TRI(.004),pend=smoothstep(.12,.38,1.-dot(n,normalize(uP)));
 diffuseColor.rgb*=mix(vec3(1.),vec3(.7,.93,.7),clamp((h-.5)*4.,0.,1.));
 if(uAgua>0.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.42,.23),clamp(1.-(length(uP)-uAgua)/5.,0.,1.));
 vec3 roca=vec3(.17,.13,.1)*(.7+.6*step(.5,fract(length(uP)*.22+g)));
 diffuseColor.rgb=min(mix(diffuseColor.rgb,roca,pend),vec3(.62))*(.55+f*.5+g*.2);}`)};
 m.customProgramCacheKey=()=>clave+'uniforme';m.needsUpdate=true}
function makePlanet(P,i){
 P.seed=P.seed||11+i*37;P.casters=null;P.solidos=[];P.baseDir=V(0,1,0);P.baseH=25;P.pico=V(.42*Math.cos(i*2.3),1,.42*Math.sin(i*2.3)).normalize();
 const g=new THREE.SphereGeometry(P.r,MOV?200:320,MOV?150:240),p=g.attributes.position,col=[],c=new THREE.Color(),cs=[P.low,P.mid,P.high,P.top].map(x=>new THREE.Color(x).convertSRGBToLinear()),d=V();
 for(let v=0;v<p.count;v++){d.fromBufferAttribute(p,v).normalize();const r=relieve(P,d),t=clamp((r-P.r)/(P.amp*.75)+(noise(d.x*40,d.y*40,d.z*40)-.5)*.12,0,1)*3,k=Math.min(2,Math.floor(t));
  c.copy(cs[k]).lerp(cs[k+1],t-k);if(P.rio&&r<P.r-.5)c.copy(cs[1]).lerp(cs[3],r<P.r-6?.05:.35);{const agua_=P.sea?P.r+2.5:P.rio?P.r-4:0,hum=noise(d.x*11+P.seed,d.y*11,d.z*11),mancha=noise(d.x*27,d.y*27+P.seed,d.z*27);
   if(r<P.r+P.amp*.45){if(hum>.55)c.multiplyScalar(1-(hum-.55)*1.1);else if(hum<.45)c.lerp(cs[2],(.45-hum)*1.2);c.multiplyScalar(.88+.26*mancha)}
   if(agua_&&P.haz!=='lava'&&r>agua_-3&&r<agua_+3.5)c.lerp(new THREE.Color(0xd9c58c).convertSRGBToLinear(),.75*(1-Math.abs(r-agua_-.25)/3.3))}
  col.push(c.r,c.g,c.b);d.multiplyScalar(r);p.setXYZ(v,d.x,d.y,d.z)}
 g.computeVertexNormals();{const nr=g.attributes.normal,n=V(),roca=cs[2].clone().multiplyScalar(.55);
  for(let v=0;v<p.count;v++){d.fromBufferAttribute(p,v).normalize();n.fromBufferAttribute(nr,v);const k=THREE.MathUtils.smoothstep(1-n.dot(d),.08,.4),m=.82+.36*noise(d.x*14,d.y*14,d.z*14);
   c.setRGB(col[v*3],col[v*3+1],col[v*3+2]).lerp(roca,k).multiplyScalar(m);col[v*3]=c.r;col[v*3+1]=c.g;col[v*3+2]=c.b}}
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 {const W=g.parameters.widthSegments+1,H=g.parameters.heightSegments+1,C=g.attributes.color,R_=new Float32Array(p.count);for(let v=0;v<p.count;v++)R_[v]=Math.hypot(p.getX(v),p.getY(v),p.getZ(v));
  for(let y=3;y<H-3;y++)for(let x=0;x<W;x++){const v=y*W+x,m=(R_[y*W+(x+3)%W]+R_[y*W+(x+W-3)%W]+R_[v+3*W]+R_[v-3*W])/4,k=clamp(1-(m-R_[v])*.028,.55,1.1);C.setXYZ(v,C.getX(v)*k,C.getY(v)*k,C.getZ(v)*k)}}
 const root=new THREE.Group();root.position.copy(P.pos);S.add(root);P.root=root;
 const land=new THREE.Mesh(g,pbr(detail(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92}),[.03,.3,.04,.06,.05,.14,.05][i])));root.add(land);P.casters=[land];
 P.atm=new THREE.Mesh(new THREE.SphereGeometry(P.r*2.3,96,64),new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.BackSide,
  uniforms:{c:{value:new THREE.Color(P.sky)},s:{value:P.sunDir=SOL.clone().sub(P.pos).normalize()},o:{value:1},m:{value:root.position},r0:{value:P.r},r1:{value:P.r*2.3}},
  vertexShader:'varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
  fragmentShader:DISPERSION}));root.add(P.atm);
 P.clouds=new THREE.Mesh(new THREE.SphereGeometry(P.r+P.amp*.9+45,128,96),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{s:{value:P.sunDir},k:{value:[.5,.64,.45,.55,.42,.72,.4][i]},t:{value:new THREE.Color([0xffffff,0xf0c49a,0xe8f4ff,0x4a3430,0xcba8ff,0xf2d8a0,0xd8e4ee][i])}},
  vertexShader:'varying vec3 p,n;void main(){p=normalize(position);n=normalize(mat3(modelMatrix)*p);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 s,t;uniform float k;varying vec3 p,n;'+NOISE+'void main(){float a=smoothstep(k,k+.22,fb(p*6.+fb(p*3.)*2.));float l=smoothstep(-.25,.6,dot(n,s));gl_FragColor=vec4(t*(.04+.96*l),a*.8);}'}));root.add(P.clouds);
 const std=(color,x={})=>new THREE.MeshStandardMaterial({color:new THREE.Color(color).convertSRGBToLinear(),roughness:.9,...x});
 paisaje(P,i,root,std);
 vida(P,i,root,std);
 fxMat(land.material,P,0);uniforme(land.material,P);for(const o of P.props)if(o.isInstancedMesh){fxMat(o.material,P,o.geometry.userData.v?.9:P.flora==='hielo'?.5:0);o.castShadow=true}
 if(P.haz==='lava'){const sea=new THREE.Mesh(new THREE.SphereGeometry(P.r+2.5,192,128),P.haz==='lava'?new THREE.MeshBasicMaterial({color:P.sea}):new THREE.MeshStandardMaterial({color:P.sea,roughness:.15,metalness:.35,transparent:true,opacity:.86}));root.add(sea)}
 if(P.ring){const rg=new THREE.Mesh(new THREE.RingGeometry(P.r*1.5,P.r*2.1,128,4),new THREE.MeshBasicMaterial({color:P.ring,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}));rg.rotation.x=1.25;root.add(rg)}
 const gem=new THREE.OctahedronGeometry(3).scale(.7,1.8,.7),gm=new THREE.MeshStandardMaterial({color:[0x3fe0ff,0xffa53a,0xc48bff,0xff4a3a,0x7dff9a,0xffe066,0x4affd8][i],emissive:[0x1590c0,0xc05a00,0x6a30c0,0xc01800,0x18a050,0xa07800,0x10a088][i],roughness:.2,metalness:.3});
 for(let j=0;j<70;j++){const dir=V((hash(j,1,i)-.5)*1.1,1,(hash(j,2,i)-.5)*1.1).normalize();if(j>50)dir.setFromSphericalCoords(1,hash(j,3,i)*3.14,hash(j,4,i)*6.28);if(dir.angleTo(P.baseDir)<.07)continue;
  const m=new THREE.Mesh(gem,gm);m.position.copy(dir).multiplyScalar(Math.max(surface(P,dir),P.r)+4);m.quaternion.setFromUnitVectors(V(0,1,0),dir);root.add(m);nodes.push({m,P,hp:1,w:m.position.clone().add(P.pos)})}
 const br=P.r+P.baseH,pad=new THREE.Mesh(new THREE.CylinderGeometry(32,36,5,64),std(0x3b4656,{metalness:.5,roughness:.5}));pad.position.set(0,br,0);root.add(pad);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(27,.8,12,96),new THREE.MeshBasicMaterial({color:0xffb52e}));ring.rotation.x=Math.PI/2;ring.position.y=br+3;root.add(ring);
 land.receiveShadow=pad.receiveShadow=true;pad.castShadow=true;
 nieveSuave(P);anochecer(P);
 P.base=P.pos.clone().add(V(0,br+8,0));
 P.tag=document.createElement('div');P.tag.className='m';document.body.append(P.tag);
}
{const p0=defs[0].pos.clone();for(const d of defs){d.pos.sub(p0).multiplyScalar(2.8).add(p0);d.pos.y-=560;d.r*=1.4;d.amp*=1.2}}
defs.forEach(makePlanet);
const sp=[],sc=[],tint=new THREE.Color(),band=V(.3,1,.2).normalize();for(let i=0;i<9000;i++){const v=V().setFromSphericalCoords(1,Math.acos(2*Math.random()-1),Math.random()*6.283);if(i>4000)v.addScaledVector(band,-v.dot(band)*(.75+Math.random()*.25)).normalize();v.multiplyScalar(40000);sp.push(v.x,v.y,v.z);
 tint.setHSL(Math.random()<.5?.6:.09,.6,.8).multiplyScalar(.12+Math.pow(Math.random(),3)*.6);sc.push(tint.r,tint.g,tint.b)}
const stars=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(sp,3)).setAttribute('color',new THREE.Float32BufferAttribute(sc,3)),new THREE.PointsMaterial({size:1.8,sizeAttenuation:false,transparent:true,vertexColors:true,fog:false}));S.add(stars);
const neb=new THREE.Mesh(new THREE.SphereGeometry(41000,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{o:{value:1},b:{value:band}},
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform float o;uniform vec3 b;varying vec3 d;'+NOISE+'void main(){float m=exp(-pow(dot(d,b)*3.5,2.)),n=fb(d*4.),k=fb(d*9.+7.);vec3 c=mix(vec3(.05,.08,.2),vec3(.22,.09,.2),k)*m*n*1.3+vec3(.02,.05,.09)*smoothstep(.55,.9,fb(d*2.+3.));c*=1.-.6*m*smoothstep(.5,.75,k);gl_FragColor=vec4(c,o);}'}));stars.add(neb);

/* nave */
const ship=new THREE.Group();S.add(ship);ship.position.copy(defs[0].base).add(V(0,6,0));
let mixer,clips=[],claw=1,clawWant=1;
const FLOTA={
 crab:{name:'CRAB MK-V',rol:'Minera equilibrada con pinzas retráctiles',vel:1,cap:0,drill:1,dmg:1,noz:[[-2.04,-.06,-3],[-.96,-.06,-3.6],[.96,-.06,-3.6],[2.04,-.06,-3]],bx:.9,bz:4.2},
 colibri:{name:'COLIBRÍ',rol:'Exploradora: muy rápida, poca bodega y casco frágil',vel:1.5,cap:-30,drill:.7,dmg:1.4,noz:[[-.9,.01,-2.4],[-.9,.01,-2.4],[.9,.01,-2.4],[.9,.01,-2.4]],bx:3.87,bz:.5},
 mamut:{name:'MAMUT',rol:'Carguera: enorme bodega y casco duro, pero lenta',vel:.75,cap:80,drill:1.1,dmg:.6,noz:[[-2.73,.69,-2.8],[-2.01,-.45,-3.2],[2.01,-.45,-3.2],[2.73,.69,-2.8]],bx:.54,bz:5.25},
 manta:{name:'MANTA',rol:'Ala volante de largo alcance: rápida y estable',vel:1.3,cap:-10,drill:.8,dmg:1.1,noz:[[-1.05,.2,-2.95],[-1.05,.2,-2.95],[1.05,.2,-2.95],[1.05,.2,-2.95]],bx:.6,bz:3.6},
 tejon:{name:'TEJÓN',rol:'Industrial: taladro potente y casco reforzado',vel:.9,cap:30,drill:1.5,dmg:.75,noz:[[-2.85,.21,-2.15],[-.51,0,-3.75],[.51,0,-3.75],[2.85,.21,-2.15]],bx:.84,bz:4.8}};
/* tren propio de cada nave: [x,z] de cada apoyo, tipo de pie y colores */
Object.assign(FLOTA,{juggernaut:{name:'JUGGERNAUT',rol:'Fragata artillada: la nave más grande. Dispara con T',vel:.6,cap:240,drill:1.2,dmg:.3,armas:[[0,1.8,7.4],[0,2.1,4.1],[-2.76,.9,-.8],[2.76,.9,-.8]],noz:[[-1.44,-.42,-10.35],[1.44,-.42,-10.35],[-3,-.18,-7.45],[3,-.18,-7.45]],bx:.6,bz:11}});
/* fabricante, clase, tamaño, cámara y agilidad de cada nave */
for(const [k,marca,clase,esc,cam,giro] of[['crab','Abisal Industrial','Media',1,1,1],['colibri','Céfiro Aeroespacial','Ligera',.7,.8,1.25],['manta','Céfiro Aeroespacial','Ligera',.9,.95,1.1],['tejon','Forja Titán','Media',1.15,1.15,.9],['mamut','Forja Titán','Pesada',1.5,1.45,.75],['juggernaut','Bastión Naval','Juggernaut',2.2,3.6,.45]])Object.assign(FLOTA[k],{marca,clase,esc,cam,giro});
const TRENES={corsario:{p:[[-2,4.5],[2,4.5],[-2,-4.5],[2,-4.5]],pie:'placa',casco:0x1b1a1f,acento:0x8a6a2a},
 juggernaut:{p:[[-2.8,3.6],[2.8,3.6],[-2.8,-4.2],[2.8,-4.2]],pie:'placa',casco:0x3c424c,acento:0x8c1a14},
 colibri:{p:[[0,2.6],[-1,-1],[1,-1]],pie:'rueda',casco:0xb9c0c8,acento:0x0b3f8f},
 mamut:{p:[[-1.6,1.4],[1.6,1.4],[-1.6,-1.7],[1.6,-1.7]],pie:'placa',casco:0x3b4048,acento:0xd98a12},
 manta:{p:[[0,2.3],[-1.7,-.9],[1.7,-.9]],pie:'patin',casco:0xc9ccd4,acento:0x17a9c0},
 tejon:{p:[[-1.15,1.6],[1.15,1.6],[-1.15,-1.5],[1.15,-1.5]],pie:'garra',casco:0x46521f,acento:0xe0a010}};
/* naves procedurales: bote y crucero */
let madre=null;
const lin=c=>new THREE.Color(c).convertSRGBToLinear(),nm=(c,o)=>new THREE.MeshStandardMaterial({color:lin(c),roughness:.42,metalness:.45,...o}),nl=c=>new THREE.MeshBasicMaterial({color:c});
const chapas={};
function chapa(base,rep){const k=base+rep;if(chapas[k])return chapas[k];const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,512,512);
 for(let i=0;i<90;i++){const a=(Math.random()*16|0)*32,b=(Math.random()*16|0)*32,w=32*(1+Math.random()*4|0),h=32*(1+Math.random()*2|0);x.fillStyle=Math.random()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.11)';x.fillRect(a,b,w,h);
  x.strokeStyle='rgba(0,0,0,.45)';x.lineWidth=2;x.strokeRect(a,b,w,h);x.fillStyle='rgba(0,0,0,.4)';for(const[p,q]of[[6,6],[w-8,6],[6,h-8],[w-8,h-8]])x.fillRect(a+p,b+q,3,3)}
 for(let i=0;i<260;i++){x.fillStyle='rgba(30,22,14,'+Math.random()*.14+')';x.fillRect(Math.random()*512,Math.random()*512,1+Math.random()*3,6+Math.random()*28)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;
 return chapas[k]=new THREE.MeshStandardMaterial({map:t,roughness:.45,metalness:.4,side:THREE.DoubleSide})}
const np=(G,geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;G.add(o);return o};
const nb=(x,y,z)=>new THREE.BoxGeometry(x,y,z),nc=(a,b,h,n=20)=>new THREE.CylinderGeometry(a,b,h,n),eje=g=>g.rotateX(Math.PI/2);
const torno=(p,n=40)=>eje(new THREE.LatheGeometry(p.map(([r,z])=>new THREE.Vector2(r,z)),n));
const aroZ=(G,r,t,m,x,y,z)=>np(G,new THREE.TorusGeometry(r,t,10,40),m,x,y,z);
const dibujo=d=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><rect width="160" height="90" fill="#0a1626"/>'+d+'</svg>');
function cuerpoBote(){const G=new THREE.Group(),piel=chapa('#c8ccd0',2),osc=nm('#2a2f37'),acero=nm('#8d97a3',{metalness:.7}),naranja=nm('#e07a1f'),luz=nl(0x7fe4ff);
 np(G,torno([[.3,-1.08],[.52,-1.02],[.66,-.86],[.73,-.6],[.74,.45],[.7,.62]]),piel);
 for(const[z,r,m]of[[-.86,.68,osc],[-.45,.755,naranja],[.3,.755,osc],[.62,.72,acero]])aroZ(G,r,.045,m,0,0,z);
 np(G,torno([[.34,-1.38],[.44,-1.34],[.3,-1.14],[.24,-1.06]]),nm('#4a3f3a',{side:THREE.DoubleSide,metalness:.8}));aroZ(G,.36,.03,nl(0xff8a30),0,0,-1.34);np(G,new THREE.CircleGeometry(.3,24),nl(0x9fd8ff),0,0,-1.12);
 for(let i=0;i<8;i++){const a=i*Math.PI/4+.39,c=Math.cos(a),n=Math.sin(a);np(G,nb(.07,.04,.62),osc,c*.75,n*.75,-.08).rotation.z=a+Math.PI/2}
 for(const x of[-1,1]){np(G,nb(.16,.3,.56),osc,x*.79,.05,-.3);for(const y of[-.08,.18])np(G,nc(.05,.07,.09,10),acero,x*.9,y,-.3).rotation.z=Math.PI/2;np(G,nb(.02,.06,.5),luz,x*.755,.22,.12);np(G,new THREE.SphereGeometry(.045,8,8),nl(x<0?0xff3020:0x30ff70),x*.89,.05,-.04)}
 np(G,nb(.34,.1,.66),piel,0,.76,-.35);np(G,nc(.012,.012,.55,6),acero,.12,1.05,-.6);np(G,new THREE.SphereGeometry(.035,8,8),nl(0xff3020),.12,1.34,-.6);
 np(G,new THREE.CircleGeometry(.66,40),osc,0,0,.5);np(G,nb(.34,.55,.12),nm('#5a3a28',{metalness:.1}),0,-.1,.57);np(G,nb(.7,.14,.18),osc,0,-.34,.86).rotation.x=-.3;
 for(const x of[-.2,0,.2])np(G,nb(.15,.08,.01),nl(x?0x5fd8ff:0xffb52e),x,-.29,.955).rotation.x=-.3;return G}
function cupula(){const cup=new THREE.Group(),acero=nm('#8d97a3',{metalness:.7}),osc=nm('#22262d');cup.position.y=-.68;
 np(cup,eje(new THREE.SphereGeometry(.68,40,20,0,Math.PI*2,0,Math.PI/2)),new THREE.MeshStandardMaterial({color:lin('#7fd4ff'),metalness:.9,roughness:.04,transparent:true,opacity:.34,side:THREE.DoubleSide,depthWrite:false})).castShadow=false;
 aroZ(cup,.69,.06,acero,0,0,0);
 return cup}
function patasBote(){const acero=nm('#8d97a3',{metalness:.7}),osc=nm('#22262d');
 for(const x of[-1,1])for(const z of[-.6,.3]){const g=new THREE.Group();g.position.set(x*.42,-.6,z);legs.add(g);const b=np(g,nc(.055,.055,.4,10),osc,x*.07,-.15,0);b.rotation.z=x*.45;np(g,nc(.032,.032,.26,8),acero,x*.16,-.36,0);np(g,nc(.11,.15,.08,14),osc,x*.16,-.48,0);
  g.userData={tren:v=>{g.visible=v>.01;g.scale.y=Math.max(.01,v)}}}
 hatch=new THREE.Group();hatch.position.set(0,.68,.66);legs.add(hatch); hatch.add(cupula());
 rampA=1.6;clear=1.12;cabin=new THREE.PointLight(0xffb566,0,5);cabin.position.set(0,.1,.8);legs.add(cabin)}
function losaN(G,pts,h,y,m,b=.5){const f=new THREE.Shape(),todo=pts.concat(pts.slice().reverse().map(([x,z])=>[-x,z]));todo.forEach(([x,z],i)=>i?f.lineTo(x,-z):f.moveTo(x,-z));
 return np(G,new THREE.ExtrudeGeometry(f,{depth:h,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:1}).rotateX(-Math.PI/2),m,0,y,0)}
/* casco por secciones octogonales: [z, semiancho, yBajo, yAlto] */
function casco8(G,sec,m,x0=0,cx=.6,cy=.3){const P=[],U=[],aro=([z,w,b,t])=>{const h=(t-b)*cy;return[[w*cx,b],[w,b+h],[w,t-h],[w*cx,t],[-w*cx,t],[-w,t-h],[-w,b+h],[-w*cx,b]].map(([x,y])=>[x+x0,y,z])};
 const tri=(...v)=>{for(const p of v){P.push(...p);U.push(p[2],p[0]+p[1])}};
 for(let i=0;i<sec.length-1;i++){const a=aro(sec[i]),b=aro(sec[i+1]);for(let j=0;j<8;j++){const k=(j+1)%8;tri(a[j],a[k],b[k]);tri(a[j],b[k],b[j])}}
 const ini=aro(sec[0]),fin=aro(sec[sec.length-1]);for(let j=1;j<7;j++){tri(ini[0],ini[j+1],ini[j]);tri(fin[0],fin[j],fin[j+1])}
 const g=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(P,3)).setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeVertexNormals();return np(G,g,m)}
function cuerpoCrucero(){const G=new THREE.Group(),casco=chapa('#8b939e',.09),blindaje=chapa('#4a525f',.12),osc=nm('#20252d'),acero=nm('#8d97a3',{metalness:.7}),rojo=nm('#9c2018'),luz=nl(0xffd9a0),azul=nl(0x5fd8ff),amarillo=nl(0xffb52e);
 /* proa en lanza, centro con hangar, popa estrechada */
 casco8(G,[[14,12,-8,9],[28,11,-6.5,6.5],[46,6,-4.5,3],[62,3,-2.5,1],[76,.6,-1,0]],casco);
 casco8(G,[[-52,7,-4,5],[-40,12,-8,9],[-14,12,-8,9]],casco,0,.7,.25);
 casco8(G,[[-14,12,-8,-4],[14,12,-8,-4]],blindaje,0,.93,.12);casco8(G,[[-14,12,6,9],[14,12,6,9]],blindaje,0,.93,.12);
 casco8(G,[[-30,2,-11,-8],[-6,5,-11,-8],[22,4,-10.5,-7.5],[48,1,-6,-4]],blindaje);
 casco8(G,[[-40,4,9,10],[-32,7,9,12],[-14,6,9,11],[8,3,9,10],[24,1,6.5,7]],blindaje);
 casco8(G,[[-34,5,11,15],[-26,5,11,17],[-19,3,11,14]],casco);np(G,nb(7.6,.7,.3),azul,0,14.6,-20.4).rotation.x=-.5;
 for(const x of[-1,1]){
  /* barquillas de motor en pilones, con aletas */
  casco8(G,[[-58,3.2,-4.5,3.5],[-48,4.5,-6,5],[-34,4,-5,4],[-24,1,-2,1]],casco,x*18);np(G,nb(9,1.6,10),blindaje,x*13,-.5,-42);
  casco8(G,[[-52,.35,5,13],[-44,.35,5,8],[-38,.35,4,5]],rojo,x*18,.7,.2);np(G,nb(.2,.5,18),azul,x*22.55,-.5,-43);np(G,new THREE.SphereGeometry(.45,8,8),nl(x<0?0xff3020:0x30ff70),x*22.8,1,-48);
  for(const y of[2,-3]){np(G,torno([[2.3,-61.5],[2.4,-60.5],[1.8,-58.5],[1.4,-57]]),nm('#3a3f48',{side:THREE.DoubleSide,metalness:.8}),x*18,y,0);aroZ(G,2,.15,azul,x*18,y,-59.8);np(G,new THREE.CircleGeometry(1.6,24),nl(0x9fd8ff),x*18,y,-58.2).rotation.y=Math.PI}
  /* marco inclinado de la entrada lateral */
  for(const z of[-14.6,14.6]){casco8(G,[[z-1,.8,-7,8],[z+1,.8,-7,8]],acero,x*12.1,.3,.2);for(let i=0;i<5;i++)np(G,nb(.2,.9,2.05),i%2?osc:amarillo,x*12.95,-3+i*1.8,z)}
  for(const y of[-4.3,6.3])np(G,nb(.5,.35,27),azul,x*12,y,0);
  for(let i=0;i<10;i++){np(G,nb(.1,.3,1),luz,x*12.05,1.5,-36+i*2);if(i<6)np(G,nb(.1,.3,.9),luz,x*(11.95-i*.17),.5,16+i*1.8)}
  np(G,nb(.3,.6,20),rojo,x*12.1,4.2,-27)}
 const malla=new THREE.MeshBasicMaterial({color:0x5fd8ff,transparent:true,opacity:.05,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending});
 for(const x of[-11.8,11.8]){const p=np(G,new THREE.PlaneGeometry(27,10),malla,x,1,0);p.rotation.y=Math.PI/2;p.castShadow=false}
 for(const z of[-9,0,9]){np(G,nb(18,.12,.5),luz,0,5.92,z);np(G,nb(22,.06,.3),amarillo,0,-3.96,z)}
 for(const x of[-6,6])np(G,nb(.3,.06,24),nl(0xdfe8f2),x,-3.95,0);for(const z of[-13.9,13.9]){np(G,nb(14,.25,.15),azul,0,3,z);for(const x of[-10,-4,4,10])np(G,nb(.4,9.8,.3),acero,x,1,z)}
 for(const[x,y,z]of[[0,9.6,3],[0,9,20],[-7,9.4,-8],[7,9.4,-8]]){np(G,nc(1.8,2.3,.9,16),osc,x,y,z);np(G,nc(.9,1.5,1.1,8),blindaje,x,y+.9,z);for(const d of[-.45,.45]){np(G,nc(.18,.24,5.5,10).rotateX(Math.PI/2),acero,x+d,y+1,z+3.4);aroZ(G,.25,.07,osc,x+d,y+1,z+6)}}
 for(const[x,h,z]of[[2.5,8,-29],[-2,5,-31]]){np(G,nc(.1,.18,h,6),acero,x,16+h/2,z);np(G,new THREE.SphereGeometry(.28,8,8),nl(0xff3020),x,16+h,z)}
 np(G,nc(.08,.14,9,6),acero,0,-.5,78).rotation.x=Math.PI/2;return G}
function patasCrucero(){const acero=nm('#aab3be',{metalness:.8}),placa=chapa('#3c434e',.5);
 for(const x of[-8,8])for(const z of[-28,20]){const g=new THREE.Group();g.position.set(x,-8,z);legs.add(g);np(g,nc(1,1,2,12),placa,0,-.8,0);np(g,nc(.55,.55,2.4,12),acero,0,-2.4,0);np(g,nb(3.4,.6,5),placa,0,-3.7,0);
  g.userData={tren:v=>{g.visible=v>.01;g.scale.y=Math.max(.01,v)}}}
 hatch=new THREE.Group();legs.add(hatch);rampA=0;clear=12;cabin=new THREE.PointLight(0xffb566,0,20);cabin.position.set(0,-4,-2);legs.add(cabin)}
FLOTA.bote={name:'BOTE',rol:'Cápsula monoplaza con cúpula de cristal y un propulsor. Muy ágil',marca:'Chatarra Unida',clase:'Diminuta',esc:.55,cam:.6,giro:1.35,vel:.85,cap:-35,drill:.6,dmg:1.4,noz:Array(4).fill([0,0,-2.45]),bx:1.2,bz:1.5,hb:.8,hacer:cuerpoBote,patas:patasBote,
 mini:dibujo('<path d="M42 28H96V66H42L34 58V36Z" fill="#c8ccd0"/><path d="M96 28Q128 47 96 66Z" fill="#7fd4ff"/><path d="M58 28h7v38h-7Z" fill="#e07a1f"/><path d="M34 38L22 34V60L34 56Z" fill="#4a3f3a"/><path d="M50 66l-6 10M84 66l6 10" stroke="#8d97a3" stroke-width="4"/>')};
FLOTA.crucero={name:'CRUCERO ÉGIDA',rol:'Crucero de batalla con hangar: pulsa N para lanzar una nave pequeña',marca:'Bastión Naval',clase:'Capital',esc:3.5,cam:5.5,giro:.35,vel:.55,cap:600,drill:1.6,dmg:.15,
 noz:[[-18,2],[18,2],[-18,-3],[18,-3]].map(([x,y])=>[x/3.5,y/3.5,-61/3.5]),armas:[[0,10.4,10],[0,10.4,25],[-7,10.4,-2],[7,10.4,-2]].map(p=>p.map(v=>v/3.5)),bx:1.5,bz:14,hb:8,hacer:cuerpoCrucero,patas:patasCrucero,
 mini:dibujo('<path d="M152 50L116 40H62L52 34H22V58H60L112 60Z" fill="#8b939e"/><path d="M36 34V20H58L64 34Z" fill="#4a525f"/><path d="M44 25h16v3H44Z" fill="#5fd8ff"/><path d="M38 46h42v7H38Z" fill="#ffd9a0"/><path d="M22 40L8 36V56L22 52Z" fill="#5fd8ff"/>')};
FLOTA.abejita={name:'ABEJITA',rol:'Exploración, reconocimiento y apoyo ligero: ágil y pequeña',marca:'Chatarra Unida',clase:'Ligera',esc:1/.6,cam:.75,giro:1.4,vel:1.4,cap:-32,drill:.6,dmg:1.3,
 noz:[[-.35,-.05,-1.8],[.35,-.05,-1.8],[-2.05,.57,-.65],[2.05,.57,-.65],[-1.9,-.57,-.8],[1.9,-.57,-.8]],tam:[1,1,.6,.6,.6,.6],bx:1.6,bz:1.6,mini:'assets/miniaturas/abejita.jpg'};
FLOTA.abejita.patas=()=>{const mt=(c,r,m)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m}),gris=mt(0x2a2d33,.35,.8),negro=mt(0x101114,.5,.6),ama=mt(0xf0a200,.35,.3);
 clear=hullB+.5;
 for(const[x,z]of[[0,.8],[-.5,-.65],[.5,-.65]]){const base=new THREE.Group(),y=-.5;base.position.set(x,y,z);legs.add(base);
  const pon=(geo,mat)=>{const o=new THREE.Mesh(geo,mat);o.castShadow=true;base.add(o);return o};
  const funda=pon(new THREE.CylinderGeometry(.09,.09,1,14),negro),piston=pon(new THREE.CylinderGeometry(.05,.05,1,14),gris),aro=pon(new THREE.CylinderGeometry(.11,.11,.08,14),ama),pie=pon(new THREE.BoxGeometry(.24,.09,.38),negro);
  base.userData={tren:g=>{const L=Math.max(.05,(y+clear)*g);base.visible=g>.02;funda.scale.y=L*.55;funda.position.y=-L*.275;piston.scale.y=L*.55;piston.position.y=-L*.7;aro.position.y=-L*.55;pie.position.y=-L+.045}};
  base.userData.tren(typeof gear==='number'?gear:1)}};
/* roles: minería y armamento de cada nave */
const arma=(tipo,dano,cad,puntos)=>({armas:puntos,tipo,dano,cad});
for(const[k,o]of Object.entries({
 bote:{mina:false,rol:'Exploradora: sin armas ni minería'},
 abejita:{mina:false,rol:'Exploración, reconocimiento y apoyo ligero',...arma('ligera',.06,.18,[[-.59,-.46,1.99],[.59,-.46,1.99]])},
 colibri:{mina:false,vel:2.4,rol:'Hipersónica: viaje rápido y armas ligeras',...arma('ligera',.07,.16,[[-2.2,0,1],[2.2,0,1]])},
 manta:{mina:false,rol:'Bombardero ligero: bombas torpedo',...arma('torpedo',.9,1.1,[[0,-.9,.5]])},
 crab:{mina:true,rol:'Multipropósito: mina, recolecta, dos cañones ligeros y blaster superior',...arma('ligera',.08,.2,[[-.9,0,4],[.9,0,4]]),blaster:[0,1.7,2]},
 tejon:{mina:true,armas:null,rol:'Recolector minero: taladro potente, sin armas'},
 mamut:{mina:true,armas:null,rol:'Recolector minero pesado: más bodega y más resistente, sin armas'},
 juggernaut:{mina:false,tipo:'pesada',dano:.35,cad:.3,rol:'Artillería pesada: blasters de gran daño, sin minería'},
 crucero:{mina:false,tipo:'pesada',dano:.4,cad:.3,rol:'Crucero de guerra: blasters pesados y casco máximo, sin minería (N: lanzar nave)'}}))Object.assign(FLOTA[k],o);
NAVES.corsario=ASSET["corsario"];
/* Corsario: sin calavera, texturas y adornos */
const texC={};
function texCorsario(tipo){if(texC[tipo])return texC[tipo];const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');
 const base={casco:'#46301f',cubierta:'#80592f',vela:'#e9ddbd',placa:'#4a515e',bronce:'#bd9348',tubo:'#8b94a3'}[tipo];x.fillStyle=base;x.fillRect(0,0,512,512);
 const r=Math.random,f=(a,b,w,h,col)=>{x.fillStyle=col;x.fillRect(a,b,w,h)};
 if(tipo==='casco'||tipo==='cubierta'){for(let y=0;y<512;y+=32){f(0,y,512,32,'rgba('+(r()<.5?'0,0,0,':'255,200,140,')+r()*.12+')');f(0,y,512,3,'rgba(0,0,0,.55)');const j=r()*512|0;f(j,y,3,32,'rgba(0,0,0,.55)');for(const d of[-12,10])f(j+d,y+14,4,4,'#1b1410')}
  for(let i=0;i<500;i++)f(r()*512,r()*512,8+r()*50,1,'rgba(20,10,0,'+r()*.3+')')}
 else if(tipo==='vela'){for(let a=0;a<512;a+=64){f(a,0,2,512,'rgba(110,85,50,.35)');for(let y=0;y<512;y+=10)f(a+5,y,1,5,'rgba(110,85,50,.4)')}
  for(let i=0;i<1800;i++)f(r()*512,r()*512,2+r()*8,1,'rgba(120,95,60,'+r()*.25+')');for(let i=0;i<5;i++){const a=r()*440,b=r()*440;f(a,b,48,40,'rgba(150,115,70,.4)');x.strokeStyle='#6d5434';x.setLineDash([6,5]);x.strokeRect(a+3,b+3,42,34)}}
 else if(tipo==='placa'){for(let a=0;a<512;a+=128)for(let b=0;b<512;b+=64){f(a,b,128,64,'rgba(0,0,0,'+r()*.18+')');x.strokeStyle='rgba(0,0,0,.5)';x.lineWidth=3;x.strokeRect(a,b,128,64);for(const d of[8,116])for(const e of[8,52])f(a+d,b+e,4,4,'#c4a060')}}
 else for(let i=0;i<700;i++)f(r()*512,r()*512,10+r()*60,1,'rgba('+(r()<.5?'0,0,0':'255,245,220')+',.18)');
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return texC[tipo]=t}
function corsarioFino(m){const fuera=[];m.traverse(o=>{if(!o.isMesh)return;const n=o.material.name;if(n==='hueso'||n==='rojo'){fuera.push(o);return}
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,p=g.attributes.position.array,q=g.attributes.normal.array,P=[],N=[],U=[],esc=n==='vela'?.11:.2;
  for(let i=0;i<p.length;i+=9){if(n==='negro'&&Math.min(p[i+2],p[i+5],p[i+8])>17.9)continue;
   const ax=Math.abs(q[i]),ay=Math.abs(q[i+1]),az=Math.abs(q[i+2]);
   for(let v=i;v<i+9;v+=3){P.push(p[v],p[v+1],p[v+2]);N.push(q[v],q[v+1],q[v+2]);if(ax>ay&&ax>az)U.push(p[v+2]*esc,p[v+1]*esc);else if(ay>az)U.push(p[v+2]*esc,p[v]*esc);else U.push(p[v]*esc,p[v+1]*esc)}}
  const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(P,3));h.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));h.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));o.geometry=h;
  if(['casco','cubierta','vela','placa','bronce','tubo'].includes(n)){const M=o.material;M.map=texCorsario(n);M.color.set(0xffffff);if(n==='vela'){M.roughness=.95;M.metalness=0}if(n==='casco'||n==='cubierta'){M.roughness=.75;M.metalness=.08}M.needsUpdate=true}});
 for(const o of fuera)o.parent.remove(o);
 const oro=new THREE.MeshStandardMaterial({name:'adorno',map:texCorsario('bronce'),metalness:.4,roughness:.35}),pon=(g,mat,x,y,z)=>{const o=new THREE.Mesh(g,mat);o.position.set(x,y,z);m.add(o);return o};
 pon(new THREE.TorusGeometry(.62,.14,10,32),oro,0,.8,18.25);pon(new THREE.OctahedronGeometry(.45),new THREE.MeshBasicMaterial({color:0x5fe8ff}),0,.8,18.3);
 for(const l of[-1,1]){pon(new THREE.SphereGeometry(.28,12,10),new THREE.MeshBasicMaterial({color:0xffc056}),l*4,3,-13.3);for(const y of[2.68,3.32])pon(new THREE.CylinderGeometry(.34,.34,.12,12),oro,l*4,y,-13.3)}}
FLOTA.corsario={name:'CORSARIO',rol:'Galeón pirata del vacío: velas solares, cañones de banda y gran bodega. Lento y muy duro',marca:'Hermandad Errante',clase:'Galeón',esc:2.2,cam:3.4,giro:.55,vel:.7,cap:300,drill:1,dmg:.25,mina:false,tipo:'pesada',dano:.3,cad:.35,
 noz:[[0,-.12,-8.7],[-3.96,-1.02,-6.3],[3.96,-1.02,-6.3],[-1.2,-1.38,-8.05],[1.2,-1.38,-8.05],[-1.98,.42,-8.1],[1.98,.42,-8.1]],tam:[1.7,1.7,1.7,1.1,1.1,.9,.9],armas:[[-4,.5,3],[4,.5,3],[-4,.5,-1.5],[4,.5,-1.5]],bx:1,bz:10,mini:'assets/imagenes/imagen_1.jpg'};
let nave='crab';try{const v=localStorage.getItem('nave');if(FLOTA[v])nave=v}catch(e){}
let T=FLOTA[nave],modelo=null,turno=0;const capT=()=>cap+T.cap+(window.__mej?__mej('bodega')*30:0);
/* rediseño Blender: naves a escala del personaje y cabinas físicas */
const BL={"colibri":{"p":[0.0,-0.79,-0.14],"m":[{"n":"luz_cian","c":[0.05,0.6,1.0],"met":0.0,"r":0.4,"a":1.0,"e":[0.075,0.9,1],"nv":479,"ni":6216},{"n":"luz_ambar","c":[1.0,0.4,0.02],"met":0.0,"r":0.4,"a":1.0,"e":[1,0.6,0.03],"nv":334,"ni":3948},{"n":"luz_verde","c":[0.02,1.0,0.2],"met":0.0,"r":0.4,"a":1.0,"e":[0.03,1,0.3],"nv":90,"ni":1860},{"n":"luz_roja","c":[1.0,0.02,0.02],"met":0.0,"r":0.4,"a":1.0,"e":[1,0.03,0.03],"nv":266,"ni":3480},{"n":"luz_blanca","c":[1.0,1.0,1.0],"met":0.0,"r":0.4,"a":1.0,"e":[1,1,1],"nv":42,"ni":240},{"n":"gk_metal","c":[0.25,0.27,0.3],"met":0.5,"r":0.32,"a":1.0,"e":[0,0,0],"nv":2594,"ni":18168},{"n":"gk_oscuro","c":[0.03,0.035,0.045],"met":0.5,"r":0.4,"a":1.0,"e":[0,0,0],"nv":3676,"ni":23652},{"n":"cab_colibri","c":[0.05,0.06,0.08],"met":0.4,"r":0.5,"a":1.0,"e":[0,0,0],"nv":280,"ni":1620},{"n":"asiento","c":[0.025,0.02,0.018],"met":0.0,"r":0.8,"a":1.0,"e":[0,0,0],"nv":168,"ni":972},{"n":"ac_colibri","c":[0.02,0.12,0.6],"met":0.35,"r":0.4,"a":1.0,"e":[0,0,0],"nv":290,"ni":1944},{"n":"mfd_fondo","c":[0.005,0.05,0.09],"met":0.0,"r":0.2,"a":1.0,"e":[0.006,0.06,0.108],"nv":36,"ni":972},{"n":"hud","c":[0.05,0.6,1.0],"met":0.0,"r":0.1,"a":0.18,"e":[0.075,0.9,1],"nv":12,"ni":324},{"n":"blanco","c":[0.5,0.53,0.57],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":3783,"ni":14769},{"n":"negro","c":[0.012,0.014,0.018],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":6073,"ni":26640},{"n":"azul","c":[0.008,0.055,0.22],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":3145,"ni":12753},{"n":"vidrio.001","c":[0.25,0.6,0.9],"met":0.5,"r":0.04,"a":0.16,"e":[0,0,0],"nv":829,"ni":4980},{"n":"gris","c":[0.22,0.23,0.25],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":1147,"ni":6936},{"n":"plasma","c":[0.12,0.45,1.0],"met":0.0,"r":0.5,"a":1.0,"e":[0.18,0.675,1],"nv":128,"ni":744},{"n":"naranja","c":[0.8,0.19,0.01],"met":0.45,"r":0.34,"a":1.0,"e":[0,0,0],"nv":56,"ni":288},{"n":"ambar","c":[1.0,0.36,0.03],"met":0.0,"r":0.5,"a":1.0,"e":[1,0.54,0.045],"nv":16,"ni":72}],"d":ASSET["casco_colibri"]},"corsario":{"p":[0.0,-5.26,-9.15],"m":[{"n":"luz_ambar","c":[1.0,0.4,0.02],"met":0.0,"r":0.4,"a":1.0,"e":[1,0.6,0.03],"nv":544,"ni":3600},{"n":"luz_cian","c":[0.05,0.6,1.0],"met":0.0,"r":0.4,"a":1.0,"e":[0.075,0.9,1],"nv":294,"ni":1680},{"n":"luz_verde","c":[0.02,1.0,0.2],"met":0.0,"r":0.4,"a":1.0,"e":[0.03,1,0.3],"nv":42,"ni":240},{"n":"luz_roja","c":[1.0,0.02,0.02],"met":0.0,"r":0.4,"a":1.0,"e":[1,0.03,0.03],"nv":42,"ni":240},{"n":"luz_blanca","c":[1.0,1.0,1.0],"met":0.0,"r":0.4,"a":1.0,"e":[1,1,1],"nv":42,"ni":240},{"n":"gk_oscuro","c":[0.03,0.035,0.045],"met":0.5,"r":0.4,"a":1.0,"e":[0,0,0],"nv":4235,"ni":32724},{"n":"gk_metal","c":[0.25,0.27,0.3],"met":0.5,"r":0.32,"a":1.0,"e":[0,0,0],"nv":1568,"ni":8904},{"n":"madera","c":[0.16,0.06,0.018],"met":0.0,"r":0.55,"a":1.0,"e":[0,0,0],"nv":877,"ni":5580},{"n":"laton","c":[0.7,0.42,0.1],"met":0.5,"r":0.25,"a":1.0,"e":[0,0,0],"nv":1236,"ni":8652},{"n":"cab_corsario","c":[0.09,0.04,0.018],"met":0.4,"r":0.5,"a":1.0,"e":[0,0,0],"nv":56,"ni":324},{"n":"asiento","c":[0.025,0.02,0.018],"met":0.0,"r":0.8,"a":1.0,"e":[0,0,0],"nv":168,"ni":972},{"n":"ac_corsario","c":[0.45,0.25,0.04],"met":0.35,"r":0.4,"a":1.0,"e":[0,0,0],"nv":220,"ni":1296},{"n":"carta","c":[0.5,0.36,0.17],"met":0.0,"r":0.9,"a":1.0,"e":[0,0,0],"nv":8,"ni":324},{"n":"esfera","c":[0.8,0.75,0.55],"met":0.0,"r":0.3,"a":1.0,"e":[0.32,0.3,0.22],"nv":84,"ni":468},{"n":"casco","c":[0.023,0.029,0.04],"met":0.45,"r":0.34,"a":1.0,"e":[0,0,0],"nv":1042,"ni":4986},{"n":"placa","c":[0.053,0.064,0.085],"met":0.45,"r":0.34,"a":1.0,"e":[0,0,0],"nv":1059,"ni":4908},{"n":"negro.005","c":[0.004,0.005,0.007],"met":0.45,"r":0.34,"a":1.0,"e":[0,0,0],"nv":4154,"ni":22146},{"n":"bronce","c":[0.259,0.145,0.032],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":3167,"ni":19428},{"n":"tubo","c":[0.092,0.109,0.139],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":5078,"ni":28335},{"n":"vela","c":[0.548,0.482,0.33],"met":0.45,"r":0.34,"a":1.0,"e":[0,0,0],"nv":3724,"ni":19896},{"n":"cubierta","c":[0.066,0.048,0.036],"met":0.45,"r":0.34,"a":1.0,"e":[0,0,0],"nv":53,"ni":234},{"n":"luz","c":[1.0,0.442,0.066],"met":0.0,"r":0.85,"a":1.0,"e":[1,0.442,0.066],"nv":680,"ni":3348},{"n":"cian.001","c":[0.076,0.694,1.0],"met":0.0,"r":0.85,"a":1.0,"e":[0.076,0.694,1],"nv":1460,"ni":8700},{"n":"rojo.001","c":[1.0,0.029,0.017],"met":0.0,"r":0.85,"a":1.0,"e":[1,0.029,0.017],"nv":504,"ni":2868},{"n":"hueso.001","c":[0.632,0.573,0.431],"met":0.45,"r":0.34,"a":1.0,"e":[0,0,0],"nv":172,"ni":1008},{"n":"cristal_corsario","c":[0.25,0.6,0.9],"met":0.1,"r":0.04,"a":0.16,"e":[0,0,0],"nv":8,"ni":18}],"d":ASSET["casco_corsario"]},"crab":{"p":[0.0,-0.89,1.4],"m":[{"n":"luz_ambar","c":[1.0,0.4,0.02],"met":0.0,"r":0.4,"a":1.0,"e":[1,0.6,0.03],"nv":525,"ni":6852},{"n":"luz_cian","c":[0.05,0.6,1.0],"met":0.0,"r":0.4,"a":1.0,"e":[0.075,0.9,1],"nv":809,"ni":10572},{"n":"luz_verde","c":[0.02,1.0,0.2],"met":0.0,"r":0.4,"a":1.0,"e":[0.03,1,0.3],"nv":60,"ni":1212},{"n":"luz_roja","c":[1.0,0.02,0.02],"met":0.0,"r":0.4,"a":1.0,"e":[1,0.03,0.03],"nv":182,"ni":3156},{"n":"luz_blanca","c":[1.0,1.0,1.0],"met":0.0,"r":0.4,"a":1.0,"e":[1,1,1],"nv":42,"ni":240},{"n":"gk_oscuro","c":[0.03,0.035,0.045],"met":0.5,"r":0.4,"a":1.0,"e":[0,0,0],"nv":4926,"ni":31428},{"n":"gk_metal","c":[0.25,0.27,0.3],"met":0.5,"r":0.32,"a":1.0,"e":[0,0,0],"nv":2078,"ni":14232},{"n":"ac_crab","c":[0.5,0.02,0.01],"met":0.35,"r":0.4,"a":1.0,"e":[0,0,0],"nv":363,"ni":2424},{"n":"cab_crab","c":[0.05,0.06,0.08],"met":0.4,"r":0.5,"a":1.0,"e":[0,0,0],"nv":280,"ni":1620},{"n":"asiento","c":[0.025,0.02,0.018],"met":0.0,"r":0.8,"a":1.0,"e":[0,0,0],"nv":168,"ni":972},{"n":"mfd_fondo","c":[0.005,0.05,0.09],"met":0.0,"r":0.2,"a":1.0,"e":[0.006,0.06,0.108],"nv":60,"ni":1296},{"n":"hud","c":[0.05,0.6,1.0],"met":0.0,"r":0.1,"a":0.18,"e":[0.075,0.9,1],"nv":8,"ni":324},{"n":"rojo_oscuro","c":[0.085,0.006,0.008],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":1153,"ni":4692},{"n":"negro.002","c":[0.012,0.014,0.018],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":6107,"ni":28884},{"n":"rojo","c":[0.23,0.012,0.012],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":3278,"ni":8835},{"n":"gris.002","c":[0.22,0.23,0.25],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":5047,"ni":27342},{"n":"ambar.001","c":[1.0,0.36,0.03],"met":0.0,"r":0.36,"a":1.0,"e":[1,0.54,0.045],"nv":536,"ni":2436},{"n":"vidrio.005","c":[0.25,0.6,0.9],"met":0.5,"r":0.04,"a":0.16,"e":[0,0,0],"nv":76,"ni":462},{"n":"plasma.002","c":[0.12,0.45,1.0],"met":0.0,"r":0.36,"a":1.0,"e":[0.18,0.675,1],"nv":414,"ni":2448},{"n":"hueso","c":[0.5,0.45,0.34],"met":0.45,"r":0.34,"a":1.0,"e":[0,0,0],"nv":304,"ni":1788},{"n":"blanco.001","c":[0.6,0.6,0.58],"met":0.45,"r":0.34,"a":1.0,"e":[0,0,0],"nv":354,"ni":1206}],"d":ASSET["casco_crab"]},"crucero":{"p":[0.0,8.81,-31.49],"m":[{"n":"luz_ambar","c":[1.0,0.4,0.02],"met":0.0,"r":0.4,"a":1.0,"e":[1,0.6,0.03],"nv":790,"ni":11028},{"n":"luz_cian","c":[0.05,0.6,1.0],"met":0.0,"r":0.4,"a":1.0,"e":[0.075,0.9,1],"nv":892,"ni":24528},{"n":"luz_verde","c":[0.02,1.0,0.2],"met":0.0,"r":0.4,"a":1.0,"e":[0.03,1,0.3],"nv":86,"ni":2508},{"n":"luz_roja","c":[1.0,0.02,0.02],"met":0.0,"r":0.4,"a":1.0,"e":[1,0.03,0.03],"nv":114,"ni":2508},{"n":"luz_blanca","c":[1.0,1.0,1.0],"met":0.0,"r":0.4,"a":1.0,"e":[1,1,1],"nv":42,"ni":240},{"n":"gk_oscuro","c":[0.03,0.035,0.045],"met":0.5,"r":0.4,"a":1.0,"e":[0,0,0],"nv":9396,"ni":59448},{"n":"gk_metal","c":[0.25,0.27,0.3],"met":0.5,"r":0.32,"a":1.0,"e":[0,0,0],"nv":4268,"ni":28524},{"n":"cr_casco","c":[0.3,0.36,0.45],"met":0.5,"r":0.35,"a":1.0,"e":[0,0,0],"nv":336,"ni":1944},{"n":"holograma","c":[0.1,0.7,1.0],"met":0.0,"r":0.2,"a":0.35,"e":[0.15,1,1],"nv":42,"ni":240},{"n":"cab_crucero","c":[0.05,0.06,0.08],"met":0.4,"r":0.5,"a":1.0,"e":[0,0,0],"nv":392,"ni":2268},{"n":"asiento","c":[0.025,0.02,0.018],"met":0.0,"r":0.8,"a":1.0,"e":[0,0,0],"nv":504,"ni":2916},{"n":"ac_crucero","c":[0.12,0.2,0.32],"met":0.35,"r":0.4,"a":1.0,"e":[0,0,0],"nv":624,"ni":3888},{"n":"mfd_fondo","c":[0.005,0.05,0.09],"met":0.0,"r":0.2,"a":1.0,"e":[0.006,0.06,0.108],"nv":168,"ni":2592}],"d":ASSET["casco_crucero"]},"juggernaut":{"p":[0.0,4.61,-10.66],"m":[{"n":"luz_cian","c":[0.05,0.6,1.0],"met":0.0,"r":0.4,"a":1.0,"e":[0.075,0.9,1],"nv":1092,"ni":24348},{"n":"luz_ambar","c":[1.0,0.4,0.02],"met":0.0,"r":0.4,"a":1.0,"e":[1,0.6,0.03],"nv":621,"ni":9420},{"n":"luz_verde","c":[0.02,1.0,0.2],"met":0.0,"r":0.4,"a":1.0,"e":[0.03,1,0.3],"nv":104,"ni":2832},{"n":"luz_roja","c":[1.0,0.02,0.02],"met":0.0,"r":0.4,"a":1.0,"e":[1,0.03,0.03],"nv":174,"ni":4128},{"n":"luz_blanca","c":[1.0,1.0,1.0],"met":0.0,"r":0.4,"a":1.0,"e":[1,1,1],"nv":42,"ni":240},{"n":"gk_metal","c":[0.25,0.27,0.3],"met":0.5,"r":0.32,"a":1.0,"e":[0,0,0],"nv":4444,"ni":29868},{"n":"gk_oscuro","c":[0.03,0.035,0.045],"met":0.5,"r":0.4,"a":1.0,"e":[0,0,0],"nv":12140,"ni":75324},{"n":"jg_casco","c":[0.32,0.33,0.35],"met":0.5,"r":0.35,"a":1.0,"e":[0,0,0],"nv":336,"ni":1944},{"n":"holograma","c":[0.1,0.7,1.0],"met":0.0,"r":0.2,"a":0.35,"e":[0.15,1,1],"nv":42,"ni":240},{"n":"cab_juggernaut","c":[0.05,0.06,0.08],"met":0.4,"r":0.5,"a":1.0,"e":[0,0,0],"nv":392,"ni":2268},{"n":"asiento","c":[0.025,0.02,0.018],"met":0.0,"r":0.8,"a":1.0,"e":[0,0,0],"nv":504,"ni":2916},{"n":"ac_juggernaut","c":[0.3,0.01,0.01],"met":0.35,"r":0.4,"a":1.0,"e":[0,0,0],"nv":648,"ni":3888},{"n":"mfd_fondo","c":[0.005,0.05,0.09],"met":0.0,"r":0.2,"a":1.0,"e":[0.006,0.06,0.108],"nv":172,"ni":2592},{"n":"acero","c":[0.1,0.115,0.135],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":7792,"ni":33948},{"n":"negro.006","c":[0.012,0.014,0.018],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":17128,"ni":74220},{"n":"granate","c":[0.2,0.012,0.01],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":1624,"ni":5640},{"n":"placa.001","c":[0.3,0.31,0.33],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":11721,"ni":48300},{"n":"ambar.004","c":[1.0,0.36,0.03],"met":0.0,"r":0.5,"a":1.0,"e":[1,0.54,0.045],"nv":376,"ni":1740},{"n":"gris.005","c":[0.22,0.23,0.25],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":1070,"ni":6228},{"n":"plasma.005","c":[0.12,0.45,1.0],"met":0.0,"r":0.5,"a":1.0,"e":[0.18,0.675,1],"nv":448,"ni":2604},{"n":"cristal_juggernaut","c":[0.25,0.6,0.9],"met":0.1,"r":0.04,"a":0.16,"e":[0,0,0],"nv":8,"ni":18}],"d":ASSET["casco_juggernaut"]},"mamut":{"p":[-0.0,0.84,4.81],"m":[{"n":"luz_ambar","c":[1.0,0.4,0.02],"met":0.0,"r":0.4,"a":1.0,"e":[1,0.6,0.03],"nv":656,"ni":5856},{"n":"luz_cian","c":[0.05,0.6,1.0],"met":0.0,"r":0.4,"a":1.0,"e":[0.075,0.9,1],"nv":407,"ni":6300},{"n":"luz_verde","c":[0.02,1.0,0.2],"met":0.0,"r":0.4,"a":1.0,"e":[0.03,1,0.3],"nv":74,"ni":1860},{"n":"luz_roja","c":[1.0,0.02,0.02],"met":0.0,"r":0.4,"a":1.0,"e":[1,0.03,0.03],"nv":286,"ni":2904},{"n":"luz_blanca","c":[1.0,1.0,1.0],"met":0.0,"r":0.4,"a":1.0,"e":[1,1,1],"nv":42,"ni":240},{"n":"gk_metal","c":[0.25,0.27,0.3],"met":0.5,"r":0.32,"a":1.0,"e":[0,0,0],"nv":2230,"ni":15336},{"n":"gk_oscuro","c":[0.03,0.035,0.045],"met":0.5,"r":0.4,"a":1.0,"e":[0,0,0],"nv":3312,"ni":22680},{"n":"mfd_fondo","c":[0.005,0.05,0.09],"met":0.0,"r":0.2,"a":1.0,"e":[0.006,0.06,0.108],"nv":70,"ni":1296},{"n":"cab_mamut","c":[0.05,0.06,0.08],"met":0.4,"r":0.5,"a":1.0,"e":[0,0,0],"nv":276,"ni":1620},{"n":"asiento","c":[0.025,0.02,0.018],"met":0.0,"r":0.8,"a":1.0,"e":[0,0,0],"nv":336,"ni":1944},{"n":"ac_mamut","c":[0.75,0.35,0.01],"met":0.35,"r":0.4,"a":1.0,"e":[0,0,0],"nv":576,"ni":3564},{"n":"claro","c":[0.46,0.46,0.43],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":4567,"ni":19395},{"n":"negro.004","c":[0.012,0.014,0.018],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":9517,"ni":41157},{"n":"ocre","c":[0.6,0.27,0.012],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":3087,"ni":11886},{"n":"carbon","c":[0.04,0.048,0.06],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":4112,"ni":16608},{"n":"vidrio.009","c":[0.25,0.6,0.9],"met":0.5,"r":0.04,"a":0.16,"e":[0,0,0],"nv":799,"ni":4824},{"n":"gris.004","c":[0.22,0.23,0.25],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":930,"ni":5376},{"n":"ambar.003","c":[1.0,0.36,0.03],"met":0.0,"r":0.5,"a":1.0,"e":[1,0.54,0.045],"nv":152,"ni":708},{"n":"plasma.004","c":[0.12,0.45,1.0],"met":0.0,"r":0.5,"a":1.0,"e":[0.18,0.675,1],"nv":256,"ni":1488}],"d":ASSET["casco_mamut"]},"manta":{"p":[0.0,-0.54,1.38],"m":[{"n":"luz_ambar","c":[1.0,0.4,0.02],"met":0.0,"r":0.4,"a":1.0,"e":[1,0.6,0.03],"nv":338,"ni":5160},{"n":"luz_cian","c":[0.05,0.6,1.0],"met":0.0,"r":0.4,"a":1.0,"e":[0.075,0.9,1],"nv":456,"ni":7272},{"n":"luz_verde","c":[0.02,1.0,0.2],"met":0.0,"r":0.4,"a":1.0,"e":[0.03,1,0.3],"nv":65,"ni":1212},{"n":"luz_roja","c":[1.0,0.02,0.02],"met":0.0,"r":0.4,"a":1.0,"e":[1,0.03,0.03],"nv":114,"ni":1860},{"n":"gk_oscuro","c":[0.03,0.035,0.045],"met":0.5,"r":0.4,"a":1.0,"e":[0,0,0],"nv":5800,"ni":35964},{"n":"gk_metal","c":[0.25,0.27,0.3],"met":0.5,"r":0.32,"a":1.0,"e":[0,0,0],"nv":1672,"ni":13632},{"n":"cab_manta","c":[0.05,0.06,0.08],"met":0.4,"r":0.5,"a":1.0,"e":[0,0,0],"nv":280,"ni":1620},{"n":"asiento","c":[0.025,0.02,0.018],"met":0.0,"r":0.8,"a":1.0,"e":[0,0,0],"nv":168,"ni":972},{"n":"ac_manta","c":[0.03,0.25,0.55],"met":0.35,"r":0.4,"a":1.0,"e":[0,0,0],"nv":294,"ni":1944},{"n":"mfd_fondo","c":[0.005,0.05,0.09],"met":0.0,"r":0.2,"a":1.0,"e":[0.006,0.06,0.108],"nv":58,"ni":972},{"n":"hud","c":[0.05,0.6,1.0],"met":0.0,"r":0.1,"a":0.18,"e":[0.075,0.9,1],"nv":12,"ni":324},{"n":"perla","c":[0.62,0.63,0.66],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":2927,"ni":12132},{"n":"negro.001","c":[0.012,0.014,0.018],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":3239,"ni":13776},{"n":"grafito","c":[0.018,0.02,0.028],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":1359,"ni":5076},{"n":"vidrio.003","c":[0.25,0.6,0.9],"met":0.5,"r":0.04,"a":0.16,"e":[0,0,0],"nv":973,"ni":5868},{"n":"gris.001","c":[0.22,0.23,0.25],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":128,"ni":744},{"n":"plasma.001","c":[0.12,0.45,1.0],"met":0.0,"r":0.5,"a":1.0,"e":[0.18,0.675,1],"nv":128,"ni":744},{"n":"cian","c":[0.02,0.55,0.65],"met":0.3,"r":0.3,"a":1.0,"e":[0.04,1,1],"nv":70,"ni":384}],"d":ASSET["casco_manta"]},"tejon":{"p":[-0.0,-0.23,3.34],"m":[{"n":"luz_cian","c":[0.05,0.6,1.0],"met":0.0,"r":0.4,"a":1.0,"e":[0.075,0.9,1],"nv":456,"ni":7356},{"n":"luz_ambar","c":[1.0,0.4,0.02],"met":0.0,"r":0.4,"a":1.0,"e":[1,0.6,0.03],"nv":391,"ni":3360},{"n":"luz_verde","c":[0.02,1.0,0.2],"met":0.0,"r":0.4,"a":1.0,"e":[0.03,1,0.3],"nv":76,"ni":1536},{"n":"luz_roja","c":[1.0,0.02,0.02],"met":0.0,"r":0.4,"a":1.0,"e":[1,0.03,0.03],"nv":198,"ni":1608},{"n":"luz_blanca","c":[1.0,1.0,1.0],"met":0.0,"r":0.4,"a":1.0,"e":[1,1,1],"nv":42,"ni":240},{"n":"gk_metal","c":[0.25,0.27,0.3],"met":0.5,"r":0.32,"a":1.0,"e":[0,0,0],"nv":2076,"ni":15060},{"n":"gk_oscuro","c":[0.03,0.035,0.045],"met":0.5,"r":0.4,"a":1.0,"e":[0,0,0],"nv":5948,"ni":37584},{"n":"cab_tejon","c":[0.05,0.06,0.08],"met":0.4,"r":0.5,"a":1.0,"e":[0,0,0],"nv":280,"ni":1620},{"n":"asiento","c":[0.025,0.02,0.018],"met":0.0,"r":0.8,"a":1.0,"e":[0,0,0],"nv":336,"ni":1944},{"n":"ac_tejon","c":[0.12,0.22,0.03],"met":0.35,"r":0.4,"a":1.0,"e":[0,0,0],"nv":574,"ni":3564},{"n":"mfd_fondo","c":[0.005,0.05,0.09],"met":0.0,"r":0.2,"a":1.0,"e":[0.006,0.06,0.108],"nv":54,"ni":1296},{"n":"oliva","c":[0.075,0.11,0.035],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":3064,"ni":12708},{"n":"negro.003","c":[0.012,0.014,0.018],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":5704,"ni":26502},{"n":"amarillo","c":[0.75,0.4,0.01],"met":0.45,"r":0.34,"a":1.0,"e":[0,0,0],"nv":516,"ni":1992},{"n":"hierro","c":[0.035,0.038,0.042],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":3095,"ni":14262},{"n":"vidrio.007","c":[0.25,0.6,0.9],"met":0.5,"r":0.04,"a":0.16,"e":[0,0,0],"nv":770,"ni":4674},{"n":"gris.003","c":[0.22,0.23,0.25],"met":0.5,"r":0.34,"a":1.0,"e":[0,0,0],"nv":692,"ni":4224},{"n":"plasma.003","c":[0.12,0.45,1.0],"met":0.0,"r":0.5,"a":1.0,"e":[0.18,0.675,1],"nv":324,"ni":1968},{"n":"ambar.002","c":[1.0,0.36,0.03],"met":0.0,"r":0.5,"a":1.0,"e":[1,0.54,0.045],"nv":16,"ni":72}],"d":ASSET["casco_tejon"]}};
for(const[k,f]of Object.entries({colibri:2,manta:2,crab:1.7,tejon:1.6,mamut:1.85,juggernaut:1.15})){const o=FLOTA[k];o.esc*=f;o.cam*=f;if(o.hb)o.hb*=f}
let blPiloto=null;
function posarCubierta(m,id){setTimeout(()=>{if(id!==turno||!sentado)return;ship.updateMatrixWorld(true);const I=ship.matrixWorld.clone().invert(),b=new THREE.Box3();m.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingBox();b.union(o.geometry.boundingBox.clone().applyMatrix4(I.clone().multiply(o.matrixWorld)))}});
  const rayo=new THREE.Raycaster(),q=ship.quaternion,lanza=(o,d,far)=>{rayo.set(ship.localToWorld(o.clone()),d.clone().applyQuaternion(q));rayo.far=far;return rayo.intersectObject(m,true)},largo=b.max.z-b.min.z,alto=b.max.y-b.min.y;
  let mejor=null,nota=-1e9;for(let k=.18;k<=.62;k+=.04)for(const x of[0,1.2,-1.2,2.4]){const z=b.min.z+largo*k;
   for(const h of lanza(new THREE.Vector3(x,b.max.y+2,z),new THREE.Vector3(0,-1,0),alto+4)){const p=ship.worldToLocal(h.point.clone());if(p.y>b.min.y+alto*.55||p.y<b.min.y+alto*.12)continue;
    const o=p.clone().add(new THREE.Vector3(0,1.05,0));if(lanza(p.clone().add(new THREE.Vector3(0,.08,0)),new THREE.Vector3(0,1,0),2).length)continue;
    const vista=[-.3,0,.3].reduce((s,a)=>{const g=lanza(o,new THREE.Vector3(Math.sin(a),0,Math.cos(a)),16)[0];return s+(g?g.distance:16)},0),n=vista+p.y*.6-Math.abs(x);if(n>nota){nota=n;mejor=p}}}
  if(mejor){window.__cubierta=mejor.clone();sentado.position.copy(mejor).add(new THREE.Vector3(0,.55,0))}},600)}
async function rediseno(m,key,id){if(key==='abejita'){blPiloto=null;window.__cubierta=null;return}const R_=key==='corsario'||key==='crab'?null:BL[key];blPiloto=null;window.__cubierta=null;if(key==='crab'){const e=.6*T.esc;if(sentado)sentado.position.set(0,0.951*e-.92,3.027*e-.08);return}if(key==='corsario'){posarCubierta(m,id);return}if(sentado)sentado.position.set(0,-.58,.75);if(!R_)return;
 const bin=await new Response(new Blob([(R_.d)]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();if(id!==turno)return;
 ship.updateMatrixWorld(true);const caja=new THREE.Box3(),inv=ship.matrixWorld.clone().invert(),viejas=[];m.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingBox();caja.union(o.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)));viejas.push(o)}});
 const c=caja.getCenter(new THREE.Vector3()),G=new THREE.Group(),e=m.scale.x;G.name='bl';G.scale.setScalar(1/e);G.position.copy(c).divideScalar(e);let at=0;
 const brazos={mallas:new Set(),cajas:[]};if(key==='crab')for(const fase of[0,.5,.999]){for(const cl of clips)cl.a.time=fase*cl.d;mixer.update(0);ship.updateMatrixWorld(true);for(const cl of clips)for(const t of cl.a.getClip().tracks){const n=m.getObjectByName(t.name.split('.')[0]);if(!n)continue;const b=new THREE.Box3();n.traverse(o=>{if(o.isMesh){brazos.mallas.add(o);b.union(o.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(o.matrixWorld)))}});if(!b.isEmpty())brazos.cajas.push(b.expandByScalar(.6))}}
  for(const q of R_.m){const i16=new Int16Array(bin,at,q.nv*3);at=Math.ceil((at+q.nv*6)/4)*4;const idx=new Uint32Array(bin.slice(at,at+q.ni*4));at+=q.ni*4;
  if(/^(gk_|mfd_fondo)/.test(q.n))continue;
   const sube=key==='manta'&&/^(asiento|cab_)/.test(q.n)?.35:0;
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(i16,(v,i)=>v/200+(i%3===1?sube:0)),3));let tri=idx;if(brazos.cajas.length){const P=g.attributes.position,v=new THREE.Vector3(),f=[];for(let i=0;i<idx.length;i+=3){v.set(0,0,0);for(let k=0;k<3;k++)v.x+=P.getX(idx[i+k])/3,v.y+=P.getY(idx[i+k])/3,v.z+=P.getZ(idx[i+k])/3;v.add(c);if(Math.abs(v.x)<1.9||!brazos.cajas.some(b=>b.containsPoint(v)))f.push(idx[i],idx[i+1],idx[i+2])}tri=new THREE.BufferAttribute(Uint32Array.from(f),1)}else tri=new THREE.BufferAttribute(idx,1);
   g.setIndex(tri);g.computeVertexNormals();
  const mat=new THREE.MeshStandardMaterial({color:new THREE.Color(...q.c),metalness:q.met,roughness:q.r,emissive:new THREE.Color(...q.e),transparent:q.a<1,opacity:q.a,depthWrite:q.a>=1,flatShading:true,side:THREE.DoubleSide});mat.name=q.n;
  const o=new THREE.Mesh(g,mat);o.castShadow=o.receiveShadow=q.a>=1;G.add(o)}
 if(key!=='crucero')for(const o of viejas)o.visible=brazos.mallas.has(o);m.add(G);
 blPiloto=c.add(new THREE.Vector3(...R_.p));if(key==='manta')blPiloto.y+=.35;if(sentado)sentado.position.copy(blPiloto);
 ship.updateMatrixWorld(true);const rayo=new THREE.Raycaster(),q=ship.quaternion,dir=(x,y,z)=>new THREE.Vector3(x,y,z).applyQuaternion(q),toca=(o,d,obj)=>{rayo.set(ship.localToWorld(o.clone()),d);return rayo.intersectObject(obj,true).filter(h=>!/asiento|cab_|vidrio|cristal|hud/.test(h.object.material.name))[0]};
 const h=toca(blPiloto,dir(0,-1,0),G);if(h&&h.distance>.25&&h.distance<6){const mm=new THREE.MeshStandardMaterial({color:0x14171d,metalness:.4,roughness:.6});for(const[w,a,l,y]of[[.55,h.distance,.6,-h.distance/2],[1.25,.08,1.5,-.06]]){const o=new THREE.Mesh(new THREE.BoxGeometry(w,a,l),mm);o.position.copy(blPiloto).sub(c);o.position.y+=y;G.add(o)}}
 if(key!=='crucero'&&!T.patas){const bb=new THREE.Box3();for(const o of G.children){o.geometry.computeBoundingBox();bb.union(o.geometry.boundingBox)}bb.translate(c);
  hullMesh=G;hullB=Math.max(.8,-bb.min.y);makeLegs();
  for(const f of flames){if(!f.visible&&!on)continue;let x=f.position.x,y=f.position.y,t=null;for(let i=0;i<8&&!t;i++){t=toca(new THREE.Vector3(x,y,bb.min.z-5),dir(0,0,1),G);if(!t){x*=.82;y=(y-c.y)*.82+c.y}}if(t)f.position.set(x,y,ship.worldToLocal(t.point.clone()).z-.3)}}
 window.__remedir&&__remedir()}
function montar(){if(!window.__arrancado)return montarYa();__cargaNave(true);++turno;setTimeout(montarYa,80)}
function montarYa(){const id=++turno,key=nave;
 const listo=g=>{if(id!==turno)return;
  if(modelo)ship.remove(modelo);const m=modelo=g.scene;m.scale.setScalar(T.hacer?1:.6*T.esc);if(T===FLOTA.corsario)corsarioFino(m);
  m.traverse(o=>{if(o.isMesh){o.material.metalness=Math.min(o.material.metalness,.4);o.castShadow=o.receiveShadow=true}});
  ship.add(m);ship.updateMatrixWorld(true);
  const local=new THREE.Box3();m.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingBox();local.union(o.geometry.boundingBox)}});
  hullB=T.hb||clamp(-local.min.y*.6*T.esc,.8,40);land=null;for(const x of document.querySelectorAll('.fuego'))x.style.display=T.armas?'':'none';hullMesh=m;makeLegs();
  rediseno(m,key,id).catch(e=>say('No se pudo cargar el rediseño.')).finally(()=>setTimeout(()=>{if(id!==turno)return;try{R.compile(S,cam)}catch(e){}setTimeout(()=>__cargaNave(false),250)},30));
  mixer=new THREE.AnimationMixer(m);clips=g.animations.map(c=>{const a=mixer.clipAction(c);a.play();a.paused=true;return{a,d:c.duration}});
  flames.forEach((f,i)=>{const hay=i<T.noz.length;for(const o of[f,f.userData.noz,f.userData.core]){if(!hay){o.visible=false;continue}o.position.fromArray(T.noz[i]).multiplyScalar(T.esc);if(o!==f){o.scale.setScalar(T.esc*(T.tam?T.tam[i]||1:1));o.visible=i<T.noz.length&&!(T.tam&&i<(key==='abejita'?6:5))}}});
 };
  if(T.hacer)Promise.resolve().then(()=>listo({scene:T.hacer(),animations:[]}));else new THREE.GLTFLoader().parse((key==='crab'?CRAB:NAVES[key]).buffer,'',listo,e=>{__cargaNave(false);say('No se pudo cargar la nave.')})}
const hangar=document.createElement('div');
hangar.id='hangar';hangar.style.cssText='position:fixed;inset:0;z-index:20;background:#040a16e6;display:none;flex-wrap:wrap;gap:14px;align-content:safe center;justify-content:center;overflow:auto;padding:16px';
document.body.append(hangar);
let estudio=null;
function soltar(){clearTimeout(soltar.t);soltar.t=setTimeout(()=>{if(estudio){estudio.r.dispose();estudio.r.forceContextLoss();estudio=null}},1500)}
function foto(key){try{soltar();
 if(!estudio){const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(640,400,false);r.outputEncoding=THREE.sRGBEncoding;
  const e=new THREE.Scene();e.background=new THREE.Color(0x0a1220);e.add(new THREE.HemisphereLight(0xcfe0ff,0x3a3038,.9));
  for(const[c,i,x,y,z]of[[0xfff0dd,1.9,3,4,2],[0x6fa8ff,1,-4,1,-3],[0xffffff,.4,-2,0,4]]){const l=new THREE.DirectionalLight(c,i);l.position.set(x,y,z);e.add(l)}
  estudio={r,e,cam:new THREE.PerspectiveCamera(28,1.6,.1,2000)}}
 const{r,e,cam}=estudio,m=FLOTA[key].hacer();if(key==='bote'){const c=cupula();c.position.set(0,0,.66);m.add(c)}
 e.add(m);const esf=new THREE.Box3().setFromObject(m).getBoundingSphere(new THREE.Sphere()),d=esf.radius/Math.sin(14*Math.PI/180)*(key==='crucero'?.72:.95);
 cam.position.copy(esf.center).addScaledVector(V(1,.55,.85).normalize(),d);cam.lookAt(esf.center);r.render(e,cam);e.remove(m);return r.domElement.toDataURL('image/jpeg',.9)}catch(err){return null}}
function pintar(){hangar.innerHTML='<h2 style="width:100%;text-align:center;margin:0">Hangar</h2>';
 for(const marca of new Set(Object.values(FLOTA).map(f=>f.marca))){const h=document.createElement('h3');h.textContent=marca;h.style.cssText='width:100%;text-align:center;margin:6px 0 0;color:#ffb52e';hangar.append(h);
 for(const [key,f] of Object.entries(FLOTA)){if(f.marca!==marca)continue;const d=document.createElement('button');d.style.cssText='width:270px;text-align:left;line-height:1.6;'+(key===nave?'border:2px solid #ffb52e':'');
  if(f.hacer&&!f.foto){const u=foto(key);if(u){f.mini=u;f.foto=true}}
   d.innerHTML=`<img src="${f.mini||MINI[key]}" style="width:100%;border-radius:6px" alt=""><br><b>${f.name}</b> · Clase ${f.clase}<br>${f.rol}<br>Velocidad ${f.vel*100|0}% · Bodega ${cap+f.cap}<br>${f.mina?'Taladro '+Math.round(f.drill*100)+'%':'Sin minería'} · Daño recibido ${Math.round(f.dmg*100)}%`;
  let extra=0;try{extra=(JSON.parse(localStorage.getItem('islas-economia')).mej[key].bodega||0)*30}catch(e){}const caben=cap+f.cap+extra;
  if(cargo>caben&&key!==nave)d.insertAdjacentHTML('beforeend',`<br><span style="color:#ffb52e">Llevas ${cargo} y aquí caben ${caben}</span>`);
  d.onclick=()=>{if(cargo>caben&&key!==nave)return sobrante(f,caben,()=>d.onclick());if(av.on&&key!==nave)dejar();quitar(key);if(av.on)av.cambio={mesh:hullMesh,pos:(()=>{const p=av.pos.clone().addScaledVector(av.fwd,8+10*f.cam);for(let i=0;i<8&&Object.values(dejadas).some(d=>d.G.position.distanceTo(p)<25);i++)p.addScaledVector(av.fwd,20);return p})(),q:new THREE.Quaternion().setFromUnitVectors(V(0,0,1),av.fwd)};ship.visible=!av.on;if(av.on){on=false;burst(600,100,.9,.3);setTimeout(()=>{if(modelo)R.compile(S,cam);ship.visible=true},700)}nave=key;T=f;try{localStorage.setItem('nave',key)}catch(e){}montar();ver(false);say(f.name+' lista.')};hangar.append(d)}}
 const c=document.createElement('button');c.textContent='Cerrar';c.onclick=()=>ver(false);hangar.append(c)}
const ver=v=>hangar.style.display=v?'flex':'none';
function sobrante(f,caben,seguir){const c=document.createElement('div');c.style.cssText='position:fixed;inset:0;z-index:99;background:#040a16f5;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px;text-align:center';
 const t=document.createElement('p');t.textContent=`Llevas ${cargo} de carga y en ${f.name} caben ${caben}. ¿Cambiar y descartar ${cargo-caben}?`;c.append(t);
 for(const[n,si]of[['Sí, descartar y cambiar',true],['No',false]]){const b=document.createElement('button');b.textContent=n;b.onclick=e=>{e.stopPropagation();c.remove();if(!si)return;let sobra=cargo-caben;const inv=window.__eco?window.__eco.inv():{};for(const k in inv){const q=Math.min(sobra,inv[k]);inv[k]-=q;sobra-=q}cargo=caben;if(window.__eco)window.__eco.gastar(0,0);save();seguir()};c.append(b)}
 hangar.append(c)}
function abrirHangar(){if(hangar.style.display!=='none')return ver(false);if(av.on&&!av.esp){if(land&&land.body)return say('No puedes llamar naves en una luna.');for(const k in keys)keys[k]=false;pintar();return ver(true)}if(madre)return say('Vuelve primero al crucero (N).');if(!atBase&&!ancla&&!(av.on&&av.esp&&av.suelo))return say('El hangar está en las bases y estaciones.');for(const k in keys)keys[k]=false;speed=0;pintar();ver(true)}
const flames=[];for(const x of[-2.04,-.96,.96,2.04,0,0,0]){const f=new THREE.Mesh(new THREE.ConeGeometry(.3,3,24,1,true).rotateX(-Math.PI/2).translate(0,0,-1.5),new THREE.MeshBasicMaterial({color:0x55b4ff,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,depthWrite:false}));f.position.set(x,-.06,Math.abs(x)>1.5?-3.0:-3.6);ship.add(f);flames.push(f)}
for(const f of flames){const u={o:{value:.5},t:{value:0}};f.material=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
  vertexShader:'varying float k;varying vec3 p;void main(){p=position;k=clamp(-position.z/3.,0.,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float o,t;varying float k;varying vec3 p;void main(){vec3 c=mix(vec3(1.,.98,.9),vec3(.2,.6,1.),smoothstep(0.,.25,k));c=mix(c,vec3(1.,.35,.08),smoothstep(.45,.9,k));float w=.82+.18*sin(k*28.-t*40.+p.x*9.);gl_FragColor=vec4(c,(1.-k)*w*min(1.,o*1.8));}'});
 f.onBeforeRender=()=>{u.o.value=f.material.opacity;u.t.value=performance.now()/1000%100};
 const noz=new THREE.Mesh(new THREE.CylinderGeometry(.42,.34,.45,24,1,true).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:0x4a3a36,metalness:.6,roughness:.35,emissive:0x1a0802,side:THREE.DoubleSide}));
 const core=new THREE.Mesh(new THREE.CircleGeometry(.3,24),new THREE.MeshBasicMaterial({color:0x9fd8ff,side:THREE.DoubleSide}));noz.position.copy(f.position);core.position.copy(f.position);ship.add(noz,core);f.userData={noz,core}}
const beams=[-1,1].map(s=>{const b=new THREE.Mesh(new THREE.CylinderGeometry(.12,.3,1,12,1,true),new THREE.MeshBasicMaterial({color:0x7fe4ff,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));b.visible=false;S.add(b);return{s,b}});

const keys={};let speed=0,cargo=0,credits=0,fuel=100,drill=1,cap=60,engine=1,deriva=0,msgT=6,drag=null,mx=0,my=0;
function say(t){$('msg').textContent=t;$('msg').style.display='';msgT=3.5}
addEventListener('keydown',e=>{if(e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault();keys[e.code]=true;if(e.repeat)return;
 if(e.code==='KeyG')abrirHangar();if(e.code==='KeyR'){clawWant=1-clawWant}if(e.code==='KeyH'){$('help').hidden=!$('help').hidden}
 const k={Digit1:0,Digit2:1,Digit3:2}[e.code];if(k!==undefined)buy(k)});
addEventListener('keyup',e=>keys[e.code]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false;drag=null});
document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=()=>keys[b.dataset.k]=true;b.onpointerup=b.onpointerleave=b.onpointercancel=()=>keys[b.dataset.k]=false});
const C=R.domElement;C.onpointerdown=e=>{if(drag&&C.hasPointerCapture(drag.id))return;drag={id:e.pointerId,x:e.clientX,y:e.clientY};C.setPointerCapture(e.pointerId)};C.onpointerup=C.onpointercancel=C.onlostpointercapture=e=>{if(drag&&drag.id===e.pointerId)drag=null};
C.onpointermove=e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(av.on||freeCam||land||e.buttons&2){camYaw-=dx*.007;camPitch=clamp(camPitch+dy*.006,-1.3,1.15)}else{mx+=dx;my+=dy}drag={id:e.pointerId,x:e.clientX,y:e.clientY}};
let atBase=false;
function buy(k){if(!atBase&&!ancla)return say('Las mejoras se instalan en una base o estación.');const lv=[drill,(cap-60)/40+1,engine][k],cost=100*lv;
 if(credits<cost)return say('Necesitas '+cost+' créditos.');credits-=cost;if(k==0)drill++;else if(k==1)cap+=40;else engine++;say(['Taladro','Bodega','Motor'][k]+' mejorado.')}


/* guardado */
let rare=0,heat=0,hot=false,saveT=3;
const KEY='islas-vacio-save';
try{const d=JSON.parse(localStorage.getItem(KEY));if(d){const n=(v,x)=>Number.isFinite(v)?v:x;
 credits=n(d.credits,0);cargo=n(d.cargo,0);rare=n(d.rare,0);fuel=n(d.fuel,100);drill=n(d.drill,1);cap=n(d.cap,60);engine=n(d.engine,1);say('Partida recuperada.')}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify({credits,cargo:cargo+(madre?madre.cargo:0),rare:rare+(madre?madre.rare:0),fuel,drill,cap,engine,pos:(madre?madre.g:ship.position.clone().add(CENTROS[actual])).toArray()}))}catch(e){}}
addEventListener('pagehide',save);
/* asteroides: campo sobre el primer planeta */
const belt=defs[0].pos.clone().add(V(0,defs[0].r*1.8,0)),rocks=[];
const beltTag=document.createElement('div');beltTag.style.cssText='position:fixed;transform:translate(-50%,-50%);color:#ffc46b;font:12px sans-serif;text-align:center;pointer-events:none';document.body.append(beltTag);
for(let i=0;i<40;i++){const r=5+Math.random()*9,g=new THREE.IcosahedronGeometry(r,1),p=g.attributes.position,v=V();
 for(let j=0;j<p.count;j++){v.fromBufferAttribute(p,j);v.multiplyScalar(.75+noise(v.x*.4+i,v.y*.4,v.z*.4)*.5);p.setXYZ(j,v.x,v.y,v.z)}g.computeVertexNormals();
 const rich=i%4===0,m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:rich?0x8a6a9c:0x6d625a,emissive:rich?0x4a1670:0,flatShading:true,roughness:.9}));
 const w=i?belt.clone().add(V(Math.random()-.5,(Math.random()-.5)*.35,Math.random()-.5).multiplyScalar(650)):belt.clone();m.position.copy(w);m.castShadow=m.receiveShadow=true;S.add(m);
 const n={m,w,hp:1,r,rock:true,rich};nodes.push(n);rocks.push(n)}
/* sonido sintetizado */
let A,snd,muted=false;
/* motor de cada nave: onda y frecuencia principal y secundaria, pulso (Hz y fuerza), filtro, rugido y silbido */
const MOTOR={
 crab:{a:['sawtooth',48],b:['square',72],p:[11,.3],f:260,r:[180,.10],h:0},
 juggernaut:{a:['sawtooth',30],b:['sawtooth',30.7],p:[5,.25],f:170,r:[110,.30],h:0},
 manta:{a:['sine',138],b:['triangle',209],p:[6,.12],f:900,r:[2400,.025],h:.02},
 tejon:{a:['square',37],b:['sawtooth',55.5],p:[17,.6],f:320,r:[240,.14],h:0},
 colibri:{a:['triangle',185],b:['sine',372],p:[29,.45],f:1400,r:[3200,.02],h:.035},
 mamut:{a:['sawtooth',34],b:['sine',51],p:[3,.45],f:200,r:[90,.34],h:0},corsario:{a:['triangle',41],b:['sawtooth',61.5],p:[1.4,.5],f:380,r:[150,.3],h:.01}};
function audio(){if(document.getElementById('lobby')){if(A&&A.state==='running')A.suspend();return}if(A){if(A.state==='suspended')A.resume();return}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;A=new AC();
 const comp=A.createDynamicsCompressor(),out=A.createGain();out.connect(comp);comp.connect(A.destination);
 const osc=(t,f)=>{const o=A.createOscillator();o.type=t;o.frequency.value=f;o.start();return o},gain=(v,to)=>{const g=A.createGain();g.gain.value=v;g.connect(to);return g},filt=(t,f,to)=>{const x=A.createBiquadFilter();x.type=t;x.frequency.value=f;x.connect(to);return x};
 const buf=A.createBuffer(1,A.sampleRate*2,A.sampleRate),d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const noise=()=>{const n=A.createBufferSource();n.buffer=buf;n.loop=true;n.start();return n};
 const eg=gain(0,out),pulse=gain(1,eg),ef=filt('lowpass',260,pulse),a=osc('sawtooth',48),b=osc('square',72),bg=gain(.5,ef),lfo=osc('sine',11),depth=gain(.3,pulse.gain);a.connect(ef);b.connect(bg);lfo.connect(depth);
 const loop=(src,type,f)=>{const g=gain(0,out),fl=filt(type,f,g);src.connect(fl);return{src,fl,g}};
 snd={out,buf,eg,ef,a,b,lfo,depth,rum:loop(noise(),'bandpass',180),his:loop(osc('sine',900),'highpass',300),air:loop(noise(),'bandpass',500),las:loop(osc('square',300),'bandpass',900)}}
function tone(f0,f1,dur,type='sine',vol=.2,wait=0){if(!snd||muted||document.getElementById('lobby'))return;const t=A.currentTime+wait,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(snd.out);o.start(t);o.stop(t+dur)}
function burst(f0,f1,dur,vol=.3,type='lowpass'){if(!snd||muted||document.getElementById('lobby'))return;const t=A.currentTime,n=A.createBufferSource(),f=A.createBiquadFilter(),g=A.createGain();n.buffer=snd.buf;f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);n.connect(f);f.connect(g);g.connect(snd.out);n.start(t);n.stop(t+dur)}
const sfx={disparo(){tone(520,60,.18,'sawtooth',.25);burst(3000,200,.14,.25)},explosion(){burst(900,40,1.4,.7);tone(90,25,1,'sine',.5)},golpe(v){burst(600,60,.35,Math.min(.7,.15+v/200));tone(140,40,.3,'square',.2)}};
addEventListener('keydown',e=>{audio();});addEventListener('pointerdown',audio);
const prev={};let alarm=0;
function sound(turbo,inAtm,mining){if(!snd)return;const t=A.currentTime,set=(p,v)=>p.setTargetAtTime(v,t,.1),v=Math.min(1,Math.abs(speed)/250),M=MOTOR[nave]||MOTOR.crab,run=on&&hangar.style.display==='none',k=1+v*.9+(turbo?.5:0);
 set(snd.out.gain,muted?0:.6);snd.a.type=M.a[0];snd.b.type=M.b[0];set(snd.a.frequency,M.a[1]*k);set(snd.b.frequency,M.b[1]*k);set(snd.lfo.frequency,M.p[0]*(1+v));set(snd.depth.gain,M.p[1]);
 set(snd.ef.frequency,M.f*(1+v*1.6+(turbo?1:0)));set(snd.eg.gain,run?(.07+v*.11+(turbo?.06:0))*(M.a[0]==='sine'||M.a[0]==='triangle'?1.7:1):0);
 set(snd.rum.fl.frequency,M.r[0]*(1+v));set(snd.rum.g.gain,run?M.r[1]*(.35+v):0);set(snd.his.src.frequency,700+v*1100);set(snd.his.g.gain,run?M.h*v:0);
 set(snd.air.fl.frequency,250+v*900);set(snd.air.g.gain,inAtm*Math.min(1,Math.abs(speed)/300)*.5);
 set(snd.las.src.frequency,260+heat*420+Math.random()*30);set(snd.las.g.gain,mining&&(!window.__son||window.__son('naves'))?.12:0);
 /* sucesos: arranque, turbo, tren, contacto, venta, cambio de nave y alarmas */
 const now={on,turbo,land:!!land,down:!!land&&land.t>=1,nave,credits,hot};
 if('on' in prev){if(now.on!==prev.on){tone(on?30:160,on?170:25,.9,'sawtooth',.18);burst(on?150:900,on?900:80,.8,.15)}
  if(now.turbo&&!prev.turbo)burst(200,3500,.7,.3,'bandpass');
  if(now.land!==prev.land){tone(now.land?260:180,now.land?150:320,1,'square',.06);burst(2200,1800,.9,.08,'bandpass')}
  if(now.down&&!prev.down){burst(400,50,.5,.5);tone(70,35,.4,'sine',.4);burst(4000,600,1.1,.1,'highpass')}
  if(now.credits>prev.credits)[880,1175,1568].forEach((f,i)=>tone(f,f,.18,'sine',.15,i*.09));
  if(now.nave!==prev.nave)[330,440,660].forEach((f,i)=>tone(f,f,.25,'triangle',.2,i*.12));
  if(now.hot&&!prev.hot)burst(6000,900,1,.25,'highpass')}
 Object.assign(prev,now);if(hull<35&&t>alarm){alarm=t+1;tone(760,760,.16,'square',.12);tone(560,560,.16,'square',.12,.2)}}

Object.assign(defs[0],{g:14,air:1});Object.assign(defs[1],{g:19,air:.6});Object.assign(defs[2],{g:9,air:1.35});
const vel=V(),DN=500,dp=Array.from({length:DN},()=>V(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(300)),da=new Float32Array(DN*6);
const dust=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(da,3)),new THREE.LineBasicMaterial({color:0x9db8d8,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));dust.frustumCulled=false;S.add(dust);
{const im=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),new THREE.MeshStandardMaterial({color:0x5c534c,flatShading:true,roughness:1}),900),o=new THREE.Object3D();
 for(let j=0;j<900;j++){o.position.set(Math.random()-.5,(Math.random()-.5)*.25,Math.random()-.5).multiplyScalar(1100).add(belt);o.rotation.set(Math.random()*6,Math.random()*6,0);o.scale.setScalar(.4+Math.pow(Math.random(),4)*3.5);o.updateMatrix();im.setMatrixAt(j,o.matrix)}im.frustumCulled=false;S.add(im)}
/* sol vivo */
const SR=2400,sunU={t:{value:0}};
const sunMat=(corona)=>new THREE.ShaderMaterial({uniforms:sunU,transparent:corona,depthWrite:!corona,blending:corona?THREE.AdditiveBlending:THREE.NormalBlending,
 vertexShader:'varying vec3 p,n,w;void main(){p=normalize(position);n=normalize(mat3(modelMatrix)*normal);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',
 fragmentShader:'uniform float t;varying vec3 p,n,w;'+NOISE+(corona?'void main(){float f=max(dot(normalize(cameraPosition-w),n),0.);float k=fb(p*7.+vec3(0.,t*.25,t*.1));gl_FragColor=vec4(1.,.35+k*.3,.05,pow(f,2.)*smoothstep(.35,.75,k));}':'void main(){float a=fb(p*6.+fb(p*4.+t*.12)*2.),b=fb(p*22.-t*.3);vec3 c=mix(vec3(.75,.12,0.),vec3(1.,.62,.08),smoothstep(.3,.65,a));c=mix(c,vec3(1.,.97,.75),smoothstep(.55,.8,a*.6+b*.5));gl_FragColor=vec4(c,1.);}')});
for(const [r,c] of [[SR,false],[SR*1.3,true]]){const m=new THREE.Mesh(new THREE.SphereGeometry(r,96,64),sunMat(c));m.position.copy(SOL);S.add(m)}
const sunTag=beltTag.cloneNode();document.body.append(sunTag);
/* lunas */
const moons=[[0,150,3600,.012],[1,120,2500,.016],[1,180,3500,.009],[2,110,2400,.015],[3,130,2500,.012],[4,100,2200,.02],[5,170,3600,.008],[5,90,2900,.018],[6,140,3200,.01]].map(([pi,r,orbit,w],i)=>{
 r*=1.4;orbit*=1.4;const M={P:defs[pi],r,orbit,w,a:i*1.9+1,tilt:.15+i*.12};M.rad=d=>{const c=noise(d.x*5+i*9,d.y*5,d.z*5);return r*(1+(noise(d.x*2.5+i,d.y*2.5,d.z*2.5)-.5)*.14-Math.max(0,c-.62)*.22)};
 const g=new THREE.SphereGeometry(r,128,96),p=g.attributes.position,col=[],d=V();
 for(let j=0;j<p.count;j++){d.fromBufferAttribute(p,j).normalize();const h=M.rad(d),l=clamp(.18+(h/r-1)*1.6+(noise(d.x*18,d.y*18,d.z*18)-.5)*.12,.05,.5);col.push(l,l*.97,l*.93);d.multiplyScalar(h);p.setXYZ(j,d.x,d.y,d.z)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();M.m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));M.m.castShadow=M.m.receiveShadow=true;S.add(M.m);return M});
function orbit(M,dt){M.a+=M.w*dt;M.m.position.set(Math.cos(M.a),Math.sin(M.a)*M.tilt,Math.sin(M.a)).multiplyScalar(M.orbit).add(M.P.pos);M.m.rotation.y=-M.a;M.m.updateMatrixWorld()}
moons.forEach(M=>orbit(M,0));
for(const n of rocks){const i=rocks.indexOf(n),r=n.r;n.rad=d=>r*(.75+noise(d.x*r*.4+i,d.y*r*.4,d.z*r*.4)*.5)}
/* aterrizaje */
let land=null,lHeld=false,hull=100,clear=3,hullB=1.8;const pull=V();
const legs=new THREE.Group();ship.add(legs);legs.visible=false;
const lm=(color,metalness,roughness,x={})=>new THREE.MeshStandardMaterial({color:new THREE.Color(color).convertSRGBToLinear(),metalness,roughness,...x});
const mRed=lm(0x8c1c18,.3,.4),mSteel=lm(0x8d96a2,.5,.4),mChrome=lm(0xdfe6ee,.6,.2),mDark=lm(0x15181d,.4,.6),mGlow=new THREE.MeshBasicMaterial({color:0xffa640});
function strut(g,a,b,r1,r2,mat,n=8){const d=b.clone().sub(a),m=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,d.length(),n),mat);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());m.castShadow=m.receiveShadow=true;g.add(m);return m}
let hullMesh=null;
function trenPropio(t,belly){
 const casco=lm(t.casco,.45,.4),acento=lm(t.acento,.4,.4),goma=lm(0x14161a,.2,.8),acero=lm(0x9aa4b0,.6,.3);
 const pieza=(g,geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m};
 const caja=(g,w,h,l,mat,x,y,z)=>pieza(g,new THREE.BoxGeometry(w,h,l),mat,x,y,z),cil=(g,r,h,mat,x,y,z)=>pieza(g,new THREE.CylinderGeometry(r,r,h,16),mat,x,y,z);
 const E=T.esc;clear=hullB+.7*E;
 for(const [x0,z0] of t.p){const x=x0*E,z=z0*E,y=belly([[x,z]]),largo=(y+clear)/E,base=new THREE.Group();base.position.set(x,y,z);base.scale.setScalar(E);legs.add(base);
  caja(base,.62,.12,1.05,casco,0,.03,0);caja(base,.5,.04,.12,acento,0,-.04,.46);
  const puertas=[-1,1].map(l=>{const h=new THREE.Group();h.position.set(l*.3,-.04,0);base.add(h);caja(h,.29,.05,.9,casco,-l*.145,0,0);return{h,l}});
  const eje=new THREE.Group();base.add(eje);const fuera=cil(eje,.15,1,casco,0,-.5,0),dentro=cil(eje,.09,1,acero,0,-.5,0),anillo=cil(eje,.18,.1,acento,0,0,0);
  const pie=new THREE.Group();eje.add(pie);
  if(t.pie==='rueda'){for(const l of[-.17,.17]){const r=cil(pie,.23,.14,goma,l,.23,0);r.rotation.z=Math.PI/2;const c=cil(pie,.09,.16,acero,l,.23,0);c.rotation.z=Math.PI/2}caja(pie,.4,.08,.08,acero,0,.23,0)}
  if(t.pie==='placa'){cil(pie,.5,.14,casco,0,.07,0);cil(pie,.34,.1,acento,0,.19,0)}
  if(t.pie==='patin'){caja(pie,.24,.1,1.1,casco,0,.05,0);const n=caja(pie,.24,.08,.3,acento,0,.11,.62);n.rotation.x=-.5;cil(pie,.1,.16,acero,0,.18,0)}
  if(t.pie==='garra'){cil(pie,.22,.22,acento,0,.2,0);for(let i=0;i<3;i++){const d=new THREE.Group();d.rotation.y=i*2.094;pie.add(d);const u=caja(d,.16,.1,.55,casco,0,.09,.3);u.rotation.x=.18}}
  base.userData={tren:g=>{const a=clamp(g*1.6,0,1),e=clamp(g*1.4-.4,0,1),L=Math.max(.3,largo*e);
   for(const {h,l} of puertas)h.rotation.z=l*a*1.45;eje.visible=e>0;
   fuera.scale.y=L*.55;fuera.position.y=-L*.275;dentro.scale.y=L*.6;dentro.position.y=-L*.65;anillo.position.y=-L*.55;pie.position.y=-L}};
  base.userData.tren(0)}}
function makeLegs(){legs.clear();
 const ray=new THREE.Raycaster();ship.updateMatrixWorld(true);
 const belly=pts=>{let y=Infinity;if(hullMesh)for(const [x,z] of pts){ray.set(ship.localToWorld(V(x,-20,z)),V(0,1,0).applyQuaternion(ship.quaternion));const h=ray.intersectObject(hullMesh,true)[0];if(h)y=Math.min(y,ship.worldToLocal(h.point.clone()).y)}return y===Infinity?-.8:y};
 const tren=TRENES[nave];if(T.patas){T.patas();return}if(tren)trenPropio(tren,belly);else{
 const specs=[];for(const sx of[-1,1])[.9,-1.9].forEach((z0,i)=>{const z=z0+sx*.17;specs.push({sx,i,z,y:belly([[sx*1.1,z],[sx*.55,z],[sx*.1,z]])-.2})});
 const low=Math.min(...specs.map(p=>p.y)),D=Math.max(1,hullB+.2+low);clear=D-low;
 for(const {sx,i,z,y} of specs){const leg=new THREE.Group();leg.position.set(sx*1.1,y,z);leg.rotation.y=sx>0?0:Math.PI;legs.add(leg);
  const L1=1.3,L2=Math.max(.5,(y+clear-L1*Math.sin(10*Math.PI/180))/Math.sin(65*Math.PI/180)),end=V(L1,0,0),joint=(g,x,r)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.42,12),mSteel);m.rotation.x=Math.PI/2;m.position.x=x;m.castShadow=true;g.add(m)};
  const j1=new THREE.Group(),j2=new THREE.Group();leg.add(j1);joint(j1,0,.2);strut(j1,V(0,0,0),end,.2,.16,mRed,6).scale.z=.7;strut(j1,V(.15,0,.15),V(L1*.85,0,.13),.03,.03,mSteel,6);
  j2.position.copy(end);j1.add(j2);joint(j2,0,.17);strut(j2,V(0,0,0),V(L2*.7,0,0),.17,.11,mRed,6).scale.z=.7;strut(j2,V(L2*.7,0,0),V(L2,0,0),.12,.015,mSteel,6);
  leg.userData={j1,j2,i,sx,base:leg.rotation.y}}}
 const hy=belly([[0,.2],[.4,.6],[-.4,.6],[.4,-.3],[-.4,-.3]])-.04;
 const box=(g,w,t,l,mat,x,py,pz)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,t,l),mat);m.position.set(x,py,pz);m.castShadow=true;g.add(m);return m};
 const drop=Math.max(.5,clear+hy-.08),L=clamp(drop*1.8,1.3,2.8),zc=.6-L/2;rampA=Math.asin(Math.min(.95,drop/L));
 box(legs,.72,.02,L,new THREE.MeshBasicMaterial({color:0x3a2410}),0,hy+.01,zc);
 for(const x of[-.42,.42])box(legs,.07,.06,L+.12,mSteel,x,hy,zc);for(const pz of[.64,.56-L])box(legs,.91,.06,.07,mSteel,0,hy,pz);
 hatch=new THREE.Group();hatch.position.set(0,hy-.05,.6);legs.add(hatch);box(hatch,.76,.07,L,mRed,0,0,-L/2);
 for(let z=.2;z<L-.1;z+=.26)box(hatch,.6,.04,.07,mSteel,0,.05,-z);for(const x of[-.35,.35])box(hatch,.04,.04,L-.1,mGlow,x,.05,-L/2);
 cabin=new THREE.PointLight(0xffb566,0,7);cabin.position.set(0,hy-.4,.15);legs.add(cabin)}
let hatch,cabin,rampA=.8,door=0;
let gear=0,camYaw=0,camPitch=0,camZoom=1,freeCam=false;
function toggleCam(){freeCam=!freeCam;say(freeCam?(window.__enCabina?'Cámara libre: arrastra para mirar dentro de la cabina.':av.on?'Cámara libre: arrastra para mirar alrededor.':'Cámara libre: arrastra para rodear la nave. V para volver.'):(av.on?'Cámara normal.':'Cámara de vuelo.'))}
addEventListener('keydown',e=>{if(e.code==='KeyV'&&!e.repeat)toggleCam()});$('camb').onclick=toggleCam;
addEventListener('wheel',e=>camZoom=clamp(camZoom*(e.deltaY>0?1.1:.9),.35,3));addEventListener('contextmenu',e=>e.preventDefault());
makeLegs();
function tryLand(P,up,alt){
 let body=null,d=up.clone(),rad,name=P.name,n;
 const M=moons.find(M=>ship.position.distanceTo(M.m.position)<M.r+70),a=rocks.find(n=>n.hp>0&&ship.position.distanceTo(n.w)<n.r+45);
 if(alt<60)rad=d=>d.angleTo(P.baseDir)*P.r<30?P.r+P.baseH+2.5:nivel(P,d);
 else if(M||a){const o=M||a;body=o.m;rad=o.rad;n=a;name=M?'la luna':'el asteroide';d=body.worldToLocal(ship.position.clone()).normalize()}
 else return say('Acércate a una superficie para aterrizar.');
 if(Math.abs(speed)>60)return say('Demasiado rápido para aterrizar.');
 const t1=V(1,0,0).cross(d);if(t1.lengthSq()<.01)t1.set(0,0,1).cross(d);t1.normalize();const t2=d.clone().cross(t1),e=3/rad(d);
 const at=(x,y)=>{const v=d.clone().addScaledVector(t1,x).addScaledVector(t2,y).normalize();return v.multiplyScalar(rad(v))};
 const nor=at(e,0).sub(at(-e,0)).cross(at(0,e).sub(at(0,-e))).normalize();if(nor.dot(d)<0)nor.negate();
 const inv=body?body.quaternion.clone().invert():new THREE.Quaternion(),f=V(0,0,1).applyQuaternion(ship.quaternion).applyQuaternion(inv);f.addScaledVector(nor,-f.dot(nor)).normalize();
 const qt=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(nor.clone().cross(f),nor,f));
 const s=body?body.scale.x:1,pos=d.clone().multiplyScalar(rad(d)*s).addScaledVector(nor,clear);if(!body)pos.add(P.pos);else pos.divideScalar(s).applyQuaternion(body.quaternion).multiplyScalar(s).add(body.position);
 const from=body?body.worldToLocal(ship.position.clone()):ship.position.clone(),to=body?body.worldToLocal(pos):pos;
 land={body,n,nor,from,to,q0:inv.multiply(ship.quaternion.clone()),q1:qt,t:0};say('Aterrizando en '+name+'…')}
function respawn(msg){if(!dentro)cargar(actual);av.on=false;av.esp=false;av.cambio=null;muerto=false;freeCam=false;camYaw=camPitch=0;window.__cabFuera&&__cabFuera();ship.visible=true;ship.traverse(o=>{if(!o.isLight)o.layers.set(0)});if(!modelo||modelo.parent!==ship)montar();on=true;land=null;hull=100;cargo=rare=0;speed=vy=0;vel.set(0,0,0);pull.set(0,0,0);ship.position.copy(defs[0].base).add(V(0,2,0));ship.quaternion.identity();camQ.identity();say(msg);save()}
let on=true,sArm=true,wArm=true;
function toggleEngine(){on=!on;say(on?'Motores encendidos.':'Motores apagados: la nave queda a la deriva.')}
addEventListener('keydown',e=>{if(e.code==='KeyI'&&!e.repeat)toggleEngine()});$('engb').onclick=toggleEngine;
let storm=0,flash=0;
let jx=0,jy=0,empA=0,empF=0;
if(MOV){document.body.classList.add('movil');$('help').hidden=true;
 const el=(tag,id,css,parent=document.body)=>{const e=document.createElement(tag);if(id)e.id=id;e.style.cssText=css;parent.append(e);return e};
 const stick=el('div','stick',''),knob=el('div','knob','',stick);
 const move=e=>{const r=stick.getBoundingClientRect();let x=(e.clientX-r.left-64)/50,y=(e.clientY-r.top-64)/50;const l=Math.max(1,Math.hypot(x,y));x/=l;y/=l;jx=x;jy=y;knob.style.transform=`translate(${x*38}px,${y*38}px)`};
 const stop=()=>{jx=jy=0;knob.style.transform=''};
 let dedo=null;stick.onpointerdown=e=>{if(dedo!==null&&stick.hasPointerCapture(dedo))return;dedo=e.pointerId;stick.setPointerCapture(dedo);move(e)};stick.onpointermove=e=>{if(e.pointerId===dedo)move(e)};stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(e.pointerId===dedo){dedo=null;stop()}};
 const right=el('div','', 'right:10px;bottom:calc(16px + env(safe-area-inset-bottom));grid-template-columns:repeat(2,62px)');right.className='pad';
 const held=k=>document.querySelector(`[data-k="${k}"]`);
 for(const [k,t] of [['ShiftLeft','Turbo'],['KeyW','▲ Avanzar'],['Space','Subir'],['KeyS','▼ Frenar'],['KeyC','Bajar'],['KeyF','Minar']]){const b=held(k);b.textContent=t;right.append(b)}
 const top=el('div','arriba','right:6px;top:calc(6px + env(safe-area-inset-top));grid-template-columns:repeat(2,64px)');top.className='pad';
 const tap=(t,f,into=top)=>{const b=el('button','','',into);b.textContent=t;b.onclick=f;return b};
 top.append($('engb'),held('KeyL'),$('camb'));tap('Pinzas',()=>clawWant=1-clawWant);tap('Naves',()=>abrirHangar());tap('Ayuda',()=>$('help').hidden=!$('help').hidden);
 const shop=el('div','shop','left:6px;top:42%;grid-template-columns:64px');shop.className='pad';
 
 $('help').innerHTML='Palanca: avanzar, frenar y moverte de lado<br>Arrastra la pantalla: girar y apuntar<br>▲ ▼: avanzar y frenar (suelta y pulsa otra vez para reversa)<br>Aterrizar y despegar: botón Aterrizar<br>Cámara: activa la vista libre y gira con la palanca o el dedo<br>En una base aparecen las mejoras. Toca Ayuda para cerrar.';
 camZoom=innerHeight>innerWidth?1.2:1}
const map=document.createElement('canvas');map.id='map';map.width=map.height=520;document.body.append(map);
const mc=map.getContext('2d');let mapT=0;map.onclick=()=>map.classList.toggle('big');
addEventListener('keydown',e=>{if(e.code==='KeyN'&&!e.repeat)map.classList.toggle('big')});
const hex=n=>'#'+n.toString(16).padStart(6,'0');
function drawMap(P,alt){const C=260,R0=236,big=map.classList.contains('big'),fs=big?17:30;
 const O=av.on?av.pos:ship.position,F=av.on&&!av.esp?av.fwd.clone():V(0,0,1).applyQuaternion(ship.quaternion),U=alt<P.r*.5?O.clone().sub(P.pos).normalize():V(0,1,0).applyQuaternion(ship.quaternion);
 F.addScaledVector(U,-F.dot(U));if(F.lengthSq()<.01){F.set(0,1,0).applyQuaternion(ship.quaternion);F.addScaledVector(U,-F.dot(U))}F.normalize();const Rt=F.clone().cross(U),local=alt<P.r*.5;
 mc.clearRect(0,0,520,520);if(local&&window.__relieve)__relieve(mc,P,O,Rt,F,C,R0);mc.strokeStyle='#7fc8ff33';mc.lineWidth=2;for(const k of[.33,.66,1]){mc.beginPath();mc.arc(C,C,R0*k,0,7);mc.stroke()}
 mc.textAlign='center';mc.font=fs+'px sans-serif';
 const mark=(pos,color,size,label,range)=>{const rel=pos.clone().sub(O),x=rel.dot(Rt),y=rel.dot(F),h=rel.dot(U),d=local?Math.hypot(x,y):rel.length(),a=Math.atan2(x,y);
  const k=range?Math.min(1,d*(window.RZ||1)/range):Math.min(1,(window.RZ||1)*Math.log(1+d/800)/Math.log(1+45000/800)),px=C+Math.sin(a)*k*R0,py=C-Math.cos(a)*k*R0;
  mc.fillStyle=color;mc.beginPath();mc.arc(px,py,size,0,7);mc.fill();
  if(label){mc.fillStyle='#eaf4ff';const t=label+(big?' '+(d<1000?(d|0)+' m':(d/1000).toFixed(1)+' km'):'')+(!local&&Math.abs(h)>d*.4?(h>0?' ▲':' ▼'):'');mc.fillText(t,clamp(px,70,450),clamp(py-size-5,28,505))}};
 if(local){const list=nodes.filter(n=>n.P===P&&n.hp>0).sort((a,b)=>a.w.distanceToSquared(ship.position)-b.w.distanceToSquared(ship.position));
  list.slice(1,30).forEach(n=>mark(n.w,'#46e0ff',7,'',900));
  if(list[0])mark(list[0].w,'#ffe066',12,'Recurso '+(list[0].w.distanceTo(ship.position)|0)+' m',900);
  mark(P.base,'#ffb52e',11,'Base',900);window.__marcas&&__marcas(mark);for(const c of window.__estaciones?__estaciones():[])if(c.distanceTo(O)<4000)mark(c,'#ff9a7a',9,window.__nombreEst?__nombreEst(c):'Estación',900)}
 else{for(const p of defs)mark(p.pos,hex(p.sky),p===P?15:11,p.name);
  for(const M of moons)if(big||M.m.position.distanceTo(O)<7000||window.RZ>1)mark(M.m.position,'#b9b4ac',6,big?'Luna':'');
  mark(belt,'#c48bff',9,'Asteroides');
  for(const n of rocks)if(n.rich&&n.hp>0&&n.w.distanceTo(ship.position)<900)mark(n.w,'#ff6ad5',5,'');
  mark(SOL,'#ffd23a',18,'Sol');window.__marcas&&__marcas(mark);for(const c of window.__estaciones?__estaciones():[])mark(c,'#ff9a7a',9,window.__nombreEst?__nombreEst(c):'Estación')}
 mc.fillStyle='#fff';mc.beginPath();mc.moveTo(C,C-17);mc.lineTo(C+11,C+12);mc.lineTo(C-11,C+12);mc.fill();
 mc.fillStyle='#7fc8ff';mc.fillText(local?P.name:SISTEMAS[actual].nombre,C,500)}
/* campos de asteroides, anillo solar, partículas y cometas */
const rockGeo=(r,seed,det)=>{const rad=d=>r*(.78+noise(d.x*2.6+seed,d.y*2.6,d.z*2.6)*.5+noise(d.x*9,d.y*9+seed,d.z*9)*.08-Math.max(0,noise(d.x*4,d.y*4,d.z*4+seed)-.66)*.45);
 const g=new THREE.IcosahedronGeometry(1,det),p=g.attributes.position,d=V(),col=[];for(let j=0;j<p.count;j++){d.fromBufferAttribute(p,j).normalize();const h=rad(d),l=clamp(.07+(h/r-.8)*.45,.04,.35);col.push(l*1.1,l,l*.9);d.multiplyScalar(h);p.setXYZ(j,d.x,d.y,d.z)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();return{g,rad}};
const rockMat=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.95}),richMat=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.6,emissive:0x3a1260});
const PN=900,pp=new Float32Array(PN*3),pc=new Float32Array(PN*3),pts=Array.from({length:PN},()=>({p:V(),v:V(),t:0,max:1,c:new THREE.Color()}));let pi=0,shake=0;
const fx=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(pp,3)).setAttribute('color',new THREE.BufferAttribute(pc,3)),new THREE.PointsMaterial({size:1.6,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));fx.frustumCulled=false;S.add(fx);
function emit(pos,n,spread,color,life,base){for(let k=0;k<n;k++){const q=pts[pi=(pi+1)%PN];q.p.copy(pos);q.v.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(spread);if(base)q.v.add(base);q.t=q.max=life*(.5+Math.random()*.5);q.c.set(color)}}
function stepFx(dt){pts.forEach((q,i)=>{if(q.t>0){q.t-=dt;q.p.addScaledVector(q.v,dt)}const k=Math.max(0,q.t/q.max);pp.set([q.p.x,q.p.y,q.p.z],i*3);pc.set([q.c.r*k,q.c.g*k,q.c.b*k],i*3)});fx.geometry.attributes.position.needsUpdate=fx.geometry.attributes.color.needsUpdate=true}
let muerto=false,dPrev=null;
function estallar(n){muerto=true;const p=ship.position.clone();for(const[c,v,col,t]of[[260,90,0xffa030,1.6],[140,45,0xff3a10,2.2],[90,25,0x777777,3]])emit(p,c,v,col,t);
 sfx.explosion();shake=1;ship.visible=false;speed=vy=0;vel.set(0,0,0);
 const f=document.createElement('div');f.style.cssText='position:fixed;inset:0;background:#ffb060;pointer-events:none;z-index:40;transition:opacity 1s';document.body.append(f);setTimeout(()=>f.style.opacity=0,60);setTimeout(()=>f.remove(),1200);
 say('¡La nave quedó destruida!');setTimeout(()=>__muerte(()=>{ship.visible=true;dPrev=null;muerto=false;respawn('Reapareces en la última base.');aparecer(true)}),1500)}
let reloj='',rapido=1,edad=0;const giroCielo=new THREE.Quaternion(),qGal=new THREE.Quaternion(),ejeGal=V(.3,.8,.5).normalize();
try{edad=+localStorage.getItem('islas-tiempo')||0}catch(e){}
addEventListener('pagehide',()=>{try{localStorage.setItem('islas-tiempo',edad)}catch(e){}});
const ang=(()=>{try{return JSON.parse(localStorage.getItem('islas-orbitas'))||{}}catch(e){return{}}})();let carga=100;
try{const v=localStorage.getItem('islas-salto');if(v!==null)carga=+v}catch(e){}
addEventListener('pagehide',()=>{try{localStorage.setItem('islas-orbitas',JSON.stringify(ang));localStorage.setItem('islas-salto',carga)}catch(e){}});
function orbitarPlaneta(P,i,dt){const n=P.name;const es=extras[actual]&&i>0&&extras[actual].est[i-1];if(!window.__multi&&ship.position.distanceTo(P.pos)>P.r*3&&!land&&!(es&&ship.position.distanceTo(es.G.position)<600))ang[n]=(ang[n]||0)+dt*2*Math.PI/(43200+i*10800);
 const da=(ang[n]||0)-(P.ap||0);if(!da)return;P.ap=ang[n]||0;const d=P.pos.clone().sub(SOL).applyAxisAngle(V(0,1,0),da).add(SOL).sub(P.pos);
 if(i===0){for(const k of rocks)if(k.w.distanceTo(P.pos)<P.r*3){k.w.add(d);k.m.position.add(d)}if(actual===0)belt.add(d)}
 P.pos.add(d);P.root.position.add(d);P.base.add(d);for(const k of nodes)if(k.P===P)k.w.add(d)}
function astros(dt,actualP){edad+=dt;carga=Math.min(100,carga+dt/3);const t=window.__multi?(Date.now()/1000)%72000:edad,TAU=2*Math.PI,H=TAU*t/1440-.6,lat=.6;let texto='';
 const A=V(0,Math.sin(lat),-Math.cos(lat)),M=V(0,Math.cos(lat),Math.sin(lat)),E=V(1,0,0);
 if(dentro){defs.forEach((P,i)=>orbitarPlaneta(P,i,dt));const X=extras[actual];if(X)X.est.forEach((e,j)=>{if(e.propia)return;const P=defs[j+1],a=ang[P.name]||0,da=a-(e.ap||0);if(da){e.ap=a;e.G.position.sub(SOL).applyAxisAngle(V(0,1,0),da).add(SOL)}})}
 defs.forEach((P,i)=>{const h=H+i*1.3,incl=.18+.05*(i%4)+.009*Math.sin(TAU*t/1800),prec=TAU*t/36000+i;
  const real=SOL.clone().sub(P.pos).normalize(),eje=V(Math.sin(incl)*Math.cos(prec),Math.cos(incl),Math.sin(incl)*Math.sin(prec)),dec=Math.asin(eje.dot(real));
  P.sunDir.copy(real);if(P!==actualP)return;
  const cerca=clamp(1-(ship.position.distanceTo(P.pos)-P.r*1.3)/(P.r*.9),0,1);
  const local=A.clone().multiplyScalar(Math.sin(dec)).addScaledVector(M,Math.cos(dec)*Math.cos(h)).addScaledVector(E,Math.cos(dec)*Math.sin(h));
  P.sunDir.lerp(local,cerca).normalize();
  giroCielo.identity().slerp(new THREE.Quaternion().setFromAxisAngle(A,-h).multiply(qGal.setFromAxisAngle(ejeGal,TAU*t/72000)),cerca);
  const hora=((h/TAU+.5)%1+1)%1*24;texto=(cerca>.5?'Hora local '+String(Math.floor(hora)).padStart(2,'0')+':'+String(Math.floor(hora%1*60)).padStart(2,'0')+' · ':'')+'Salto '+Math.floor(carga)+'%'});
 return texto||'Salto '+Math.floor(carga)+'%'}
function impact(nrm){const v=-vel.dot(nrm);if(v<=4)return;sfx.golpe(v);vel.addScaledVector(nrm,v*1.6);speed*=.35;shake=Math.min(1,v/150);emit(ship.position.clone().addScaledVector(nrm,-3),50,50,0xffb050,.8);
 if(v>70&&!atBase){hull-=(v-70)*.12*T.dmg;say('¡Impacto! El casco se daña.')}}
const veil=new THREE.Mesh(new THREE.SphereGeometry(1,32,24),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,uniforms:{c:{value:new THREE.Color()},o:{value:0},u:{value:V(0,1,0)}},
 vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 c,u;uniform float o;varying vec3 d;void main(){gl_FragColor=vec4(c,o*(1.-.12*max(dot(d,u),0.)));}'}));veil.renderOrder=5;veil.frustumCulled=false;S.add(veil);
for(const f of flames)f.renderOrder=7;for(const b of beams)b.b.renderOrder=7;
let vy=0,pr=0,yr=0,rr=0,lift=0,last=performance.now();const q=new THREE.Quaternion(),camQ=ship.quaternion.clone(),up=V(),fwd=V(),tmp=V();
function near(){let best,a=1e9;for(const P of defs){const d=ship.position.distanceTo(P.pos)-P.r;if(d<a){a=d;best=P}}return best}
function spin(axis,ang){ship.quaternion.premultiply(q.setFromAxisAngle(axis,ang))}
/* piloto a pie: bajar, caminar, saltar, jetpack, recolectar y cambiar de nave */
const av={on:false,pos:V(),fwd:V(0,0,1),vy:0,gas:1,paso:0,suelo:true,P:null,cambio:null,salto:false};
const heroe=new THREE.Group();heroe.visible=false;S.add(heroe);const J={},llamas=[];let sentado=null;
const bajarBtn=document.createElement('button');bajarBtn.id='baja';bajarBtn.style.display='none';document.body.append(bajarBtn);
const PILOTO_VIEJO=ASSET["PILOTO_VIEJO"];let avCaja=null;
function vestir(datos,esc,listo){new THREE.GLTFLoader().parse((datos).buffer,'',g=>{for(const n in J)delete J[n];if(avCaja)heroe.remove(avCaja);if(sentado)ship.remove(sentado);
 g.scene.traverse(o=>{const n=o.name.replace('Astronauta_','');if(!o.isMesh)J[n]=o;else{o.castShadow=true;if(o.material.transparent){o.renderOrder=7;o.material.depthWrite=false}}});
 for(const n in J)J[n].rotation.set(0,0,0);
 g.scene.scale.setScalar(esc);const caja=new THREE.Group();caja.add(g.scene);const copia=caja.clone(true);heroe.add(caja);avCaja=caja;
 if(!llamas.length)for(const x of[-.08,.08]){const m=new THREE.Mesh(new THREE.ConeGeometry(.055,.32,12).rotateX(Math.PI).translate(0,-.16,0),new THREE.MeshBasicMaterial({color:0xffa030,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.set(x,.36,-.34);m.renderOrder=7;m.visible=false;heroe.add(m);llamas.push(m)}
 sentado=copia;const p=n=>copia.getObjectByName('Astronauta_'+n);for(const l of['I','D']){p('muslo_'+l).rotation.x=-1.48;p('pierna_'+l).rotation.x=1.22;p('brazo_'+l).rotation.x=-.96;p('antebrazo_'+l).rotation.x=-.61}
 sentado.position.set(0,-.58,.75);if(blPiloto)sentado.position.copy(blPiloto);ship.add(sentado);listo&&listo()},e=>say('No se pudo cargar el piloto.'))}
vestir(PILOTO,.75);
const radio=(P,d)=>d.angleTo(P.baseDir)*P.r<32?Math.max(nivel(P,d),P.r+P.baseH+2.5):nivel(P,d);
const planetaBajo=()=>land&&!land.body&&land.t>=1;
const ancho=()=>{const t=new THREE.Box3().setFromObject(modelo||ship).getSize(new THREE.Vector3());return Math.max(t.x,t.z)/2};
function cercana(){if(ship.visible&&av.pos.distanceTo(ship.position)<ancho()+7)return nave;for(const k in dejadas){const G=dejadas[k].G;if(k!==nave&&G.visible&&new THREE.Box3().setFromObject(G).expandByScalar(4).containsPoint(av.pos))return k}
 const ap=window.__base&&window.__base.aparcadas;if(!ap)return null;
 for(const k in ap){const m=ap[k];if(!m||!m.visible||k===nave)continue;const b=new THREE.Box3().setFromObject(m).expandByScalar(4);if(b.containsPoint(av.pos))return k}return null}
/* solidez de las naves para el piloto */
const rayo=new THREE.Raycaster();
function golpe(origen,dir,largo){const l=ship.visible?[modelo,legs]:[],ap=window.__base&&window.__base.aparcadas;for(const k in ap||{})if(ap[k]&&ap[k].visible&&ap[k]!==modelo)l.push(ap[k]);
 for(const k in dejadas)if(dejadas[k].G.visible)l.push(dejadas[k].G);
 if(av.esp){for(const[,e]of activas())l.push(e.G);if(av.roca)l.push(av.roca.m)}
 window.__solidosBase&&l.push(...__solidosBase());
 rayo.camera=cam;rayo.set(origen,dir);rayo.far=largo;return rayo.intersectObjects(l.filter(Boolean),true).find(h=>h.object.isMesh&&h.object.visible&&h.object.material.blending!==THREE.AdditiveBlending)}
/* aviso discreto y botones propios a pie */
const aviso=document.createElement('div');aviso.textContent='Estás lejos de la nave';aviso.style.cssText='position:fixed;z-index:20;left:50%;top:calc(6px + env(safe-area-inset-top));transform:translateX(-50%);padding:3px 10px;border-radius:12px;background:#08142455;color:#dfeaff;opacity:.55;font:11px system-ui;white-space:nowrap;pointer-events:none;display:none';document.body.append(aviso);
const pie=document.createElement('div');pie.id='pie';document.body.append(pie);
for(const[t,c]of[['Correr','ShiftLeft'],['Saltar / Volar','Space'],['Recolectar','KeyF'],['Cámara',null],['Descender','KeyC']]){const b=document.createElement('button');b.textContent=t;pie.append(b);
 if(!c){b.onclick=()=>toggleCam();continue}
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[c]=true};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys[c]=false}
document.head.insertAdjacentHTML('beforeend','<style>#pie{display:none;position:fixed;z-index:8;right:calc(10px + env(safe-area-inset-right));bottom:calc(14px + env(safe-area-inset-bottom));width:228px;height:228px;pointer-events:none;transform-origin:100% 100%}body.apie #pie{display:block}#pie button,#baja{position:absolute;pointer-events:auto;border-radius:50%;padding:0;font-size:11px;font-weight:700;border:2px solid #7fc8ff88}#pie button:nth-of-type(1){right:94px;bottom:0;width:68px;height:68px}#pie button:nth-of-type(2){right:0;bottom:0;width:86px;height:86px}#pie button:nth-of-type(3){right:2px;bottom:96px;width:62px;height:62px}#pie button:nth-of-type(4){right:72px;bottom:82px;width:58px;height:58px}#acc #baja{right:76px;bottom:214px;width:58px;height:58px}#pie #baja{right:142px;bottom:78px;width:62px;height:62px}#pie button:nth-of-type(5){right:166px;bottom:4px;width:58px;height:58px}body:not(.eva) #pie button:nth-of-type(5){display:none}@media(max-width:389px){#pie{transform:scale(.86)}}body.apie #acc,body.apie #touch,body.apie .pad:not(#arriba),body.apie #arriba button:not(.apie-ok){display:none!important}</style>');
/* caminata espacial: flotar, y caminar en asteroides, estaciones y hangar */
const puedeEVA=()=>{if(land)return !!land.body&&land.t>=1;const P=near();return Math.abs(speed)<12&&ship.position.distanceTo(P.pos)-P.r>P.r*.6};
const palpa=new THREE.Raycaster();
function superficie(n,u){if(av.roca===n)n.m.quaternion.copy(av.rocaQ);n.m.updateMatrixWorld(true);palpa.set(n.w.clone().addScaledVector(u,n.r*3),u.clone().negate());const t=palpa.intersectObject(n.m,false)[0];return t?n.r*3-t.distance:n.r}
function soporte(p){const Y=V(0,1,0);const mn=window.__soporteNova&&__soporteNova(p);if(mn)return mn;const mb=window.__soporteBase&&__soporteBase(p);if(mb)return mb;
 for(const[c,e]of activas()){if(e.propia)continue;const l=p.clone().sub(c);if(Math.hypot(l.x,l.z)<100&&l.y>-3&&l.y<45)return{u:Y,h:l.y,g:8,nombre:e.nombre}}
 if(madre){const B=madre.obj,l=p.clone().sub(B.position).applyQuaternion(B.quaternion.clone().invert());if(Math.abs(l.x)<12&&Math.abs(l.z)<14&&l.y>-4.5&&l.y<6)return{u:Y.applyQuaternion(B.quaternion),h:l.y+4,g:8,nombre:'Hangar'}}
 let mejor=null;for(const n of rocks){if(!(n.hp>0))continue;const d=p.distanceTo(n.w);if(d>n.r*1.5+9)continue;const u=p.clone().sub(n.w).divideScalar(d||1),h=d-superficie(n,u);if(!mejor||h<mejor.h)mejor={u,h,g:4,nombre:'Asteroide',roca:n}}
 return mejor}
function salirEVA(){const q=ship.quaternion,u=V(0,1,0).applyQuaternion(q),f=V(0,0,1).applyQuaternion(q),lado=f.clone().cross(u);
 av.esp=true;av.roca=null;av.u=u;av.fwd.copy(f);av.vel=V();av.P=near();av.pos.copy(ship.position).addScaledVector(lado,(land?3:ancho())+2);if(land)av.pos.addScaledVector(u,-clear+.5);
 av.quieta=land?null:ship.position.clone();speed=0;vel.set(0,0,0);av.on=true;on=false;camYaw=0;camPitch=.1;av.orb=0;freeCam=false;for(const c in keys)keys[c]=false;
 for(const b of document.querySelectorAll('#arriba button'))b.classList.toggle('apie-ok',/Naves|Bases|Ayuda|Pantalla|Mapa|Guardar/.test(b.textContent));
 tone(500,900,.2,'sine',.15);say('Caminata espacial: Saltar sube, Descender baja.')}
function evaTick(dt){const tecla=c=>keys[c]?1:0;if(av.quieta){ship.position.copy(av.quieta);speed=0;vel.set(0,0,0)}
 const sup=soporte(av.pos);if(sup)av.u.lerp(sup.u,1-Math.exp(-6*dt)).normalize();const u=av.u;
 if(freeCam)av.orb+=camYaw;else av.orb=damp(av.orb||0,0,4,dt);
 av.fwd.applyAxisAngle(u,(freeCam?0:camYaw));camYaw=0;camPitch=clamp(camPitch,-1.35,1.1);
 av.fwd.addScaledVector(u,-av.fwd.dot(u)).normalize();
 const ade=clamp(tecla('KeyW')-tecla('KeyS')-(Math.abs(jy)>.2?jy:0),-1,1),v=ade*(keys.ShiftLeft?14:6),piso=!!sup&&sup.h<=.2;
 let vert=av.vel.dot(u);const hor=av.vel.clone().addScaledVector(u,-vert).lerp(av.fwd.clone().multiplyScalar(v).addScaledVector(av.fwd.clone().cross(u),clamp(tecla('KeyD')-tecla('KeyA')+(Math.abs(jx)>.2?jx:0),-1,1)*(keys.ShiftLeft?14:6)),1-Math.exp(-(piso?10:2.5)*dt));
 if(keys.Space)vert=Math.min(piso?Math.max(vert,3):vert+12*dt,8);else if(keys.KeyC)vert=Math.max(vert-12*dt,-8);else if(sup)vert=Math.max(vert-sup.g*dt,-7);else vert=damp(vert,0,2.5,dt);
 av.vel.copy(hor).addScaledVector(u,vert);
 const paso=av.vel.length()*dt;if(paso>.001){const t=golpe(av.pos.clone().addScaledVector(u,.7),av.vel.clone().normalize(),.5+paso);
  if(t){const n=t.face.normal.clone().transformDirection(t.object.matrixWorld);if(n.dot(av.vel)>0)n.negate();av.vel.addScaledVector(n,-av.vel.dot(n))}}
 av.pos.addScaledVector(av.vel,dt);
 const s2=soporte(av.pos);if(s2&&s2.h<=0){av.pos.addScaledVector(s2.u,-s2.h);const c=av.vel.dot(s2.u);if(c<0)av.vel.addScaledVector(s2.u,-c)}
 av.suelo=!!s2&&s2.h<=.2;const f=av.fwd;
 heroe.position.copy(av.pos);heroe.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(u.clone().cross(f),u,f));
 av.paso+=dt*Math.abs(v)*2.1;const w=av.suelo&&v?Math.sin(av.paso):0,jet=!av.suelo&&(keys.Space||keys.KeyC||!!v);
 for(const[l,sg]of[['I',1],['D',-1]]){if(!J['muslo_'+l])continue;J['muslo_'+l].rotation.x=av.suelo?w*sg*.8:-.35*sg-.15;J['pierna_'+l].rotation.x=av.suelo?Math.max(0,-w*sg)*.9:.5;J['brazo_'+l].rotation.x=-w*sg*.7;J['brazo_'+l].rotation.z=sg*(av.suelo?.2:.9)}
 for(const m of llamas){m.visible=jet;m.scale.y=.7+Math.random()*.6}
 const n=s2&&s2.roca;if(n&&s2.h<3){if(av.roca!==n){av.roca=n;av.rocaQ=n.m.quaternion.clone()}}else av.roca=null;if(n&&keys.KeyF){if(cargo>=capT()){if(msgT<=0)say('Bodega llena.')}else{n.hp-=dt*.5*drill;emit(av.pos,2,8,0x7fe4ff,.4);if(n.hp<=0){n.m.visible=false;const c=Math.min(n.rich?15:6,capT()-cargo);cargo+=c;tone(880,1760,.25,'sine',.2);say('+'+c+' de mineral');window.__recoger&&__recoger(n,c);save();setTimeout(()=>{n.hp=1;n.m.visible=true},60000)}}}
 const atras=f.clone().applyAxisAngle(u,av.orb||0).multiplyScalar(-Math.cos(Math.max(camPitch,-.25)+.28)).addScaledVector(u,Math.sin(Math.max(camPitch,-.25)+.28)).multiplyScalar(3.4*Math.max(.6,camZoom*.8)),mira=av.pos.clone().addScaledVector(u,.8);
 const tapa=golpe(mira,atras.clone().normalize(),atras.length());if(tapa)atras.setLength(Math.max(1,tapa.distance-.2));cam.position.copy(mira).add(atras);cam.up.copy(u);cam.lookAt(mira.clone().addScaledVector(u,Math.tan(Math.min(1.25,Math.max(0,-.25-camPitch)))*atras.length()));
 $('hud').innerHTML=`<b>Piloto</b> · ${s2?s2.nombre:'Espacio'}<br>${av.suelo?'En superficie':'Flotando'}${n?' · mantén Recolectar':''}<br>Bodega ${cargo}/${capT()}<br>Nave a ${av.pos.distanceTo(ship.position)|0} m`}
/* avatares */
const AVATARES={dino:{nombre:'Dino astronauta',datos:()=>PILOTO,esc:.75,llama:[.36,-.34],img:'assets/imagenes/imagen_2.jpg'},clasico:{nombre:'Astronauta clásico',datos:()=>PILOTO_VIEJO,esc:1,llama:[.3,-.2]}};
const llamar=document.createElement('button');llamar.textContent='Naves';llamar.style.cssText='right:6px;bottom:166px;width:60px;height:60px;display:none';llamar.onclick=()=>{abrirHangar();llamar.blur()};
function aparecer(ultima){let b=null;if(ultima)try{b=JSON.parse(localStorage.getItem('ultimaBase'))}catch(e){}
 if(b&&b.s!==actual)cargar(b.s);ship.visible=false;av.on=false;land=null;
 const P=defs[b?b.i:0],u=b?new THREE.Vector3().fromArray(b.u):P.base.clone().sub(P.pos).normalize();
 const to=u.clone().multiplyScalar(radio(P,u)+clear).add(P.pos),f=V(0,0,1).applyQuaternion(ship.quaternion);f.addScaledVector(u,-f.dot(u)).normalize();
 const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(u.clone().cross(f),u,f));ship.position.copy(to);ship.quaternion.copy(q);camQ.copy(q);speed=vy=0;vel.set(0,0,0);land={t:1,from:to.clone(),to,q0:q,q1:q,nor:u,body:null};
 alternar();say('Pulsa Naves para llamar a tu nave.')}
function elegirAvatar(){ship.visible=false;const v=document.createElement('div');v.style.cssText='position:fixed;inset:0;z-index:70;background:#040a16f5;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:safe center;overflow:auto;padding:16px;color:#fff;font:16px sans-serif';v.innerHTML='<h2>Elige tu avatar</h2>';document.body.append(v);
 for(const a of Object.values(AVATARES)){const b=document.createElement('button');b.style.cssText='background:#14243c;border:2px solid #ffb52e;border-radius:10px;color:#fff;padding:10px;font:15px sans-serif';b.innerHTML=(a.img?'<img src="'+a.img+'" width="190" height="285" style="object-fit:contain" alt="">':'<div style="font-size:110px;width:190px;line-height:285px">👨‍🚀</div>')+'<br>'+a.nombre;
  b.onclick=()=>{if(!modelo||!sentado)return say('Cargando, espera un momento…');v.remove();vestir(a.datos(),a.esc,()=>{for(const m of llamas)m.position.set(m.position.x,a.llama[0],a.llama[1])});
   aparecer(false)};v.append(b)}}
const dejadas={};
function quitar(k){if(dejadas[k]){S.remove(dejadas[k].G);delete dejadas[k]}}
function dejar(){if(!ship.visible||!modelo)return;quitar(nave);ship.updateMatrixWorld(true);const G=new THREE.Group();G.position.copy(ship.position);G.quaternion.copy(ship.quaternion);G.add(modelo.clone(true));if(legs.visible)G.add(legs.clone(true));S.add(G);
 dejadas[nave]={G,g:ship.position.clone().add(CENTROS[actual])};const ap=window.__base&&window.__base.aparcadas;if(ap&&ap[nave])ap[nave].visible=false}
const marca=document.createElement('div');marca.style.cssText='position:fixed;z-index:7;transform:translate(-50%,-50%);color:#ffc46b;font:bold 13px sans-serif;text-align:center;pointer-events:none;text-shadow:0 0 4px #000;display:none';document.body.append(marca);
function navesTick(){for(const k in dejadas){const d=dejadas[k];d.G.position.copy(d.g).sub(CENTROS[actual]);d.G.visible=d.G.position.distanceTo(ship.position)<6000}
 const p=madre?madre.obj.position:dejadas.crucero?dejadas.crucero.g.clone().sub(CENTROS[actual]):null,dist=p?p.distanceTo(ship.position):0;
 if(!p||dist<60){marca.style.display='none';return}const v=p.clone().applyMatrix4(cam.matrixWorldInverse),atras=v.z>0;v.applyMatrix4(cam.projectionMatrix);let x=v.x,y=v.y;
 if(atras){x=-x;y=-y}const m=Math.max(Math.abs(x),Math.abs(y));if(atras||m>.85){x*=.85/(m||1);y*=.85/(m||1)}
 marca.style.display='';marca.style.left=(x+1)/2*innerWidth+'px';marca.style.top=(1-y)/2*innerHeight+'px';marca.innerHTML='◆<br>Crucero<br>'+(dist<1000?Math.round(dist)+' m':(dist/1000).toFixed(1)+' km')}
function alternar(){
 if(!av.on){if(!planetaBajo()){if(puedeEVA())return salirEVA();return say('Frena en el espacio o aterriza para salir.')}
  av.esp=false;
  const P=near(),u=ship.position.clone().sub(P.pos).normalize(),f=V(0,0,1).applyQuaternion(ship.quaternion);f.addScaledVector(u,-f.dot(u)).normalize();
  const lado=f.clone().cross(u),d=ship.position.clone().addScaledVector(lado,ancho()+3).sub(P.pos).normalize();
  av.P=P;av.pos.copy(d).multiplyScalar(radio(P,d)).add(P.pos);av.fwd.copy(lado).negate();av.vy=0;av.gas=1;for(const b of document.querySelectorAll('#arriba button'))b.classList.toggle('apie-ok',/Naves|Bases|Ayuda|Pantalla|Mapa|Guardar/.test(b.textContent));av.on=true;on=false;camYaw=0;camPitch=.1;av.orb=0;freeCam=false;for(const c in keys)keys[c]=false;tone(500,900,.2,'sine',.15);say('A pie. Mantén Saltar para volar; Recolectar junta cristales.')}
 else{const k=cercana();if(!k)return say('Acércate a una nave para subir.');ship.visible=true;
  if(k!==nave){const f=FLOTA[k];if(cargo>cap+f.cap)return say('Vende carga antes: no cabe en esa nave.');const d=dejadas[k],b=new THREE.Box3().setFromObject(d?d.G:window.__base.aparcadas[k]);av.cambio={mesh:hullMesh,pos:d?d.G.position.clone():b.getCenter(new THREE.Vector3()),q:(d?d.G:ship).quaternion.clone()};dejar();quitar(k);nave=k;T=f;try{localStorage.setItem('nave',k)}catch(e){}montar();say('A bordo de '+f.name+'.')}else say('A bordo.');
  av.on=false;av.esp=false;on=!land;camYaw=camPitch=0;freeCam=false;for(const c in keys)keys[c]=false;tone(900,500,.2,'sine',.15)}}
addEventListener('keydown',e=>{if(e.code==='KeyG'&&!e.repeat)alternar()});bajarBtn.onclick=alternar;
function pieTick(dt){
 navesTick();
 if(av.cambio&&hullMesh!==av.cambio.mesh){const P=near(),u=av.cambio.pos.sub(P.pos).normalize(),to=u.clone().multiplyScalar(radio(P,u)+clear).add(P.pos),f=V(0,0,1).applyQuaternion(av.cambio.q);f.addScaledVector(u,-f.dot(u)).normalize();
  const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(u.clone().cross(f),u,f));ship.position.copy(to);ship.quaternion.copy(q);camQ.copy(q);speed=vy=0;vel.set(0,0,0);land={t:1,from:to.clone(),to,q0:q,q1:q,nor:u,body:null};av.cambio=null}
 if(sentado)sentado.visible=nave==='bote'&&!av.on;
 if(av.on&&!av.esp&&!land&&!av.cambio)av.on=false;
 document.body.classList.toggle('eva',av.on&&!!av.esp);
 heroe.visible=av.on;{const d=document.getElementById('pie')||document.body;if(llamar.parentElement!==d)d.append(llamar);llamar.style.display=av.on&&!av.esp?'':'none'}const junto=av.on&&cercana(),sitio=document.getElementById(av.on?'pie':'acc');if(sitio&&bajarBtn.parentElement!==sitio)sitio.append(bajarBtn);bajarBtn.style.display=(av.on?junto:planetaBajo()||puedeEVA())?'':'none';bajarBtn.textContent=av.on?'Subir nave':'Salir nave';aviso.style.display=av.on&&!junto?'':'none';document.body.classList.toggle('apie',av.on);
 if(!av.on)return;
 if(av.esp)return evaTick(dt);
 const P=av.P,u=av.pos.clone().sub(P.pos).normalize(),tecla=c=>keys[c]?1:0;
 if(freeCam)av.orb+=camYaw;else av.orb=damp(av.orb||0,0,4,dt);
 av.fwd.applyAxisAngle(u,(freeCam?0:camYaw)+(tecla('ArrowLeft')-tecla('ArrowRight'))*2.4*dt);camYaw=0;camPitch=clamp(camPitch,-1.35,.9);
 av.fwd.addScaledVector(u,-av.fwd.dot(u)).normalize();
 let adelante=tecla('KeyW')+tecla('ArrowUp')-tecla('KeyS')-tecla('ArrowDown')-(Math.abs(jy)>.2?jy:0);adelante=clamp(adelante,-1,1);
 const corre=keys.ShiftLeft||keys.ShiftRight,v=adelante*(corre?9:5)*(av.suelo?1:1.3);
 const lv=clamp(tecla('KeyD')-tecla('KeyA')+(Math.abs(jx)>.2?jx:0),-1,1)*(corre?9:5),mov=av.fwd.clone().multiplyScalar(v*dt).addScaledVector(av.fwd.clone().cross(u),lv*dt);
 if(mov.lengthSq()>1e-8){const dir=mov.clone().normalize();
  for(const h of[.3,1.05])for(const a of[0,.75,-.75]){const t=golpe(av.pos.clone().addScaledVector(u,h),dir.clone().applyAxisAngle(u,a),.45+mov.length());if(!t)continue;
   const n=t.face.normal.clone().transformDirection(t.object.matrixWorld);n.addScaledVector(u,-n.dot(u)).normalize();if(n.dot(dir)>0)n.negate();const c=mov.dot(n);if(c<0)mov.addScaledVector(n,-c)}}
 const d=av.pos.clone().add(mov).sub(P.pos).normalize();const agua=hayAgua(P,d),W=marDe(P);let piso=agua?surface(P,d):radio(P,d),r=av.pos.distanceTo(P.pos);const nada=agua&&r<W-.3;document.body.classList.toggle('nada',nada);
 
 if(av.vy<=0){const t=golpe(d.clone().multiplyScalar(r+.6).add(P.pos),d.clone().negate(),.95-av.vy*dt);if(t)piso=Math.max(piso,t.point.distanceTo(P.pos))}const salta=!!keys.Space,g=(P.g||12)*.7;
 if(salta&&av.suelo&&!av.salto){av.vy=6.5;av.suelo=false;tone(260,620,.18,'square',.1)}
 const jet=salta&&!av.suelo&&av.vy<5&&av.gas>0;if(jet){av.vy+=(g+14)*dt;av.gas=Math.max(0,av.gas-dt*.22);if(Math.random()<dt*14)burst(900,300,.18,.09,'bandpass')}
 av.salto=salta;if(nada){const meta=keys.KeyC?-4:salta?4:clamp((W-1.1-r)*1.5,-.8,1.2);av.vy=damp(av.vy,meta,5,dt);if(salta&&r>W-1.3)av.vy=6.5;mov.multiplyScalar(.6)}else av.vy=clamp(av.vy-g*dt,agua&&r<W?-6:-28,9);r+=av.vy*dt;
 if(r<=piso){r=piso;av.vy=0;av.suelo=true;av.gas=Math.min(1,av.gas+dt*.45)}else if(av.suelo&&r-piso<.8&&av.vy<=0){r=piso;av.vy=0}else av.suelo=false;
 av.pos.copy(d).multiplyScalar(r).add(P.pos);empujar(P,av.pos,.6);
 const arriba=d,f=av.fwd.addScaledVector(arriba,-av.fwd.dot(arriba)).normalize();
 heroe.position.copy(av.pos);heroe.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(arriba.clone().cross(f),arriba,f));
 /* animación */
 av.paso+=dt*Math.abs(v||lv)*2.1;const w=av.suelo&&(v||lv)?Math.sin(av.paso):0;
 for(const[l,sg]of[['I',1],['D',-1]]){if(!J['muslo_'+l])continue;J['muslo_'+l].rotation.x=av.suelo?w*sg*.8:-.5*sg-.2;J['pierna_'+l].rotation.x=av.suelo?Math.max(0,-w*sg)*.9:.7;J['brazo_'+l].rotation.x=-w*sg*.7;J['brazo_'+l].rotation.z=sg*(av.suelo?.2:1.1)}
 for(const m of llamas){m.visible=jet;m.scale.y=.7+Math.random()*.6}
 /* recolectar */
 let n=null,cerca=1e9;for(const q of nodes)if(q.P===P&&!q.rock&&q.hp>0){const x=q.w.distanceTo(av.pos);if(x<cerca){cerca=x;n=q}}
 if(n&&cerca<8&&keys.KeyF){if(cargo>=capT()){if(msgT<=0)say('Bodega llena.')}else{n.hp-=dt*.6*drill;n.m.scale.setScalar(.4+.6*Math.max(0,n.hp));J.brazo_D&&(J.brazo_D.rotation.x=-1.4+Math.sin(av.paso+performance.now()/40)*.15);emit(n.w,2,14,0x7fe4ff,.4);
   if(n.hp<=0){n.m.visible=false;emit(n.w,60,30,0xffe080,1);const c=Math.min(10,capT()-cargo);cargo+=c;tone(880,1760,.25,'sine',.2);say('+'+c+' de mineral');window.__recoger&&__recoger(n,c);save()}}}
 /* cámara y panel */
 const atras=f.clone().applyAxisAngle(arriba,av.orb||0).multiplyScalar(-Math.cos(Math.max(camPitch,-.25)+.28)).addScaledVector(arriba,Math.sin(Math.max(camPitch,-.25)+.28)).multiplyScalar(3*Math.max(.6,camZoom*.8)),mira=av.pos.clone().addScaledVector(arriba,.8);
 const tapa=golpe(mira,atras.clone().normalize(),atras.length());if(tapa)atras.setLength(Math.max(1,tapa.distance-.2));
 cam.position.copy(mira).add(atras);const c=cam.position.clone().sub(P.pos),u_=c.clone().normalize(),min=(hayAgua(P,u_)&&av.pos.distanceTo(P.pos)<marDe(P)-.8?surface(P,u_):radio(P,u_))+.35;if(c.length()<min)cam.position.copy(c.setLength(min)).add(P.pos);
 cam.up.copy(arriba);cam.lookAt(mira.clone().addScaledVector(arriba,Math.tan(Math.min(1.25,Math.max(0,-.25-camPitch)))*atras.length()));
 $('hud').innerHTML=`<b>Piloto</b> · ${P.name}<br>Jetpack ${av.gas*100|0}%<br>Bodega ${cargo}/${capT()}<br>Cristal ${n?(cerca<8?'al alcance: mantén F':'a '+(cerca|0)+' m'):'agotado'}<br>Nave a ${av.pos.distanceTo(ship.position)|0} m`}
function tick(now){requestAnimationFrame(tick);for(const P of defs){const d=cam.position.distanceTo(P.pos)/P.r,k=P.casters[0].material.userData.kT;if(k)k.value=clamp((2.2-d)/.4,0,1);for(const m of P.props)m.visible=d<2.2}vida_tick(now/1000);const dt=Math.min((now-last)/1000,.05);last=now;const k=c=>!av.on&&(keys[c]||(c==='KeyW'&&jy<-.2)||(c==='KeyS'&&jy>.2&&window.MANDO!=='botones'))?1:0;
 const P=near();up.copy(ship.position).sub(P.pos).normalize();const alt=ship.position.distanceTo(P.pos)-nivel(P,up),inAtm=clamp(1-alt/(P.r*1.2),0,1);
 /* giro con inercia */
 const ag={abejita:1.2,colibri:1.3,bote:1.2,manta:1.15,crab:.95,tejon:.8,mamut:.55,juggernaut:.56,crucero:.45}[nave]||1,resp=clamp(6*ag*ag,1.5,7),fy={crucero:.85,juggernaut:.95,mamut:.85}[nave]||1;
 pr=damp(pr,(k('ArrowDown')-k('ArrowUp'))*-1.1*Math.pow(ag,.7),resp,dt);yr=damp(yr,(k('ArrowLeft')-k('ArrowRight'))*1.3*fy,resp,dt);rr=damp(rr,(k('KeyE')-k('KeyQ'))*1.6*Math.pow(ag,.7),resp,dt);
 if(ag<1){const tope=ag*ag*900*dt;mx=clamp(mx*ag,-tope,tope);my=clamp(my*ag,-tope,tope)}
 
 {const sh=$('shop');if(sh)sh.style.display=atBase||ancla?'grid':'none'}
 if(av.on)yr=pr=rr=mx=my=0;
 ship.rotateY(yr*T.giro*dt-mx*.004);ship.rotateX(pr*dt+my*.004);ship.rotateZ(rr*dt);mx=my=0;
  {const i=av.on||!on||land?0:clamp(k('KeyA')-k('KeyD')-(Math.abs(jx)>.3?(jx-Math.sign(jx)*.3)/.7:0),-1,1);deriva=av.on||land?0:damp(deriva,i*Math.max(18,T.vel*45)*(k('ShiftLeft')||k('ShiftRight')?1.8:1),4,dt);ship.position.addScaledVector(tmp.set(1,0,0).applyQuaternion(ship.quaternion),deriva*dt)}
 fwd.set(0,0,1).applyQuaternion(ship.quaternion);
 if(inAtm>0&&!k('KeyQ')&&!k('KeyE')){const su=tmp.set(0,1,0).applyQuaternion(ship.quaternion),flat=up.clone().addScaledVector(fwd,-up.dot(fwd));
  if(flat.lengthSq()>.05){flat.normalize();spin(fwd,Math.atan2(fwd.dot(su.clone().cross(flat)),su.dot(flat))*Math.min(1,dt*2.5*inAtm))}}
 /* velocidad: lenta junto al suelo, muy rápida en el espacio */
 const turbo=on&&(k('ShiftLeft')||k('ShiftRight'))&&fuel>0,max=T.vel*clamp(45+alt*.55,45,420)*(1+.2*(engine-1))*(turbo?2.6:1)*(1-Math.min(.35,inAtm*inAtm*P.air*.22));
 const w=on&&k('KeyW'),sk=on&&k('KeyS');const fuerza=(tecla_,v)=>tecla_?1:clamp((v-.2)/.75,0,1);empA=damp(empA,w?fuerza(keys.KeyW,-jy):0,2.5,dt);empF=damp(empF,sk?fuerza(keys.KeyS,jy):0,2.5,dt);if(!sk)sArm=speed<=.5;if(!w)wArm=speed>=-.5;
 if(w){if(speed<0&&!wArm)speed=Math.min(0,speed+max*.9*dt);else speed+=max*.7*dt*Math.min(1.2,Math.sqrt(ag))*empA}
 if(sk){if(speed>0&&!sArm)speed=Math.max(0,speed-max*.9*empF*dt);else speed-=max*.9*empF*dt}
 if(on&&k('KeyX'))speed=damp(speed,0,5,dt);if(!w&&!sk&&Math.abs(speed)<1.5)speed=0;
 speed=clamp(speed,-30,Math.max(max,damp(speed,max,1.8,dt)));if(!k('KeyW')&&inAtm>.8)speed=damp(speed,0,.35,dt);
 if(turbo&&speed>10)fuel=Math.max(0,fuel-dt*2.5);
 lift=damp(lift,on?(k('Space')-k('KeyC'))*40:0,5,dt);
 const oldUp=up.clone(),grav=P.g*Math.pow(Math.min(1,P.r/ship.position.distanceTo(P.pos)),2)*clamp(1-alt/(P.r*.75),0,1),hold=window.__antig&&__antig()!==null?+__antig():on?clamp(Math.abs(speed)/70,0,1):0,dens=inAtm*inAtm*P.air;
 const hover=on&&k('Space');vy-=grav*(hover?0:1-hold)*dt;vy*=Math.exp(-(dens*.5+hold*3+(hover?4:0))*dt);
 vel.lerp(tmp.copy(fwd).multiplyScalar(speed),1-Math.exp(-(.9+inAtm*7)*dt));
 ship.position.addScaledVector(vel,dt).addScaledVector(up,(lift+vy)*dt);navegar(dt);
 up.copy(ship.position).sub(P.pos).normalize();
 if(inAtm>0){q.setFromUnitVectors(oldUp,up);ship.quaternion.premultiply(q);camQ.premultiply(q)}
 const buzo=BUZOS.includes(nave),mojado=hayAgua(P,up),W=marDe(P);sinAgua=buzo;const ancha=4+3*T.esc,lat=V(1,0,0).applyQuaternion(ship.quaternion),lon=V(0,0,1).applyQuaternion(ship.quaternion);let apoyo=nivel(P,up);
 if(alt<60)for(const e of[lat,lon])for(const g of[-1,1])apoyo=Math.max(apoyo,nivel(P,up.clone().multiplyScalar(apoyo).addScaledVector(e,g*ancha).normalize())-ancha*.4);
 if(!land&&alt<200&&empujar(P,ship.position,ancha*.6)&&Math.abs(speed)>20)speed*=.9;
 sinAgua=false;const sumergida=mojado&&ship.position.distanceTo(P.pos)<W;
 if(sumergida){speed=damp(speed,clamp(speed,-25,35),3,dt);vy=clamp(vy,-12,12)}
 if(land&&!land.body&&mojado){land=null;say(buzo?'No se puede aterrizar en el agua. Usa Bajar para bucear.':'Esta nave no puede aterrizar sobre el agua.')}
 const floor=apoyo+(buzo&&mojado?Math.max(3,hullB+.5):Math.max(7,hullB+2)),dist=ship.position.distanceTo(P.pos);
 const bajada=dPrev===null?0:(dPrev-dist)/dt;dPrev=dist;
 if(inAtm>0&&!land&&!muerto){const vlim=100+Math.max(0,alt)*.18;if(Math.abs(speed)>vlim&&!k('ShiftLeft'))speed=damp(speed,Math.sign(speed)*vlim,1.8,dt);
  if(bajada>50&&bajada<3000&&alt/bajada<5)say('¡Frena! Te acercas demasiado rápido.')}
 if(muerto){speed=vy=0;vel.set(0,0,0)}else if(dist<floor&&!land&&dentro&&((bajada>50&&bajada<3000)||Math.abs(speed)>150))estallar(up);
 if(dist<floor&&!land){ship.position.copy(up).multiplyScalar(floor).add(P.pos);if(vy+lift<-22){say('Aterrizaje brusco');speed*=.5}else if(speed>60)speed*=.6;vy=0;if(!k('KeyW'))speed=damp(speed,0,2,dt)}
 /* base */
 atBase=ship.position.distanceTo(P.base)<45||alt<40&&!!enPlataforma(P,up);
 if(atBase){fuel=Math.min(100,fuel+dt*30);}
 /* minería */
 let target=null,best=75;for(const n of nodes)if(n.hp>0){const d=n.w.distanceTo(ship.position)-(n.rock?n.r:0);if(d<best){best=d;target=n}}
 const mining=T.mina&&k('KeyF')&&target&&cargo<capT()&&!hot;
 heat=clamp(heat+(mining?dt*.22:-dt*.3),0,1);if(heat>=1&&!hot){hot=true;say('¡Láser sobrecalentado! Suelta y deja enfriar.')}if(hot&&heat<.3)hot=false;
 for(const n of rocks){n.m.rotation.y+=dt*.6/n.r;n.m.rotation.x+=dt*.35/n.r;if(n.hp>0&&!land){const d=ship.position.distanceTo(n.w);if(d<n.r*1.4+8*T.cam){const min=n.rad(n.m.worldToLocal(ship.position.clone()).normalize())*n.m.scale.x+3.5*T.cam;if(d<min){const nrm=ship.position.clone().sub(n.w).normalize();ship.position.copy(n.w).addScaledVector(nrm,min);impact(nrm)}}}}if(k('KeyF'))clawWant=0;else if(speed>110)clawWant=1;
 claw=clamp(claw+(clawWant?1:-1)*dt/1.6,0,1);for(const c of clips)c.a.time=claw*c.d*.999;if(mixer)mixer.update(0);
 sunU.t.value+=dt;for(const M of moons)orbit(M,dt);
 /* gravedad del sol y de las lunas */
 const toS=SOL.clone().sub(ship.position),ds=toS.length();
 if(dentro&&!land&&inAtm===0){pull.addScaledVector(toS.normalize(),Math.min(160,9e8/(ds*ds))*dt)}
 for(const M of moons){const o=M.m.position.clone().sub(ship.position),dm=o.length();if(land)continue;if(dm<M.r*4)pull.addScaledVector(o.normalize(),(k('Space')?0:6)*Math.pow(M.r/dm,2)*dt);
  const lo=M.m.worldToLocal(ship.position.clone()).normalize(),min=M.rad(lo)+clear+1;if(dm<min){ship.position.sub(M.m.position).setLength(min).add(M.m.position);speed*=.6;pull.set(0,0,0)}}
 pull.multiplyScalar(Math.exp(-(.35+inAtm*3)*dt));if(!land)ship.position.addScaledVector(pull,dt);
 const burnS=dentro?clamp((8000-ds)/4000,0,1):0;if(burnS>0)hull-=burnS*burnS*22*dt;else hull=Math.min(100,hull+(atBase?20:0)*dt);
 if(burnS>0){burn.style.opacity=Math.max(+burn.style.opacity,burnS);if(msgT<=0)say('¡Calor extremo! Aléjate del Sol.')}
 storm=(window.__estadoClima?__estadoClima.arena:0)*inAtm;
 if(!atBase&&P.haz){if(P.haz==='lava'&&alt<60){hull-=7*dt;if(msgT<=0)say('Calor de la lava: toma altura.')}
  if(P.haz==='esporas'&&inAtm>.6){hull-=1.2*dt;if(msgT<=0)say('Esporas corrosivas en el aire.')}
  if(storm>.4&&alt<200){hull-=1.5*dt;if(msgT<=0)say('Tormenta de arena.')}
  }
 flash=Math.max(0,flash-dt*4);
 if((hull<=0||dentro&&ds<SR+80)&&!muerto)estallar('x');
 /* aterrizaje */
 if(k('KeyL')&&!lHeld){if(land)land.leave=true;else if(!atracar())tryLand(P,up,alt)}lHeld=!!k('KeyL');
 if(land){const B=land.body;if(!on&&(land.leave||k('Space'))){land.leave=false;say('Enciende la nave primero.')}
  if(on&&(land.leave||k('Space'))){const falta=window.__falta&&__falta();if(falta){say(falta);land.leave=false;keys.Space=false}}
   if((on&&(land.leave||k('Space')))||(land.n&&land.n.hp<=0)){const u=land.nor.clone();if(B)u.applyQuaternion(B.quaternion);ship.position.addScaledVector(u,8);land=null;on=true;pull.set(0,0,0);say('Despegando.')}
  else{land.t=Math.min(1,land.t+dt/1.8);const e=land.t*land.t*(3-2*land.t),p=land.from.clone().lerp(land.to,e),qq=land.q0.clone().slerp(land.q1,e);if(B){B.updateMatrixWorld();B.localToWorld(p);qq.premultiply(B.quaternion)}ship.position.copy(p);ship.quaternion.copy(qq);speed=vy=0;vel.set(0,0,0);window.__altura&&__altura(dt)}}
 gear=clamp(gear+(land&&!window.__trenArriba?1:-1)*dt/1.1,0,1);legs.visible=true;for(const l of legs.children){const u=l.userData;if(u.tren){u.tren(gear);continue}if(!u.j1)continue;const x=clamp(gear*1.3-u.i*.15,0,1),a=x*x*(3-2*x),deg=Math.PI/180;
 l.rotation.y=u.base+(u.i?1:-1)*u.sx*.55*a;u.j1.rotation.z=(180+170*a)*deg;u.j2.rotation.z=(180-235*a)*deg}
 door=clamp(door+(land&&land.t>=1&&gear>=1?1:-2)*dt/1.4,0,1);if(hatch){const e=door*door*(3-2*door);hatch.rotation.x=-e*rampA;cabin.intensity=e*1.4}flames.forEach((f,i)=>f.visible=on&&i<T.noz.length);
 ship.updateMatrixWorld();
 for(const {s,b} of beams){b.visible=!!mining;if(!mining)continue;const a=ship.localToWorld(V(s*T.bx*T.esc,0,T.bz*T.esc)),d=target.w.clone().sub(a);b.position.copy(a).addScaledVector(d,.5);b.scale.set(1,d.length(),1);b.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
 if(mining){target.hp-=dt*(target.rock?.18:.45)*drill*T.drill*(window.__minar?__minar(target):1);target.m.scale.setScalar(.4+.6*Math.max(0,target.hp));if(target.hp<=0){target.m.visible=false;emit(target.w,220,70,0xffc080,1.6);sfx.explosion();shake=.4;const g=Math.min(target.rich?15:10,capT()-cargo);cargo+=g;window.__recoger&&setTimeout(__recoger,0,target,g);if(target.rich){rare+=g;say('+'+g+' de mineral raro')}else say('+'+g+' de mineral');save();const n=target;setTimeout(()=>{n.hp=1;n.m.visible=true;n.m.scale.setScalar(1)},60000)}}
 else if(T.mina&&k('KeyF')&&cargo>=capT())say('Bodega llena: vuelve a una base.');
 for(const f of flames){const l=clamp(Math.abs(speed)/220,.08,1)*(turbo?2:1);const t=T.tam?T.tam[flames.indexOf(f)]||1:1;f.scale.set(T.esc*t,T.esc*t,l*(.9+Math.random()*.2)*T.esc);f.material.opacity=.25+.45*Math.min(1,l)}
 /* cámara y cielo */
 camQ.slerp(ship.quaternion,1-Math.exp(-6*dt));const fast=Math.min(1,vel.length()/700);cam.fov=damp(cam.fov,60+fast*18+(turbo?6:0),3,dt);cam.updateProjectionMatrix();
 if(!freeCam&&!land&&!drag&&!av.on){camYaw=damp(camYaw,0,3,dt);camPitch=damp(camPitch,0,3,dt)}
 const turned=freeCam||land?1:Math.min(1,Math.abs(camYaw)+Math.abs(camPitch));
 cam.position.set(0,7,-19-fast*6).multiplyScalar(camZoom*T.cam*(T.cam<=2?.7:1)).applyEuler(new THREE.Euler(camPitch,camYaw,0,'YXZ')).applyQuaternion(camQ).add(ship.position);
 const cu=tmp.copy(cam.position).sub(P.pos),cr=(sinAgua=BUZOS.includes(nave)&&ship.position.distanceTo(P.pos)<marDe(P),nivel(P,cu.clone().normalize())+(sinAgua?1:3));sinAgua=false;if(cu.length()<cr)cam.position.copy(cu.setLength(cr)).add(P.pos);
 cam.up.set(0,1,0).applyQuaternion(camQ);cam.lookAt(V(0,(2-turned*2)*T.cam,10*(1-turned)*T.cam).applyQuaternion(camQ).add(ship.position));
 reloj=astros(dt,P);
 const day=clamp(up.dot(P.sunDir)*1.6+.45,0,1),air=clamp(1-alt/(P.r*.9),0,1);
 const cerca=dentro?clamp(1-(alt-P.r*.3)/(P.r*.9),0,1):0,toSun=tmp.copy(SOL).sub(ship.position),lejos=toSun.length();toSun.normalize().lerp(P.sunDir,cerca).normalize();

 if(!window.__cielo){window.__cielo=new THREE.HemisphereLight(0xffffff,0x443322,0);S.add(window.__cielo)}{const h=window.__cielo;h.color.set(P.sky);h.groundColor.set(P.mid);h.position.copy(up);h.intensity=.4*air*(.25+.75*day)}amb.intensity=.14+.4*day*air*Math.min(1,P.air)+flash*3;for(const p of defs)for(const m of p.casters)m.castShadow=p===P;
 const fire=clamp((Math.abs(speed)-110)/170,0,1)*inAtm*Math.min(1,P.air);burn.style.opacity=fire;cam.position.x+=(Math.random()-.5)*fire*.8;cam.position.y+=(Math.random()-.5)*fire*.8;
 S.background.set(0x010104).lerp(new THREE.Color(P.sky),air*day*Math.min(1,P.air));S.fog=air>0?new THREE.FogExp2(S.background,.0009*air*P.air+storm*.006):null;
 stars.position.copy(cam.position);stars.quaternion.copy(giroCielo);neb.quaternion.copy(giroCielo);stars.material.opacity=1-air*day;for(const p of defs)p.atm.material.uniforms.o.value=p===P?1-air*.7:1;
 neb.material.uniforms.o.value=stars.material.opacity;for(const p of defs)p.clouds.rotation.y+=dt*.004;
 dust.position.copy(ship.position);dust.material.opacity=(1-inAtm)*Math.min(1,vel.length()/60)*.6;
 dp.forEach((p,j)=>{p.addScaledVector(vel,-dt);for(const a of['x','y','z'])p[a]=THREE.MathUtils.euclideanModulo(p[a]+150,300)-150;da.set([p.x,p.y,p.z,p.x+vel.x*.035+.3,p.y+vel.y*.035,p.z+vel.z*.035],j*6)});dust.geometry.attributes.position.needsUpdate=true;
 {const v=SOL.clone().project(cam);sunTag.style.display=v.z<1?'':'none';sunTag.style.left=clamp((v.x+1)/2,.05,.95)*innerWidth+'px';sunTag.style.top=clamp((1-v.y)/2,.08,.88)*innerHeight+'px';sunTag.innerHTML='☀ Sol<br>'+(ds/1000).toFixed(1)+' km'}
 if(mining)emit(target.w,3,30,0x7fe4ff,.5);
 stepFx(dt);
shake=Math.max(0,shake-dt*2);cam.position.x+=(Math.random()-.5)*shake*2;cam.position.y+=(Math.random()-.5)*shake*2;
 {const v=clamp(1.3-alt/(P.r*.45),0,1),o=v*Math.min(1,.45+P.air*.55)*(.6+.4*day)*.96;veil.visible=o>.01;veil.position.copy(cam.position);veil.scale.setScalar(900+Math.max(0,alt)*1.2);
  veil.material.uniforms.o.value=o;veil.material.uniforms.c.value.copy(S.background);veil.material.uniforms.u.value.copy(up);
  for(const p of defs)p.clouds.renderOrder=p===P?6:0;
  }
 sound(turbo,inAtm,mining);if((saveT-=dt)<=0){saveT=3;save()}
 {const v=belt.clone().project(cam),d=ship.position.distanceTo(belt),show=v.z<1&&d>500;beltTag.style.display=show?'':'none';
  if(show){beltTag.style.left=clamp((v.x+1)/2,.05,.95)*innerWidth+'px';beltTag.style.top=clamp((1-v.y)/2,.08,.88)*innerHeight+'px';beltTag.innerHTML='✦<br>Asteroides<br>'+(d/1000).toFixed(1)+' km'}}
 /* marcadores */
 for(const p of defs){const v=p.pos.clone().project(cam),show=v.z<1&&ship.position.distanceTo(p.pos)>p.r*1.5;p.tag.style.display=show?'':'none';
  if(show){p.tag.style.left=clamp((v.x+1)/2,.05,.95)*innerWidth+'px';p.tag.style.top=clamp((1-v.y)/2,.08,.88)*innerHeight+'px';p.tag.innerHTML='◇<br>'+p.name+'<br>'+(ship.position.distanceTo(p.pos)/1000).toFixed(1)+' km'}}
 if(msgT>0&&(msgT-=dt)<=0)$('msg').style.display='none';
 $('hud').innerHTML=`<b>${T.name}</b> · ${T.marca}<br>${alt<P.r*1.2?P.name+' · '+(alt<P.r*.25?'Troposfera':alt<P.r*.5?'Estratosfera':alt<P.r*.8?'Mesosfera':'Exosfera')+' · altura '+Math.max(0,alt|0)+' m':'Espacio abierto'}<br>${reloj}<br>Gravedad ${(grav/14).toFixed(2)} g · Aire ${window.__domo||window.__aireBase?100:Math.min(100,dens*100)|0}%<br>Casco ${Math.max(0,hull)|0}%${land?' · EN TIERRA':''}<br>Motor ${on?'ENCENDIDO':'APAGADO'} · ${speed>0?'Avance':speed<0?'Reversa':'Neutro'}<br>Velocidad ${speed|0} m/s${turbo?' · TURBO':''}<br>Combustible ${fuel|0}%<br>Bodega ${cargo}/${capT()} (raro ${rare}) · Créditos ${credits}<br>Láser ${heat*100|0}%${hot?' · ENFRIANDO':''}<br>${target?(target.rich?'Mineral raro':target.rock?'Asteroide':'Cristal')+' al alcance: mantén F':'Base '+P.name+': '+(ship.position.distanceTo(P.base)|0)+' m'}`;
 if((mapT-=dt)<=0){mapT=.1;drawMap(P,alt)}
 if(clamp(1.3-alt/(P.r*.45),0,1)>.4){for(const p of defs)p.tag.style.display='none';sunTag.style.display=beltTag.style.display='none'}
 pintarRumbo();pieTick(dt);window.__preCab&&__preCab();window.__clima&&__clima(dt,P);window.__naves&&__naves(dt,P,alt,inAtm);window.__pose&&__pose(dt);window.__antesRender&&__antesRender(dt);R.render(S,cam);window.__posePost&&__posePost();window.__calor&&__calor();graficos(dt,P);window.__cab3d&&__cab3d()}
requestAnimationFrame(tick);
montar();
const bh=document.createElement('button');bh.textContent='Naves';bh.onclick=abrirHangar;$('touch').append(bh);
elegirAvatar();
/* torretas */
const balas=[],geoBala=new THREE.CylinderGeometry(.22,.22,7,8).rotateX(Math.PI/2),matBala=new THREE.MeshBasicMaterial({color:0xff6a2a,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false});
let enfriado=0,enfriado2=0,antes=performance.now();
const matBlaster=new THREE.MeshBasicMaterial({color:0x66e0ff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}),geoBomba=new THREE.SphereGeometry(.8,12,8).scale(1,1,2.2),matBomba=new THREE.MeshBasicMaterial({color:0xffd23a});
function herir(n,d){if(n.hp<=0)return;n.hp-=d;if(n.hp<=0){n.m.visible=false;emit(n.w,220,70,0xffc080,1.6);sfx.explosion();say('Asteroide destruido.');setTimeout(()=>{n.hp=1;n.m.visible=true;n.m.scale.setScalar(1)},60000)}else n.m.scale.setScalar(.4+.6*n.hp)}
function puntoMira(){const o=ship.position,f=V(0,0,1).applyQuaternion(ship.quaternion);let D=500,hay=false;
 const ver=(p,radio)=>{const r=p.clone().sub(o),a=r.dot(f);if(a>20&&a<1400&&r.addScaledVector(f,-a).length()<radio+a*.015&&(!hay||a<D)){D=a;hay=true}};
 for(const n of rocks)if(n.hp>0)ver(n.w,n.r||6);for(const e of window.__drones||[])ver(e.m.position,7);
 return{p:o.clone().addScaledVector(f,D),hay}}
window.__puntoMira=puntoMira;
function disparar(punto,tipo,dano,mat,grosor){ship.updateMatrixWorld();const fwd=V(0,0,1).applyQuaternion(ship.quaternion),bomba=tipo==='torpedo';
 const m=new THREE.Mesh(bomba?geoBomba:geoBala,bomba?matBomba:mat);m.position.copy(ship.localToWorld(V(...punto).multiplyScalar(T.esc)));const dir=puntoMira().p.sub(m.position).normalize();
 m.quaternion.setFromUnitVectors(V(0,0,1),dir);m.scale.set(grosor,grosor,bomba?1:grosor);m.renderOrder=7;S.add(m);
 const v=dir.clone().multiplyScalar((bomba?170:900)+Math.max(0,speed));balas.push({m,v,t:bomba?6:2,dano,bomba})}
(function armas(now){requestAnimationFrame(armas);const dt=Math.min(((now||antes)-antes)/1000,.05);antes=now||antes;enfriado-=dt;enfriado2-=dt;
 const listo=!av.on&&hangar.style.display==='none';
 if(listo&&keys.KeyT&&T.armas&&enfriado<=0){enfriado=T.cad;for(const c of (window.__bocas&&window.__bocas())||T.armas)disparar(c,T.tipo,T.dano,matBala,T.tipo==='pesada'?2:1);sfx.disparo()}
 if(listo&&keys.KeyY&&T.blaster&&enfriado2<=0){enfriado2=.9;disparar(T.blaster,'blaster',.45,matBlaster,3);sfx.disparo()}
 for(let i=balas.length-1;i>=0;i--){const b=balas[i],P=near(),p0=b.m.position.clone();
  if(b.bomba){const c=b.m.position.clone().sub(P.pos);b.m.quaternion.setFromUnitVectors(V(0,0,1),b.v.clone().normalize())}
  b.m.position.addScaledVector(b.v,dt);b.t-=dt;const tramo=new THREE.Line3(p0,b.m.position),q=V();let fin=b.t<=0;
  for(const n of rocks){if(fin||n.hp<=0)continue;tramo.closestPointToPoint(n.w,true,q);if(q.distanceTo(n.w)<n.r*1.3+(b.bomba?4:0)){fin=true;emit(q,14,40,0xff9040,.6);if(!b.bomba)herir(n,b.dano)}}
  const d=b.m.position.clone().sub(P.pos);if(!fin&&d.length()<surface(P,d.normalize()))fin=true;
  if(fin){if(b.bomba){emit(b.m.position,160,60,0xffa030,1.4);sfx.explosion();for(const n of rocks)if(n.w.distanceTo(b.m.position)<n.r+55)herir(n,b.dano)}else emit(b.m.position,12,25,0xffa050,.5);S.remove(b.m);balas.splice(i,1)}}})();
/* botones según la nave */
let bBlaster=null;
function botonesNave(){const minar=document.querySelector('[data-k="KeyF"]');if(minar)minar.style.display=T.mina?'':'none';
 for(const x of document.querySelectorAll('.fuego')){x.style.display=T.armas?'':'none';x.textContent=T.tipo==='torpedo'?'Torpedo':'Disparar'}
 const acc=document.getElementById('acc');if(!bBlaster&&acc){bBlaster=document.createElement('button');bBlaster.textContent='Blaster';bBlaster.id='bblaster';bBlaster.style.cssText='right:6px;bottom:232px;width:58px;height:58px';bBlaster.onpointerdown=()=>keys.KeyY=true;bBlaster.onpointerup=bBlaster.onpointerleave=bBlaster.onpointercancel=()=>keys.KeyY=false;acc.append(bBlaster)}
 if(bBlaster)bBlaster.style.display=T.blaster?'':'none'}
setInterval(botonesNave,250);
{const poner=(padre)=>{const x=document.createElement('button');x.textContent='Disparar';x.className='fuego';x.style.display=T.armas?'':'none';x.onpointerdown=()=>keys.KeyT=true;x.onpointerup=x.onpointerleave=x.onpointercancel=()=>keys.KeyT=false;padre.append(x)};
 poner($('touch'));const p=MOV&&document.querySelector('[data-k="KeyF"]').parentElement;if(p)poner(p)}
/* sistemas */
const planeta=(e,name,pos,r,seed,x)=>({e,name,pos,r,seed,x}),sitio=[V(0,-1500,0),V(-5600,1100,6400),V(6800,-900,-5200)];
const SISTEMAS=[{nombre:'Sistema Solar',luz:0xfff0dd},
 {nombre:'Sistema Ámbar',luz:0xffc890,roca:0x8a5a40,plan:[planeta(5,'Oasis',sitio[0],1400,301,{rio:true,low:0x7a8a3a,sky:0xf0b878}),planeta(1,'Cobria',sitio[1],1150,417,{low:0x3a2030,mid:0x7a3448,high:0xb86a5a,sky:0xd88a90}),planeta(3,'Brasa',sitio[2],950,523,{})]},
 {nombre:'Sistema Boreal',luz:0xcfe0ff,roca:0x56667a,plan:[planeta(0,'Aurelia',sitio[0],1400,641,{low:0x2f7a6a,mid:0x2a6a5a,tree:0x1f4a55,sky:0x7ad0d8}),planeta(2,'Cristalia',sitio[1],1100,757,{sky:0xc0a8ff,mid:0xb0a8e0}),planeta(6,'Marea',sitio[2],1300,863,{sky:0x70b0d8})]},
 {nombre:'Sistema Nova',luz:0xbfdcff,roca:0x5a6a8a,plan:[planeta(2,'Nova Menor',V(0,-9000,-12000),600,977,{})]}];
let actual=0;const hechos=[];
const plantillas=defs.slice();
function guardar(){hechos[actual]={p:defs.slice(),m:moons.slice(),r:rocks.slice(),n:nodes.slice()}}
function piedra(r,color,semilla){const g=new THREE.IcosahedronGeometry(r,2),p=g.attributes.position,v=V();for(let j=0;j<p.count;j++){v.fromBufferAttribute(p,j);v.multiplyScalar(.75+noise(v.x*.2+semilla,v.y*.2,v.z*.2)*.5);p.setXYZ(j,v.x,v.y,v.z)}g.computeVertexNormals();
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color,flatShading:true,roughness:.9}));m.castShadow=m.receiveShadow=true;return m}
function crear(k){const c=SISTEMAS[k];defs.length=moons.length=rocks.length=nodes.length=0;
 for(const q of c.plan){const P={...plantillas[q.e],...q.x,name:q.name,pos:q.pos.clone().sub(c.plan[0].pos).multiplyScalar(2.8).add(c.plan[0].pos).add(V(0,-560,0)),r:q.r*1.4,seed:q.seed};P.amp*=1.2;defs.push(P);makePlanet(P,q.e)}
 defs.forEach((P,j)=>{const r=154+j*42,M={P,r,orbit:P.r*2.4+j*300,w:.009+j*.003,a:k+j*2,tilt:.15+j*.15,rad:()=>r*.9,m:piedra(r,c.roca,k*9+j)};M.rad=d=>r*(.75+noise(d.x*r*.2+k*9+j,d.y*r*.2,d.z*r*.2)*.5);S.add(M.m);orbit(M,0);moons.push(M)});
 for(let j=0;j<40;j++){const r=5+Math.random()*9,rich=j%4===0,m=piedra(r,rich?0x9a5ac0:c.roca,j),w=belt.clone().add(V(Math.random()-.5,(Math.random()-.5)*.35,Math.random()-.5).multiplyScalar(650*Math.min(j,1)));
  m.position.copy(w);S.add(m);const n={m,w,hp:1,r,rock:true,rich,rad:d=>r*(.75+noise(d.x*r*.2+j,d.y*r*.2,d.z*r*.2)*.5)};rocks.push(n);nodes.push(n)}}
/* navegacion entre sistemas: el cargado siempre queda en el origen */
const CENTROS=[V(0,0,0),V(220000,10000,-60000),V(60000,-15000,-230000),V(-180000,20000,90000)],ENTRA=78000,SALE=86000,CRUCERO=52000;
const solar=S.children.filter(o=>o.position.distanceTo(SOL)<1);
let dentro=true,cargando=false,destino=1,crucero=0;
const salto=document.createElement('button');salto.style.cssText='position:fixed;top:12px;left:50%;transform:translateX(-50%);z-index:20;padding:8px 14px;border:1px solid #7fc8ff;border-radius:6px;background:#0a1626cc;color:#eaf4ff;font:13px sans-serif';document.body.append(salto);
const rumbo=document.createElement('div');rumbo.style.cssText='position:fixed;transform:translate(-50%,-50%);color:#7fc8ff;font:12px sans-serif;text-align:center;pointer-events:none';document.body.append(rumbo);
const rotulo=()=>salto.textContent='Ir: '+SISTEMAS[destino].nombre.replace('Sistema ','');rotulo();
function fijar(){destino=(destino+1)%SISTEMAS.length;if(dentro&&destino===actual)destino=(destino+1)%SISTEMAS.length;rotulo()}
salto.onclick=()=>{fijar();salto.blur()};addEventListener('keydown',e=>{if(e.code==='KeyJ'&&!e.repeat)fijar()});
function descargar(){guardar();for(const p of defs){S.remove(p.root);p.tag.style.display='none'}for(const M of moons)S.remove(M.m);for(const n of rocks)S.remove(n.m);for(const o of solar)o.visible=false;dentro=false;pull.set(0,0,0);say('Espacio profundo.')}
function cargar(k){const h=hechos[k];
 if(h){for(const [a,b] of [[defs,h.p],[moons,h.m],[rocks,h.r],[nodes,h.n]]){a.length=0;a.push(...b)}for(const p of defs)S.add(p.root);for(const M of moons)S.add(M.m);for(const n of rocks)if(n.hp>0)S.add(n.m)}else crear(k);
 poblar(k);
 ship.position.add(CENTROS[actual]).sub(CENTROS[k]);actual=k;sun.color.set(SISTEMAS[k].luz);for(const o of solar)o.visible=true;dentro=true;if(destino===k)fijar();say('Entrando al '+SISTEMAS[k].nombre+'.')}
function navegar(dt){const g=ship.position.clone().add(CENTROS[actual]),d=CENTROS.map(c=>g.distanceTo(c)),k=d.indexOf(Math.min(...d));
 /* crucero automatico lejos de todo sistema; frena al acercarse */
 crucero=land?0:clamp((d[k]-CRUCERO)*.25,0,8000)*clamp((speed-30)/100,0,1);
 for(const t of SITIOS)crucero=Math.min(crucero,Math.max(0,(g.distanceTo(t.g)-1500)*.5));
 ship.position.addScaledVector(fwd,crucero*dt);
 if(dentro&&d[actual]>SALE)descargar();
 else if(!dentro&&!cargando&&d[k]<ENTRA){cargando=true;say('Generando '+SISTEMAS[k].nombre+'…');setTimeout(()=>{cargar(k);cargando=false},80)}}
const bot=document.createElement('button');bot.style.cssText=salto.style.cssText;bot.style.top='52px';bot.style.display='none';document.body.append(bot);
/* crucero tangible: cajas solidas y bahia con gravedad propia, en sus coordenadas */
const SOLIDOS=[[-12,12,-8,-4,-14,14],[-12,12,6,9,-14,14],[-12,12,-8,9,-40,-14],[-9,9,-5,6,-52,-40],[-11,11,-7,7,14,34],[-6,6,-4,3,34,56],[-2.5,2.5,-2,1,56,76],[13.5,22.5,-6,5,-58,-30],[-22.5,-13.5,-6,5,-58,-30],[-6,6,9,12,-40,8],[-5,5,11,17,-34,-20]];
const enBahia=l=>Math.abs(l.x)<12.5&&l.y>-4.5&&l.y<6&&Math.abs(l.z)<14;
let mezcla=0,espera=null,posado=false,dentroB=false;
const enLocal=()=>ship.position.clone().sub(madre.obj.position).applyQuaternion(madre.obj.quaternion.clone().invert());
const cubiertaEn=l=>V(clamp(l.x,-6,6),-4+clear,clamp(l.z,-8,8));
function posar(l,t){const B=madre.obj,local=B.quaternion.clone().invert().multiply(ship.quaternion),f=V(0,0,1).applyQuaternion(local);
 land={t,from:l,to:cubiertaEn(l),q0:local,q1:new THREE.Quaternion().setFromAxisAngle(V(0,1,0),Math.atan2(f.x,f.z)),nor:V(0,1,0),body:B};pull.set(0,0,0)}
function fisicaMadre(dt){if(!madre){posado=dentroB=false;mezcla=0;return}const B=madre.obj;B.updateMatrixWorld();
 if(espera){if(hullMesh===espera)return;espera=null;posar(cubiertaEn(enLocal()),1);ship.position.copy(B.localToWorld(cubiertaEn(enLocal())))}
 const aqui=!!(land&&land.body===B),arriba=V(0,1,0).applyQuaternion(B.quaternion);
 if(posado&&!aqui){ship.position.copy(B.localToWorld(enLocal().setY(-4+clear+.8)));speed=0;vel.set(0,0,0)}
 posado=aqui;
 if(aqui){fuel=Math.min(100,fuel+20*dt);hull=Math.min(100,hull+10*dt)}
 let l=enLocal();const en=enBahia(l),r=clamp(hullB*.8+.3,.8,2.2),toca=p=>ship.position.copy(p).applyQuaternion(B.quaternion).add(B.position);
 if(!land){
  if(en){vy=lift=0;pull.set(0,0,0);speed=clamp(speed,-12,20);
   vel.copy(V(0,0,1).applyQuaternion(ship.quaternion)).multiplyScalar(speed);
   const v=keys.Space?8:keys.KeyC?-7:keys.KeyW?0:-1.5;l.y=clamp(l.y+v*dt,-4+r,6-r);toca(l);
   if(!keys.ArrowUp&&!keys.ArrowDown){const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0).applyQuaternion(ship.quaternion),arriba);ship.quaternion.premultiply(new THREE.Quaternion().slerp(q,1-Math.exp(-1.2*dt)))}}
  for(const [x0,x1,y0,y1,z0,z1] of SOLIDOS){const p=[l.x-(x0-r),(x1+r)-l.x,l.y-(y0-r),(y1+r)-l.y,l.z-(z0-r),(z1+r)-l.z];if(p.some(v=>v<=.001))continue;
   const i=p.indexOf(Math.min(...p)),ax=i>>1,signo=i%2?1:-1;l['xyz'[ax]]+=signo*p[i];toca(l);
   const n=V().setComponent(ax,signo).applyQuaternion(B.quaternion),contra=vel.dot(n);if(contra<0){if(contra<-30)impact(n);else vel.addScaledVector(n,-contra);if(Math.abs(contra)>12)speed*=.5}}}
 if(en&&!dentroB&&!land)say('Hangar: Espacio sube, C baja, L para posarte.');dentroB=en;
 const cerca=Math.abs(l.x)<20&&l.y>-5&&l.y<7&&Math.abs(l.z)<16;mezcla=damp(mezcla,cerca&&!freeCam?1:0,4,dt);
 if(mezcla>.01){const f=V(0,0,1).applyQuaternion(B.quaternion.clone().invert().multiply(ship.quaternion)),c=l.clone().addScaledVector(f,-11);
  c.y=clamp(l.y+2.8,-2,5.2);c.z=clamp(c.z,-12.8,12.8);
  cam.position.lerp(c.applyQuaternion(B.quaternion).add(B.position),mezcla);cam.up.lerp(arriba,mezcla).normalize();cam.lookAt(ship.position)}}
function lanzar(key){madre={obj:cuerpoCrucero(),g:ship.position.clone().add(CENTROS[actual]),cargo,rare};madre.obj.position.copy(ship.position);madre.obj.quaternion.copy(ship.quaternion);S.add(madre.obj);
 cargo=rare=0;ship.position.add(V(0,-1,0).applyQuaternion(ship.quaternion));espera=hullMesh;land=null;nave=key;T=FLOTA[key];speed=0;vel.set(0,0,0);montar();ver(false);say(T.name+' en la bahía. Despega con Espacio; para volver, pósate dentro y pulsa N.')}
function bahia(){if(hangar.style.display!=='none')return ver(false);
 if(madre){const p=madre.obj.position;if(!land||land.body!==madre.obj)return say('Entra en la bahía del crucero y pósate con L.');
  ship.position.copy(p);ship.quaternion.copy(madre.obj.quaternion);camQ.copy(ship.quaternion);cargo+=madre.cargo;rare+=madre.rare;S.remove(madre.obj);madre=null;nave='crucero';T=FLOTA[nave];land=null;speed=0;vel.set(0,0,0);montar();save();return say('Nave guardada en el hangar.')}
 if(nave!=='crucero')return;if(land||Math.abs(speed)>15)return say('Frena en vuelo para abrir el hangar.');
 for(const k in keys)keys[k]=false;hangar.innerHTML='<h2 style="width:100%;text-align:center;margin:0">Hangar del crucero</h2>';
 for(const[key,f]of Object.entries(FLOTA)){if(!['Diminuta','Ligera','Media'].includes(f.clase))continue;const d=document.createElement('button');d.textContent=f.name+' · '+f.clase;d.style.width='220px';d.onclick=()=>lanzar(key);hangar.append(d)}
 const c=document.createElement('button');c.textContent='Cancelar';c.onclick=()=>ver(false);hangar.append(c);ver(true)}
bot.onclick=()=>{bahia();bot.blur()};addEventListener('keydown',e=>{if(e.code==='KeyN'&&!e.repeat)bahia()});
function hangarUI(){const ahora=performance.now(),dt=Math.min((ahora-(hangarUI.t||ahora))/1000,.05);hangarUI.t=ahora;bot.style.display=madre||nave==='crucero'?'':'none';bot.textContent=madre?'Abordar':'Bahía';if(madre)madre.obj.position.copy(madre.g).sub(CENTROS[actual]);fisicaMadre(dt)}
function pintarRumbo(){ambiente();hangarUI();if(!dentro){beltTag.style.display=sunTag.style.display='none';for(const p of defs)p.tag.style.display='none'}
 mc.canvas.style.visibility=dentro?'':'hidden';
 if(dentro&&destino===actual)fijar();
 const rel=CENTROS[destino].clone().sub(CENTROS[actual]).sub(ship.position),km=rel.length()/1000,v=rel.setLength(1000).add(cam.position).project(cam),atras=v.z>1,x=atras?(v.x>0?-1:1):v.x,y=atras?-v.y:v.y;
 rumbo.style.left=clamp((x+1)/2,.07,.93)*innerWidth+'px';rumbo.style.top=clamp((1-y)/2,.12,.85)*innerHeight+'px';
 rumbo.innerHTML='◎<br>'+SISTEMAS[destino].nombre+'<br>'+km.toFixed(0)+' km'+(crucero>0?'<br>Crucero '+(crucero|0)+' m/s':'')}
/* estaciones, cumulos, pecios y ambiente del vacio */
const mat=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:.6,metalness:.5,flatShading:true,...o}),luzm=c=>new THREE.MeshBasicMaterial({color:c,fog:false});
const casco=mat(0x7d8794),panel=mat(0x1b2c55,{emissive:0x060c1c}),oxido=mat(0x4a3a34),ventana=luzm(0xffd9a0),baliza=luzm(0xff4030);
const pieza=(G,geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);G.add(o);return o};
const caja=(x,y,z)=>new THREE.BoxGeometry(x,y,z),azar=n=>V(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(n);
const cubierta=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#2b333d';x.fillRect(0,0,512,512);
 x.strokeStyle='#3d4855';x.lineWidth=2;for(let i=0;i<=512;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i,512);x.moveTo(0,i);x.lineTo(512,i);x.stroke()}
 const aro=(r,w,col,d=[])=>{x.strokeStyle=col;x.lineWidth=w;x.setLineDash(d);x.beginPath();x.arc(256,256,r,0,7);x.stroke()};
 aro(236,26,'#e0a92e',[30,22]);aro(160,8,'#dfe8f2');aro(120,3,'#5fd8ff',[10,10]);x.fillStyle='#dfe8f2';x.fillRect(196,180,26,152);x.fillRect(290,180,26,152);x.fillRect(196,243,120,26);return new THREE.CanvasTexture(c)})();
const losa=mat(0xffffff,{map:cubierta,emissive:0xffffff,emissiveMap:cubierta,emissiveIntensity:.3,flatShading:false}),oscuro=mat(0x3b4350),cian=luzm(0x5fd8ff),ambar=luzm(0xffb52e);
const cilE=(a,b,h,n=24)=>new THREE.CylinderGeometry(a,b,h,n);
function campo(){const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},f:{value:.3}},
 vertexShader:'varying vec3 n,v,p;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-m.xyz;p=position;gl_Position=projectionMatrix*m;}',
 fragmentShader:'uniform float t,f;varying vec3 n,v,p;void main(){float b=pow(1.-abs(dot(normalize(n),normalize(v))),2.5);float o=smoothstep(.9,1.,sin(p.y*.12-t*2.5));float h=smoothstep(.93,1.,sin(atan(p.z,p.x)*24.))*.4;gl_FragColor=vec4(.35,.8,1.,(b*.8+(o*.35+h*.2))*f);}'});
 return new THREE.Mesh(new THREE.SphereGeometry(200,48,24,0,Math.PI*2,0,Math.PI/2),m)}
function estacion(nombre,pos){const G=new THREE.Group(),aro=new THREE.Group(),luces=[];G.position.copy(pos);G.add(aro);aro.position.y=-70;
 pieza(G,cilE(100,92,10,48),[oscuro,losa,oscuro],0,-5,0);pieza(G,cilE(92,40,22,16),casco,0,-21,0);
 pieza(G,cilE(32,32,100,12),casco,0,-78,0);pieza(G,cilE(46,32,26,12),oscuro,0,-135,0);pieza(G,cilE(4,14,70,8),casco,0,-182,0);
 for(const y of[-55,-72,-89,-106])pieza(G,cilE(32.6,32.6,3,12),ventana,0,y,0);
 pieza(aro,new THREE.TorusGeometry(190,13,10,80),casco).rotation.x=Math.PI/2;pieza(aro,new THREE.TorusGeometry(190,2,6,80),cian,0,15,0).rotation.x=Math.PI/2;
 for(let i=0;i<6;i++){const a=i*Math.PI/3,c=Math.cos(a),n=Math.sin(a);pieza(aro,caja(160,7,9),oscuro,c*108,0,n*108).rotation.y=-a;
  pieza(aro,caja(46,30,34),casco,c*190,0,n*190).rotation.y=-a;pieza(aro,caja(48,5,26),ventana,c*190,4,n*190).rotation.y=-a}
 for(const x of[-1,1]){pieza(G,caja(190,5,5),casco,x*125,-135,0);for(let i=0;i<3;i++){pieza(G,caja(42,1.5,110),panel,x*(130+i*48),-135,0);pieza(G,caja(2,2,110),casco,x*(130+i*48),-134,0)}}
 for(let i=0;i<32;i++){const a=i*Math.PI/16;luces.push(pieza(G,new THREE.SphereGeometry(1.8,6,6),i%2?cian:ambar,Math.cos(a)*97,1,Math.sin(a)*97))}
 for(const[x,z]of[[-78,-50],[78,-50]]){pieza(G,caja(14,26,14),oscuro,x*1.18,8,z*1.18);pieza(G,caja(14.5,4,14.5),ventana,x*1.18,14,z*1.18);pieza(G,cilE(.6,.6,30,5),casco,x*1.18,36,z*1.18);pieza(G,new THREE.SphereGeometry(2.5,6,6),baliza,x*1.18,52,z*1.18)}
 const escudo=campo();G.add(escudo);return{nombre,G,aro,luces,escudo,dentro:false}}
function pecio(pos){const G=new THREE.Group();G.position.copy(pos);
 for(let i=0;i<22;i++){const o=pieza(G,caja(6+Math.random()*40,3+Math.random()*12,6+Math.random()*25),oxido,...azar(320).toArray());o.rotation.set(Math.random()*6,Math.random()*6,0)}
 pieza(G,new THREE.CylinderGeometry(22,30,150,8,1,true),mat(0x3a3f48,{side:THREE.DoubleSide})).rotation.z=1.1;pieza(G,new THREE.SphereGeometry(2.5,6,6),baliza,0,40,0);return G}
const guijarro=new THREE.IcosahedronGeometry(1,0),muneco=new THREE.Object3D();
function enjambre(pos,n,radio,color){const m=new THREE.InstancedMesh(guijarro,mat(color,{metalness:.1}),n);
 for(let i=0;i<n;i++){muneco.position.copy(azar(radio*2)).multiply(V(1,.35,1));muneco.rotation.set(i,i*2,0);muneco.scale.setScalar(1+Math.pow(Math.random(),3)*9);muneco.updateMatrix();m.setMatrixAt(i,muneco.matrix)}
 m.position.copy(pos);m.frustumCulled=false;return m}
const extras=[];
function poblar(k){if(extras[k])return;
 if(k===3){const G=new THREE.Group(),e={propia:1,nombre:'Megaestación Nova',G:new THREE.Group(),aro:new THREE.Group(),luces:[]};G.add(e.G);S.add(G);extras[k]={G,est:[e]};return}const G=new THREE.Group(),est=[],color=SISTEMAS[k].roca||0x77706a,sobre=(j,f)=>defs[j].pos.clone().add(V(.3,.95,.1).multiplyScalar(defs[j].r*f));
 est.push(estacion(['Puerto Helios','Fragua Ámbar','Faro Boreal'][k],sobre(1,2.3)),estacion(['Muelle Ceres','Depósito 7','Atalaya'][k],sobre(2,2.1)));
 for(const e of est)G.add(e.G);
 for(const [a,b] of[[0,1],[1,2],[2,0]]){const c=defs[a].pos.clone().lerp(defs[b].pos,.5).add(V(0,900,0));G.add(enjambre(c,MOV?120:260,520,color));
  for(let j=0;j<10;j++){const r=8+Math.random()*16,rich=j%4===0,m=piedra(r,rich?0x9a5ac0:color,j+a*11),w=c.clone().add(azar(600));m.castShadow=false;m.position.copy(w);S.add(m);
   const n={m,w,hp:1,r,rock:true,rich,rad:d=>r*(.75+noise(d.x*r*.2+j,d.y*r*.2,d.z*r*.2)*.5)};rocks.push(n);nodes.push(n)}}
 G.add(pecio(sobre(1,2.3).add(V(1800,400,-900))));S.add(G);extras[k]={G,est}}
const SITIOS=[[0,1,'Estación Umbral'],[1,2,'Refugio Ciego'],[2,0,'La Última Boya']].map(([a,b,nombre],i)=>{const g=CENTROS[a].clone().lerp(CENTROS[b],.5).add(V(0,9000,0)),e=estacion(nombre,V()),G=new THREE.Group(),tag=rumbo.cloneNode();
 tag.style.color='#ff9a7a';document.body.append(tag);G.add(e.G,enjambre(V(500,-150,200),MOV?150:350,900,0x3c3a42),pecio(V(-700,120,-500)));G.visible=false;S.add(G);return{g,e,G,tag}});
const velo=document.createElement('div');velo.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,transparent 25%,#000 100%)';document.body.prepend(velo);
const foco=new THREE.PointLight(0x9fc4ff,0,260);S.add(foco);
const bruma=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
 const N=MOV?150:320,p=new Float32Array(N*3);for(let i=0;i<p.length;i++)p[i]=Math.random()*900;
 const o=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(p,3)),new THREE.PointsMaterial({map:new THREE.CanvasTexture(c),color:0x141a2e,size:110,transparent:true,depthWrite:false,fog:false}));o.frustumCulled=false;S.add(o);return o})();
let hondo=0,zumbido=null,antesA=performance.now();
let gracia=0,ancla=false;const EJE=V(0,1,0);
const activas=()=>{const l=[];if(dentro&&extras[actual])for(const e of extras[actual].est)l.push([e.G.position,e]);else for(const t of SITIOS)if(t.G.visible)l.push([t.G.position,t.e]);return l};
function atracar(){if(window.__atracarNova&&__atracarNova())return true;if(window.__atracarBase&&__atracarBase())return true;if(madre&&enBahia(enLocal())){posar(enLocal(),0);say('Posándote en la bahía.');return true}for(const[c,e]of activas()){if(e.propia)continue;const l=ship.position.clone().sub(c);if(l.length()>260)continue;if(l.y<0){say('Sube por encima del muelle para aterrizar.');return true}
 if(Math.abs(speed)>60){say('Demasiado rápido para aterrizar.');return true}
 const h=Math.hypot(l.x,l.z),k=h>60?60/h:1,f=V(0,0,1).applyQuaternion(ship.quaternion);
 land={t:0,from:l,to:V(l.x*k,clear,l.z*k),q0:ship.quaternion.clone(),q1:new THREE.Quaternion().setFromAxisAngle(EJE,Math.atan2(f.x,f.z)),nor:V(0,1,0),body:e.G};pull.set(0,0,0);say('Atracando en '+e.nombre+'.');return true}return false}
function servicio(c,e,dt){if(e.propia)return;const l=ship.position.clone().sub(c),h=Math.hypot(l.x,l.z),en=l.length()<200&&l.y>-2,aqui=land&&land.body===e.G,u=e.escudo.material.uniforms;
 u.t.value+=dt;u.f.value=damp(u.f.value,aqui?.15:en?.75:.3,3,dt);const paso=(performance.now()/90|0)%16;e.luces.forEach((o,i)=>o.scale.setScalar((i+paso)%8<2?2:1));
 if(en&&!e.dentro&&!aqui)say('Campo gravitatorio de '+e.nombre+': pulsa L para aterrizar.');e.dentro=en;
 if(aqui){fuel=Math.min(100,fuel+25*dt);hull=Math.min(100,hull+15*dt);return}
 if(land)return;
 if(en&&gracia<=0){if(Math.abs(speed)>45)speed=damp(speed,Math.sign(speed)*45,2.5,dt);vy=0;pull.set(0,0,0);
  if(keys.Space)ship.position.y+=20*dt;else if(!keys.KeyW)ship.position.y-=12*dt;
  {const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0).applyQuaternion(ship.quaternion),EJE);ship.quaternion.premultiply(new THREE.Quaternion().slerp(q,1-Math.exp(-3*dt)))}}
 const y=ship.position.y-c.y;
 if(h<100&&y<clear&&y>-32){ship.position.y=c.y+(y>-14?clear:-32);vy=0}
 else if(h<36+clear&&y<=-32&&y>-150){const k=(36+clear)/Math.max(h,.1);ship.position.x=c.x+l.x*k;ship.position.z=c.z+l.z*k;speed*=.6}}
function ambiente(){const ahora=performance.now(),dt=Math.min((ahora-antesA)/1000,.05);antesA=ahora;
 const g=ship.position.clone().add(CENTROS[actual]),lejos=Math.min(...[...CENTROS,...(window.__refugios||[])].map(c=>c.distanceTo(g)));hondo=damp(hondo,clamp((lejos-30000)/25000,0,1),2,dt);
 sun.intensity=2.1*(1-.88*hondo);amb.intensity*=1-.75*hondo;stars.material.opacity*=1-.8*hondo;neb.material.uniforms.o.value*=1-.95*hondo;S.background.multiplyScalar(1-hondo);
 velo.style.opacity=hondo*.9;foco.intensity=hondo*.9;foco.position.copy(cam.position);
 bruma.visible=hondo>.02;bruma.material.opacity=hondo*.55;
 if(bruma.visible){const p=bruma.geometry.attributes.position,a=p.array,c=[ship.position.x,ship.position.y,ship.position.z];for(let i=0;i<a.length;i++)a[i]=c[i%3]+((((a[i]-c[i%3])%900)+1350)%900)-450;p.needsUpdate=true}
 if(!zumbido&&snd){const gn=A.createGain(),f=A.createBiquadFilter();gn.gain.value=0;f.type='lowpass';f.frequency.value=110;f.connect(gn);gn.connect(snd.out);for(const hz of[31,32.4,46.5]){const o=A.createOscillator();o.type='sawtooth';o.frequency.value=hz;o.connect(f);o.start()}zumbido=gn}
 if(zumbido)zumbido.gain.value=hondo*.22*(!window.__son||window.__son('juego'));
 const enEst=land&&land.body&&(land.body.children.length>30||!!land.body.userData.base);if(ancla&&!enEst)gracia=5;ancla=!!enEst;gracia-=dt;
 const E=extras[actual];if(E){E.G.visible=dentro;if(dentro)for(const e of E.est){e.aro.rotation.y+=dt*.12;servicio(e.G.position,e,dt)}}
 for(const t of SITIOS){const c=t.g.clone().sub(CENTROS[actual]),d=ship.position.distanceTo(c);t.G.position.copy(c);t.G.visible=!dentro&&d<30000;
  if(t.G.visible){t.e.aro.rotation.y+=dt*.06;servicio(c,t.e,dt)}
  const v=c.clone().sub(ship.position).setLength(1000).add(cam.position).project(cam),ver=!dentro&&d<160000&&v.z<1&&Math.abs(v.x)<1&&Math.abs(v.y)<1;t.tag.style.display=ver?'':'none';
  if(ver){t.tag.style.left=(v.x+1)/2*innerWidth+'px';t.tag.style.top=(1-v.y)/2*innerHeight+'px';t.tag.innerHTML='▣<br>'+t.e.nombre+'<br>'+(d/1000).toFixed(1)+' km'}}
 if(dentro&&E)for(const e of E.est){const d=ship.position.distanceTo(e.G.position);if(d<6000&&d>200&&msgT<=0&&!e.visto){e.visto=true;say(e.nombre+' a '+(d/1000).toFixed(1)+' km: aterriza para repostar y vender.')}}}
poblar(0);
try{const p=JSON.parse(localStorage.getItem(KEY)).pos;if(Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)){const g=V(...p),d=CENTROS.map(c=>g.distanceTo(c)),k=d.indexOf(Math.min(...d));
 if(k){descargar();cargar(k)}ship.position.copy(g).sub(CENTROS[k]);say('Partida recuperada en el '+SISTEMAS[k].nombre+'.')}}catch(e){}
setInterval(save,10000);
/* ajustes para celular */
{const arriba=$('arriba');for(const b of[salto,bot]){const oculto=b.style.display;b.style.cssText='';b.style.display=oculto;arriba.append(b)}
 const pantalla=document.createElement('button');pantalla.textContent='Pantalla';arriba.append(pantalla);
 pantalla.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else{await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}}catch(e){say(document.fullscreenElement?'Gira el teléfono para jugar en horizontal.':'En este navegador usa «Añadir a pantalla de inicio».')}};
 R.shadowMap.enabled=true;R.toneMappingExposure=.9;
 let cuadros=0,desde=performance.now(),res=Math.min(devicePixelRatio,1.25);
 }
window.G={estado:()=>({visible:ship.visible,modelo:!!modelo&&modelo.parent===ship,mapa:document.getElementById('map').style.visibility}),morir:()=>estallar('x'),montar,balas,get gear(){return gear},abrirHangar,FLOTA,ship,defs,nodes,keys,get claw(){return claw},clips:()=>clips.map(c=>c.d),rot:()=>{const r=[];ship.traverse(o=>{if(/tramo/.test(o.name)&&!o.isMesh)r.push(o.name+' '+o.quaternion.z.toFixed(2)+' '+o.quaternion.y.toFixed(2))});return r}};
