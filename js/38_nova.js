/* Sistema Nova: sol propio, megaestación y estaciones destruidas con guardias y botín */
(()=>{const T=THREE,g=new T.Vector3(-180000,20000,90000);
window.__refugios=[g];
const metal=new T.MeshStandardMaterial({color:0x8a94a6,metalness:.6,roughness:.45,emissive:0x1a2030}),
 rojo=new T.MeshStandardMaterial({color:0xa83a34,emissive:0x40100c}),panel=new T.MeshStandardMaterial({color:0xc9a24a,metalness:.7,roughness:.3,emissive:0x3a2a08}),
 roto=new T.MeshStandardMaterial({color:0x4a4240,metalness:.4,roughness:.8,flatShading:true,emissive:0x140c08});
const pon=(G,geo,m,x,y,z,ry=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry;G.add(o);return o};
/* megaestación: la cubierta de atraque es la de una estación; alrededor van anillo, brazos y torre */
const e=estacion('Megaestación Nova',new T.Vector3()),G=new T.Group(),tag=document.createElement('div');
tag.style.cssText='position:fixed;transform:translate(-50%,-50%);color:#9fd8ff;font:12px sans-serif;text-align:center;pointer-events:none;display:none';document.body.append(tag);
for(const[R,y]of[[240,-60],[300,-90]])pon(e.G,new T.TorusGeometry(R,7,10,90).rotateX(Math.PI/2),metal,0,y,0);
for(let i=0;i<4;i++){const a=i*Math.PI/2+.4,c=Math.cos(a),s=Math.sin(a),en=(d,y)=>[c*d,y,-s*d];
 pon(e.G,new T.BoxGeometry(520,18,26),metal,...en(370,-75),a);
 for(let d=200;d<=600;d+=80){pon(e.G,new T.BoxGeometry(34,30,44),d%160===40?rojo:metal,...en(d,-75),a);if(d>350)pon(e.G,new T.BoxGeometry(22,2,150),panel,...en(d+38,-75),a)}
 pon(e.G,new T.CylinderGeometry(16,16,70,10),metal,...en(630,-75))}
for(let i=0;i<7;i++)pon(e.G,new T.CylinderGeometry(52-i*5,58-i*5,34,14),i%3===1?rojo:metal,0,-140-i*42,0);
G.add(e.G);
const sol=new T.Group();sol.position.set(-5000,2600,-8000);sol.add(new T.Mesh(new T.SphereGeometry(700,32,24),new T.MeshBasicMaterial({color:0xcfe6ff,fog:false})),
 new T.Mesh(new T.SphereGeometry(1000,32,24),new T.MeshBasicMaterial({color:0x5fa8ff,transparent:true,opacity:.25,depthWrite:false,fog:false})),new T.PointLight(0xbfdcff,1.4,30000,1));
G.add(sol);G.visible=false;S.add(G);SITIOS.push({g,e,G,tag});
/* ruinas */
let listo={};try{listo=JSON.parse(localStorage.getItem('islas-botin'))||{}}catch(x){}
const ruinas=[['Ruina Alfa',5200,300,1500],['Ruina Beta',-2500,-600,6400],['Ruina Gamma',-6800,900,-2200]].map(([nombre,x,y,z])=>{const R=new T.Group();
 pon(R,new T.TorusGeometry(110,9,8,40,4.2),roto,0,0,0).rotation.set(1.2,.3,0);pon(R,new T.CylinderGeometry(24,34,130,9),roto,0,0,0).rotation.z=.5;
 for(let i=0;i<22;i++){const o=pon(R,new T.BoxGeometry(6+Math.random()*30,3+Math.random()*8,5+Math.random()*18),roto,(Math.random()-.5)*330,(Math.random()-.5)*150,(Math.random()-.5)*330);o.rotation.set(Math.random()*3,Math.random()*3,Math.random()*3)}
 const caja=pon(R,new T.BoxGeometry(14,14,14),panel,60,70,0);R.visible=false;S.add(R);return{nombre,g:g.clone().add(new T.Vector3(x,y,z)),R,caja,guardias:null}});
(function paso(){requestAnimationFrame(paso);for(const r of ruinas){
 r.R.position.copy(r.g).sub(CENTROS[actual]);const d=ship.position.distanceTo(r.R.position),libre=Date.now()>(listo[r.nombre]||0);
 r.R.visible=!dentro&&d<30000;r.caja.visible=libre;r.caja.rotation.y+=.02;
 if(!r.R.visible||!libre||av.on||muerto){if(!r.R.visible)r.guardias=null;continue}
 if(!r.guardias&&d<1500&&window.__guardias){r.guardias=__guardias(r.R.position,3);say(r.nombre+': ¡guardias! Destrúyelos para reclamar el botín.')}
 if(!r.guardias)continue;const vivos=r.guardias.filter(e=>e.hp>0);
 if(vivos.some(e=>!window.__drones.includes(e))){r.guardias=null;continue}
 if(!vivos.length&&d<200){credits+=300;say('Botín de '+r.nombre+': +300 coins');listo[r.nombre]=Date.now()+6e5;r.guardias=null;save();try{localStorage.setItem('islas-botin',JSON.stringify(listo))}catch(x){}}}})();
const antes=window.__marcas;window.__marcas=m=>{antes&&antes(m);for(const r of ruinas)if(r.R.visible)m(r.R.position,'#c9a24a',9,r.nombre,900)};
const b=document.createElement('button');b.textContent='✦ Nova';b.onclick=()=>{b.blur();if(land||av.on||!on)return say('Enciende la nave y despega para saltar a Nova.');
 if(dentro)descargar();ship.position.copy(g).sub(CENTROS[actual]).add(new T.Vector3(0,90,750));ship.quaternion.identity();ship.rotateY(Math.PI);speed=0;say('Sistema Nova. Hay tres ruinas custodiadas cerca.')};
const arriba=document.getElementById('arriba');if(arriba)arriba.append(b);else{b.style.cssText='position:fixed;left:8px;top:50%;z-index:20';document.body.append(b)}
})();
