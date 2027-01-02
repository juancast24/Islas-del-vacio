if(!window.SIN3D){
(()=>{const P=defs.find(d=>d.name==='Verdania');if(!P)return;const H=P.r+P.baseH+2.3,G=new THREE.Group();P.root.add(G);
 const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(),roughness:.6,metalness:.35,...o});
 const piso=mat(0x3b4556),muro=mat(0x8b95a5),techo=mat(0x2a3142),luz=new THREE.MeshBasicMaterial({color:0xffb52e});
 const caja=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,H+y,z);o.receiveShadow=true;G.add(o);return o};
 caja(215,3,260,piso,37.5,-1.5,90);
 for(const x of[-64,-20,45,139])for(const z of[-34,45,130,214])caja(5,34,5,techo,x,-19,z);
 for(let z=20;z<210;z+=14)for(const x of[-22,22])caja(.8,.3,6,luz,x,.2,z);
 function rotulo(t,x,y,z){const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');g.fillStyle='#101a2ecc';g.fillRect(0,0,512,96);g.fillStyle='#ffc22e';g.font='bold 48px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(t,256,50);
  const o=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c)}));o.scale.set(16,3,1);o.position.set(x,H+y,z);G.add(o)}
 /* bahías: x, z, ancho(x), largo(z), alto, lado del fondo */
 const B={};['crab','colibri','manta','tejon','mamut','bote','abejita'].forEach((k,i)=>B[k]=[-45,55+i*28,26,24,11,-1]);B.juggernaut=[46,100,34,66,24,0];B.crucero=[104,125,62,164,46,1];B.corsario=[46,172,32,58,40,0];
 /* base: texturas, hangares abovedados, murallas y torre (sin edificios detrás) */
 const paneles=(base,linea,rx,ry)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,128,128);
  for(let a=0;a<4;a++)for(let b=0;b<4;b++){g.fillStyle=`rgba(255,255,255,${((a*7+b*3)%5)*.025})`;g.fillRect(a*32,b*32,32,32)}g.strokeStyle=linea;g.lineWidth=2;for(let a=0;a<=128;a+=32){g.strokeRect(a,0,0,128);g.strokeRect(0,a,128,0)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t};
 piso.map=paneles('#c4c9d4','#4a5060',14,18);piso.color.setScalar(.09);piso.needsUpdate=true;
 const boveda=mat(0xffffff,{map:paneles('#8d96a6','#353b48',12,8),side:THREE.DoubleSide,roughness:.75,metalness:.2}),naranja=mat(0xe0861c,{roughness:.5}),negro=mat(0x151922),
  cian=new THREE.MeshBasicMaterial({color:0x5fe0ff}),rojo=new THREE.MeshBasicMaterial({color:0xff4030}),ambar=mat(0xe0861c,{emissive:0x4a2000});
 const poner=(geo,m,x,y,z,ry=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,H+y,z);o.rotation.y=ry;o.receiveShadow=true;G.add(o);return o};
 /* hangar: centro, ancho de la boca, largo, alto, giro (la boca queda en -z local) */
 function hangar(x,z,ancho,largo,alto,giro){const r=ancho/2,k=alto/r,g=new THREE.Group();g.position.set(x,H,z);g.rotation.y=giro;G.add(g);
  const add=(geo,m,pz)=>{const o=new THREE.Mesh(geo,m);o.position.z=pz;o.receiveShadow=true;g.add(o);return o};
  add(new THREE.CylinderGeometry(r,r,largo,32,1,true,Math.PI/2,Math.PI).rotateX(Math.PI/2).scale(1,k,1),boveda,0);
  add(new THREE.CircleGeometry(r,32,0,Math.PI).scale(1,k,1),boveda,largo/2);
  const n=Math.max(3,Math.round(largo/12));for(let q=1;q<=n;q++)add(new THREE.TorusGeometry(r+.2,.55,6,32,Math.PI).scale(1,k,1),techo,-largo/2+largo*q/n);
  add(new THREE.TorusGeometry(r+.2,1,8,40,Math.PI).scale(1,k,1),ambar,-largo/2);add(new THREE.TorusGeometry(r-1,.22,6,40,Math.PI).scale(1,k,1),cian,-largo/2-.2)}
 for(const k in B){const[x,z,w,d,h,lado]=B[k];
  if(lado===-1)hangar(x,z,d,w,h,-Math.PI/2);else hangar(x,z,w,d,h,0);
  for(const s of[-1,1]){if(lado===-1)caja(8,.3,.8,luz,x+w/2+3,.2,z+s*(d/2-1));else caja(.8,.3,8,luz,x+s*(w/2-1),.2,z-d/2-3)}
  rotulo(FLOTA[k].name,x,h+3,z)}
 /* murallas con pilones: laterales y fondo, el frente queda libre */
 const muralla=(x,z,w,d)=>{caja(w,14,d,boveda,x,7,z);caja(w+1.5,1.4,d+1.5,ambar,x,14.6,z)};
 muralla(-68,93,3,250);muralla(142.5,93,3,250);muralla(37.5,218,213,3);
 for(let z=-25;z<=205;z+=23)for(const x of[-68,142.5]){caja(6,21,6,negro,x,10.5,z);caja(2.4,1.2,2.4,cian,x,21.6,z)}
 /* pista, avenida y bordes */
 for(let z=38;z<190;z+=9){for(const x of[-5,5])caja(.6,.2,4,luz,x,.15,z);for(const x of[-15,15])caja(.6,.3,.6,cian,x,.2,z)}
 for(let x=-62;x<=138;x+=10)caja(.8,.4,.8,cian,x,.25,-38);
 /* torre de control al final de la avenida */
 poner(new THREE.CylinderGeometry(3.2,6,44,20),techo,0,22,200);poner(new THREE.CylinderGeometry(12,5,7,28),negro,0,47,200);poner(new THREE.CylinderGeometry(12.3,12.3,1.8,28),cian,0,51,200);
 poner(new THREE.SphereGeometry(12,28,10,0,6.29,0,1.57).scale(1,.4,1),negro,0,52,200);caja(.5,14,.5,negro,0,63,200);caja(1.3,1.3,1.3,rojo,0,70,200);rotulo('BASE VERDANIA',0,77,200);
 /* grúas sobre los hangares grandes, depósitos, antenas y carga */
 for(const z of[75,120]){for(const x of[27,66])caja(2.2,34,2.2,ambar,x,17,z);caja(42,2.4,2.6,ambar,46.5,35,z);caja(4,3,4,negro,46,32.3,z);caja(.25,4,.25,negro,46,29,z)}
 for(const x of[28,43]){poner(new THREE.CylinderGeometry(6,6,11,20),muro,x,5.5,194);poner(new THREE.SphereGeometry(6,20,10,0,6.29,0,1.57),ambar,x,11,194)}
 for(const x of[-52,-34]){caja(1,9,1,muro,x,4.5,208);poner(new THREE.SphereGeometry(6,20,8,0,6.29,0,.9),boveda,x,15,208).rotation.x=2.5}
 for(let q=0;q<14;q++){const x=q%2?21:-21,z=45+q*11,t=2+(q*5%3);caja(t,t,t*1.3,q%3?muro:ambar,x+(q*7%3),t/2,z)}
 /* reflectores suaves */
 const haz=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying vec2 u;varying vec3 n,v;void main(){float b=pow(abs(dot(normalize(n),normalize(v))),2.);gl_FragColor=vec4(.45,.65,1.,.13*b*(1.-u.y)*(1.-u.y));}'});
 for(const[x,z,a]of[[-62,-28,.22],[136,-28,-.22],[-62,208,.18],[136,208,-.18]]){const o=poner(new THREE.CylinderGeometry(11,1,130,24,1,true).translate(0,65,0),haz,x,1,z);o.rotation.z=a;o.receiveShadow=false}
 anochecer(P);
 let sacadas=new Set();try{sacadas=new Set(JSON.parse(localStorage.getItem('islas-sacadas'))||[])}catch(e){}
 const aparcadas={};
 function colocar(k,m){const F=FLOTA[k],[x,z,,,,lado]=B[k];m.scale.setScalar(F.hacer?1:.6*F.esc);m.rotation.y=(lado===-1?Math.PI/2:0);
  const g=new THREE.Group();g.add(m);g.updateMatrixWorld(true);const caja=new THREE.Box3().setFromObject(g),c=caja.getCenter(new THREE.Vector3());m.position.set(x-c.x,H+.2-caja.min.y,z-c.z);G.add(m);aparcadas[k]=m}
 function revisar(){if(FLOTA[nave]&&!sacadas.has(nave)){sacadas.add(nave);try{localStorage.setItem('islas-sacadas',JSON.stringify([...sacadas]))}catch(e){}}
  for(const k of sacadas){if(!B[k])continue;if(k in aparcadas){if(aparcadas[k])aparcadas[k].visible=k!==nave&&!dejadas[k];continue}if(k===nave)continue;aparcadas[k]=null;
   if(FLOTA[k].hacer)colocar(k,FLOTA[k].hacer());else new THREE.GLTFLoader().parse((k==='crab'?CRAB:NAVES[k]).buffer,'',g=>{if(k==='corsario')corsarioFino(g.scene);colocar(k,g.scene)},()=>delete aparcadas[k])}}
 revisar();setInterval(revisar,700);window.__base={aparcadas,sacadas}})();
}
