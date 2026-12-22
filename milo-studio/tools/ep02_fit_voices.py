"""Cuts the chosen ElevenLabs takes into audio/ep02/<line>.flac and words.json. usage: fit_voices.py <dir of cut takes>
Each line: take, trim start, trim end, tempo, and where every word starts (seconds in the take)."""
import sys, json, subprocess
import numpy as np, soundfile as sf
PICK = {
 'denise1': ('denise_a1', 0, 1.35, 1.2, [.04, .16, .54]), 'denise2': ('denise_a2', 0, 1.35, 1.2, [.02, .18, .28, .84]), 'denise3': ('denise_a3', 0, 1.2, 1.1, [.02, .1, .32, .46, .82]),
 'denise4': ('denise_a4', 0, .85, 1.1, [.02]), 'denise5': ('denise_a5', 0, .73, 1.1, [.02, .2, .36]), 'denise6': ('denise_a6', 0, 1.15, 1.1, [.04, .42, .66]),
 'milo1': ('milo_a1', .42, 1.2, 1.12, [.44]), 'milo2': ('milo_b2', 0, 2.2, 1.3, [.02, .66, .86, 1.32]), 'milo3': ('milo_c3', .1, 1.5, 1.4, [.12, .72]), 'milo5': ('milo_b5', .04, 1.45, 1.15, [.06, .2, .52, 1.14]), 'milo6': ('milo_b6', .02, 1.1, 1.2, [.06, .64]),
 'brain1': ('brain_a1', 0, 1.35, 1.15, [.04, .46, .88]), 'brain2': ('brain_a2', 0, 1.45, 1.4, [.04, .52, .88]), 'brain3': ('brain_a3', 0, 1.62, 1.35, [.06, .5, .98]), 'brain4': ('brain_a4', 0, 1.2, 1.1, [.04, .42, .62]),
 'brain5': ('brain_a5', 0, 1.2, 1.0, [.02, .3, .46]), 'brain6': ('brain_a6', 0, 1.05, 1.0, [.04, .54]),
 'grandma1': ('grandma_b1', .04, 1.8, 1.25, [.06, .34, .66, 1.12])}
words = {}
for i, (take, a, b, tempo, ws) in PICK.items():
    x, r = sf.read(f'{sys.argv[1]}/{take}.wav'); h = r // 100; x = x[int(a * r):int(b * r)]  # cut the breathy silence at both ends
    e = np.array([np.sqrt((x[k:k + h] ** 2).mean()) for k in range(0, len(x), h)]); on = np.nonzero(e > e.max() * .07)[0]
    b = min(b, a + on[-1] / 100 + .05); a = max(a, a + on[0] / 100 - .02); tempo *= 1.1
    p = 1.1 if i.startswith('brain') else 1  # Brain is small, so his voice sits a little higher
    d = (b - a) / tempo
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{sys.argv[1]}/{take}.wav', '-af', f'atrim={a}:{b},asetpts=PTS-STARTPTS,asetrate={48000 * p},aresample=48000,atempo={tempo / p},afade=t=out:st={d - .05:.3f}:d=0.05', '-ac', '1', f'audio/ep02/{i}.flac'], check=True)
    words[i] = [round(max(0, w - a) / tempo, 3) for w in ws]
json.dump(words, open('audio/ep02/words.json', 'w'), indent=1)
