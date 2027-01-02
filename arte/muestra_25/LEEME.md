# Esquina de muestra de la nueva dirección visual

Está separada del juego: nada de `fuente/` la usa. `python3 arte/muestra_25/armar_muestra.py` crea `muestra.html`, el juego completo (11,9 MB) con una sola esquina renovada, la del cruce entre x -16 a 31 y z -57 a -12.

| Archivo | Qué es |
| --- | --- |
| `hornear.py` | Modela y hornea los 13 materiales en Blender 5.3 |
| `interiores.py` | Dos tiendas y cuatro habitaciones, con luz de verdad |
| `empacar.py` | Une todo en `muestra_texturas.js` |
| `modelos/` | Los 13 modelos en alto detalle, `.blend` |
| `interiores/`, `horneado/` | Imágenes de los interiores y texturas finales |
| `muestra.js`, `luz2.glsl` | Material y luz nuevos |
| `fotos/` | Antes y después desde las mismas cámaras |

Los `.blend` de los interiores no se guardan aparte: los crea `interiores.py`. Las imágenes intermedias (`.exr`) tampoco se suben, porque pesan mucho y `hornear.py` las repite.

## Para llevarla al juego, si se aprueba
1. `muestra_texturas.js` pasa a `fuente/datos/` y se agrega a `herramientas/armar.py` (de Principal).
2. `luz2.glsl` reemplaza a `iluminar` en `01_motor_y_materiales`.
3. El material de `muestra.js` se extiende a los demás estilos de edificio y a los seis universos que faltan.
