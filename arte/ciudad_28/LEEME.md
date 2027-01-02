# La dirección nueva en toda la ciudad

Neón Cero y Bosque Encantado usan estos materiales. Los otros seis universos conservan los suyos.

| Archivo | Qué es |
| --- | --- |
| `hornear.py` | Modela y hornea los 18 materiales y el ramillete de hojas. `python3 hornear.py [nombre ...]`, con Blender 5.3 como módulo `bpy` |
| `interiores.py` | Dos tiendas y cuatro habitaciones |
| `empacar.py` | `python3 empacar.py <carpeta de los .exr>` crea `ciudad_texturas.js` |
| `exr.py` | Lee las imágenes de Blender. La versión de `muestra_25` leía mal el relieve; aquí está corregida |
| `modelos/` | Los seis modelos nuevos. Los otros 13 están en `../muestra_25/modelos/` |
| `horneado/`, `fotos/` | Texturas finales; antes y después |

`ciudad_texturas.js` va al final de `fuente/datos/texturas.js`. El material (`FM`), los árboles (`geoArbol`, `matArbol`) y la luz (`LUZ2`) están en `01_motor_y_materiales`.

**Para sumar un universo:** agrega su luz en `LUZM` y su acabado en `FM`, junto a los de `es<.5` y `es>5.5`.

`../muestra_25/armar_muestra.py` y el comparador de `../fluidez_25/` solo funcionan hasta el commit `51e53b4`: la esquina ya es parte del juego.
