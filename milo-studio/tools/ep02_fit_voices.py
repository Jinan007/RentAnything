"""Cuts the chosen ElevenLabs takes into audio/ep02/<line>.flac and words.json. usage: fit_voices.py <dir of cut takes>
Each line: take, trim start, trim end, tempo, and where every word starts (seconds in the take)."""
import sys, json, subprocess
import numpy as np, soundfile as sf
PICK = {  # one recording holds all five voices, in script order: take11 .. take117
 'her1': ('take116', 0, .98, 1.3, [.04]), 'her2': ('take117', 0, 1.37, 1.1, [.02, .22, .74]),
 'milo1': ('take11', 0, 1.03, 1.1, [.02, .2, .36, .72]), 'milo2': ('take12', .2, 1.45, 1.1, [.22, 1.04]), 'milo3': ('take13', 0, 1.25, 1.05, [.02, .2, .42, .8]),
 'milo4': ('take14', .48, 1.29, 1.0, [.54]), 'milo5': ('take15', 0, .85, 1.0, [.02, .2, .56]),
 'brain1': ('take16', 0, .98, 1.05, [.04, .28]), 'brain2': ('take16', 1.0, 2.13, 1.05, [1.16, 1.36, 1.52, 1.72]), 'brain3': ('take17', 0, .95, 1.05, [.02, .3, .62]), 'brain4': ('take17', .95, 1.84, 1.05, [1.1, 1.34]),
 'brain5': ('take18', 0, .73, 1.0, [.04]), 'brain6': ('take19', 0, .52, 1.0, [.02]), 'brain7': ('take110', 0, 1.27, 1.2, [.1, .74]), 'brain8': ('take111', 0, 1.05, 1.0, [.06, .38]),
 'brain9': ('take112', 0, .84, 1.0, [.04, .38]), 'brain10': ('take112', .86, 1.74, 1.0, [1.04, 1.28]),
 'denise1': ('take113', 0, .93, 1.05, [.04, .2, .56]), 'denise2': ('take114', 0, 1.05, 1.05, [.04, .46]), 'grandma1': ('take115', 0, 1.95, 1.2, [.04, .36, .64, .94, 1.2])}
words = {}
for i, (take, a, b, tempo, ws) in PICK.items():
    x, r = sf.read(f'{sys.argv[1]}/{take}.wav'); h = r // 100; x = x[int(a * r):int(b * r)]  # cut the breathy silence at both ends
    e = np.array([np.sqrt((x[k:k + h] ** 2).mean()) for k in range(0, len(x), h)]); on = np.nonzero(e > e.max() * .07)[0]
    b = min(b, a + on[-1] / 100 + .05); a = max(a, a + on[0] / 100 - .02); tempo *= 1.18
    p = 1.1 if i.startswith('brain') else 1  # Brain is small, so his voice sits a little higher
    d = (b - a) / tempo
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{sys.argv[1]}/{take}.wav', '-af', f'atrim={a}:{b},asetpts=PTS-STARTPTS,asetrate={48000 * p},aresample=48000,atempo={tempo / p},afade=t=out:st={d - .05:.3f}:d=0.05', '-ac', '1', f'audio/ep02/{i}.flac'], check=True)
    words[i] = [round(max(0, w - a) / tempo, 3) for w in ws]
json.dump(words, open('audio/ep02/words.json', 'w'), indent=1)
