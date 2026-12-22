#!/bin/bash
# contact sheet: [COMP=Ep02] sheet_frames.sh <bundle dir> <out.jpg> <frame> <frame> ...
B=$1; O=$2; shift 2; D=$(mktemp -d)
printf '%s\n' "$@" | xargs -P 3 -I{} sh -c 'npx remotion still '"$B"' '"${COMP:-Ep01}"' '"$D"'/$(printf %04d {}).png --frame={} --scale=0.4 --log=error || echo FAIL {}'
ffmpeg -v error -y -pattern_type glob -i "$D/*.png" -vf "tile=6x$(( ($# + 5) / 6 )):padding=8" -frames:v 1 -q:v 3 "$O"; rm -r "$D"
