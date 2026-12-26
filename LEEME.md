# WATEFOCK

Juego de VR para Meta Quest 3. Se juega en https://jioviP1475.github.io/Watefock/

| Rama | Contenido |
| --- | --- |
| `main` | Versión estable, probada. Nadie la modifica directamente |
| `mecanicas` | Físicas, armas funcionales, objetos, Sandbox, cámara y multijugador |
| `poderes` | Poderes, habilidades, efectos y sonido |
| `graficos` | Modelos, texturas, escenarios y universos |

- El código está en `fuente/`. Cada archivo tiene un solo dueño: `herramientas/areas.py`.
- `index.html` se genera con `herramientas/armar.py --publicar`. No se edita a mano y las ramas de área no lo suben.
- Para trabajar: `bash kit.sh carpeta rama`. Prepara las pruebas en un Quest 3 simulado.
- Las versiones estables tienen una marca: `estable-v23`, `estable-v24`…
- Si tienes trabajo empezado sobre el `index.html` completo: `python3 herramientas/dividir.py tu_archivo.html` lo pasa a `fuente/`.
