# El viaje de Gotita: short de 35 s

Short vertical (1080 × 1920, 9:16) en estilo óleo pintado sobre el ciclo del agua para niños. Gotita, una gota del mar, sube como vapor, forma una nube, cae como lluvia en la montaña y vuelve al mar por el río.

| Archivo | Qué es |
|---|---|
| `gotita.html` | La animación completa con su sonido. Se ve en el navegador. |
| `render.mjs` | El script que convierte la animación en `gotita.mp4`. |
| `package.json` | La lista de lo que necesita el script (Playwright y ffmpeg). |

## Ver la animación

Haz doble clic en `gotita.html` para abrirlo en Chrome o Edge. Necesita conexión a internet, porque descarga three.js y la letra. Tiene botones para reproducir, mover la línea de tiempo, quitar el sonido y repetir en bucle.

## Crear el MP4 en tu ordenador

Los pasos 1 a 4 solo se hacen la primera vez.

1. **Instala Node.js.** Descarga la versión "LTS" de https://nodejs.org e instálala con las opciones por defecto.
2. **Descarga esta carpeta.** En GitHub, abre el repositorio `desktop-tutorial` y elige la rama `claude/fervent-pasteur-95adxv`. Pulsa **Code → Download ZIP**, descomprime el ZIP y entra en la carpeta `gotita-short`.
3. **Abre una terminal en esa carpeta.**
   - Windows: en el Explorador, haz clic derecho en la carpeta `gotita-short` y elige **Abrir en Terminal**.
   - Mac: haz clic derecho en la carpeta y elige **Servicios → Nuevo Terminal en la carpeta**.
4. **Instala lo necesario.** Escribe esto y pulsa Enter:
   ```
   npm install
   ```
   Descarga un navegador para el render y ffmpeg (unos 200 MB). Tarda un par de minutos.
5. **Haz una prueba rápida (opcional).** Escribe:
   ```
   npm run test-render
   ```
   Crea `prueba.mp4` con los 2 primeros segundos. Ábrelo para comprobar que se ve y se oye bien.
6. **Crea el vídeo completo.** Escribe:
   ```
   npm run render
   ```
   Al terminar aparece `gotita.mp4` en la carpeta.

Mientras trabaja, el script muestra cuántos fotogramas lleva y cuánto falta. El tiempo depende de tu tarjeta gráfica: con una normal, el short completo (1.050 fotogramas) suele tardar entre 10 y 40 minutos. Si se abre una ventana del navegador, déjala abierta hasta que termine.

El vídeo resultante es 1080 × 1920 a 30 fps, H.264, con el sonido normalizado a unos -15 LUFS. Está listo para subir a YouTube como Short.

## Si algo va mal

- **Pone "Aviso: sin tarjeta gráfica…" y va muy lento** (unos 50 s por fotograma): actualiza Google Chrome y vuelve a probar con `node render.mjs --headed`, que abre una ventana visible. Así la mayoría de los ordenadores usan la tarjeta gráfica.
- **Tarda demasiado:** `node render.mjs --samples=8` va al doble de rápido y el resultado sigue viéndose bien. Por defecto usa 16 muestras.
- **"La escena no terminó de cargar":** revisa la conexión a internet.
- **Otro nombre de archivo:** `node render.mjs --out=mi-video.mp4`.
