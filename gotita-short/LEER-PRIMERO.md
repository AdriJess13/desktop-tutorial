# Gotita: shorts sobre el ciclo del agua

Dos shorts verticales (1080 × 1920, 9:16) en estilo óleo pintado para niños:

- **El sueño de Gotita** (`historia.html`, 41 s): Gotita sueña con ver la montaña. El sol la hace volar, en la nube hace amigas, cae con la lluvia junto a una flor sedienta que revive gracias a ella, y el río la lleva a casa. **Es la versión principal.**
- **El viaje de Gotita** (`gotita.html`, 35 s): la primera versión, más explicativa, con el mismo mundo.

| Archivo | Qué es |
|---|---|
| `historia.html` | El sueño de Gotita, con su sonido. Se ve en el navegador. |
| `gotita.html` | La primera versión, con su sonido. |
| `render.mjs` | El script que convierte la animación en MP4. |
| `historia/` | El código de la escena de la historia, por separado. |
| `voz/` | Donde van las frases de la narración (`guion.txt` tiene el texto). |
| `VOZ.md` | Cómo crear la voz (con la de tu ordenador o con VoiceStudio). |
| `voz-sistema.mjs` | Crea las frases con la voz en español de tu ordenador. |
| `package.json` | La lista de lo que necesita el script (Playwright y ffmpeg). |

## Ver la animación

Haz doble clic en `historia.html` (o `gotita.html`) para abrirlo en Chrome o Edge. Necesita conexión a internet, porque descarga three.js y la letra. Tiene botones para reproducir, mover la línea de tiempo, quitar el sonido y repetir en bucle.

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
   Crea `prueba.mp4` con los 2 primeros segundos de la historia. Ábrelo para comprobar que se ve y se oye bien.
6. **Crea el vídeo completo.** Escribe:
   ```
   npm run render
   ```
   Al terminar aparece `historia.mp4` en la carpeta. Para la primera versión, escribe `npm run render-primera` y obtendrás `gotita.mp4`.

Mientras trabaja, el script muestra cuántos fotogramas lleva y cuánto falta. El tiempo depende de tu tarjeta gráfica: con una normal, la historia completa (1.230 fotogramas) suele tardar entre 10 y 45 minutos. Si se abre una ventana del navegador, déjala abierta hasta que termine.

El vídeo resultante es 1080 × 1920 a 30 fps, H.264, con el sonido normalizado a unos -15 LUFS. Está listo para subir a YouTube como Short.

## Añadir la voz de la narradora

El vídeo funciona sin voz, pero puedes añadir una narración de cuento: la forma rápida es `npm run voz-sistema`, que usa la voz en español de tu ordenador. La de mejor calidad es generar las frases con VoiceStudio, gratis y también en tu ordenador. El render las mezcla solo. Los pasos están en **`VOZ.md`**.

## Si algo va mal

- **Pone "Aviso: sin tarjeta gráfica…" y va muy lento** (unos 50 s por fotograma): actualiza Google Chrome y vuelve a probar con `node render.mjs --page=historia.html --headed`, que abre una ventana visible. Así la mayoría de los ordenadores usan la tarjeta gráfica.
- **Tarda demasiado:** `node render.mjs --page=historia.html --samples=8` va al doble de rápido y el resultado sigue viéndose bien. Por defecto usa 16 muestras.
- **"La escena no terminó de cargar":** revisa la conexión a internet.
- **Otro nombre de archivo:** `node render.mjs --page=historia.html --out=mi-video.mp4`.
