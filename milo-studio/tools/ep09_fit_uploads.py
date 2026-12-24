"""Cuts the uploaded recording (audio/ep09/raw/all.mp3) into audio/ep09/<line>.flac and words.json. usage (from milo-studio): python3 tools/ep09_fit_uploads.py
PICK: from and to in the recording, tempo, where every word starts (seconds after 'from'), and an optional pause to shorten (from, to, new length)."""
import json, subprocess, tempfile, numpy as np, soundfile as sf
R = 48000; tmp = tempfile.mkdtemp()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/ep09/raw/all.mp3', '-ac', '1', '-ar', str(R), f'{tmp}/all.wav'], check=True); ALL, _ = sf.read(f'{tmp}/all.wav')
PICK = {
 'bob1': (29.1, 30.25, 1.0, [.06, .51]), 'milo1': (.1, 1.6, 1.0, [.1, .42, .52, .84]), 'milo2': (2.5, 3.95, 1.0, [.12, .36, .5, .68]), 'brain1': (12.2, 13.6, 1.0, [.15, .36, .66, .78]),
 'milo3': (4.4, 5.8, 1.0, [.12, .34, .58, .9]), 'brain2': (14.05, 15.3, 1.0, [.18, .5, .64]), 'brain3': (15.8, 17.1, 1.0, [.12, .38, .72]), 'milo4': (6.3, 8.3, .95, [.24, 1.47], (.88, 1.43, .1)),
 'denise1': (30.4, 31.79, .98, [.12, .5, .64, .87]), 'brain4': (17.5, 18.8, 1.0, [.12, .39, .66]), 'milo5': (8.8, 10.6, .95, [.15, .78], (.5, .74, .16)), 'bob2': (24.45, 25.95, 1.0, [.12, .45, .96]),
 'brain5': (19.15, 20.3, .95, [.12, .44]), 'bob3': (26.25, 27.4, .95, [.15, .42, .57]), 'brain6': (20.7, 22.3, .95, [.15, .7, .93]), 'milo6': (11.2, 12.1, .85, [.18]), 'bob4': (27.75, 29.0, 1.0, [.12, .62])}
words = {}
for i, (a, b, tempo, ws, *pause) in PICK.items():
    x = ALL[int(a * R):int(b * R)].copy(); ws = list(ws)
    if pause:
        p, q, new = pause[0]; n = int(.01 * R); u, v = x[:int(p * R)].copy(), x[int(q * R):].copy(); u[-n:] *= np.linspace(1, 0, n); v[:n] *= np.linspace(0, 1, n)
        x = np.concatenate([u, np.zeros(int(new * R)), v]); ws = [w if w < q else w - (q - p) + new for w in ws]
    h = R // 100; e = np.array([np.sqrt((x[k:k + h] ** 2).mean()) for k in range(0, len(x), h)]); on = np.nonzero(e > e.max() * .06)[0]  # cut the breathy silence at both ends
    s, z = max(0, on[0] / 100 - .02), on[-1] / 100 + .06; sf.write(f'{tmp}/{i}.wav', x[int(s * R):int(z * R)], R); d = min(len(x) / R, z) - s; tempo *= 1.24
    p = 1.1 if i.startswith('brain') else 1  # Brain is small, so his voice sits a little higher
    d /= tempo; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{tmp}/{i}.wav', '-af', f'asetrate={R * p},aresample={R},atempo={tempo / p},afade=t=out:st={d - .05:.3f}:d=0.05', '-ac', '1', f'audio/ep09/{i}.flac'], check=True)
    words[i] = [round(max(0, w - s) / tempo, 3) for w in ws]; print(i, round(d, 2), words[i])
json.dump(words, open('audio/ep09/words.json', 'w'), indent=1)
