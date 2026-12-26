# WATEFOCK: armas reparadas (v2)

Base: versión 23, md5 `d29a4e923f17d655f703f4d071d1708a`. No cambia funciones, mecánicas, físicas ni poderes: solo dos líneas de datos.

## Para integrar
| Archivo | Reemplaza en las fuentes | Línea en `index.html` | md5 |
| --- | --- | --- | --- |
| `ARM3_v2.js` (E-6, S-30, L-1) | `juego/armas3.js` | `const ARM3=` | `ae68c154b51cf5fec8c6682b05eacaf1` |
| `P12_v2.js` (P-12) | `juego/p12.js` | `const P12=` | `dacb1be221557ae47dd57451f4b555c7` |

Son independientes: se puede integrar una sin la otra. Para volver atrás, se restaura la línea.

## Para probar
- `WATEFOCK_v23_armas_v2_index.html`: la 23 con E-6, S-30 y L-1. md5 `315ba9d7b8692cc25592fded69fa2036`
- `WATEFOCK_v23_cuatro_armas_v2_index.html`: la 23 con las cuatro. md5 `6d3a5c94ce0f708ef0bb346276416873`

## Fuentes y dependencias
| Archivos | Para qué | Necesitan |
| --- | --- | --- |
| `armas_v2.blend`, `pistola_v2.blend` | Editar en Blender 5.3 | Los PNG `*_v2_*.png`, en esta misma carpeta |
| `armas_v2.glb`, `pistola_v2.glb` | Modelos con texturas dentro | Lector de glTF con WebP (`EXT_texture_webp`) |
| `*_v2_color`, `_normal`, `_orm`, `_emit` (`.png`) | Texturas sueltas, para Unity | Nada. En `_orm`: rojo oclusión, verde rugosidad, azul metal |
| `hornear_v2.py`, `hornear_p12_v2.py` | Repetir el horneado | Blender 5.3 y la carpeta `fuente` |
| `empacar_v2.py`, `empacar_p12_v2.py` | Crear los `.js` y `.glb` | Python con numpy y Pillow |
| `fuente/armas.blend`, `fuente/pistola.blend` | Modelos originales, sin cambios | Nada |

El juego no necesita ninguna biblioteca nueva.
