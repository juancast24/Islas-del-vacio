/* Agujero negro de Schwarzschild (sin rotación) en el centro de los tres sistemas.
   Unidad del sombreador: radio de Schwarzschild (rs). Horizonte 1 · esfera de fotones 1,5 · disco desde 3 (ISCO) */
(()=>{
if(typeof CENTROS==='undefined'||typeof S==='undefined')return;
const RS=900,RB=30,GM=1e9,BH=CENTROS.reduce((a,c)=>a.add(c),new THREE.Vector3()).divideScalar(CENTROS.length);
window.__agujero={centro:BH,rs:RS};
const U={uC:{value:new THREE.Vector3()},uRad:{value:1},uRo:{value:new THREE.Vector3()},uT:{value:0}};
const mat=new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,transparent:true,depthWrite:false,
 blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,
 vertexShader:`uniform vec3 uC;uniform float uRad;varying vec3 vD;
 void main(){vD=uC+position*uRad;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+vD,1.);}`,
 fragmentShader:`precision highp float;uniform vec3 uRo;uniform float uT;varying vec3 vD;
 const float RB=${RB}.;
 float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
 vec3 giro(vec3 v){float c=cos(.22),s=sin(.22);return vec3(c*v.x-s*v.y,s*v.x+c*v.y,v.z);} /* inclinación del disco */
 void main(){
  vec3 rd=giro(normalize(vD)),o=giro(uRo),p=o,v=rd;float ro=length(o);
  if(ro>RB){float b=dot(o,rd),d=b*b-ro*ro+RB*RB;if(d<0.||b>0.)discard;p=o+rd*(-b-sqrt(d));}
  vec3 c=cross(p,v);float h2=dot(c,c),a=0.;vec3 col=vec3(0.);bool cae=false;
  for(int i=0;i<220;i++){
   float r=length(p);if(r<1.02){cae=true;break;}if(r>RB*1.01&&dot(p,v)>0.)break;
   float dt=clamp(.09*(r-.7),.03,2.5);
   v+=-1.5*h2*p/pow(r,5.)*dt*.5;vec3 q=p+v*dt;float rq=length(q);v+=-1.5*h2*q/pow(rq,5.)*dt*.5; /* geodésica nula */
   if(p.y*q.y<0.){vec3 x=mix(p,q,p.y/(p.y-q.y));float R=length(x.xz);
    if(R>3.&&R<12.){
     float beta=sqrt(.5/(R-1.));vec3 t=normalize(vec3(x.z,0.,-x.x));
     /* Doppler relativista y corrimiento gravitacional */
     float g=sqrt(1.-1./R)/sqrt(max(1.-1./ro,.05))*sqrt(1.-beta*beta)/(1.-beta*dot(t,-normalize(v)));
     float F=pow(R,-3.)*(1.-sqrt(3./R))/.0021,T=pow(max(F,0.),.25)*g;
     float an=atan(x.z,x.x)+uT*8.*sqrt(.5/(R*R*R));
     float veta=.65+.35*sin(R*9.+sin(an*3.+R*2.)*2.)*sin(R*3.7-an*2.);
     vec3 tono=mix(vec3(1.,.22,.03),vec3(1.,.62,.22),smoothstep(.35,.8,T));tono=mix(tono,vec3(1.,.95,.88),smoothstep(.8,1.25,T));
     float op=smoothstep(3.,3.3,R)*smoothstep(12.,8.,R)*.92;
     col+=(1.-a)*op*tono*F*pow(g,3.)*veta*3.8;a+=(1.-a)*op;}}
   p=q;if(a>.98)break;}
  if(cae)a=1.;
  else{float des=acos(clamp(dot(normalize(v),rd),-1.,1.)),k=smoothstep(.02,.2,des);
   vec3 d=normalize(v)*140.,cel=floor(d);float e=step(.985,h(cel))*smoothstep(.5,.1,length(fract(d)-.5));
   col+=(1.-a)*k*(vec3(.008,.006,.018)+e*vec3(.8,.85,1.));a+=(1.-a)*k;}
  gl_FragColor=vec4(1.-exp(-col*1.3),a);}`});
const m=new THREE.Mesh(new THREE.SphereGeometry(1,48,32),mat);m.frustumCulled=false;m.renderOrder=-1;
const yo=new THREE.Vector3();
m.onBeforeRender=(r,s,camara)=>{yo.copy(camara.position).add(CENTROS[actual]).sub(BH);const d=yo.length(),k=Math.min(d,60000)/d;
 U.uRo.value.copy(yo).divideScalar(RS);U.uC.value.copy(yo).multiplyScalar(-k);U.uRad.value=RB*RS*k;U.uT.value=performance.now()/1000;};
S.add(m);
/* gravedad (potencial de Paczyński–Wiita), horizonte y aviso */
const aviso=document.createElement('div');aviso.style.cssText='position:fixed;left:50%;top:132px;transform:translateX(-50%);z-index:4;display:none;pointer-events:none;background:#000c;color:#ffd27a;border:1px solid #ffd27a;border-radius:10px;padding:6px 10px;font:600 12px system-ui;text-align:center;white-space:pre';document.body.append(aviso);
const vel=new THREE.Vector3(),rel=new THREE.Vector3(),paso=new THREE.Vector3();let antes=performance.now();
(function tic(t){requestAnimationFrame(tic);const dt=Math.min((t-antes)/1000||0,.05);antes=t;
 rel.copy(ship.position).add(CENTROS[actual]).sub(BH);const d=rel.length(),cerca=d<RB*RS&&!document.getElementById('lobby')&&!(typeof muerto!=='undefined'&&muerto)&&!land;
 aviso.style.display=cerca?'block':'none';if(!cerca){vel.set(0,0,0);return;}
 vel.addScaledVector(rel,-GM/Math.pow(Math.max(d-RS,300),2)*dt/d).multiplyScalar(Math.exp(-.25*dt));
 paso.copy(vel).multiplyScalar(dt);ship.position.add(paso);cam.position.add(paso);
 aviso.textContent='⚫ Agujero negro · '+(d/1000).toFixed(1)+' km\nTu reloj va al '+Math.round(100*Math.sqrt(Math.max(0,1-RS/d)))+' % · horizonte a '+Math.max(0,(d-RS)/1000).toFixed(1)+' km';
 if(d<RS*1.05){hull=0;vel.set(0,0,0);}
})(antes);
})();
