const http=require('http'),express=require('express'),cors=require('cors');
const {Server,Room}=require('colyseus'),{WebSocketTransport}=require('@colyseus/ws-transport');
const salas={1:new Map(),2:new Map()};
const texto=(s,n)=>String(s||'').replace(/[\u0000-\u001f]/g,'').trim().slice(0,n);
const vec=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
class Sala extends Room{
  onCreate(o){this.maxClients=8;this.autoDispose=true;this.srv=o.srv===2?2:1;this.j=salas[this.srv];
    this.onMessage('estado',(c,m)=>{const p=this.j.get(c.sessionId);if(p&&m&&vec(m.p,3)&&vec(m.q,4))Object.assign(p,{p:m.p,q:m.q,nave:texto(m.nave,12),pie:!!m.pie,s:!!m.s})});
    this.onMessage('chat',(c,t)=>{const p=this.j.get(c.sessionId),msg=texto(t,160);if(!p||!msg||Date.now()-p.ultimo<700)return;p.ultimo=Date.now();this.broadcast('chat',{de:p.nombre,msg})});
    const J=id=>this.j.get(id),cli=id=>this.clients.find(c=>c.sessionId===id),grupo=g=>[...this.j.values()].filter(p=>p.g===g);
    const dice=(id,msg)=>{const c=cli(id);c&&c.send('chat',{de:'',msg})};
    this.sacar=p=>{const g=p.g;if(!g)return;p.g=null;p.en=null;this.j.forEach(x=>{if(x.en===p.id)x.en=null});const r=grupo(g);r.forEach(x=>dice(x.id,p.nombre+' salió del grupo'));if(r.length<2)r.forEach(x=>x.g=null)};
    this.onMessage('invitar',(c,id)=>{const yo=J(c.sessionId),el=J(id);if(!yo||!el||yo===el)return;
      if(el.g)return dice(yo.id,el.nombre+' ya está en un grupo');if(yo.g&&grupo(yo.g).length>=3)return dice(yo.id,'El grupo está lleno (3)');
      el.inv=yo.id;cli(id).send('invitacion',yo.nombre);dice(yo.id,'Invitaste a '+el.nombre)});
    this.onMessage('responder',(c,ok)=>{const yo=J(c.sessionId);if(!yo)return;const de=J(yo.inv);yo.inv=null;if(!de||!ok||yo.g)return;
      if(!de.g)de.g=de.id+Date.now();if(grupo(de.g).length>=3)return dice(yo.id,'El grupo está lleno (3)');yo.g=de.g;grupo(de.g).forEach(x=>dice(x.id,yo.nombre+' se unió al grupo'))});
    this.onMessage('abordar',(c,id)=>{const yo=J(c.sessionId),el=J(id);if(!yo||!el||yo===el||!yo.g||yo.g!==el.g)return dice(c.sessionId,'Solo puedes subir a naves de tu grupo');
      if(el.pie||el.en||!yo.p||!el.p||Math.hypot(...el.p.map((v,i)=>v-yo.p[i]))>150)return dice(yo.id,'Acércate a menos de 150 m de su nave');
      if([...this.j.values()].some(x=>x.en===id||x.en===yo.id))return dice(yo.id,'No hay puesto libre');yo.en=id;dice(id,yo.nombre+' es tu artillero')});
    this.onMessage('bajar',c=>{const p=J(c.sessionId);if(p)p.en=null});
    this.onMessage('disparo',(c,m)=>{const p=J(c.sessionId);if(!p||!p.en||!m||!vec(m.o,3)||!vec(m.d,3)||Date.now()-(p.tiro||0)<180)return;p.tiro=Date.now();this.broadcast('disparo',{o:m.o,d:m.d})});
    this.onMessage('salir',c=>{const p=J(c.sessionId);p&&this.sacar(p)});
    this.onMessage('chatg',(c,t)=>{const p=J(c.sessionId),msg=texto(t,160);if(!p||!p.g||!msg||Date.now()-p.ultimo<700)return;p.ultimo=Date.now();grupo(p.g).forEach(x=>{const k=cli(x.id);k&&k.send('chat',{de:p.nombre,msg,g:1})})});
    /* enemigos compartidos: el servidor los crea, mueve, hace disparar y lleva su vida */
    const drones=new Map(),ruinas=new Map();let num=0,espera=40;
    const resta=(a,b)=>a.map((v,i)=>v-b[i]),largo=a=>Math.hypot(...a),uno=a=>{const l=largo(a)||1;return a.map(v=>v/l)};
    const nuevo=(id,p)=>drones.set(id,{id,p,f:[0,0,1],hp:2,t:2+Math.random()*2,fase:Math.random()*6,solo:0});
    this.onMessage('golpe',(c,m)=>{const d=m&&drones.get(m.id);if(!d||!this.j.has(c.sessionId)||!(m.d>0))return;d.hp-=Math.min(m.d,3);if(d.hp<=0){drones.delete(d.id);this.broadcast('muerto',{id:d.id,por:c.sessionId})}});
    this.onMessage('guardias',(c,m)=>{if(!this.j.has(c.sessionId)||!m||!vec(m.p,3))return;const k=texto(m.k,60),n=Math.min(3,m.n|0);if(Date.now()<(ruinas.get(k)||0)||drones.size>30)return;ruinas.set(k,Date.now()+60000);
      for(let i=0;i<n;i++){const a=i*6.283/n;nuevo(k+'#'+i,[m.p[0]+Math.cos(a)*180,m.p[1]+60,m.p[2]+Math.sin(a)*180])}});
    const enemigos=dt=>{const vivos=[...this.j.values()].filter(p=>p.p),libres=vivos.filter(p=>!p.s);
      if(libres.length&&(espera-=dt)<=0){espera=35+Math.random()*30;const o=libres[Math.random()*libres.length|0];
        if([...drones.values()].filter(d=>largo(resta(d.p,o.p))<2200).length<3){const a=Math.random()*6.283;for(let i=Math.random()<.3?2:1;i--;)nuevo('d'+ ++num,[o.p[0]+Math.cos(a)*800+i*30,o.p[1]+(Math.random()-.5)*200,o.p[2]+Math.sin(a)*800])}}
      for(const d of drones.values()){let o=null,m=2200;for(const p of vivos){const x=largo(resta(p.p,d.p));if(x<m&&(!p.s||!o)){o=p;m=x}}
        if(!o){if((d.solo+=dt)>8)drones.delete(d.id);continue}d.solo=0;
        let meta=o.p;if(o.s)meta=d.p.map((v,i)=>2*v-o.p[i]);else if(m<120){const a=Date.now()/900+d.fase;meta=[o.p[0]+Math.cos(a)*220,o.p[1]+Math.sin(a*.7)*220,o.p[2]+Math.sin(a)*220]}
        const dir=uno(resta(meta,d.p));d.f=uno(d.f.map((v,i)=>v+(dir[i]-v)*Math.min(1,dt*1.8)));d.p=d.p.map((v,i)=>v+d.f[i]*(m>400?95:55)*dt);
        if(!o.s&&(d.t-=dt)<=0&&m<450){d.t=1.8+Math.random();const v=uno(resta(o.p,d.p)).map(x=>(x+(Math.random()-.5)*.06)*260);this.broadcast('dtiro',{o:d.p,v})}}
      this.broadcast('drones',[...drones.values()].map(({id,p,f,hp})=>({id,p,f,hp})))};
    this.setSimulationInterval(()=>{enemigos(.05);this.j.forEach(x=>{const h=x.en&&this.j.get(x.en);if(x.en&&(!h||h.pie||h.g!==x.g))x.en=null});this.broadcast('mundo',[...this.j.values()].map(({ultimo,inv,tiro,...p})=>p))},50);this.setPatchRate(null)}
  onJoin(c,o){let nombre=texto(o.nombre,16)||'Piloto';const usados=[...this.j.values()].map(p=>p.nombre);for(let i=2,b=nombre;usados.includes(nombre);i++)nombre=b+' '+i;
    this.j.set(c.sessionId,{id:c.sessionId,nombre,avatar:o.avatar==='clasico'?'clasico':'dino',ultimo:0});this.broadcast('chat',{de:'',msg:nombre+' entró'})}
  onLeave(c){const p=this.j.get(c.sessionId);if(p)this.sacar(p);this.j.delete(c.sessionId);if(p)this.broadcast('chat',{de:'',msg:p.nombre+' salió'})}
}
const app=express();app.use(cors());app.get('/estado',(q,r)=>r.json({1:salas[1].size,2:salas[2].size,max:8,v:4}));
const server=http.createServer(app),juego=new Server({transport:new WebSocketTransport({server})});
juego.define('sala',Sala).filterBy(['srv']);
juego.listen(Number(process.env.PORT)||2567).then(()=>console.log('Servidor listo'));
