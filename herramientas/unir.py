"""Une el proyecto en un solo HTML (sirve para abrirlo con doble clic). Uso: python herramientas/unir.py"""
import re,json,base64,os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
leer=lambda p:open(p,encoding='utf-8').read()
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
cargador=leer('js/cargador.js')
man=json.loads(re.search(r'const MANIFIESTO=(\{.*?\});',cargador,re.S)[1])
codigo=json.loads(re.search(r'const CODIGO=(\[.*?\]);',cargador,re.S)[1])
def imagenes(t):return re.sub(r"assets/(?:miniaturas|imagenes)/[\w-]+\.jpg",lambda m:'data:image/jpeg;base64,'+b64(m[0]),t)
scripts_audio='data:audio/mpeg;base64,'+b64('assets/audio/musica_lobby.mp3')
activos='window.ASSET={};{const B=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));'+''.join(f'ASSET[{json.dumps(k)}]=B("{b64(v)}");' for k,v in man.items())+'}'
scripts=''.join(f'<script>{c}</script>\n' for c in [activos]+[imagenes(leer(f)).replace('assets/audio/musica_lobby.mp3',scripts_audio).replace('assets/audio/musica_ajustes.mp3','data:audio/mpeg;base64,'+b64('assets/audio/musica_ajustes.mp3')) for f in codigo])
html=leer('index.html')
html=re.sub(r'<link rel="stylesheet" href="(css/[^"]+)">',lambda m:'<style>'+leer(m[1])+'</style>',html)
html=html.replace('<script src="js/cargador.js"></script>\n',scripts)
os.makedirs('dist',exist_ok=True);open('dist/islas_del_vacio.html','w',encoding='utf-8').write(html)
print('Creado dist/islas_del_vacio.html')
