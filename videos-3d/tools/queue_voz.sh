#!/bin/sh
# render the four long voiced films two at a time, each followed by its "¿Sabías que...?" opening
cd "$(dirname "$0")/.."
export PIPER_VOICE="$1"
one() {   # style samples w h out "spoken question" "title line"; a film whose opening version exists is skipped
  [ -f "out/mp4/$5-sabias.mp4" ] && return 0
  node tools/render_mp4.js "$1" "$2" "out/mp4/$5-voz.mp4" "$3" "$4" >> "out/mp4/$5-voz.log" 2>&1 &&
  python3 tools/intro.py "out/mp4/$5-voz.mp4" "out/mp4/$5-sabias.mp4" "$6" "$7" >> "out/mp4/$5-voz.log" 2>&1
}
one diorama-calambre-voz 4 1080 1920 calambre-coche "¿Sabías que el calambre del coche es culpa de tu ropa?" "el calambre del coche es culpa de tu ropa?" &
one voxel-cafe-voz 8 720 1280 anillo-cafe "¿Sabías que el café seco deja un anillo por una corriente invisible?" "el café seco deja un anillo por una corriente invisible?"
wait
one clay-tostada-voz 6 1080 1920 la-tostada "¿Sabías que la tostada cae boca abajo por la altura de la mesa?" "la tostada cae boca abajo por la altura de la mesa?" &
one stage-puerta-voz 4 720 1280 efecto-puerta "¿Sabías que cruzar una puerta te hace olvidar a qué ibas?" "cruzar una puerta te hace olvidar a qué ibas?"
wait
echo ALLDONE > out/mp4/queue_voz.done
