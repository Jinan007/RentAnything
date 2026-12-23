#!/bin/bash
# Assembles the plugin from this folder and milo-studio. usage: bash milo-plugin/build.sh <empty out dir>
set -euo pipefail
P=$(cd "$(dirname "$0")" && pwd); R=$(dirname "$P"); O=${1:?out dir}/milo-overthinks; K=$O/skills/milo-overthinks
[ -e "$O" ] && { echo "$O already exists"; exit 1; }
mkdir -p "$K/library" "$K/example" "$K/studio"; cp -r "$P/.claude-plugin" "$P/START_HERE.md" "$P/MASTER_PROMPT.md" "$O/"; cp -r "$P/skill/." "$K/"
(cd "$R/milo-studio" && git ls-files -co --exclude-standard | grep -v '^design/' | tar cf - -T -) | tar xf - -C "$K/studio"
ffmpeg -v error -y -i "$R/milo-studio/brand/logo.png" -vf scale=512:512 "$O/.claude-plugin/icon.png"
cp "$R/milo-studio/design/character-sheet.png" "$K/library/"; (cd "$R/milo-studio" && node tools/export_library.mjs "$K/library")
python3 - "$R/milo-studio/src" "$K/example" <<'PY'
import json, sys
EP = {
 '01': ('Your card has been declined', 'Milo wants groceries. His card is declined in front of a queue. He puts back the food and keeps a candle called FINANCIAL STABILITY.', "Milo's fake grin turns to panic behind a card reader: DECLINED",
  dict(queue='The whole queue leans out, sighs and rolls its eyes', freeze='FREEZE. Brain rises from the hood', unfreeze='The world moves again', belt='The camera finds the candle, lit like treasure', eggs='Eggs go back', bread='Bread goes back', milk='Milk goes back', reach="Milo's hand moves towards the candle", freeze2='FREEZE. Brain leans in', unfreeze2='The world moves again', ding='Green light, APPROVED, Milo hugs the candle, confetti only he can see', tail='The opening shot again: BAG $0.10, then the video starts over')),
 '02': ('Just say hi back', "A stranger waves. Milo waves back. She wasn't waving at him, and he would rather leave town on a bus than lower his arm.", "Milo's worried face, and behind him a stranger waving hard with both arms",
  dict(freeze='FREEZE. Brain rises from the hood', unfreeze='The world moves again. Milo gives a huge wave with a fake grin', run='The stranger runs straight past him, arms open', hug='She hugs the big bearded guy', crow="Silence. One crow. Milo's arm is still in the air", freeze2='FREEZE. Milo, arm up, sweating', unfreeze2='The world moves again. Everyone stares while he turns it into a stretch', point='He points at the sky. Everyone looks up. Nothing is there', bus='A bus screeches in behind his raised hand', stop='It stops. The sign says ANYWHERE BUT HERE', door='The doors open', board='Milo sits sadly in the bus window', drive='The bus pulls away', away="It leaves MILO'S PLACE behind: his own front door. Sign: ONE BUS RIDE LATER", back='The bus drives back in from the other side', stop2='It stops at the same bus stop', out='Milo hops out, full of hope, on the same street', leave='The bus drives off', tail='The opening shot again: the stranger is waving behind him, then the video starts over')),
 '03': ('Five more minutes', "The alarm rings. Milo asks for five more minutes. Brain takes the alarm to court, bargains it down to three, and pays with every Saturday.", "Milo asleep and drooling, and beside him a phone: SATURDAY 7:00, with Denise's bored face",
  dict(freeze='FREEZE. The room goes cold', court="In Milo's head the bedroom becomes a courtroom: a MILO vs. 7:00 sign, Denise in a judge's wig, a jury of odd socks. Brain rises with a briefcase", slam='Brain slams the briefcase', relief='Milo beams. It could end here', lips="Brain's finger on Milo's lips", gavel='The gavel bangs', scroll='A long contract unrolls down the bed. The socks gasp', read='Silence. Milo reads it, and his pupils shrink', pen='Brain offers a pen', sign='Milo signs', unfreeze='The room turns warm again, confetti', bed='Milo snuggles down', dark='The phone counts down: 0:01', saturday='The phone lights up: SATURDAY 7:00', tail='The opening shot again, then the video starts over')),
 '04': ('On my way', "Gus asks where Milo is. Milo says he's on his way, from bed. Then Gus wants to see him on camera, so Brain makes him drive the bed. Gus is in bed too, and Denise is waiting for both of them.", "Milo's wide eyes over his blanket, and beside him a phone: GUS, 14 MISSED CALLS",
  dict(freeze='FREEZE. Brain rises from the hood in driving gloves', unfreeze='The world moves again', freeze2="FREEZE. Milo's pupils shrink", shades="Brain's sunglasses drop on", drive='Camera on: Milo drives his bed. Plate for a wheel, tie for a seat belt, painted cardboard road, number plate NOT A BED', puff='The pillow swells up', tree='Silence. A cardboard TREE slides past', tree2="The same tree again. Gus's eyes follow it", honk='Brain honks the egg', twist='Gus is in bed too, driving with a frying pan', bistro='Denise at a table reserved for GUS + MILO. She sighs', blow='She blows out the candle', tail='Gus calls again: the opening shot, then the video starts over'))}
for n, (title, plot, first, what) in EP.items():
    d = json.load(open(f'{sys.argv[1]}/ep{n}/timing.json')); name = dict(her='Stranger')
    rows = [(l['start'], '**%s:** %s' % (name.get(l['who'], l['who'].capitalize()), ' '.join(w['t'] for w in l['words']))) for l in d['lines']] + [(d['events'][k], x) for k, x in what.items()] + [(0, first)]
    open(f'{sys.argv[2]}/ep{n}_story.md', 'w').write('# Episode %d: %s\n\n%.1f seconds, loops. %s\n\n| Second | What happens |\n|---|---|\n' % (int(n), title, d['duration'], plot) + ''.join('| %.1f | %s |\n' % r for r in sorted(rows)))
PY
clip() { # <finished video> <name>: a small copy to watch, and a sheet of frames (two a second) for an AI that cannot watch video
  ffmpeg -v error -y -i "$1" -vf scale=540:-2 -crf 27 -preset slow -c:a aac -b:a 128k -movflags +faststart "$K/example/$2_preview.mp4"
  ffmpeg -v error -y -i "$1" -vf "select='not(mod(n,15))',scale=200:-1,tile=10x6:padding=4" -frames:v 1 -q:v 3 "$K/example/$2_frames.jpg"
}
clip "$R/milo-studio/out/ep01-elevenlabs.mp4" ep01; clip "$R/milo-studio/out/ep02.mp4" ep02; clip "$R/milo-studio/out/ep03.mp4" ep03; clip "$R/milo-studio/out/ep04.mp4" ep04
{ # the whole rulebook as one text file, for an AI that takes a single upload
  echo "# Milo and His Brain: channel bible"; echo; echo "Every rule of the channel in one file. File paths refer to the full kit."
  for f in "$K"/references/00*.md "$K"/SKILL.md "$K"/references/0[1-8]*.md "$K"/example/ep0*_story.md "$K"/studio/brand/youtube-text.md; do printf '\n\n---\n\n'; [ "$(basename "$f")" = SKILL.md ] && sed '1,/^---$/d' "$f" | sed '1,/^---$/d' || cat "$f"; done
} > "$O/CHANNEL_BIBLE.md"
OUT=$(cd "$1" && pwd); (cd "$O" && zip -qr "$OUT/milo-overthinks.plugin" .); cp "$OUT/milo-overthinks.plugin" "$OUT/milo-and-his-brain-kit.zip"; cp "$O/CHANNEL_BIBLE.md" "$OUT/"
du -sh "$O" "$OUT/milo-overthinks.plugin"; find "$O" -type f | wc -l
