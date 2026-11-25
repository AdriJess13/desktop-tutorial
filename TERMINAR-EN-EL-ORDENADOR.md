# Terminar los vídeos en tu ordenador

Los dos vídeos ya están terminados. Esto solo hace falta para volver a renderizarlos (por ejemplo, con más calidad).

| Vídeo | Carpeta | Qué falta | Sale |
|---|---|---|---|
| Ventanas del avión (vertical, 39 s) | `ventanas` | nada: ya está hecho (8 muestras) | `ventanas/ventanas-short.mp4` |
| Plástico de burbujas (38 s) | `historias` | nada: ya está hecho | `historias/burbujas-short.mp4` |

## Lo más fácil
Abre Claude Code en tu ordenador dentro de la carpeta del repositorio, en la rama `claude/lucid-maxwell-k4gox1`, y dile:
**«Termina los vídeos siguiendo TERMINAR-EN-EL-ORDENADOR.md»**.

## A mano
1. `git pull` de la rama `claude/lucid-maxwell-k4gox1`. Necesitas Node 18+ y ffmpeg.
2. Una sola vez, en la raíz del repositorio: `npm i playwright` y `npx playwright install chromium`.
3. El avión, en la carpeta `ventanas`:
   ```
   GPU=1 node tools/terminar.mjs
   ```
4. Las burbujas, en la carpeta `historias`:
   ```
   GPU=1 node tools/terminar.mjs burbujas
   ```

En Windows PowerShell: `$env:GPU=1; node tools/terminar.mjs` (y `burbujas` al final para el segundo).
Se abre una ventana de Chromium: no la cierres.

- Si se corta, vuelve a ejecutarlo: sigue donde lo dejó.
- Si la tarjeta gráfica da problemas, quita `GPU=1`.
- Si Windows bloquea el Chromium de Playwright (`spawn UNKNOWN` o «Permission denied»), añade `CHANNEL=msedge`
  (PowerShell: `$env:CHANNEL='msedge'`).
- Calidad: por defecto renderiza con 8 muestras (burbujas con 6). Para el avión con la calidad máxima de la plantilla,
  borra la carpeta `ventanas/render/ventanas` y usa `SAMPLES=48` (con tarjeta gráfica tarda unos minutos más).
