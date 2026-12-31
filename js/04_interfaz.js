if(!window.SIN3D){
(()=>{const b=document.createElement('button');b.textContent='Guardar';b.onclick=()=>{let ok=false;try{localStorage.removeItem(KEY);save();ok=!!localStorage.getItem(KEY)}catch(e){}say(ok?'Partida guardada.':'Este navegador no permite guardar la partida.')};
const t=document.getElementById('arriba');if(t)t.append(b);else{b.style.cssText='position:fixed;z-index:4;left:50%;top:8px';document.body.append(b)}})();
}
