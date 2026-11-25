set -e
for d in la-montana dos-veces todavia; do
  mkdir -p ../../$d/out
  npx remotion render src/projects/$d/entry.tsx $d-FILM ../../$d/out/${d}_final.mp4 --scale=0.75 --codec=h264 --crf=18 --audio-bitrate=192k --log=error
  echo "done $d"
done
