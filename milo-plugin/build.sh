#!/bin/bash
# Assembles the plugin from this folder and milo-studio. usage: bash milo-plugin/build.sh <empty out dir>
set -euo pipefail
P=$(cd "$(dirname "$0")" && pwd); R=$(dirname "$P"); O=${1:?out dir}/milo-overthinks; K=$O/skills/milo-overthinks
[ -e "$O" ] && { echo "$O already exists"; exit 1; }
mkdir -p "$K/library" "$K/studio"; cp -r "$P/.claude-plugin" "$P/START_HERE.md" "$P/MASTER_PROMPT.md" "$O/"; cp -r "$P/skill/." "$K/"
(cd "$R/milo-studio" && git ls-files -co --exclude-standard | grep -v '^design/' | tar cf - -T -) | tar xf - -C "$K/studio"
ffmpeg -v error -y -i "$R/milo-studio/brand/logo.png" -vf scale=512:512 "$O/.claude-plugin/icon.png"
cp "$R/milo-studio/design/character-sheet.png" "$K/library/"; (cd "$R/milo-studio" && node tools/export_library.mjs "$K/library")
python3 "$P/templates.py" "$K/studio"; cp "$P/new_episode.sh" "$K/studio/tools/"
mkdir -p "$K/library/look"
look() { ffmpeg -v error -y -ss "$2" -i "$R/milo-studio/out/$1.mp4" -frames:v 1 -vf scale=720:-2 -q:v 3 "$K/library/look/$3.jpg"; } # <finished video> <second> <name>: the finished standard, one still per place
look ep01-elevenlabs 0.5 shop; look ep01-elevenlabs 3 shop_freeze; look ep02 0.5 street; look ep03 6 courtroom; look ep04 12 bedcar
look ep05 0.5 bistro; look ep06 0.5 office; look ep08 0.3 bedroom_phone; look ep08 2.3 brain_close; look ep08 16.8 evidence_board; look ep08 24.2 gus_room; look ep08 10.6 front_door
{ # the whole rulebook as one text file, for an AI that takes a single upload
  echo "# Milo and His Brain: channel bible"; echo; echo "Every rule of the channel in one file. File paths refer to the full kit."
  for f in "$K"/references/00*.md "$K"/SKILL.md "$K"/references/0[1-8]*.md "$K"/studio/brand/youtube-text.md; do printf '\n\n---\n\n'; [ "$(basename "$f")" = SKILL.md ] && sed '1,/^---$/d' "$f" | sed '1,/^---$/d' || cat "$f"; done
} > "$O/CHANNEL_BIBLE.md"
OUT=$(cd "$1" && pwd); (cd "$O" && zip -qr "$OUT/milo-overthinks.plugin" .); cp "$OUT/milo-overthinks.plugin" "$OUT/milo-and-his-brain-kit.zip"; cp "$O/CHANNEL_BIBLE.md" "$OUT/"
du -sh "$O" "$OUT/milo-overthinks.plugin"; find "$O" -type f | wc -l
