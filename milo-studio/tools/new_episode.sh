#!/bin/bash
# Starts a new episode as a working copy of an earlier one. usage (from the studio folder): bash tools/new_episode.sh 05 [04]
# The second number is the episode to copy: 01 = the shop (default), 02 = the street and bus, 03 = the bedroom and courtroom, 04 = phone calls, the bed-car and the bistro, 05 = the long restaurant table, 06 = the office and the party, 08 = messages, the evidence board and front doors.
set -euo pipefail
N=${1:?usage: new_episode.sh 05 [04]}; B=${2:-01}; for x in "$N" "$B"; do [[ $x =~ ^[0-9]{2}$ ]] || { echo "Use two digits, like 05"; exit 1; }; done
[ -d "src/ep$B" ] || { echo "There is no episode $B to copy"; exit 1; }
[ -e "src/ep$N" ] && { echo "src/ep$N already exists, nothing changed"; exit 1; }
F=tools/ep${B}_fit_voices.py; [ -e "$F" ] || F=tools/fit_voices.py
cp -r "src/ep$B" "src/ep$N"; mkdir -p "audio/ep$N" "public/ep$N"; cp "audio/ep$B"/sfx_* "audio/ep$N/"; cp "public/ep$B/mix.mp3" "public/ep$N/"
sed "s/ep$B/ep$N/g" "tools/ep${B}_audio.py" > "tools/ep${N}_audio.py"; sed "s/ep$B/ep$N/g" "$F" > "tools/ep${N}_fit_voices.py"
case $B in 05|06|08) sed "s/ep04/ep$N/g" tools/ep04_fit_voices.py > "tools/ep${N}_fit_uploads.py";; esac # 05, 06 and 08 cut takes with ElevenLabs' word times; this one cuts files the user uploaded
sed -i.bak "s/ep$B/ep$N/g" "src/ep$N/Episode.tsx" && rm "src/ep$N/Episode.tsx.bak"
python3 - "$N" <<'PY'
import sys; n = sys.argv[1]; p = 'src/index.tsx'; s = open(p).read()
s = s.replace("\nregisterRoot", f"import {{Episode as Episode{n}, FRAMES as FRAMES{n}}} from './ep{n}/Episode';\n\nregisterRoot", 1).replace("\n\nimport", "\nimport")
s = s.replace("</>)", f'  <Composition id="Ep{n}" component={{Episode{n}}} durationInFrames={{FRAMES{n}}} fps={{30}} width={{1080}} height={{1920}} />\n</>)', 1); open(p, 'w').write(s)
PY
echo "Ep$N is ready. It plays episode $B until you change: src/ep$N (scene, set, captions), tools/ep${N}_audio.py (script, timing, sounds), audio/ep$N (put the new voices here)."
