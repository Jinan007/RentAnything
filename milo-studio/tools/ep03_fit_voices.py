"""Cuts the chosen ElevenLabs takes into audio/ep03/<line>.flac and words.json. usage: fit_voices.py <dir of cut takes>
Each line: take, trim start, trim end, tempo, and where every word starts (seconds in the take)."""
import sys, json, subprocess
import numpy as np, soundfile as sf
D = sys.argv[1]
def join(name, parts, gap=.07):  # one line that was recorded in pieces: [(take, from, to), ...]
    out = []
    for t, a, b in parts:
        x, r = sf.read(f'{D}/{t}.wav'); x = x[int(a * r):int(b * r)].copy(); n = int(.006 * r); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); out += [x, np.zeros(int(gap * r))]
    sf.write(f'{D}/{name}.wav', np.concatenate(out[:-1]), r)
join('fine', [('t10', 0, .5), ('t11', 0, .9)]); join('three', [('t16', .1, .46), ('t17', .1, .85)])
PICK = {  # one recording holds all three voices: t1 .. t20 (t9 is a breath, t21 and t22 are not in the script)
 'denise1': ('t6', 0, .7, 1.0, [.04, .3]), 'milo1': ('t1', .72, 2.0, 1.05, [.78, 1.06, 1.28]), 'denise2': ('t7', 0, .53, 1.0, [.04]),
 'brain1': ('t13', 0, 1.36, 1.1, [.04, .28, .68, 1.02]), 'brain2': ('t14', 0, 2.0, 1.2, [.04, .24, .8, 1.04]), 'denise3': ('t8', 0, .76, 1.0, [.06, .2, .42]), 'brain3': ('t15', 0, 1.04, 1.05, [.04, .42]),
 'denise4': ('fine', 0, 1.5, 1.05, [.04, .61, .91]), 'brain4': ('three', 0, 1.2, 1.0, [.02, .47, .83]), 'milo2': ('t2', 0, 1.06, 1.05, [.04, .28]), 'brain5': ('t18', 0, .69, 1.0, [.04, .18]), 'denise5': ('t12', 0, .51, 1.0, [.04]),
 'milo3': ('t3', 0, 1.2, 1.0, [.04, .12, .26, .42]), 'brain6': ('t19', 0, 1.13, 1.05, [.06, .2, .5, .9]), 'brain7': ('t20', 0, .92, 1.0, [.04, .26]), 'milo4': ('t5', 0, 1.8, 1.05, [.04, .78, 1.1])}
words = {}
for i, (take, a, b, tempo, ws) in PICK.items():
    x, r = sf.read(f'{D}/{take}.wav'); h = r // 100; x = x[int(a * r):int(b * r)]  # cut the breathy silence at both ends
    e = np.array([np.sqrt((x[k:k + h] ** 2).mean()) for k in range(0, len(x), h)]); on = np.nonzero(e > e.max() * .07)[0]
    b = min(b, a + on[-1] / 100 + .05); a = max(a, a + on[0] / 100 - .02); tempo *= 1.18
    p = 1.1 if i.startswith('brain') else 1  # Brain is small, so his voice sits a little higher
    d = (b - a) / tempo
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{D}/{take}.wav', '-af', f'atrim={a}:{b},asetpts=PTS-STARTPTS,asetrate={48000 * p},aresample=48000,atempo={tempo / p},afade=t=out:st={d - .05:.3f}:d=0.05', '-ac', '1', f'audio/ep03/{i}.flac'], check=True)
    words[i] = [round(max(0, w - a) / tempo, 3) for w in ws]
json.dump(words, open('audio/ep03/words.json', 'w'), indent=1)
