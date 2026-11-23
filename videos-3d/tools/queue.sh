#!/bin/sh
# render the remaining films two at a time, after the ones already running
cd "$(dirname "$0")/.."
while pgrep -f "render_mp4.js (inflated|voxel)" >/dev/null; do sleep 20; done
node tools/render_mp4.js diorama-calambre 4 out/mp4/calambre-coche.mp4 1080 1920 > out/mp4/diorama.log 2>&1 &
node tools/render_mp4.js clay-tostada 6 out/mp4/la-tostada.mp4 1080 1920 > out/mp4/clay.log 2>&1
wait
node tools/render_mp4.js stage-puerta 6 out/mp4/efecto-puerta.mp4 720 1280 > out/mp4/stage.log 2>&1 &
node tools/render_mp4.js painted-estornudo 2 out/mp4/estornudo-sol.mp4 720 1280 > out/mp4/painted.log 2>&1
wait
echo ALLDONE > out/mp4/queue.done
