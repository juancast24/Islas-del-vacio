const http=require('http'),express=require('express'),cors=require('cors');
const {Server,Room}=require('colyseus'),{WebSocketTransport}=require('@colyseus/ws-transport');
const salas={1:new Map(),2:new Map()};
const texto=(s,n)=>String(s||'').replace(/[\u0000-\u001f]/g,'').trim().slice(0,n);
const vec=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
class Sala extends Room{
  onCreate(o){this.maxClients=8;this.autoDispose=true;this.srv=o.srv===2?2:1;this.j=salas[this.srv];
    this.onMessage('estado',(c,m)=>{const p=this.j.get(c.sessionId);if(p&&m&&vec(m.p,3)&&vec(m.q,4))Object.assign(p,{p:m.p,q:m.q,nave:texto(m.nave,12),pie:!!m.pie})});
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
    this.setSimulationInterval(()=>{this.j.forEach(x=>{const h=x.en&&this.j.get(x.en);if(x.en&&(!h||h.pie||h.g!==x.g))x.en=null});this.broadcast('mundo',[...this.j.values()].map(({ultimo,inv,tiro,...p})=>p))},50);this.setPatchRate(null)}
  onJoin(c,o){let nombre=texto(o.nombre,16)||'Piloto';const usados=[...this.j.values()].map(p=>p.nombre);for(let i=2,b=nombre;usados.includes(nombre);i++)nombre=b+' '+i;
    this.j.set(c.sessionId,{id:c.sessionId,nombre,avatar:o.avatar==='clasico'?'clasico':'dino',ultimo:0});this.broadcast('chat',{de:'',msg:nombre+' entró'})}
  onLeave(c){const p=this.j.get(c.sessionId);if(p)this.sacar(p);this.j.delete(c.sessionId);if(p)this.broadcast('chat',{de:'',msg:p.nombre+' salió'})}
}
const app=express();app.use(cors());app.get('/estado',(q,r)=>r.json({1:salas[1].size,2:salas[2].size,max:8}));
const server=http.createServer(app),juego=new Server({transport:new WebSocketTransport({server})});
juego.define('sala',Sala).filterBy(['srv']);
juego.listen(Number(process.env.PORT)||2567).then(()=>console.log('Servidor listo'));
