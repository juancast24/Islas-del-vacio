const MANIFIESTO={
 "estacion": "assets/estaciones/megaestacion.glb",
 "estacion_col": "assets/estaciones/megaestacion.json",
 "CRAB": "assets/naves/crab.glb",
 "abejita": "assets/naves/abejita.glb",
 "PILOTO": "assets/pilotos/dino.glb",
 "PILOTO_VIEJO": "assets/pilotos/astronauta_clasico.glb",
 "juggernaut": "assets/naves/juggernaut.glb",
 "manta": "assets/naves/manta.glb",
 "tejon": "assets/naves/tejon.glb",
 "colibri": "assets/naves/colibri.glb",
 "mamut": "assets/naves/mamut.glb",
 "corsario": "assets/naves/corsario.glb",
 "casco_colibri": "assets/cascos/colibri.bin.gz",
 "casco_corsario": "assets/cascos/corsario.bin.gz",
 "casco_crab": "assets/cascos/crab.bin.gz",
 "casco_crucero": "assets/cascos/crucero.bin.gz",
 "casco_juggernaut": "assets/cascos/juggernaut.bin.gz",
 "casco_mamut": "assets/cascos/mamut.bin.gz",
 "casco_manta": "assets/cascos/manta.bin.gz",
 "casco_tejon": "assets/cascos/tejon.bin.gz"
};
const CODIGO=[
 "js/01_datos.js",
 "js/02_juego.js",
 "js/03_ayuda.js",
 "js/04_interfaz.js",
 "js/05_interfaz.js",
 "js/06_hiperespacio.js",
 "js/07_verdania.js",
 "js/08_fondo.js",
 "js/09_terreno.js",
 "js/10_vegetacion.js",
 "js/11_clima.js",
 "js/12_naves_efectos.js",
 "js/13_audio.js",
 "js/14_mira_minerales.js",
 "js/15_botones_vuelo.js",
 "js/16_celular.js",
 "js/17_hud.js",
 "js/18_lobby.js",
 "js/19_encendido.js",
 "js/20_radar_estaciones.js",
 "js/21_economia.js",
 "js/22_enemigos.js",
 "js/23_abismo.js",
 "js/24_bases.js",
 "js/25_ambiente.js",
 "js/26_parabrisas.js",
 "js/27_selectores.js",
 "js/28_torretas.js",
 "js/29_pausa_audio.js",
 "js/30_mirilla.js",
 "js/31_hangar.js",
 "js/32_cruceta.js",
 "js/33_mandos.js",
 "js/34_mapa.js",
 "js/35_trenes.js"
,"js/36_mapa3d.js","js/37_oceano.js","js/38_nova.js","js/39_destino.js","js/40_modulos.js",
 "js/vendor/colyseus.js",
 "js/41_multijugador.js",
 "js/42_copiloto.js","js/43_reanudar.js"
];
/* Carga los modelos en paralelo y después ejecuta el juego en orden. */
(async()=>{
 const aviso=document.createElement('div');aviso.style.cssText='position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#000;color:#8fe6ff;font:16px system-ui;z-index:999';document.body.append(aviso);
 window.ASSET={};const lista=Object.entries(MANIFIESTO);let listos=0;
 try{
  await Promise.all(lista.map(async([clave,ruta])=>{const r=await fetch(ruta);if(!r.ok)throw new Error(ruta+' ('+r.status+')');ASSET[clave]=new Uint8Array(await r.arrayBuffer());aviso.textContent='Cargando '+(++listos)+'/'+lista.length}));
  /* todos a la vez: se descargan en paralelo y se ejecutan en el orden de la lista */
  await Promise.all(CODIGO.map(src=>new Promise((ok,mal)=>{const s=document.createElement('script');s.src=src;s.async=false;s.onload=ok;s.onerror=()=>mal(new Error(src));document.body.append(s)})));
  aviso.remove();
 }catch(e){aviso.textContent='No se pudo cargar: '+e.message+(location.protocol==='file:'?'. Ábrelo desde GitHub Pages o con un servidor local.':'')}
})();
