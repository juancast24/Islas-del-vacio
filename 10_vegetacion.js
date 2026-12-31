(()=>{const T3=THREE,N=MOV?80:120,L=220,nv=(N+1)*(N+1),up0=V(0,1,0),obj=new T3.Object3D();
const td=new Uint8Array(128*128*4);for(let y=0;y<128;y++)for(let x=0;x<128;x++){const v=noise(x/16,y/16,1)*.5+noise(x/4,y/4,7)*.3+hash(x,y,3)*.2,i=(y*128+x)*4;td.set([v*255,v*255,v*255,255],i)}
const tex=new T3.DataTexture(td,128,128,T3.RGBAFormat);tex.wrapS=tex.wrapT=T3.RepeatWrapping;tex.magFilter=T3.LinearFilter;tex.minFilter=T3.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
const geo=new T3.PlaneGeometry(1,1,N,N),pos=geo.attributes.position;geo.setAttribute('color',new T3.BufferAttribute(new Float32Array(nv*3),3));const col=geo.attributes.color;
const mat=new T3.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T3.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
mat.onBeforeCompile=s=>{s.uniforms.tri={value:tex};s.vertexShader='varying vec3 lp,ln;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlp=position;ln=normal;');
 s.fragmentShader='uniform sampler2D tri;varying vec3 lp,ln;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{vec3 n=normalize(ln),b=pow(abs(n),vec3(4.));b/=b.x+b.y+b.z;float f=texture2D(tri,lp.zy*.11).r*b.x+texture2D(tri,lp.xz*.11).r*b.y+texture2D(tri,lp.xy*.11).r*b.z;float g=texture2D(tri,lp.zy*.017).r*b.x+texture2D(tri,lp.xz*.017).r*b.y+texture2D(tri,lp.xy*.017).r*b.z;float pend=smoothstep(.12,.38,1.-dot(n,normalize(lp)));vec3 roca=vec3(.17,.13,.1)*(.7+.6*step(.5,fract(length(lp)*.22+g)));diffuseColor.rgb=min(mix(diffuseColor.rgb,roca,pend),vec3(.62))*(.55+f*.5+g*.2);}')};
mat.customProgramCacheKey=()=>'triplanar';
const suelo=new T3.Mesh(geo,mat);suelo.receiveShadow=true;suelo.frustumCulled=false;
function roca(r,semilla,det){const g=new T3.IcosahedronGeometry(r,det),p=g.attributes.position,v=V();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.multiplyScalar(.65+noise(v.x*1.7+semilla,v.y*1.7,v.z*1.7)*.7);p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
const std=(c,o={})=>new T3.MeshStandardMaterial({color:new T3.Color(c).convertSRGBToLinear(),roughness:.95,flatShading:true,...o});
const rocas=new T3.InstancedMesh(roca(1,3,1),std(0x8d867d),300),matas=new T3.InstancedMesh(roca(1,9,1),std(0xffffff),300);for(const m of[rocas,matas]){m.frustumCulled=false;m.castShadow=m.receiveShadow=true}
/* color del terreno lejano en esa dirección */
function colorDe(P,d,out){const g=P.casters[0].geometry,c=g.attributes.color,W=g.parameters.widthSegments,H=g.parameters.heightSegments,u=((Math.atan2(d.z,-d.x)/(2*Math.PI)+1)%1)*W,v=Math.acos(clamp(d.y,-1,1))/Math.PI*H,x=Math.min(W-1,u|0),y=Math.min(H-1,v|0),fx=u-x,fy=v-y;
 const k=(a,b,i)=>c.array[(b*(W+1)+a)*3+i];for(let i=0;i<3;i++)out[i]=(k(x,y,i)*(1-fx)+k(x+1,y,i)*fx)*(1-fy)+(k(x,y+1,i)*(1-fx)+k(x+1,y+1,i)*fx)*fy}
let centro=null,planeta=null;const rgb=[0,0,0];
function rehacer(P,d){const R=P.r,t1=V(0,0,1).cross(d);if(t1.lengthSq()<.01)t1.set(1,0,0).cross(d);t1.normalize();const t2=d.clone().cross(t1),v=V(),W=marDe(P),cen=mallaR(P,d)||R,paso=L/N;
 for(let i=0;i<nv;i++){const x=(i%(N+1))*paso-L/2,y=Math.floor(i/(N+1))*paso-L/2;v.copy(d).multiplyScalar(cen).addScaledVector(t1,x).addScaledVector(t2,-y).normalize();
  const h=mallaR(P,v)||relieve(P,v),borde=clamp((L/2-Math.hypot(x,y))/30,0,1),n=noise(v.x*R/5,v.y*R/5,v.z*R/5),r=borde>0?h:h-1.5;pos.setXYZ(i,v.x*r,v.y*r,v.z*r);
  colorDe(P,v,rgb);const humedo=noise(v.x*R/45+4,v.y*R/45,v.z*R/45),arena=W?clamp(1-(h-W)/5,0,1):0,m=clamp((humedo-.5)*3,0,1)*.5;
  col.setXYZ(i,rgb[0]*(1-m*.45)*(1-arena)+.55*arena,rgb[1]*(1-m*.1)*(1-arena)+.42*arena,rgb[2]*(1-m*.45)*(1-arena)+.23*arena)}
 pos.needsUpdate=col.needsUpdate=true;geo.computeVertexNormals();
 }
(function cuadro(){requestAnimationFrame(cuadro);const P=near();if(!P.casters)return;const rel=cam.position.clone().sub(P.pos),a=rel.length(),d=rel.normalize(),activo=a-(mallaR(P,d)||P.r)<160;
 suelo.visible=false;return;
 if(P!==planeta){planeta=P;centro=null;P.root.add(suelo);anochecer(P)}
 if(!centro||centro.distanceTo(d)*P.r>45){centro=d.clone();rehacer(P,d)}})();
window.__suelo={suelo,rocas,matas}})();
