# Guía visual de la interfaz

Vive en la constante `TEMA`, al final de `fuente/codigo/01_motor_y_materiales.js`. Los dos dibujos de esta carpeta salen de esa constante con `node dibujar_guia.js`, así que nunca se desfasan.

## Medidas
Todo se da en milímetros del panel, no en puntos del lienzo. `k` son los puntos por milímetro: `k=TEMA.px(1, ancho_en_metros, ancho_en_puntos)`.

| Letra | Alto | Uso |
| --- | --- | --- |
| `cifra` | 64 mm | Balas, tiempo, puntos |
| `titulo` | 46 mm | Uno por panel |
| `boton` | 32 mm | Botones y nombres |
| `cuerpo` | 27 mm | Explicaciones de una o dos frases |
| `nota` | 22 mm | Lo más pequeño que se permite |

22 mm a 1,5 m ocupan 0,84 grados; las mayúsculas, unos 0,6. En el Quest 3 son unos 15 puntos de alto. Para otra distancia, multiplica por distancia / 1,5.

## Estados
Cada uno cambia el color y también la forma, para que se entienda sin distinguir colores.

| Estado | Qué cambia |
| --- | --- |
| `normal` | Placa gris y borde fino |
| `senalado` | Borde claro y grueso, y crece un 6 % |
| `elegido` | Relleno ámbar con texto oscuro y palomita; en placas bajas, una raya |
| `agotado` | Borde a trazos, texto apagado e icono tachado |

Contraste medido: texto normal 12,8 a 1, texto suave 7,7, elegido 10,1, agotado 5,5.

## Reglas
1. El ámbar es solo para lo elegido y para títulos. Nunca para adornar.
2. Lo que se toca con la mano mide 70 mm por lado como mínimo.
3. Cada panel lleva un título, y como máximo 12 casillas a la vez, 4 por fila.
4. Una explicación ocupa dos renglones como máximo, de unas 46 letras.
5. La barra de lo que queda se pone roja y a tramos por debajo del 25 %.
6. Ningún panel sigue la mirada ni tapa el centro de la vista.

## Cómo se usa
```js
const k=TEMA.px(1,.9,1100);              // panel de 0,9 m dibujado en 1100 puntos
TEMA.panel(g,0,0,1100,700,k);
const e=TEMA.placa(g,40,60,300,340,k,'senalado');
TEMA.dibujarIcono(g,'arma',190,150,90,k,e.icono);
TEMA.fuente(g,'boton',k);g.fillStyle=e.texto;g.fillText('Pistola',90,280);
TEMA.barra(g,80,340,220,k,9/12,'senalado');
```
