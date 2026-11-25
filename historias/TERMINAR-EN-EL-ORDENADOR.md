# Terminar los Shorts en tu ordenador (LEGO, zapatillas y burbujas)

Ya está hecho: el audio de los dos vídeos (voz + música) y los primeros trozos de imagen
(LEGO 0–20 s, zapatillas 0–5 s) en `render/`. Falta renderizar el resto de la imagen.

## Lo más fácil
Abre Claude Code en tu ordenador dentro de la carpeta del repositorio (rama `claude/lucid-maxwell-k4gox1`)
y dile: **«Termina los Shorts siguiendo historias/TERMINAR-EN-EL-ORDENADOR.md»**.

## A mano
1. Instala Node 18+ y ffmpeg.
2. En la carpeta `historias`:
   ```
   npm i playwright
   npx playwright install chromium
   GPU=1 node tools/terminar.mjs   (o solo uno: node tools/terminar.mjs burbujas)
   ```
   (En Windows PowerShell: `$env:GPU=1; node tools/terminar.mjs`.) Se abre una ventana de Chromium: no la cierres.
3. Salen `lego-short.mp4` y `zapatillas-short.mp4` en `historias/`.

Si se corta, vuelve a ejecutarlo: sigue donde lo dejó. Si la tarjeta gráfica da problemas, quita `GPU=1`.

Si Windows bloquea el Chromium de Playwright (error `spawn UNKNOWN` o «Permission denied»),
usa el Edge instalado: `GPU=1 CHANNEL=msedge node tools/terminar.mjs`
(PowerShell: `$env:GPU=1; $env:CHANNEL='msedge'; node tools/terminar.mjs`).
