const http=require('http'),express=require('express'),cors=require('cors');
const {Server,Room}=require('colyseus'),{WebSocketTransport}=require('@colyseus/ws-transport');
const salas={1:new Map(),2:new Map()};
const texto=(s,n)=>String(s||'').replace(/[\u0000-\u001f]/g,'').trim().slice(0,n);
const vec=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
class Sala extends Room{
  onCreate(o){this.maxClients=8;this.autoDispose=true;this.srv=o.srv===2?2:1;this.j=salas[this.srv];
    this.onMessage('estado',(c,m)=>{const p=this.j.get(c.sessionId);if(p&&m&&vec(m.p,3)&&vec(m.q,4))Object.assign(p,{p:m.p,q:m.q,nave:texto(m.nave,12),pie:!!m.pie})});
    this.onMessage('chat',(c,t)=>{const p=this.j.get(c.sessionId),msg=texto(t,160);if(!p||!msg||Date.now()-p.ultimo<700)return;p.ultimo=Date.now();this.broadcast('chat',{de:p.nombre,msg})});
    this.setSimulationInterval(()=>this.broadcast('mundo',[...this.j.values()].map(({ultimo,...p})=>p)),100)}
  onJoin(c,o){let nombre=texto(o.nombre,16)||'Piloto';const usados=[...this.j.values()].map(p=>p.nombre);for(let i=2,b=nombre;usados.includes(nombre);i++)nombre=b+' '+i;
    this.j.set(c.sessionId,{id:c.sessionId,nombre,avatar:o.avatar==='clasico'?'clasico':'dino',ultimo:0});this.broadcast('chat',{de:'',msg:nombre+' entró'})}
  onLeave(c){const p=this.j.get(c.sessionId);this.j.delete(c.sessionId);if(p)this.broadcast('chat',{de:'',msg:p.nombre+' salió'})}
}
const app=express();app.use(cors());app.get('/estado',(q,r)=>r.json({1:salas[1].size,2:salas[2].size,max:8}));
const server=http.createServer(app),juego=new Server({transport:new WebSocketTransport({server})});
juego.define('sala',Sala).filterBy(['srv']);
juego.listen(Number(process.env.PORT)||2567).then(()=>console.log('Servidor listo'));
