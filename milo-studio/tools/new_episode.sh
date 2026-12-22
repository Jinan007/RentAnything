#!/bin/bash
# Starts a new episode as a working copy of episode 1. usage (from the studio folder): bash tools/new_episode.sh 02
set -euo pipefail
N=${1:?usage: new_episode.sh 02}; [[ $N =~ ^[0-9]{2}$ ]] || { echo "Use two digits, like 02"; exit 1; }
[ -e "src/ep$N" ] && { echo "src/ep$N already exists, nothing changed"; exit 1; }
cp -r src/ep01 "src/ep$N"; cp -r audio/ep01 "audio/ep$N"; mkdir -p "public/ep$N"; cp public/ep01/mix.mp3 "public/ep$N/"
sed "s/ep01/ep$N/g" tools/ep01_audio.py > "tools/ep${N}_audio.py"; sed "s/ep01/ep$N/g" tools/fit_voices.py > "tools/ep${N}_fit_voices.py"
sed -i.bak "s/ep01/ep$N/g" "src/ep$N/Episode.tsx" && rm "src/ep$N/Episode.tsx.bak"
python3 - "$N" <<'PY'
import sys; n = sys.argv[1]; p = 'src/index.tsx'; s = open(p).read()
s = s.replace("\nregisterRoot", f"import {{Episode as Episode{n}, FRAMES as FRAMES{n}}} from './ep{n}/Episode';\n\nregisterRoot", 1).replace("\n\nimport", "\nimport")
s = s.replace("</>)", f'  <Composition id="Ep{n}" component={{Episode{n}}} durationInFrames={{FRAMES{n}}} fps={{30}} width={{1080}} height={{1920}} />\n</>)', 1); open(p, 'w').write(s)
PY
echo "Ep$N is ready. It plays episode 1 until you change: src/ep$N (scene, set, captions), tools/ep${N}_audio.py (script, timing, sounds), audio/ep$N (voices)."
