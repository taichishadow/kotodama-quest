#!/usr/bin/env bash
# 重做片頭、宣傳短片和分享圖。需要 node 22+、python（numpy）、ffmpeg、Chrome，連網載入字型。
# 輸出：../media/intro.mp4、poster.jpg、og.jpg，以及 promo.mp4（不放進遊戲）
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p build ../media
printf '%s\n' ${*:-intro outro play0 play1 play2 play3 play4} | xargs -P 3 -I{} node capture.mjs {} build/{}.mp4
node capture.mjs og build/og 1
python audio.py
X="-c:v libx264 -preset slow -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart"
ffmpeg -v error -y -i build/intro.mp4 -i build/intro.wav -map 0:v -map 1:a -crf 23 $X ../media/intro.mp4
ffmpeg -v error -y -ss 28.45 -i build/intro.mp4 -frames:v 1 -update 1 -q:v 4 ../media/poster.jpg
ffmpeg -v error -y -i build/og/f01.jpg -frames:v 1 -update 1 -q:v 3 ../media/og.jpg
n=0; in=""; f=""; c=""
while read -r name a b; do
  in="$in -i build/$name.mp4"; f="$f[$n:v]trim=$a:$b,setpts=PTS-STARTPTS[v$n];"; c="$c[v$n]"; n=$((n+1))
done < cuts.txt
ffmpeg -v error -y $in -i build/promo.wav -filter_complex "$f${c}concat=n=$n:v=1[v]" -map "[v]" -map $n:a -crf 22 $X promo.mp4
