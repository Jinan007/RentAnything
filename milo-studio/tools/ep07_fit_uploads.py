"""Cuts the chosen ElevenLabs takes into audio/ep07/<line>.flac and words.json. usage: fit_voices.py <dir of cut takes>
Each line: take, trim start, trim end, tempo, and where every word starts (seconds in the take)."""
import sys, json, subprocess
import numpy as np, soundfile as sf
D = sys.argv[1]
def join(name, parts, gap=.07):  # one line that was recorded in pieces: [(take, from, to), ...]
    out = []
    for t, a, b in parts:
        x, r = sf.read(f'{D}/{t}.wav'); x = x[int(a * r):int(b * r)].copy(); n = int(.006 * r); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); out += [x, np.zeros(int(gap * r))]
    sf.write(f'{D}/{name}.wav', np.concatenate(out[:-1]), r)
join('vroom', [('t3', 0, .59), ('t4', 0, .58)], .1); join('wait', [('t6', 0, .55), ('t7', 0, 1.04)], .08); join('okay', [('t17', 0, .43), ('t18', 0, .64)], .12)
PICK = {  # one recording holds everyone, in the order Milo, Brain, Denise, Gus: t1 .. t19
 'gus1': ('t13', 0, .67, 1.0, [.02, .22, .38]), 'milo1': ('t1', 0, 1.04, 1.0, [.16, .36, .5]),
 'milo2': ('t2', 0, 1.19, 1.0, [.02, .22, .5, .62]), 'brain1': ('t8', 0, 1.28, 1.0, [.12, .26, .54, .76]),
 'gus2': ('t14', 0, 1.13, .85, [.02, .12, .28, .46]), 'brain2': ('t9', 0, 1.16, 1.0, [.04, .26, .44]), 'milo3': ('vroom', 0, 1.27, .95, [.08, .71, .87]), 'gus3': ('t15', 0, 1.05, 1.0, [.04, .22, .32, .66]),
 'brain3': ('t10', 0, 1.23, .92, [.06, .46, .62]), 'gus4': ('t16', 0, 1.09, 1.0, [.04, .24, .36, .44]), 'milo4': ('t5', 0, .73, .9, [.04]), 'gus5': ('okay', 0, 1.19, 1.0, [.02, .59, .77]),
 'brain4': ('t11', 0, 1.1, 1.0, [.08, .36, .64]), 'milo5': ('wait', 0, 1.67, 1.05, [.1, .73, 1.05, 1.17]), 'gus6': ('t19', 0, 1.1, 1.0, [.2, .42, .58]), 'denise1': ('t12', 0, 1.96, 1.05, [.8, 1.32])}
words = {}
for i, (take, a, b, tempo, ws) in PICK.items():
    x, r = sf.read(f'{D}/{take}.wav'); h = r // 100; x = x[int(a * r):int(b * r)]  # cut the breathy silence at both ends
    e = np.array([np.sqrt((x[k:k + h] ** 2).mean()) for k in range(0, len(x), h)]); on = np.nonzero(e > e.max() * .07)[0]
    b = min(b, a + on[-1] / 100 + .05); a = max(a, a + on[0] / 100 - .02); tempo *= 1.18
    p = 1.1 if i.startswith('brain') else 1  # Brain is small, so his voice sits a little higher
    d = (b - a) / tempo
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{D}/{take}.wav', '-af', f'atrim={a}:{b},asetpts=PTS-STARTPTS,asetrate={48000 * p},aresample=48000,atempo={tempo / p},afade=t=out:st={d - .05:.3f}:d=0.05', '-ac', '1', f'audio/ep07/{i}.flac'], check=True)
    words[i] = [round(max(0, w - a) / tempo, 3) for w in ws]
json.dump(words, open('audio/ep07/words.json', 'w'), indent=1)
