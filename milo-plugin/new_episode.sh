#!/bin/bash
# Starts a new episode as a working copy of a template. usage (from the studio folder): bash tools/new_episode.sh 09 detective
# Templates: shop, street, courtroom, bedcar, bistro, office, detective (what each is for: references/06_BUILD_AND_CHECK.md)
set -euo pipefail
N=${1:?usage: new_episode.sh 09 detective}; B=${2:?name a template: shop street courtroom bedcar bistro office detective}
[[ $N =~ ^[0-9]{2}$ ]] || { echo "Use two digits, like 09"; exit 1; }
[[ $B =~ ^[a-z0-9]+$ && -d "src/$B" && -e "tools/${B}_audio.py" ]] || { echo "There is no template called $B"; exit 1; }
[ -e "src/ep$N" ] && { echo "src/ep$N already exists, nothing changed"; exit 1; }
mkdir -p "audio/ep$N" "public/ep$N"; cp -r "src/$B" "src/ep$N"; cp "audio/$B"/sfx_* "audio/ep$N/"; cp "public/$B/mix.mp3" "public/ep$N/"
name() { sed -E "s#(audio|public|src|tmp)/$B([/.])#\1/ep$N\2#g; s#audio/$B\"#audio/ep$N\"#g; s#${B}_(audio|fit)#ep${N}_\1#g" "$1"; }
name "tools/${B}_audio.py" > "tools/ep${N}_audio.py"; name "tools/${B}_fit_voices.py" > "tools/ep${N}_fit_voices.py"
case $B in bistro|office|detective) sed "s#audio/bedcar#audio/ep$N#g" tools/bedcar_fit_voices.py > "tools/ep${N}_fit_uploads.py";; esac # these cut takes with ElevenLabs' word times; this one cuts files the user uploaded
sed -i.bak "s#'$B/mix#'ep$N/mix#g" "src/ep$N/Episode.tsx" && rm "src/ep$N/Episode.tsx.bak"
python3 - "$N" <<'PY'
import sys; n = sys.argv[1]; p = 'src/index.tsx'; s = open(p).read()
s = s.replace("\nregisterRoot", f"import {{Episode as Episode{n}, FRAMES as FRAMES{n}}} from './ep{n}/Episode';\n\nregisterRoot", 1).replace("\n\nimport", "\nimport")
s = s.replace("</>)", f'  <Composition id="Ep{n}" component={{Episode{n}}} durationInFrames={{FRAMES{n}}} fps={{30}} width={{1080}} height={{1920}} />\n</>)', 1); open(p, 'w').write(s)
PY
echo "Ep$N is ready. It plays the $B template until you change: src/ep$N (scene, set, captions), tools/ep${N}_audio.py (script, timing, sounds), audio/ep$N (put the new voices here)."
