# Comparador de fluidez

`python3 arte/fluidez_25/armar_comparador.py` crea `comparador.html` (15,6 MB): una sola página con siete versiones del juego y una medición automática. No forma parte del juego.

1. Ábrela en el navegador del Quest y elige una versión.
2. Entra en VR y quédate quieto 45 segundos. Te lleva sola a la calle, el edificio de ladrillo, la plaza y una azotea.
3. Al final aparece una tabla: cuadros por segundo y, entre paréntesis, los del peor 5 %.
4. Sal de VR, recarga y elige la siguiente. Las medidas se guardan en ese navegador.

| Versión | Qué aísla |
| --- | --- |
| 23 | La referencia que iba bien |
| 24 | La que iba lenta |
| 24 sin edificio | El costo de la muestra P7 |
| 24 armas de la 23 | El costo de las armas G1 a G6 |
| 25 | El sombreador dividido y los lotes, con la nitidez fija |
| 25 regulada | Lo mismo con la nitidez automática: así irá en el juego |
| 25 con muestra | La esquina nueva, con la nitidez fija. Compárala con la 25 en «Ladrillo» |

Durante la medición se apaga el recorte automático de `19_municion` para que todas dibujen lo mismo.
