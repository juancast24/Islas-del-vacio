# Islas del Vacío

## Publicar en GitHub Pages
1. Crea un repositorio y sube **el contenido** de esta carpeta (que `index.html` quede en la raíz).
2. Settings → Pages → Deploy from a branch → `main` / `(root)`.
3. Abre `https://TU_USUARIO.github.io/TU_REPOSITORIO/`.

## Probar en el computador
El juego separado no abre con doble clic. Usa un servidor local: `python -m http.server` y entra en http://localhost:8000
O genera un solo archivo: `python herramientas/unir.py`.

## Carpetas
| Carpeta | Contenido |
|---|---|
| `index.html` | Página e interfaz |
| `css/` | Estilos |
| `js/24_bases.js` | Bases construibles (entrega 9) |
| `js/25_ambiente.js` | Música del lobby y ambiente espacial (entrega 10) |
| `js/26` a `js/35` | Ajustes posteriores a la versión 103: parabrisas, torretas, mirilla, mandos y trenes |
| `js/` | Código, numerado en orden de carga (`cargador.js` define ese orden) |
| `assets/` | Lo que el juego carga: modelos base, cascos rediseñados, miniaturas |
| `modelos/` | Naves ensambladas y pilotos en GLB, para consulta y edición |
| `blender/` | Los mismos modelos en `.blend` |
| `herramientas/` | `unir.py` y `glb_a_blend.py` |

## Importante sobre los modelos
`modelos/` y `blender/` son **copias exportadas** de cómo se ven las naves en el juego. Editarlas no cambia el juego:
para eso hay que exportar a GLB, reemplazar el archivo en `assets/` y ajustar el código de montaje (escala, rediseño, tren y propulsores).
El Bote y el Crucero se construyen además por código en `js/`.

Three.js r128 se descarga de un CDN, así que hace falta internet.
