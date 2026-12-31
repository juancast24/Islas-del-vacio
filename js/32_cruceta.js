(()=>{const d=document.createElement('div');d.id='cruz';document.body.append(d);
for(const[c,t,col,fil]of[['KeyW','▲',2,1],['KeyA','◀',1,2],['KeyD','▶',3,2],['KeyS','▼',2,3]]){const b=document.createElement('button');b.textContent=t;b.style.gridArea=fil+'/'+col;d.append(b);
const f=v=>{keys[c]=v;b.classList.toggle('p',v)};b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);f(true)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>f(false)}
/* hologramas anclados a la nave */
let G=null,clave='';const tex=[];
function quitar(){if(G){ship.remove(G);G=null}}
setInterval(()=>{const st=document.getElementById('stick');if(st){const bot=window.MANDO==='botones'&&document.body.classList.contains('movil');st.style.visibility=bot?'hidden':'';d.style.display=bot&&st.getClientRects().length&&!document.getElementById('lobby')?'grid':'none'}
const H=window.HOLOS;if(!window.__enCabina||!H||H.abierta||performance.now()-H.t>1000)return quitar();
const k=nave+innerWidth+'x'+innerHeight;if(k!==clave){quitar();clave=k}
if(!G){G=new THREE.Group();ship.updateMatrixWorld(true);const ojo=ship.worldToLocal(cam.position.clone()),e=1/ship.scale.x,D=1.2,h=D*Math.tan(cam.fov*Math.PI/360),w=h*cam.aspect,vert=cam.aspect<1;tex.length=0;
const plano=(img,x,y,an,al)=>{const t=new THREE.CanvasTexture(img);t.minFilter=THREE.LinearFilter;tex.push(t);const m=new THREE.Mesh(new THREE.PlaneGeometry(an*e,al*e),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=999;m.position.set(ojo.x+x*e,ojo.y+y*e,ojo.z+D*e);m.rotation.y=Math.PI;G.add(m)};
const an=w*(vert?.94:.55),al=an*400/512,px=w*(vert?.5:.62),py=vert?-h*.12:-h*.15;
if(H.c[0])plano(H.c[0],px,py,an,al);if(H.c[1])plano(H.c[1],-px,py,an,al);const r=w*(vert?.55:.28);plano(document.getElementById('map'),0,vert?h*.42:h*.55,r,r);ship.add(G)}
for(const t of tex)t.needsUpdate=true},150)})()
