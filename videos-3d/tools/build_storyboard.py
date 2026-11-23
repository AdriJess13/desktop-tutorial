"""Builds the storyboard page (one self-contained HTML file with the stills embedded)."""
import base64
import html
import os

HERE = os.path.dirname(os.path.abspath(__file__))
JPG = os.path.join(HERE, '..', 'out', 'storyboard', 'jpg')
OUT = os.path.join(HERE, '..', 'out', 'storyboard', 'storyboard.html')

FILMS = [
    {
        'key': 'diorama', 'style': 'Tiny Diorama', 'title': 'El calambre del coche', 'len': '12 s',
        'pitch': 'Una tarde de invierno sobre una losa de tierra flotante. La protagonista es la persona del abrigo rojo y el coche solo está aparcado. Se carga al rozar el asiento, el aire seco no deja escapar la carga, al tocar la puerta salta la chispa y al final aplica el truco de la llave.',
        'beats': [
            ('t1.20', '0,0 – 2,5 s', '¿Por qué te da calambre el coche?',
             'El coche azul está aparcado con la puerta abierta. La persona del abrigo rojo, sentada en el borde del asiento, se remueve y roza la tapicería. Empiezan a aparecer bolitas amarillas brillantes (la carga). Los carteles están en gris.',
             'Vista alta en tres cuartos con teleobjetivo, cerca de la puerta; sube despacio. La franja nítida está en la persona.',
             'Ambiente frío y silencioso, roce de tela, un tic que sube de tono por cada bolita, pad musical suave.'),
            ('t3.20', '2,5 – 4,9 s', 'Al rozar el asiento y la ropa, tu cuerpo se carga',
             'Sale deslizándose por el asiento y se pone de pie en la nieve, rodeada de 12 bolitas. El cartel 1 «ROCE» gira a rojo.',
             'Sigue subiendo despacio; la losa gira.',
             'Deslizamiento, pasos en la nieve, giro del cartel con «ding» (Do).'),
            ('t6.00', '4,9 – 6,9 s', 'El aire seco del invierno no deja escapar la carga',
             'Echa vaho por el frío. Dos bolitas intentan escaparse y vuelven a ella. El cartel 2 «AIRE SECO» gira. Empieza a anochecer.',
             'La cámara se desliza a la izquierda para mostrar la colina con el cartel 2.',
             'Tres soplos de vaho, dos «boing» suaves, «ding» (Mi).'),
            ('t7.55', '6,9 – 8,7 s', 'Tocas el metal… ¡y se descarga de golpe!',
             'Acerca la mano desnuda a la manilla: todas las bolitas saltan por una chispa en zigzag con destello y da un brinco del susto. El cartel 3 «¡ZAS!» gira.',
             'Se desplaza a la derecha, hacia la puerta; foco en la manilla.',
             'Subida corta, un instante de silencio, chasquido eléctrico seco y el salto.'),
            ('t9.30', '8,7 – 10,0 s', 'Truco: toca el metal primero con la llave',
             'Vuelve a cargarse (6 bolitas). Saca una llave dorada y la enseña en alto. Después la acerca a la puerta.',
             'Ligero acercamiento a la persona.',
             'Tintineo de llaves y clic.'),
            ('t11.60', '10,0 – 12,0 s', 'Truco: toca el metal primero con la llave',
             'La chispa salta, pequeña, desde la punta de la llave y no desde el dedo. Da un saltito contento. Se encienden la farola y las ventanas. Plano final quieto.',
             'Termina el acercamiento; el objetivo se cierra un poco para que se vea más nítido.',
             'Un «tic» pequeño de la chispa, campanita de acierto, clic de la farola y dos notas de las ventanas.'),
        ],
    },
    {
        'key': 'inflated', 'style': 'Inflated', 'title': 'Dedos arrugados', 'len': '11 s',
        'pitch': 'Una mano hinchable de vinilo brillante, en un estudio azul cobalto. El aire es la animación: el dedo mete la punta en una piscina hinchable, el nervio manda la orden (flechas-globo amarillas), sale, se pone de pie y la punta suelta aire. Con menos volumen bajo la misma piel, la yema se arruga en surcos. Al final aprieta una pelota mojada y la sujeta.',
        'beats': [
            ('t1.00', '0,0 – 2,3 s', 'EN EL AGUA',
             'La mano entra desde arriba a la izquierda y mete la punta del índice en la piscina; cae con un pequeño rebote y sale una onda en el agua.',
             'Grúa alta con teleobjetivo, mirando hacia abajo a la piscina.',
             'Roce de vinilo, chapoteo, golpe blando y cuatro burbujas.'),
            ('t3.50', '2,3 – 4,7 s', 'EL NERVIO / CIERRA / LOS VASOS',
             'Tres flechas-globo amarillas se hinchan una tras otra en el nudillo y bajan por el dedo hasta la yema, donde estallan con un brillo.',
             'Baja un poco y se acerca.',
             'Zumbido eléctrico por flecha, una nota que baja con ella y un «pop» al llegar a la punta.'),
            ('t5.90', '4,7 – 6,1 s', 'MENOS / VOLUMEN: / SE ARRUGA',
             'La mano sale del agua goteando, se endereza con un muelle y gira para enseñar la yema a cámara.',
             'La grúa baja y se acerca para seguir a la mano.',
             'Golpe de aire, gotas y un crujido de vinilo al girar.'),
            ('t7.60', '6,1 – 8,0 s', 'MENOS / VOLUMEN: / SE ARRUGA',
             'Primer plano de la yema: en tres soplidos la punta suelta aire (salen flechas blancas a los lados) y la piel, con menos volumen debajo, se arruga en surcos cada vez más marcados.',
             'Plano casi a nivel, cerca de la yema.',
             'Tres siseos de aire, cada uno con un crujido de goma más grave.'),
            ('t10.20', '8,0 – 11,0 s', 'AGARRA / MEJOR / LO MOJADO',
             'Una pelota de playa mojada sale del agua de un salto; la mano gira hacia abajo y la aprieta con la yema arrugada: la pelota se aplasta un poco y deja de moverse. Plano final quieto.',
             'Vuelve a subir y se aleja para ver la mano, la pelota y la piscina.',
             '«Pop» de la pelota, chapoteo, golpe blando, chirrido de vinilo mojado y campanita final.'),
        ],
    },
    {
        'key': 'clay', 'style': 'Soft Clay', 'title': 'La tostada y la mesa', 'len': '11 s',
        'pitch': 'Todo de plastilina, animado como stop-motion a 15 poses por segundo. Desde una mesa normal la tostada solo da media vuelta y cae del lado de la mantequilla; desde una mesa de 3 m le da tiempo a dar la vuelta entera.',
        'beats': [
            ('t0.30', '0,0 – 1,1 s', '75 cm',
             'Primer plano de la tostada con su mantequilla sobre la mesa azul, junto a la taza y el plato. Las letras «75 cm» se aplastan contra el fondo una a una. La tostada empieza a deslizarse hacia el borde.',
             'Objetivo macro con poca profundidad de campo: se leen las huellas de la plastilina.',
             'Una palmada de plastilina por letra, roce suave sobre la mesa.'),
            ('t2.90', '1,1 – 3,6 s', 'media vuelta',
             'La tostada vuelca por el borde, da media vuelta en el aire y cae boca abajo: se aplasta, rebota y queda la mancha de mantequilla. Aparece «media vuelta».',
             'La cámara baja con la tostada y empieza a alejarse.',
             'Silbido de caída, golpe húmedo de mantequilla y un «bonk» de dos notas.'),
            ('t6.30', '3,6 – 6,9 s', '3 m',
             'Plano general. La segunda mesa (tapa verde) se construye pose a pose hasta los 3 m, con otra tostada encima. Aparece «3 m».',
             'Se aleja y sube hasta ver las dos mesas enteras.',
             'Nueve golpes blandos de plastilina que van subiendo.'),
            ('t8.30', '6,9 – 8,9 s', '—',
             'La segunda tostada llega al borde y cae desde 3 m: tarda el doble y gira una vuelta completa.',
             'Baja siguiendo la caída.',
             'Silbido largo que sube.'),
            ('t10.90', '8,9 – 11,0 s', '¡vuelta entera!',
             'Cae boca arriba, al lado de la primera. Se pega «¡vuelta entera!» y termina con las dos tostadas juntas en el suelo: una boca abajo y otra boca arriba.',
             'Ligero acercamiento final a las dos tostadas.',
             'Golpe suave y seco, campanita de final.'),
        ],
    },
    {
        'key': 'stage', 'style': 'Spotlight Stage', 'title': 'El efecto puerta', 'len': '12 s',
        'pitch': 'Un teatrillo de cartón de noche: telón de terciopelo, tablas que brillan, focos con haz visible y un caballete con el cartel de cada escena. Un solo decorado partido por una puerta: el salón a la izquierda, con luz cálida, y la cocina a la derecha, con luz fría. Cruzar la puerta es el cambio de escena.',
        'beats': [
            ('t1.80', '0,0 – 4,0 s', '1 · EL SALÓN — VA A LA COCINA A POR UN VASO DE AGUA',
             'Ella está en el salón. Un pensamiento con un vaso de agua baja colgado de una varilla sobre su cabeza y se balancea. Luz ámbar.',
             'Desde una butaca del patio, algo a la izquierda, con teleobjetivo; todo nítido.',
             'Ambiente de sala, acorde suave, el pensamiento baja con un roce y un «toc» con campanita.'),
            ('t4.45', '4,0 – 4,8 s', '(cambio de cartel)',
             'Se desliza por su ranura y cruza la puerta. Justo en el umbral, el pensamiento sube de golpe y desaparece arriba: queda archivado. La luz pasa de ámbar a menta y el primer cartel empieza a retirarse.',
             'La cámara se desplaza despacio hacia la derecha.',
             'Ruedas del carril, golpe seco de focos al cambiar de color, silbido del pensamiento al subir, chasquido.'),
            ('t5.30', '4,8 – 6,5 s', '2 · LA PUERTA — EL CEREBRO CAMBIA DE ESCENA Y LO ARCHIVA',
             'Ya está en la cocina, sin pensamiento sobre la cabeza. Luz fría.',
             'Sigue el desplazamiento a la derecha.',
             'Papel del cartel al retirarse; el acorde cambia.'),
            ('t7.30', '6,5 – 8,0 s', '3 · LA COCINA — ¿A QUÉ VENÍA YO?',
             'Baja una interrogación roja. Ella se lleva la mano a la cabeza y mira a un lado y a otro. En la encimera, sin que se dé cuenta, hay un vaso de agua.',
             'Quieta, en el lado de la cocina.',
             'Dos notas de duda y pasos de cartón.'),
            ('t9.75', '8,0 – 10,0 s', '4 · DE VUELTA AL SALÓN — ¡EL VASO DE AGUA!',
             'Vuelve por la puerta hacia el salón. La interrogación sube y el vaso de agua vuelve a bajar. La luz recupera el tono cálido.',
             'Regresa hacia la izquierda.',
             'Ruedas, golpe de focos, campanita de acierto y destellos.'),
            ('t11.60', '10,0 – 12,0 s', '4 · DE VUELTA AL SALÓN — ¡EL VASO DE AGUA!',
             'Da un saltito: se ha acordado. Plano final quieto con el pensamiento otra vez sobre su cabeza.',
             'Sube y se acerca un poco.',
             'Salto y un «toc» al caer.'),
        ],
    },
    {
        'key': 'voxel', 'style': 'Voxel', 'title': 'El anillo de café', 'len': '9 s',
        'pitch': 'Una mesa de café hecha de cubitos, como una maqueta sobre su peana. Cae una gota de café, el borde se seca antes, una corriente diminuta lleva los posos hacia fuera y al secarse queda un anillo. Una palabra de cubos por fase en el frente de la mesa; todo llega cayendo, creciendo o saltando con un rebote, nada se desliza.',
        'beats': [
            ('t1.50', '0,0 – 3,0 s', 'GOTA',
             'La mesa y la taza se montan columna a columna desde el frente. Cae una gota gorda desde arriba; al tocar la mesa se aplasta en una cúpula de tres capas que crece desde el centro, con salpicaduras.',
             'Teleobjetivo desde unos 38° de altura, con desenfoque delante y detrás; arco lento.',
             'Traqueteo de cubitos al montarse, silbido de caída y un «plof» húmedo con burbujitas.'),
            ('t3.60', '3,0 – 4,7 s', 'SECA',
             'La palabra GOTA sale volando y entra SECA. Del borde suben cubitos de vapor y la capa de arriba se va secando cubo a cubo.',
             'Sigue el arco despacio.',
             'Barrido y clics de las letras, siseo suave y pequeños «pop».'),
            ('t5.60', '4,7 – 6,7 s', 'BORDE',
             'Cuatro flechas de cubos amarillos marcan el flujo hacia fuera y los posos oscuros van saltando, celda a celda, hasta el borde. La capa del medio se seca.',
             'Se aleja un poco.',
             'Una ristra de tics que suben de tono y cuatro notas ascendentes.'),
            ('t8.60', '6,7 – 9,0 s', 'ANILLO',
             'Se seca la última película desde el centro hacia fuera: queda una mancha clara y, en el borde, un anillo oscuro de posos. Plano final quieto.',
             'Termina el arco algo más arriba y más abierto.',
             'Siseo corto, acorde de acierto y campanita final.'),
        ],
    },
    {
        'key': 'painted', 'style': 'Painted', 'title': '¿Estornudas al ver el sol?', 'len': '12 s',
        'pitch': 'Un cuento ilustrado al óleo, en un solo plano continuo a la altura de una persona: alguien sale de su casa a una tarde dorada, mira el sol bajo y estornuda (el reflejo fótico del estornudo); los pájaros del tejado salen volando. Luego sale la familia y la niña también estornuda al mirar el sol: se hereda. El rótulo se pinta a pincel en una esquina del lienzo.',
        'beats': [
            ('t1.00', '0,0 – 2,6 s', 'Sales de casa...',
             'La persona del abrigo azul y el sombrero de paja sale por la puerta iluminada de la casa y echa a andar por el camino. En el tejado hay pájaros.',
             'Cámara a la altura de los ojos, mirando a la puerta; acompaña el paseo.',
             'Brisa, crujido de la puerta, pasos en la tierra, pájaros y acorde cálido de fondo.'),
            ('t3.60', '2,6 – 5,2 s', '...y miras al sol.',
             'Se para frente al sol bajo y levanta la cabeza; el sol brilla más.',
             'Gira por detrás del hombro hasta encuadrar el sol sobre las colinas.',
             'Trazo de pincel del rótulo y una nota luminosa que crece.'),
            ('t6.60', '5,2 – 8,5 s', '¡Achís! Es un reflejo.',
             'Toma aire en tres golpes (la cabeza va hacia atrás) y estornuda: sale una nube dorada, el sombrero salta y los pájaros del tejado salen volando.',
             'Se mueve hacia delante del personaje para verle la cara de tres cuartos.',
             'Tres inspiraciones que suben, el «¡achís!», aleteos y el sombrero que vuelve a caer.'),
            ('t11.00', '8,5 – 12,0 s', 'Y se hereda: 1 de cada 4.',
             'Salen de casa el padre y la niña; la niña mira el sol y también estornuda (una nube pequeña). Los tres quedan mirando la puesta. Plano final quieto.',
             'Se aleja y sube para ver la casa, la familia y el camino.',
             'Pasos, estornudo pequeño y acorde final que se resuelve.'),
        ],
    },
]

ASSUMPTIONS = [
    'Formato vertical 1080 × 1920 en lugar de 1920 × 1080, porque los vídeos son para TikTok, Reels y Shorts. El calambre, el efecto puerta y el estornudo duran 12 segundos; los dedos y la tostada, 11; el anillo de café, 9.',
    'Calambre: las 12 bolitas amarillas representan la carga y no son un número real. La explicación es la del guion: el roce con el asiento y la ropa carga el cuerpo, el aire seco no deja que se descargue, al tocar el metal se descarga de golpe y, si se toca primero con la llave, la chispa salta por la llave y no se nota en el dedo.',
    'Anillo de café: es el «efecto mancha de café» (Deegan y otros, Nature, 1997). El borde de la gota queda fijo y se evapora más deprisa, así que el líquido fluye hacia fuera para reponerlo y arrastra las partículas hasta el borde. En el vídeo la gota es enorme y los posos son cubos: es una maqueta, no la escala real.',
    'Estornudo al sol: es el reflejo fótico del estornudo. Lo tiene más o menos una de cada cuatro personas (las cifras de los estudios van del 18 % al 35 %) y se hereda. Mirar directamente al sol es malo para los ojos: en el vídeo el personaje mira hacia la luz del atardecer.',
    'Dedos: que el arrugado depende del nervio es un hecho conocido: un dedo con el nervio dañado no se arruga. Que sirva para agarrar mejor es una hipótesis con estudios a favor y en contra, por eso el vídeo lo cuenta con una comparación («¡como un neumático!») y no como un dato cerrado.',
    'Tostada: los datos son los del físico Robert Matthews (1995). Desde una mesa normal, de unos 75 cm, la tostada da más o menos media vuelta; para dar una vuelta entera la mesa tendría que medir unos 3 m. En pantalla las caídas duran 0,8 s y 1,6 s: van al doble de lento que en la realidad (0,39 s y 0,78 s), pero se mantiene la proporción de 1 a 2.',
    'Efecto puerta: el estudio es de Gabriel Radvansky (Universidad de Notre Dame, 2011). Cruzar una puerta funciona como un «límite de evento» y hace que se olvide más lo que se tenía en mente. El truco de volver al sitio donde se estaba viene de otros estudios sobre la memoria y el contexto; en el experimento de Radvansky volver a la habitación de origen no siempre ayudaba. Por eso el vídeo lo muestra como algo que suele pasar, sin citarlo como dato del estudio.',
    'Los fotogramas se generaron sin GPU, con 16 muestras (8 en el óleo). En el vídeo final la profundidad de campo y las sombras saldrán algo más suaves.',
]


def img(name):
    with open(os.path.join(JPG, name), 'rb') as f:
        return 'data:image/jpeg;base64,' + base64.b64encode(f.read()).decode()


def film_html(f):
    cards = []
    for i, (t, span, text, change, camera, sound) in enumerate(f['beats'], 1):
        cards.append(f'''
        <article class="beat">
          <figure><img src="{img(f["key"] + "_" + t + ".jpg")}" alt="Tiempo {i} de {html.escape(f["title"])}: {html.escape(change[:90])}" loading="lazy" width="540" height="960"></figure>
          <div class="meta">
            <div class="head"><span class="num">{i}</span><span class="tc">{span}</span></div>
            <p class="onscreen">{html.escape(text)}</p>
            <dl>
              <dt>Qué cambia</dt><dd>{html.escape(change)}</dd>
              <dt>Cámara</dt><dd>{html.escape(camera)}</dd>
              <dt>Sonido</dt><dd>{html.escape(sound)}</dd>
            </dl>
          </div>
        </article>''')
    return f'''
    <section class="film {f["key"]}" id="{f["key"]}">
      <header class="film-head">
        <span class="chip">{f["style"]}</span>
        <h2>{html.escape(f["title"])}</h2>
        <span class="len">{f["len"]} · 9:16</span>
        <p class="pitch">{html.escape(f["pitch"])}</p>
      </header>
      <div class="strip">{"".join(cards)}</div>
    </section>'''


PAGE = '''<title>Storyboard de curiosidades 3D</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@500&family=IBM+Plex+Sans:wght@400;500;600&family=Fredoka:wght@600&display=swap">
<style>
/* Layout: a production sheet. One band per film, its beats as a scrolling strip of 9:16 frames with notes underneath. */
:root {
  --bg: #eef0f3; --sheet: #ffffff; --ink: #1d222b; --muted: #5d6675; --rule: #d6dbe3;
  --dio: #e9573f; --pen: #cf472b; --clay: #e98a3c; --chip-ink: #ffffff;
  --display: "Fredoka", "IBM Plex Sans", system-ui, sans-serif;
  --body: "IBM Plex Sans", system-ui, -apple-system, "Segoe UI", sans-serif;
  --mono: "IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, monospace;
}
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { --bg: #14171c; --sheet: #1c2027; --ink: #e8ebf0; --muted: #9aa3b2; --rule: #2e343e; color-scheme: dark } }
:root[data-theme="dark"] { --bg: #14171c; --sheet: #1c2027; --ink: #e8ebf0; --muted: #9aa3b2; --rule: #2e343e; color-scheme: dark }
body { background: var(--bg); color: var(--ink); font-family: var(--body); font-size: 15px; line-height: 1.5;
  padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); padding-block: 28px 56px; }
.wrap { max-width: 1320px; margin: 0 auto; display: grid; gap: 28px; }
.intro { display: grid; gap: 8px; max-width: 70ch; }
.intro h1 { font-family: var(--display); font-weight: 600; font-size: clamp(28px, 4vw, 40px); line-height: 1.1; margin: 0; text-wrap: balance; }
.intro p { margin: 0; color: var(--muted); }
.jump { display: flex; flex-wrap: wrap; gap: 8px; }
.jump a { font-size: 13px; font-weight: 600; text-decoration: none; color: var(--ink); border: 1px solid var(--rule); border-radius: 999px; padding: 4px 12px; background: var(--sheet); }
.jump a:focus-visible, .strip:focus-visible { outline: 2px solid var(--ink); outline-offset: 2px; }
.film { background: var(--sheet); border-radius: 14px; padding: 20px; display: grid; gap: 16px; border: 1px solid var(--rule); }
.film-head { display: grid; grid-template-columns: auto 1fr auto; align-items: baseline; gap: 6px 12px; }
.film-head h2 { font-family: var(--display); font-weight: 600; font-size: 24px; margin: 0; }
.chip { font-size: 12px; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; color: var(--chip-ink); border-radius: 6px; padding: 2px 8px; }
.diorama .chip { background: var(--dio); } .claydedos .chip { background: #2b7a86; } .stage .chip { background: #8f1d15; } .pencil .chip { background: var(--pen); } .clay .chip { background: var(--clay); }
.len { font-family: var(--mono); font-size: 13px; color: var(--muted); }
.pitch { grid-column: 1 / -1; margin: 0; color: var(--muted); max-width: 80ch; }
.strip { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(220px, 1fr); gap: 14px; overflow-x: auto; padding-bottom: 6px; scroll-snap-type: x mandatory; }
.beat { display: grid; grid-template-rows: auto 1fr; gap: 10px; scroll-snap-align: start; min-width: 0; }
.beat figure { margin: 0; aspect-ratio: 9 / 16; border-radius: 10px; overflow: hidden; background: var(--rule); max-width: 100%; }
.beat img { width: 100%; height: 100%; object-fit: cover; display: block; }
.meta { display: grid; gap: 6px; align-content: start; min-width: 0; }
.head { display: flex; align-items: center; gap: 8px; }
.num { font-family: var(--mono); font-size: 13px; width: 24px; height: 24px; display: grid; place-items: center; border-radius: 50%; border: 1.5px solid var(--ink); }
.tc { font-family: var(--mono); font-size: 13px; color: var(--muted); font-variant-numeric: tabular-nums; }
.onscreen { margin: 0; font-weight: 600; font-size: 15px; }
dl { margin: 0; display: grid; gap: 2px; font-size: 13.5px; }
dt { font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); margin-top: 6px; }
dd { margin: 0; }
.notes { background: var(--sheet); border: 1px solid var(--rule); border-radius: 14px; padding: 20px; display: grid; gap: 10px; }
.notes h2 { font-family: var(--display); font-weight: 600; font-size: 22px; margin: 0; }
.notes ul { margin: 0; padding-left: 20px; display: grid; gap: 8px; max-width: 95ch; }
@media (max-width: 640px) { .strip { grid-auto-columns: 78%; } .film { padding: 14px; } .film-head { grid-template-columns: auto 1fr; } .len { grid-column: 1 / -1; } }
@media (prefers-reduced-motion: reduce) { .strip { scroll-behavior: auto; } }
</style>
<div class="wrap">
  <header class="intro">
    <h1>Storyboard: cuatro curiosidades en 3D</h1>
    <p>Un fotograma clave por tiempo, renderizado con la escena real de cada estilo. Desliza cada fila para ver los cinco tiempos. Cuando des el visto bueno, se anima y se exporta cada vídeo en MP4 vertical con sonido.</p>
    <nav class="jump" aria-label="Ir a un vídeo"><a href="#diorama">Calambre · Tiny Diorama</a><a href="#claydedos">Dedos · Soft Clay</a><a href="#clay">Tostada · Soft Clay</a><a href="#stage">Efecto puerta · Spotlight Stage</a></nav>
  </header>
  __FILMS__
  <section class="notes" aria-labelledby="supuestos">
    <h2 id="supuestos">Datos y supuestos</h2>
    <ul>__ASSUMPTIONS__</ul>
  </section>
</div>
'''

page = PAGE.replace('__FILMS__', ''.join(film_html(f) for f in FILMS)).replace('__ASSUMPTIONS__', ''.join(f'<li>{html.escape(a)}</li>' for a in ASSUMPTIONS))
with open(OUT, 'w') as fh:
    fh.write(page)
print(OUT, len(page) // 1024, 'KB')
