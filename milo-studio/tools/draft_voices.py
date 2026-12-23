"""Free stand-in voices (Kokoro, runs locally) for every line in an episode's SCRIPT, so the picture can be built before the real voices exist.
usage, from the studio folder: draft_voices.py <dir with model.onnx + voices.bin> 05      needs: pip install kokoro-onnx soundfile
It refuses to overwrite voices that are already there."""
import sys, os, re, ast, json, subprocess, tempfile
src, n = sys.argv[1:3]; out = f'audio/ep{n}'; code = open(f'tools/ep{n}_audio.py').read()
script = next(ast.literal_eval(x.value) for x in ast.parse(code).body if isinstance(x, ast.Assign) and getattr(x.targets[0], 'id', '') == 'SCRIPT')
have = [i for i, *_ in script if os.path.exists(f'{out}/{i}.flac')]
if have: sys.exit(f'{out} already has {", ".join(have)}. Move them away first.')
import soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro(f'{src}/model.onnx', f'{src}/voices.bin'); os.makedirs(out, exist_ok=True); words = {}
WHO = dict(milo=('am_puck', 1), brain=('am_fenrir', 1.07), denise=('af_kore', 1), grandma=('bf_emma', 1), her=('af_bella', 1.05), gus=('am_michael', .94))
trim = 'silenceremove=start_periods=1:start_threshold=-42dB,areverse,' * 2
for i, _, text in script:
    voice, pitch = WHO.get(i.rstrip('0123456789'), ('am_michael', 1)); say = re.sub(r'([a-z])\1{2,}', r'\1', text)
    a, r = k.create(say, voice=voice, speed=1.12, lang='en-us'); tmp = tempfile.mktemp('.wav'); sf.write(tmp, a, r)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', f'asetrate={int(r * pitch)},aresample=48000,{trim.rstrip(",")}', '-ac', '1', f'{out}/{i}.flac'], check=True); os.remove(tmp)
    d = sf.info(f'{out}/{i}.flac').duration; w = text.split(); c = 0; words[i] = []
    for q in w: words[i].append(round(c / sum(map(len, w)) * d, 3)); c += len(q)  # rough word times, by length
    print(i, round(d, 2), 's')
json.dump(words, open(f'{out}/words.json', 'w'), indent=1)
