"""Cuts the chosen ElevenLabs takes into audio/ep05/<line>.flac and words.json. usage: ep05_fit_voices.py <dir with the takes as mp3 and words.json>
words.json here = ElevenLabs' own word times for each take: {"milo_a": [["You", start, end], ...]}. Words in [brackets] are directions and are skipped."""
import sys, json, subprocess
import numpy as np, soundfile as sf
D = sys.argv[1]; T = json.load(open(f'{D}/words.json')); R = 48000
PICK = {  # line: take, which sentence of the take, tempo
 'denise1': ('denise_b', 0, 1.0), 'milo1': ('milo_c', 0, .95), 'milo2': ('milo_c', 1, 1.0), 'brain1': ('brain_a', 0, 1.0),
 'milo3': ('milo_b', 2, 1.0), 'denise2': ('denise_a', 1, .95), 'brain2': ('brain_c', 1, 1.0), 'milo4': ('milo_c', 3, .97), 'brain3': ('brain_a', 2, 1.05),
 'grandma1': ('grandma_a', 0, 1.05), 'brain4': ('brain_c', 3, .97), 'milo5': ('milo_a', 4, 1.0), 'gus1': ('gus_a', 0, .97), 'milo6': ('milo_c', 5, 1.0), 'gus2': ('gus_a', 1, .92), 'denise3': ('denise_a', 2, .95)}
SAY = dict(milo=[2, 3, 2, 3, 4, 3], brain=[4, 4, 2, 4], denise=[3, 1, 2], grandma=[4], gus=[3, 2])  # words in each sentence
HEARD = {  # where the words really start (checked by listening back; ElevenLabs' own times run late), and breath or silence to cut: [(from, to), ...]
 'denise1': ([.02, .36, .56], []), 'milo1': ([.0, .24], []), 'milo2': ([.06, .36, .56], []), 'brain1': ([.2, .42, .74, .88], [(0, .16)]), 'milo3': ([.0, .92], [(.46, .68)]), 'denise2': ([.06], []),
 'brain2': ([.04, .26, .52, .62], [(1.32, 9)]), 'milo4': ([.0, .18, .28], []), 'brain3': ([.04, .44], [(1.16, 9)]), 'grandma1': ([.0, .42, .97, 1.16], [(.76, .9)]), 'brain4': ([.0, .48, .68, .84], []),
 'milo5': ([.18, .42, .6, .96], [(0, .13)]), 'gus1': ([.12, .42, .54], [(0, .08)]), 'milo6': ([.34, .6, .76], [(0, .28)]), 'gus2': ([.04, .2], []), 'denise3': ([.04, .38], [])}
out = {}
for i, (take, n, tempo) in PICK.items():
    depth, ws = 0, []
    for w, a, b in T[take]:  # drop the [directions], which can be several words long
        if w.startswith('['): depth = 1
        if not depth: ws.append((w, a, b))
        if w.endswith(']'): depth = 0
    k = SAY[take[:-2]]; j = sum(k[:n]); mine = ws[j:j + k[n]]; before = ws[j - 1][2] if j else 0; after = ws[j + k[n]][1] if j + k[n] < len(ws) else 99
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{D}/{take}.mp3', '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4')
    a, b = max(0, (before + mine[0][1]) / 2 if j else 0), min(len(x) / R, (mine[-1][2] + after) / 2); y = x[int(a * R):int(b * R)]; h = R // 100
    e = np.array([np.sqrt((y[q:q + h] ** 2).mean()) for q in range(0, len(y) - h, h)]); on = np.nonzero(e > e.max() * .06)[0]; s, z = a + max(0, on[0] / 100 - .02), min(b, a + on[-1] / 100 + .06)
    tempo *= 1.18; p = 1.1 if i.startswith('brain') else 1  # Brain is small, so his voice sits a little higher
    d = (z - s) / tempo; sf.write('/tmp/line.wav', x[int(s * R):int(z * R)], R)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/line.wav', '-af', f'asetrate={R * p},aresample={R},atempo={tempo / p},afade=t=out:st={d - .05:.3f}:d=0.05', '-ac', '1', f'audio/ep05/{i}.flac'], check=True)
    y, _ = sf.read(f'audio/ep05/{i}.flac'); starts, cuts = HEARD[i]; keep = np.ones(len(y), bool); f = int(.008 * R); shift = lambda w: sum(min(w, z) - q for q, z in cuts if w > q)
    for q, z in cuts:
        q, z = int(q * R), min(len(y), int(z * R)); keep[q:z] = False
        if q: y[max(0, q - f):q] *= np.linspace(1, 0, min(f, q))
        y[z:z + f] *= np.linspace(0, 1, len(y[z:z + f]))
    y = y[keep]; sf.write(f'audio/ep05/{i}.flac', y, R); out[i] = [round(w - shift(w), 3) for w in starts]; print(i, [w[0] for w in mine], round(len(y) / R, 2), out[i])
json.dump(out, open('audio/ep05/words.json', 'w'), indent=1)
