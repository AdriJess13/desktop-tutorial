#!/bin/sh
# re-voice the six long films with Kokoro (tools/tts.py): new voice track, the sound mixed again on the existing picture,
# and a new "¿Sabías que...?" opening. sh tools/queue_kokoro.sh <dir with kokoro-v1.0.onnx and voices-v1.0.bin> [voice]
cd "$(dirname "$0")/.."
export KOKORO_DIR="$1" KOKORO_VOICE="${2:-em_alex}"
one() {   # style mp4-name voz-name duration "question" starts...
  st=$1 mp=$2 vz=$3 d=$4 q=$5; shift 5
  python3 tools/revoz.py "$vz" "$d" "$@" &&
  mv "out/mp4/$mp-voz.mp4" "out/mp4/$mp-piper.mp4" &&
  VIDEO_FROM="out/mp4/$mp-piper.mp4" node tools/render_mp4.js "$st" 1 "out/mp4/$mp-voz.mp4" 270 480 &&
  python3 tools/intro.py "out/mp4/$mp-voz.mp4" "out/mp4/$mp-sabias.mp4" "¿Sabías que $q" "$q" &&
  rm "out/mp4/$mp-piper.mp4"
}
one inflated-dedos-voz dedos-arrugados dedos 35.5 "tus dedos no se arrugan por el agua?" 0.3 4.7 8.9 12.65 18.35 22.8 29.8
one painted-estornudo-voz estornudo-sol estornudo 33 "la luz del sol te puede hacer estornudar?" 0.4 5.6 8.9 12.2 13.6 16.8 23.5 27.6
one diorama-calambre-voz calambre-coche calambre 25.7 "el calambre del coche es culpa de tu ropa?" 0.35 4.6 9.83 14.54 17.73 22.95
one voxel-cafe-voz anillo-cafe cafe 23.28 "el café seco deja un anillo por una corriente invisible?" 0.35 4.36 8.47 13.74 20.46
one clay-tostada-voz la-tostada tostada 23.87 "la tostada cae boca abajo por la altura de la mesa?" 0.35 4.69 9.99 14.28 18.48
one stage-puerta-voz efecto-puerta puerta 25.2 "cruzar una puerta te hace olvidar a qué ibas?" 0.35 3.7 6.79 15.51 17.68 21.7
