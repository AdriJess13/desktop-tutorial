# Añadir la voz de la narradora

Hay dos formas de hacerlo:

- **Rápida: la voz de tu ordenador.** Ejecuta `npm run voz-sistema` y en unos segundos crea las 7 frases con la voz en español que ya trae tu sistema (`say` en Mac, la voz de Windows o `espeak` en Linux). Suena más plana que una voz con IA. Para ver las voces que tienes, usa `node voz-sistema.mjs --listar`, y para elegir una, `node voz-sistema.mjs --voz="Mónica"`. En Mac suenan mucho mejor las voces "mejoradas" o "premium": descárgalas en Ajustes del Sistema → Accesibilidad → Contenido leído → Voz del sistema → Gestionar voces.
- **Mejor: VoiceStudio.** Voces con IA mucho más naturales, gratis y también en tu ordenador. Los pasos están a continuación.

Con cualquiera de las dos, sigue después con los pasos 5 y 6.

## Con VoiceStudio

VoiceStudio crea voces con IA en tu propio ordenador: es gratis, no necesita cuenta y funciona en español. Con él generas las 7 frases de la narradora, y el render las coloca en su momento y baja la música mientras habla.

## 1. Instala VoiceStudio

Descárgalo de https://voicestudio.sh o de https://github.com/debpalash/VoiceStudio/releases/latest e instálalo. La primera vez que generes una voz, te pedirá permiso para descargar el modelo (varios GB) y aceptar su licencia. Revísala y acéptala tú.

## 2. Crea la voz de la narradora

En **Voice Design** (diseño de voz), elige estos rasgos:

- **female** (mujer)
- **middle-aged** (adulta)
- **moderate pitch** (tono medio)

Guárdala, por ejemplo, como "Narradora Gotita". Si te gusta más otra (más grave, más joven, un hombre…), cambia los rasgos. Usa siempre la misma voz para las 7 frases.

> VoiceStudio también puede clonar voces reales. Hazlo solo con tu propia voz o con la de alguien que te dé permiso.

## 3. Genera las 7 frases

Elige el idioma **español** y genera cada frase por separado. El texto está en `voz/guion.txt`:

1. Gotita vivía en el mar… y soñaba con ver la montaña.
2. Una tarde, el sol la calentó tanto… ¡que la hizo volar!
3. Allá arriba, en una nube, conoció a nuevas amigas.
4. Eran tantas, y pesaban tanto… ¡que empezó a llover!
5. Gotita cayó junto a una flor con mucha sed.
6. La flor bebió… ¡y despertó!
7. Y el río llevó a Gotita a casa, donde sus amigas la esperaban.

Escucha cada una y, si no te convence, genérala otra vez. Para que suene a cuento, la velocidad debe ser tranquila, pero sin pasarse: la frase 5 tiene que durar menos de 3,6 segundos.

## 4. Guárdalas en la carpeta `voz/`

Exporta cada frase como WAV con estos nombres, dentro de `gotita-short/voz/`:

`voz1.wav`, `voz2.wav`, `voz3.wav`, `voz4.wav`, `voz5.wav`, `voz6.wav`, `voz7.wav`

## 5. Escucha el resultado (1 minuto)

En la terminal, dentro de `gotita-short`, escribe:

```
npm run probar-voz
```

Esto crea `historia-audio.m4a` con la música, los efectos y la voz ya mezclados, sin esperar al vídeo. Si una frase dura más de lo que cabe, el script te avisa de cuál es.

También puedes abrir `historia.html` en el navegador: si los archivos están en `voz/`, la animación se reproduce con la voz.

## 6. Crea el vídeo

```
npm run render
```

`historia.mp4` sale con la narración incluida.
