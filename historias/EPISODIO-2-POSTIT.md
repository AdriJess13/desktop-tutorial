# Cosas de cada día #2 · Las notas adhesivas (Post-it)

Encargo para Claude Code en el ordenador. El guion y el plan de escenas ya están aprobados por la autora del canal.
**Ya hecho:** la voz (Alex, Kokoro) en `voz/postit_NN.wav` y `voz/postit.json` (43,57 s, con los tiempos de cada frase), y el guion en `guiones.json` → `postit`.
**Falta:** la escena, el storyboard, el sonido, el render y el vídeo final. Todo en castellano (textos, commits).

## Guion (ya grabado)
1. ¿Sabías que las notas adhesivas nacieron de un pegamento que salió mal?
2. En 1968, un químico de 3M intentaba crear un pegamento súper fuerte.
3. Pero le salió uno flojísimo: pegaba… y se despegaba sin dejar marca.
4. Durante años, nadie supo para qué servía.
5. Hasta que un compañero suyo, que cantaba en el coro de su iglesia, tuvo un problema:
6. los papelitos que marcaban las canciones se le caían del libro.
7. Les puso un poco de ese pegamento… y se quedaban en su sitio.
8. En 1980 empezaron a venderse en todo Estados Unidos.
9. Hoy están en casi todas las oficinas del mundo.
10. Síguenos para más cosas de cada día que no sabías.

Datos: Spencer Silver (3M, 1968) creó el adhesivo débil y reutilizable; Art Fry (1974) lo usó para los marcapáginas
del himnario del coro; venta en todo EE. UU. en 1980. No se nombra a nadie en la voz.

## Escenas (estilo juguete, igual que `estilo/burbujas.js`)
- **Gancho (frase 1):** un bloque de notas amarillas; una nota sale volando y se pega a la cámara. Insignia «COSAS DE CADA DÍA».
- **1968 (2–3):** laboratorio, químico de madera (muñeco de clavija como en burbujas), contador «1968», tubo de pegamento.
  Pega dos piezas y se despegan solas → marca ✗.
- **Años sin uso (4):** el tubo en una estantería cogiendo polvo; un calendario pasa hojas.
- **Coro (5–6):** dos muñecos cantando con un libro abierto; los marcapáginas de papel se caen al suelo.
- **Solución (7):** les pone pegamento, los papelitos se quedan pegados → marca ✓.
- **1980 (8):** contador «1980»; paquetes de notas saliendo de una fábrica.
- **Hoy (9):** oficina con un monitor y una nevera llenos de notas de colores.
- **Final (10):** la nota del principio vuelve a pegarse.
Colores con alfombras de color bajo cada escena (en burbujas, sin ellas se veía blanco y lavado).

## Cómo hacerlo
1. Copia la estructura de `estilo/burbujas.js` a `estilo/postit.js` (id `toy-postit`, marcador `/*@@VO_POSTIT@@*/`,
   tiempos de `VO.lines[i].speech`, subtítulos con `T.captions(VO)`, su propia partitura de sonido).
2. En `tools/build.mjs` añade `{ id: 'postit', title: 'Las notas adhesivas', file: 'estilo/postit.js', key: 'VO_POSTIT' }`,
   y en `tools/terminar.mjs` añade `postit: { page: 'postit.html', vo: 'voz/postit.json' }`.
3. `node tools/build.mjs postit` → `postit.html`. Storyboard: fotogramas con `PAGE=postit.html node tools/shots.mjs 16 <carpeta> t1 t2 …`;
   enséñaselos a la autora y espera su visto bueno.
4. Sonido: `PAGE=postit.html node tools/audio.mjs score.wav`, y mézclalo con `voz/postit-voz.wav` (la crea build.mjs):
   música a -11 dB con ducking bajo la voz y loudnorm de 2 pasadas a -14 LUFS → `render/postit-audio.flac`.
5. Imagen: `GPU=1 node tools/terminar.mjs postit` → `postit-short.mp4` (1080×1920).
6. Revisa un fotograma cada 3 s, haz commit y push en la rama `claude/lucid-maxwell-k4gox1`.

Título sugerido: «Las notas adhesivas nacieron de un pegamento que salió MAL 📝» · #sabiasque #curiosidades #cosasdecadadia #inventos #shorts
