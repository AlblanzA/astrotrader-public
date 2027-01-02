#!/usr/bin/env bash
# Fabbrica dei reel-racconto (serie F): storie/<id>.<lingua>.json + parabole/<id>.js -> un MP4 verticale controllato.
# uso: fabbrica.sh <id> <lingua> <out.mp4>
# ambienti: ATP_PY_QWEN (python con qwen-tts), ATP_PY_CHATTERBOX (python con chatterbox-tts), ATP_PY (numpy scipy soundfile)
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; ID="$1"; LG="$2"; OUT="$3"
STORY="$HERE/storie/$ID.$LG.json"; W="${ATP_F_WORK:-/tmp/racconto}/$ID-$LG"; PRJ="$W/project"
PY="${ATP_PY:-python3}"; PYQ="${ATP_PY_QWEN:-python3}"; PYC="${ATP_PY_CHATTERBOX:-python3}"; HF="npx --yes hyperframes@0.10.81"
[ -f "$STORY" ] || { echo "manca il copione $STORY"; exit 2; }
[ -f "$HERE/parabole/$ID.js" ] || { echo "manca la parabola di $ID"; exit 2; }
mkdir -p "$W" "$PRJ/assets/fonts"; cp "$HERE"/progetto/*.json "$PRJ/"
cp "$HERE"/../../../ig/fonts/{Gloock-Regular,CrimsonPro-Regular,CrimsonPro-Italic,CrimsonText-Bold}.ttf "$PRJ/assets/fonts/"
[ -f "$W/npm/node_modules/gsap/dist/gsap.min.js" ] || npm install --silent --no-audit --no-fund --prefix "$W/npm" gsap@3.15.1
cp "$W/npm/node_modules/gsap/dist/gsap.min.js" "$PRJ/assets/gsap.min.js"
CATENA="$($PY -c "import json,sys;print(' '.join(json.load(open(sys.argv[1]))[sys.argv[2]]['catena']))" "$HERE/voci.json" "$LG")"; TIMBRO="$HERE/timbri/$LG.wav"
ora() { echo "== $(date -u +%T) $*"; }
catena() {
  case "$CATENA" in
    "recita timbro")           "$PYQ" "$HERE/recita.py" "$STORY" "$W"; "$PYC" "$HERE/timbro.py" "$TIMBRO" "$W" scene_raw scene ;;
    "recita timbro pronuncia") "$PYQ" "$HERE/recita.py" "$STORY" "$W"; ora "timbro della guida"; "$PYC" "$HERE/timbro.py" "$TIMBRO" "$W" scene_raw scene_guida; ora pronuncia; "$PYC" "$HERE/pronuncia.py" "$STORY" "$W" "$TIMBRO" ;;
    "pronuncia")               "$PYC" "$HERE/pronuncia.py" "$STORY" "$W" "$TIMBRO" ;;
    *) echo "catena sconosciuta: $CATENA"; exit 2 ;;
  esac
}
ora "voce ($CATENA)"
catena
ora montaggio
"$PY" "$HERE/voce.py" "$STORY" "$W"
# una scena letta male (parole mancanti o una coda inventata) si riconosce dalla trascrizione: si rilegge con un altro seme, al massimo due volte
for GIRO in 1 2; do
  DEB="$("$PY" "$HERE/controlla.py" --deboli "$W/timeline.json")"
  if [ -z "$DEB" ]; then break; fi
  ora "rilettura $GIRO delle scene: $DEB"
  for s in $DEB; do rm -f "$W/scene/$s.wav"; if [ "$CATENA" = "recita timbro" ]; then rm -f "$W/scene_raw/$s.wav"; fi; done
  ATP_GIRO=$GIRO catena
  "$PY" "$HERE/voce.py" "$STORY" "$W"
done
# appena oltre la durata massima: la voce si accelera di poco; se non basta ci si ferma qui, senza render
STR=0; "$PY" "$HERE/stringi.py" "$W" || STR=$?
if [ "$STR" = 3 ]; then "$PY" "$HERE/voce.py" "$STORY" "$W"; elif [ "$STR" != 0 ]; then exit 1; fi
"$PY" "$HERE/musica.py" "$STORY" "$W"
ffmpeg -v error -y -i "$W/mix_raw.wav" -af "loudnorm=I=-15:TP=-1.5:LRA=11" -ar 48000 "$W/mix.wav"
"$PY" "$HERE/costruisci.py" "$STORY" "$W" "$PRJ"
ora render
(cd "$PRJ" && $HF check && $HF render -o "$W/master.tmp.mp4" -q looks)
ffmpeg -v error -y -i "$W/master.tmp.mp4" -c:v libx264 -preset medium -crf 23 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart "$W/finale.tmp.mp4"
ora controlli
"$PY" "$HERE/controlla.py" "$W/finale.tmp.mp4" "$W/timeline.json"
mkdir -p "$(dirname "$OUT")"; mv "$W/finale.tmp.mp4" "$OUT"; rm -f "$W/master.tmp.mp4"; echo "ok $OUT"
