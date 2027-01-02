/* entrega 6: minerales por planeta, misiones con punto de entrega y taller */
(()=>{
/* nombre, color, dureza, precio */
const MIN=[['Jade',0x45d98a,1,4],['Hierro rojo',0xd8603a,1.6,6],['Cristal de hielo',0x8fe3ff,1.2,5],['Ámbar',0xffb52e,1,6],['Cobre',0xd98a5a,1.5,7],['Obsidiana',0x5a3f7a,2.4,11],['Aurelio',0xf7e26b,1.8,9],['Zafiro',0x4a78ff,2,10],['Platino',0xdfe8f2,2.8,14]],AST='Mineral de asteroide';
const planetas=k=>k===0?['Verdania','Ferrox','Glacia']:SISTEMAS[k].plan.map(p=>p.name);
const deNodo=n=>{if(n.rock||!n.P)return -1;const i=planetas(actual).indexOf(n.P.name);return i<0?-1:(actual%3)*3+i};
const KE='islas-economia';let E={inv:{},mision:null,mej:{}};try{Object.assign(E,JSON.parse(localStorage.getItem(KE)))}catch(e){}
const grabar=()=>{try{localStorage.setItem(KE,JSON.stringify(E))}catch(e){}save()};
const total=()=>Object.values(E.inv).reduce((a,b)=>a+b,0);
function cuadrar(){const t=total();if(t>cargo)E.inv=cargo?{[AST]:cargo}:{};else if(t<cargo)E.inv[AST]=(E.inv[AST]||0)+cargo-t}
const mej=k=>(E.mej[nave]||{})[k]||0;window.__mej=mej;
window.__recoger=(n,c)=>{const i=deNodo(n),k=i<0?AST:MIN[i][0];E.inv[k]=(E.inv[k]||0)+c;grabar();if(c>0)say('+'+c+' de '+k)};
window.__minar=n=>{const i=deNodo(n);return(1+.25*mej('laser'))/(i<0?1:MIN[i][2])};
/* formas y colores propios */
const G=[new THREE.OctahedronGeometry(3),new THREE.DodecahedronGeometry(2.8),new THREE.ConeGeometry(2,7,5),new THREE.IcosahedronGeometry(2.8),new THREE.BoxGeometry(4,4,4),new THREE.TetrahedronGeometry(3.8),new THREE.TorusKnotGeometry(1.8,.6,48,6),new THREE.CylinderGeometry(1.6,1.6,6,6),new THREE.TorusGeometry(2.2,.9,6,8)],
 M=MIN.map(m=>new THREE.MeshStandardMaterial({color:m[1],emissive:new THREE.Color(m[1]).multiplyScalar(.3),roughness:.25,metalness:.3,flatShading:true}));
/* cada mineral: racimo, proporciones y material propios */
const junta=piezas=>{const p=[];for(const[g,x,y,z,sx,sy,sz,rx,rz]of piezas){const a=g.index?g.toNonIndexed():g.clone();a.scale(sx,sy,sz);a.rotateX(rx);a.rotateZ(rz);a.translate(x,y,z);p.push(...a.attributes.position.array)}const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(p,3));b.computeVertexNormals();return b};
const rac=(g,n,R,s,alto,inc)=>junta(Array.from({length:n},(_,i)=>{const a=i*2.4,d=i?R:0,k=i?.55+(i%3)*.15:1;return[g,Math.cos(a)*d,(alto*s*k)/2-1.5,Math.sin(a)*d,s*k,alto*s*k,s*k,Math.sin(a)*inc*(i?1:0),-Math.cos(a)*inc*(i?1:0)]}));
const esf=new THREE.SphereGeometry(1,10,8),oct=new THREE.OctahedronGeometry(1),roca=new THREE.DodecahedronGeometry(1),pico=new THREE.ConeGeometry(1,2,6),cubo=new THREE.BoxGeometry(1,1,1),pri=new THREE.CylinderGeometry(.7,1,2,6),aro=new THREE.TorusGeometry(1,.25,6,10);
[rac(esf,7,2.4,1.9,.8,0),rac(roca,8,2.6,1.8,1,.5),rac(pico,9,2,1,3.4,.5),junta([[esf,0,1.6,0,2,3.2,2,0,0],[pico,0,5.4,0,1.5,1.2,1.5,0,0],[aro,0,-.6,0,2.8,2.8,2.8,1.57,0]]),rac(esf,12,2.6,1.2,1,0),rac(oct,7,1.8,1.1,3.8,.75),junta([0,1,2,3,4,5].map(i=>[pico,i<3?[4,-4,0][i]*.55:0,1.5+(i>2?[4,-4,0][i-3]*.55:0),i===2||i===5?0:0,.9,2,.9,0,i<3?[-1.57,1.57,0][i]:[3.14,0,1.57][i-3]])),rac(pri,6,1.7,1.3,2.6,.35),junta([[cubo,-1.7,-.9,0,3,1.2,1.8,0,0],[cubo,1.7,-.9,0,3,1.2,1.8,0,0],[cubo,0,.4,0,3,1.2,1.8,0,0],[oct,0,3,0,1,1.4,1,0,0]])].forEach((g,i)=>G[i]=g);
[[.15,.1],[.75,.55],[.05,.1],[.1,0],[.3,.9],[.08,.6],[.25,.8],[.02,.2],[.2,1]].forEach(([r,m],i)=>{M[i].roughness=r;M[i].metalness=m});M[2].transparent=M[3].transparent=true;M[2].opacity=.8;M[3].opacity=.85;
const MR=[],rotulo=i=>{if(MR[i]){const k=MR[i].clone();k.raycast=()=>{};return k}const c=document.createElement('canvas');c.width=256;c.height=56;const x=c.getContext('2d');x.font='bold 30px system-ui';x.textAlign='center';x.lineWidth=6;x.strokeStyle='#000';x.strokeText(MIN[i][0],128,38);x.fillStyle='#'+MIN[i][1].toString(16).padStart(6,'0');x.fillText(MIN[i][0],128,38);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthWrite:false}));MR[i]=sp;sp.scale.set(9,2,1);sp.position.y=9;sp.raycast=()=>{};return sp};
const vistos=new WeakSet();setInterval(()=>{for(const n of nodes){if(vistos.has(n))continue;const i=deNodo(n);if(i<0)continue;vistos.add(n);n.m.geometry=G[i];n.m.material=M[i];n.m.add(rotulo(i))}},1000);
/* dónde estoy */
const estaciones=()=>[...(extras[actual]?extras[actual].est:[]),...SITIOS.filter(t=>t.G.visible).map(t=>t.e)];
const posE=e=>{const t=SITIOS.find(t=>t.e===e);return t?t.G.position:e.G.position};
function lugar(){const p=av.on?av.pos:ship.position;
 const W=window.__tallerBase&&__tallerBase();if(W)return{s:actual,n:W,est:true};
 for(const e of estaciones())if(p.distanceTo(posE(e))<200)return{s:actual,n:e.nombre,est:true};
 const P=av.on?av.P:near();if(P&&P.base&&p.distanceTo(P.base)<70)return{s:actual,n:P.name,est:false};return null}
const igual=(a,b)=>a&&b&&a.n===b.n&&a.est===b.est&&(a.est||a.s===b.s);
function ofertas(o){const h=Math.floor(Date.now()/6e5)+o.n.length;return[0,1,2].map(j=>{const i=(h+j*4)%9,s=i/3|0,q=10+((h*7+j*13)%4)*5;return{i,q,pago:q*MIN[i][3]*(s===o.s?2:3),origen:o}})}
/* paneles */
const boton=(t,f,p)=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{f();b.blur()};b.style.cssText='background:#14243c;border:2px solid #3c6ea8;border-radius:10px;color:#fff;font:14px system-ui;padding:8px 12px';p.append(b);return b};
const texto=(t,p,c)=>{const d=document.createElement('div');d.textContent=t;if(c)d.style.cssText=c;p.append(d);return d};
function mejoras(){const l=[['bodega','Bodega +30'],['escudo','Escudo −12% daño'],['salto','Recarga del salto']];if(T.mina)l.splice(1,0,['laser','Láser +25%']);else l.shift();if(T.armas)l.push(['armas','Cadencia de armas']);if(['juggernaut','corsario','crucero'].includes(nave))l.push(['torretas','Torretas automáticas']);l.push(['rad','Blindaje antirradiación']);return l}
let v=null;function panel(){if(v)v.remove();v=null;const L=lugar();if(!L)return say('Las misiones y el taller están en bases y estaciones.');cuadrar();
 v=document.createElement('div');v.style.cssText='position:fixed;inset:0;z-index:66;background:#040a16f5;color:#fff;font:14px/1.5 system-ui;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:8px;padding:14px;text-align:center';document.body.append(v);
 const titulo=t=>texto(t,v,'color:#ffd27a;font-weight:700;margin-top:6px');
 titulo((L.est?'':'Base de ')+L.n+' · '+credits+' coins');texto('Bodega: '+(Object.entries(E.inv).filter(x=>x[1]).map(([k,q])=>q+' '+k).join(', ')||'vacía'),v);
 titulo('Misiones');const m=E.mision;
 if(!m)for(const o of ofertas(L))boton(o.q+' de '+MIN[o.i][0]+' · '+planetas(o.i/3|0)[o.i%3]+' ('+SISTEMAS[o.i/3|0].nombre+') · '+o.pago+' coins',()=>{E.mision=o;grabar();panel()},v);
 else{const k=MIN[m.i][0];if(igual(L,m.origen)&&(E.inv[k]||0)>=m.q)boton('Entregar '+m.q+' de '+k+' (+'+m.pago+')',()=>{E.inv[k]-=m.q;cargo-=m.q;credits+=m.pago;E.mision=null;grabar();panel()},v);else texto('Tienes una misión en curso.',v);boton('Abandonar misión',()=>{E.mision=null;grabar();panel()},v)}
 titulo('Taller: '+FLOTA[nave].name);
 for(const[k,n]of mejoras()){const lv=mej(k),coste=150*(lv+1),rec=5*(lv+1);const tope=k==='rad'?1:3;boton(lv>=tope?n+' · máximo':n+' (nivel '+lv+') · '+coste+' coins + '+rec+' de recursos',()=>{cuadrar();if(lv>=tope)return;if(credits<coste||total()<rec)return say('Faltan coins o recursos.');let falta=rec;for(const r in E.inv){const x=Math.min(falta,E.inv[r]);E.inv[r]-=x;falta-=x}cargo-=rec;credits-=coste;(E.mej[nave]||={})[k]=lv+1;grabar();panel()},v)}
 boton('Motor (nivel '+engine+') · '+100*engine+' coins',()=>{comprar(2);E.motor[nave]=engine;grabar();panel()},v);
 boton('Vender bodega',()=>{let g=0;for(const[k,q]of Object.entries(E.inv)){const m=MIN.find(m=>m[0]===k);g+=q*(m?m[3]:2)}credits+=g;cargo=rare=0;E.inv={};grabar();say('Vendido: +'+g+' coins');panel()},v);
 boton('Cerrar',()=>{v.remove();v=null},v);carpeta(v)}
let hoja=0;function carpeta(v){const h=[...v.children],m=h.findIndex(e=>e.textContent==='Misiones'),t=h.findIndex(e=>e.textContent.startsWith('Taller:')),f=h.findIndex(e=>e.textContent==='Vender bodega');if(m<0||t<0||f<0)return;
 const barra=document.createElement('div');barra.style.cssText='display:flex;gap:4px;border-bottom:2px solid #ffd27a;width:min(100%,420px);justify-content:center';
 const caja=()=>{const c=document.createElement('div');c.style.cssText='display:flex;flex-direction:column;align-items:center;gap:8px;width:min(100%,420px);background:#0c1a30;border-radius:0 0 12px 12px;padding:10px;box-sizing:border-box';return c},c=[caja(),caja()];
 c[0].append(...h.slice(m+1,t));window.__buceo&&window.__buceo(c[0],boton,lugar(),panel);c[1].append(...h.slice(t,f));h[m].remove();v.insertBefore(barra,h[f]);v.insertBefore(c[0],h[f]);v.insertBefore(c[1],h[f]);
 const b=['📋 Misiones','🔧 Taller'].map((n,i)=>boton(n,()=>ver(i),barra)),ver=i=>{hoja=i;c.forEach((x,j)=>{x.style.display=i===j?'flex':'none';b[j].style.background=i===j?'#c97a0c':'#14243c';b[j].style.borderRadius='12px 12px 0 0'})};ver(hoja)}
E.motor||={};let motorDe='';setInterval(()=>{if(motorDe===nave)return;if(!motorDe&&!E.motor[nave])E.motor[nave]=engine;motorDe=nave;engine=E.motor[nave]||1},100);
window.__eco={AST,total:()=>(cuadrar(),total()),inv:()=>(cuadrar(),E.inv),
 sumar(k,q){if(q<=0)return;cuadrar();E.inv[k]=(E.inv[k]||0)+q;cargo+=q;grabar()},vaciar(){E.inv={};cargo=rare=0;grabar()},
 gastar(n,ast){cuadrar();let falta=n;const usa=(k,q)=>{q=Math.min(q,E.inv[k]||0,falta);E.inv[k]-=q;falta-=q;cargo-=q};usa(AST,ast);for(const k in E.inv)if(k!==AST)usa(k,falta);usa(AST,falta);rare=Math.min(rare,cargo);grabar()}};
const comprar=buy;buy=panel;
const abrir=boton('Misiones y taller',panel,document.body);abrir.id='misiones';abrir.style.cssText+=';position:fixed;left:50%;top:100px;transform:translateX(-50%);z-index:21;display:none';
const caja=texto('',document.body,'position:fixed;left:8px;top:40%;z-index:20;max-width:190px;background:#040a16cc;border:1px solid #6effb0;border-radius:8px;color:#fff;font:12px/1.4 system-ui;padding:6px 8px;pointer-events:none;display:none;white-space:pre-line');
let casco=100;setInterval(()=>{const oculto=!!document.getElementById('lobby')||muerto;abrir.style.display=!oculto&&!v&&lugar()?'block':'none';
 if(hull<casco&&hull>0)hull+=(casco-hull)*.12*mej('escudo');casco=hull;
 try{if(mej('armas')){enfriado-=.04*mej('armas')}if(carga<100)carga=Math.min(100,carga+mej('salto')*.4)}catch(e){}
 const m=E.mision;caja.style.display=m&&!oculto&&!v?'block':'none';if(!m)return;const k=MIN[m.i][0],t=E.inv[k]||0,s=m.i/3|0;
 caja.textContent='Misión en curso\n'+(t<m.q?'Recoge '+k+' '+Math.min(t,m.q)+'/'+m.q+'\n'+planetas(s)[m.i%3]+' · '+SISTEMAS[s].nombre:'Entrega en '+(m.origen.est?'':'la base de ')+m.origen.n+(m.origen.est?'':'\n'+SISTEMAS[m.origen.s].nombre))},200);
/* marcas en el radar */
window.__marcas=mark=>{const m=E.mision;if(!m)return;
 if((E.inv[MIN[m.i][0]]||0)<m.q){const P=(m.i/3|0)===actual&&defs[m.i%3];if(P)mark(P.pos,'#6effb0',13,'Misión')}
 else if(m.origen.est){const e=estaciones().find(e=>e.nombre===m.origen.n);if(e)mark(posE(e),'#6effb0',13,'Entrega')}
 else if(m.origen.s===actual){const P=defs.find(P=>P.name===m.origen.n);if(P)mark(P.base,'#6effb0',13,'Entrega')}};
})();
