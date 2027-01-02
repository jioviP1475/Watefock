# Auto (2-ene-2027)

Modelado desde cero en `auto.js`, sin modelos de terceros: **no hay que dar crédito a nadie**.

- `auto.js`: copia de trabajo del generador de la malla (el que vale está en `fuente/codigo/14_autos.js`).
- `pintar_auto.py`: pinta los dos atlas (color con alfa = tipo de material, y relieve con sombra propia).
- `auto_c.webp` y `auto_d.webp`: los atlas; van dentro del juego como `AUTO_T`, en `fuente/datos/ciudad.js`.
- `aplicar.sh`: repinta los atlas y los mete en el juego.
- `fotos/`: antes (base-v28) y después.

Alfa del color: 1 pintura, 0,5 cristal, 0 plástico y goma. La pintura sale del color de cada auto, así que no hace falta un atlas por color.
Triángulos: 2516 de cerca, 517 a media distancia, 108 de lejos.
La versión anterior está en la rama `base-v28`, archivo `14_autos.js` (`mallaSec`).
