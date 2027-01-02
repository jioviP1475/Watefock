# Hidrante, basurero y banco (2-ene-2027)

- `muebles.py`: modela en Blender la versión detallada y la ligera, y pasa el detalle de una a otra (usa `../ciudad_28/hornear.py`).
- `mobiliario.blend`: los modelos, para abrirlos en Blender.
- `empacar.py`: junta mallas y atlas en `mueble.js`, que va al final de `fuente/datos/ciudad.js` como `MUEB_T`.
- `mueble_c.webp` y `mueble_d.webp`: color, y relieve con sombra propia.
- `fotos/`: antes (base-v28) y después.

Son solo la parte que se ve: la caja de choque, la vida y la rotura siguen siendo las de antes. Al romperse vuelven a las piezas viejas.
Las copias que hace la cámara o el Sandbox conservan el aspecto anterior (código de `13`, de Mecánicas).
