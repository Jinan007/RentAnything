#!/bin/bash
# Assembles the plugin from this folder and milo-studio. usage: bash milo-plugin/build.sh <empty out dir>
set -euo pipefail
P=$(cd "$(dirname "$0")" && pwd); R=$(dirname "$P"); O=${1:?out dir}/milo-overthinks; K=$O/skills/milo-overthinks
[ -e "$O" ] && { echo "$O already exists"; exit 1; }
mkdir -p "$K/library" "$K/example" "$K/studio"; cp -r "$P/.claude-plugin" "$O/"; cp -r "$P/skill/." "$K/"
(cd "$R/milo-studio" && git ls-files -co --exclude-standard | grep -v '^design/' | tar cf - -T -) | tar xf - -C "$K/studio"
cp "$R/milo-studio/design/character-sheet.png" "$K/library/"; (cd "$R/milo-studio" && node tools/export_library.mjs "$K/library")
python3 - "$R/milo-studio/src/ep01/timing.json" > "$K/example/ep01_story.md" <<'PY'
import json, sys; d = json.load(open(sys.argv[1])); E = d['events']
what = dict(queue='The whole queue leans out, sighs and rolls its eyes', freeze='FREEZE. Brain rises from the hood', unfreeze='The world moves again', belt='The camera finds the candle, lit like treasure', eggs='Eggs go back', bread='Bread goes back', milk='Milk goes back', reach="Milo's hand moves towards the candle", freeze2='FREEZE. Brain leans in', unfreeze2='The world moves again', ding='Green light, APPROVED, Milo hugs the candle, confetti only he can see', tail='The opening shot again: BAG $0.10, then the video starts over')
rows = [(l['start'], '**%s:** %s' % (l['who'].capitalize(), ' '.join(w['t'] for w in l['words']))) for l in d['lines']] + [(t, what[k]) for k, t in E.items()] + [(0, "Milo's fake grin turns to panic behind a card reader: DECLINED")]
print('# Episode 1: Your card has been declined\n\n%.1f seconds, loops. Milo wants groceries. His card is declined in front of a queue. He puts back the food and keeps a candle called FINANCIAL STABILITY.\n\n| Second | What happens |\n|---|---|' % d['duration'])
for t, x in sorted(rows): print('| %.1f | %s |' % (t, x))
PY
ffmpeg -v error -y -i "$R/milo-studio/out/ep01-elevenlabs.mp4" -vf scale=540:-2 -crf 27 -preset slow -c:a aac -b:a 128k -movflags +faststart "$K/example/ep01_preview.mp4"
(cd "$O" && zip -qr "$1/milo-overthinks.plugin" .); du -sh "$O" "$1/milo-overthinks.plugin"; find "$O" -type f | wc -l
