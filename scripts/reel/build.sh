#!/bin/bash
# build.sh <framesdir> <audio.m4a> <out.mp4>
set -e
F=$1; A=$2; O=$3
DUR=(4.0 6.5 5.5 6.5 6.5 7.5 8.5 8.5 5.5)   # durata+0.5 (xfade 0.5)
DJ=$(IFS=,; echo "${DUR[*]}")
X=0.5
inputs=""; for i in 1 2 3 4 5 6 7 8 9; do inputs="$inputs -loop 1 -t ${DUR[$((i-1))]} -i $F/s$i.png"; done
filt=""; prev="[0:v]"; off=0
for i in 1 2 3 4 5 6 7 8; do
  off=$(python3 -c "print(round(sum([$DJ][:$i])-$i*$X,3))")
  filt="$filt${prev}[$i:v]xfade=transition=fade:duration=$X:offset=$off[v$i];"; prev="[v$i]"
done
TOT=$(python3 -c "print(round(sum([$DJ])-8*$X,3))")
filt="$filt${prev}format=yuv420p[vout];[9:a]atrim=0:$TOT,afade=t=out:st=$(python3 -c "print($TOT-2)"):d=2[aout]"
ffmpeg -y -loglevel error $inputs -i $A -filter_complex "$filt" -map "[vout]" -map "[aout]" -c:v libx264 -preset veryfast -crf 20 -r 30 -c:a aac -b:a 160k -movflags +faststart -shortest $O
