/* mirilla de cada nave armada */
(()=>{const svg=(c,d)=>`<svg viewBox="-32 -32 64 64" width="100%" height="100%" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round">${d}</svg>`,
 punto=c=>`<circle r="1.8" fill="${c}" stroke="none"/>`,
 M={colibri:[44,'#7dff9a','<path d="M-20 8L-10 0L-20 -8M20 8L10 0L20 -8"/>'],
  manta:[60,'#ffd23a','<circle r="18"/><path d="M-28 0H-18M18 0H28M0 18V28M-6 23H6"/>'],
  crab:[56,'#66e0ff','<path d="M-22 -12V-22H-12M12 -22H22V-12M22 12V22H12M-12 22H-22V12M-9 0H-4M4 0H9M0 -9V-4M0 4V9"/>'],
  juggernaut:[72,'#ff8a3a','<path d="M-20 -24H-28V24H-20M20 -24H28V24H20M-16 0H-6M6 0H16M0 6V16"/><rect x="-6" y="-6" width="12" height="12"/>'],
  corsario:[68,'#e8c069','<circle r="22"/><circle r="12" stroke-dasharray="4 5"/><path d="M0 -30L4 -22H-4ZM0 30L4 22H-4ZM-30 0L-22 -4V4ZM30 0L22 -4V4Z"/>'],
  crucero:[78,'#8fb8ff','<path d="M-13 -23H13L26 0L13 23H-13L-26 0Z" stroke-dasharray="18 8"/><path d="M-31 0H-16M16 0H31M0 -31V-12M0 12V31"/>']};
const d=document.createElement('div');d.style.cssText='position:fixed;pointer-events:none;z-index:3;display:none;filter:drop-shadow(0 0 2px #000)';document.body.append(d);let clave='';
(function paso(){requestAnimationFrame(paso);const m=M[nave],h=document.getElementById('hangar');
 if(!m||!T.armas||av.on||muerto||!ship.visible&&!window.__enCabina||h&&h.style.display==='flex'||document.getElementById('lobby')||!window.__puntoMira){d.style.display='none';return}
 const a=window.__puntoMira(),q=a.p.project(cam);if(q.z>1||Math.abs(q.x)>1||Math.abs(q.y)>1){d.style.display='none';return}
 const k=nave+a.hay;if(k!==clave){clave=k;const c=a.hay?'#ff4030':m[1];d.innerHTML=svg(c,m[2]+punto(c));d.style.width=d.style.height=m[0]+'px';d.style.margin=-m[0]/2+'px 0 0 '+-m[0]/2+'px'}
 d.style.display='block';d.style.left=(q.x+1)*innerWidth/2+'px';d.style.top=(1-q.y)*innerHeight/2+'px'})()})();
