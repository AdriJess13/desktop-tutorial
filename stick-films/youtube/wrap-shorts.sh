#!/bin/bash
# usage: wrap.sh slug...  — intro (cover) + Short + like end card → youtube/shorts/<slug>_short.mp4 ; cover → youtube/portadas/<slug>.jpg
B=/home/user/desktop-tutorial/stick-films; E=$B/escalera-educacion/escalera-educacion-film; T=/tmp/claude-0/-home-user/717b4296-0628-519f-9d01-b7fc74877e96/scratchpad/wrap
mkdir -p $T $B/youtube/shorts/raw $B/youtube/portadas
cd $E
[ -f $T/end.mp4 ] || npx remotion render src/projects/short-wrap/entry.tsx short-wrap-END $T/end.mp4 --log=error
for S in "$@"; do
  RAW=$B/youtube/shorts/raw/${S}_short.mp4
  [ -f $RAW ] || cp $B/youtube/shorts/${S}_short.mp4 $RAW
  cp $B/youtube/miniatura-$S-clickbait.jpg public/projects/short-wrap/thumbs/$S.jpg
  HOOK=$(python3 -c "import json,sys;print(json.load(open('/tmp/claude-0/-home-user/717b4296-0628-519f-9d01-b7fc74877e96/scratchpad/hooks.json'))['$S'])")
  PROPS=$(python3 -c "import json,sys;print(json.dumps({'thumb':'$S','hook':sys.argv[1]},ensure_ascii=False))" "$HOOK")
  npx remotion render src/projects/short-wrap/entry.tsx short-wrap-INTRO $T/intro-$S.mp4 --props="$PROPS" --log=error || { echo "FAIL intro $S"; continue; }
  ffmpeg -v error -y -i $T/intro-$S.mp4 -frames:v 1 -q:v 2 $B/youtube/portadas/$S.jpg
  ffmpeg -v error -y -i $T/intro-$S.mp4 -i $RAW -i $T/end.mp4 -filter_complex \
"[0:v]fps=30,setsar=1,format=yuv420p[v0];[1:v]fps=30,setsar=1,format=yuv420p[v1];[2:v]fps=30,setsar=1,format=yuv420p[v2];\
[0:a]aformat=sample_rates=48000:channel_layouts=stereo[a0];[1:a]aformat=sample_rates=48000:channel_layouts=stereo[a1];[2:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=1.6[a2];\
[v0][a0][v1][a1][v2][a2]concat=n=3:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -preset medium -crf 20 -c:a aac -b:a 192k -movflags +faststart $B/youtube/shorts/${S}_short.mp4 \
  && echo "ok $S $(ffprobe -v error -show_entries format=duration -of csv=p=0 $B/youtube/shorts/${S}_short.mp4)"
done
