(()=>{const T3=THREE,N=MOV?90:130,L=320,paso=L/N,U={t:{value:0},sol:{value:V(0,1,0)},fondoTex:{value:null},res:{value:new T3.Vector2(1,1)},hayRef:{value:0},agua:{value:new T3.Color(0x0a5a78)},c:{value:V()},rad:{value:0},ojo:{value:V()}};
const ondas=`uniform float t;uniform vec3 c;
vec3 ola(vec3 p,vec3 n,float f,out vec3 nn){vec3 q=p;nn=n;vec3 D[4];D[0]=vec3(.8,.2,.56);D[1]=vec3(-.3,.5,.81);D[2]=vec3(.5,-.7,-.5);D[3]=vec3(-.9,-.3,.3);
 for(int i=0;i<4;i++){float fi=float(i),k=.22+fi*.19,A=.32/(1.+fi*.8)*f,w=sqrt(9.8*k),ph=dot(D[i],p)*k+t*w;vec3 h=D[i]-n*dot(D[i],n);q+=n*A*sin(ph)+h*A*.7*cos(ph);nn-=h*k*A*cos(ph)*1.6;}nn=normalize(nn);return q;}`;
const geo=new T3.PlaneGeometry(1,1,N,N),nv=(N+1)*(N+1),pos=geo.attributes.position,hondo=new T3.BufferAttribute(new Float32Array(nv),1),borde=new T3.BufferAttribute(new Float32Array(nv),1);geo.setAttribute('hondo',hondo);geo.setAttribute('borde',borde);
const mar=new T3.Mesh(geo,new T3.ShaderMaterial({uniforms:U,transparent:true,side:T3.DoubleSide,
vertexShader:ondas+`attribute float hondo,borde;varying float h,b,cresta;varying vec3 nw,w;void main(){vec3 n=normalize(position),nn;vec3 q=ola(position,n,borde*clamp(hondo/3.,.15,1.),nn);cresta=dot(q-position,n);h=hondo;b=borde;nw=normalize(mat3(modelMatrix)*nn);vec4 m=modelMatrix*vec4(q,1.);w=m.xyz;gl_Position=projectionMatrix*viewMatrix*m;}`,
fragmentShader:`uniform float t,hayRef;uniform vec3 sol,agua;uniform vec2 res;uniform sampler2D fondoTex;varying float h,b,cresta;varying vec3 nw,w;
float r(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(r(i),r(i+vec2(1,0)),f.x),mix(r(i+vec2(0,1)),r(i+1.),f.x),f.y);}
void main(){if(h<-.6)discard;vec3 v=normalize(cameraPosition-w),n=gl_FrontFacing?nw:-nw;float dia=clamp(dot(nw,sol)*1.5+.35,.08,1.),fr=pow(1.-max(dot(n,v),0.),4.);
 vec2 uv=gl_FragCoord.xy/res+n.xz*.025*clamp(h/2.,0.,1.);vec3 abs_=exp(-max(h,0.)*vec3(.45,.13,.09));
 vec3 base=texture2D(fondoTex,clamp(uv,.001,.999)).rgb;vec3 col=mix(agua*dia,base*abs_+agua*dia*(1.-abs_.g),hayRef);
 col=mix(col,vec3(.55,.75,.95)*dia,fr*.75);col+=vec3(1.,.9,.7)*pow(max(dot(reflect(-sol,n),v),0.),90.)*dia;
 float esp=max((1.-smoothstep(.0,1.4,h+.35*sin(t*1.7+h*5.)))*ru(w.xz*.9+t*.6),smoothstep(.34,.55,cresta)*ru(w.xz*.5-t)*.6);col=mix(col,vec3(.95)*dia,clamp(esp*1.5,0.,1.)*b);
 float a=mix(mix(.55,.95,clamp(h/6.,0.,1.)),1.,hayRef);if(!gl_FrontFacing)a=mix(.55,a,hayRef);gl_FragColor=vec4(col,a*smoothstep(-.6,0.,h));}`}));
mar.frustumCulled=false;mar.userData.agua=1;mar.renderOrder=8;
let tex=null,tw=0,th=0;const sz=new T3.Vector2(),p0=new T3.Vector2();
mar.onBeforeRender=ren=>{const rt=ren.getRenderTarget();if(rt){U.hayRef.value=0;rt.width&&U.res.value.set(rt.width,rt.height);return}ren.getDrawingBufferSize(sz);if(sz.x!==tw||sz.y!==th){tw=sz.x;th=sz.y;tex&&tex.dispose();tex=new T3.DataTexture(new Uint8Array(tw*th*3),tw,th,T3.RGBFormat);tex.minFilter=tex.magFilter=T3.LinearFilter;tex.needsUpdate=true;U.fondoTex.value=tex}U.res.value.copy(sz);ren.copyFramebufferToTexture(p0,tex);U.hayRef.value=1};
/* algas y corales */
function junta(partes){const a=[];for(const g of partes){const q=g.toNonIndexed();a.push(...q.attributes.position.array)}const o=new T3.BufferGeometry();o.setAttribute('position',new T3.Float32BufferAttribute(a,3));o.computeVertexNormals();return o}
const hoja=(x,z,al,ry)=>{const g=new T3.PlaneGeometry(.22,al,1,6);g.translate(0,al/2,0);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)*(1-p.getY(i)/al*.8));g.rotateY(ry);g.translate(x,0,z);return g};
const rama=(x,al,inc,y)=>{const g=new T3.CylinderGeometry(.05,.11,al,6);g.translate(0,al/2,0);g.rotateZ(inc);g.translate(x,y,0);return g};
const gAlga=junta([hoja(0,0,2.2,0),hoja(.3,.1,1.5,1.2),hoja(-.2,.25,1.8,2.3)]),gCoral=junta([rama(0,.9,0,0),rama(0,.7,.8,.3),rama(0,.65,-.75,.45),rama(-.35,.45,.1,.75),rama(.38,.4,-.1,.85),new T3.SphereGeometry(.28,8,6)]);
function planta(g,color,mece){const m=new T3.MeshLambertMaterial({color,side:T3.DoubleSide,emissive:new T3.Color(color).multiplyScalar(.04)});if(mece){m.onBeforeCompile=s=>{s.uniforms.t=U.t;s.vertexShader='uniform float t;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat y2=position.y*position.y;transformed.x+=sin(t*1.6+instanceMatrix[3].x+position.y)*.09*y2;transformed.z+=cos(t*1.2+instanceMatrix[3].z)*.06*y2;')};m.customProgramCacheKey=()=>'alga'}const o=new T3.InstancedMesh(g,m,600);o.frustumCulled=false;o.userData.agua=1;return o}
const algas=planta(gAlga,0x145c28,true),corales=planta(gCoral,0xffffff,false),tonos=[0xff5f6d,0xff9f43,0xb56cff,0x35d0ba,0xffd166].map(h=>new T3.Color(h).convertSRGBToLinear());
for(let i=0;i<600;i++)corales.setColorAt(i,tonos[i%5]);
/* rayos de luz y burbujas */
const rayos=new T3.Group(),mr=new T3.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T3.AdditiveBlending,side:T3.DoubleSide,vertexShader:'varying float y;varying float s;void main(){y=uv.y;s=modelMatrix[3].x+modelMatrix[3].z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float t;varying float y,s;void main(){gl_FragColor=vec4(.5,.85,1.,pow(y,1.6)*(.05+.04*sin(t*1.3+s)));}'});
for(let i=0;i<16;i++){const m=new T3.Mesh(new T3.CylinderGeometry(.25,1.6,16,10,1,true),mr);const a=i*2.4,d=3+i*1.4;m.position.set(Math.cos(a)*d,-8,Math.sin(a)*d);m.rotation.z=.18;rayos.add(m)}
const bg=new T3.BufferGeometry(),b=[];for(let i=0;i<70;i++)b.push(Math.random()-.5,Math.random(),Math.random()-.5);bg.setAttribute('position',new T3.Float32BufferAttribute(b,3));
const burb=new T3.Points(bg,new T3.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:'uniform float t;varying float a;void main(){vec3 p=position;float y=fract(p.y+t*(.12+fract(p.x*7.)*.15));a=1.-y;vec3 q=vec3(p.x*2.+sin(t*3.+p.z*40.)*.12,y*4.,p.z*2.);vec4 m=modelViewMatrix*vec4(q,1.);gl_PointSize=min(22.,(12.+fract(p.z*9.)*24.)/-m.z);gl_Position=projectionMatrix*m;}',fragmentShader:'varying float a;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(.8,.95,1.,(smoothstep(.25,.48,d)*.8+.12)*a);}'}));burb.frustumCulled=false;
/* hueco en el océano lejano */
const hechos=new WeakSet();function hueco(P){P.root.traverse(o=>{const m=o.material;if(!m||o===mar||!o.userData.agua&&!(o.geometry.parameters&&o.geometry.parameters.radius===P.r+2.5)||o.isInstancedMesh||hechos.has(m))return;hechos.add(m);const antes=m.onBeforeCompile,k=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{antes.call(m,s,r);s.uniforms.hC=U.c;s.uniforms.hR=U.rad;s.vertexShader='varying vec3 hP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhP=position;');s.fragmentShader='varying vec3 hP;uniform vec3 hC;uniform float hR;\n'+s.fragmentShader.replace('void main() {','void main() {\nif(hR>0.&&distance(normalize(hP)*length(hC),hC)<hR)discard;')};m.customProgramCacheKey=()=>k+'hueco';m.needsUpdate=true})}
const azar=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)},obj=new T3.Object3D(),arriba=V(0,1,0);let centro=null,planeta=null;
function rehacer(P,d){const W=marDe(P),t1=V(0,0,1).cross(d);if(t1.lengthSq()<.01)t1.set(1,0,0).cross(d);t1.normalize();const t2=d.clone().cross(t1),v=V();
 for(let i=0;i<nv;i++){const x=(i%(N+1))*paso-L/2,y=Math.floor(i/(N+1))*paso-L/2;v.copy(d).multiplyScalar(W).addScaledVector(t1,x).addScaledVector(t2,-y).normalize();const h=enPlataforma(P,v)?-5:W-surface(P,v);pos.setXYZ(i,v.x*W,v.y*W,v.z*W);hondo.setX(i,h);borde.setX(i,clamp((L/2-Math.hypot(x,y))/50,0,1))}
 pos.needsUpdate=hondo.needsUpdate=borde.needsUpdate=true;U.c.value.copy(d).multiplyScalar(W);U.rad.value=L/2-6;
}
function sembrar(P){const W=marDe(P),v=V(),q=V(),z=(P.seed||1)|0;let na=0,nc=0,zonas=0;
 for(let i=0;i<2500&&zonas<45;i++){v.set(hash(i,1,z)-.5,hash(i,2,z)-.5,hash(i,3,z)-.5).normalize();const h=W-surface(P,v);if(h<2||h>14||enPlataforma(P,v))continue;zonas++;
  for(let k=0;k<10;k++){q.copy(v).multiplyScalar(W);q.x+=(hash(i,k,4)-.5)*18;q.y+=(hash(i,k,5)-.5)*18;q.z+=(hash(i,k,6)-.5)*18;q.normalize();const r=surface(P,q);if(W-r<2)continue;
   const s1=hash(i,k,7),coral=k>6;obj.position.copy(q).multiplyScalar(r-.1);obj.quaternion.setFromUnitVectors(arriba,q);obj.rotateY(s1*6);obj.scale.setScalar(Math.min(.6+s1,(W-r)*(coral?.6:.4)));obj.updateMatrix();
   if(coral&&nc<200)corales.setMatrixAt(nc++,obj.matrix);else if(!coral&&na<350)algas.setMatrixAt(na++,obj.matrix)}}
 algas.count=na;corales.count=nc;algas.instanceMatrix.needsUpdate=corales.instanceMatrix.needsUpdate=true}
S.add(rayos,burb);
(function cuadro(ms){requestAnimationFrame(cuadro);U.t.value=(ms||0)/1000;const P=near(),W=marDe(P),rel=cam.position.clone().sub(P.pos),alt=rel.length(),d=rel.normalize(),activo=W>0&&alt-W<250;
 mar.visible=algas.visible=corales.visible=activo;if(!activo){U.rad.value=0;rayos.visible=burb.visible=false;return}
 if(P!==planeta){planeta=P;centro=null;P.root.add(mar,algas,corales);hueco(P);sembrar(P);U.agua.value.set(P.sea||0x0a5a78).multiplyScalar(.6)}
 if(!centro||centro.distanceTo(d)*W>60){centro=d.clone();rehacer(P,d)}else U.rad.value=L/2-6;
 U.sol.value.copy(P.sunDir);
 const sumergido=alt<W&&hayAgua(P,d);rayos.visible=sumergido;if(sumergido){rayos.position.copy(d).multiplyScalar(W).add(P.pos);rayos.quaternion.setFromUnitVectors(arriba,d)}
 const foco=av.on?av.pos:ship.position,f=foco.clone().sub(P.pos),a=f.length();f.normalize();burb.visible=a<W-.4&&hayAgua(P,f);if(burb.visible){burb.position.copy(foco);burb.quaternion.setFromUnitVectors(arriba,f)}})();
window.__mar={mar,algas,corales,U}})();
