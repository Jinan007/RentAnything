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
join('tie', [('t10', 0, .94), ('t11', .1, 1.0)], .2); join('okay', [('t18', 0, 1.02), ('t19', 0, 1.28)], .06)
PICK = {  # one recording holds everyone, in the order Milo, Brain, Denise, Gus: t1 .. t19
 'brain1': ('t8', 0, 1.3, 1.0, [.16, .42, .86]), 'milo1': ('t1', .3, 1.6, 1.0, [.36, .56, .76, .98]),
 'brain2': ('t9', 0, 1.45, 1.0, [.18, .38, .48, .78, 1.0]), 'milo2': ('t2', 0, 1.6, 1.05, [.14, .48, .78, .94]), 'brain3': ('tie', 0, 2.04, .88, [.1, .3, .42, 1.26]),
 'gus1': ('t16', 0, .9, .92, [.1, .34, .46]), 'milo3': ('t3', 0, 1.2, 1.0, [.12, .44]), 'brain4': ('t12', 0, 1.2, 1.0, [.22, .44, .52]),
 'milo4': ('t4', .1, 1.4, 1.0, [.14, .72]), 'denise1': ('t15', 0, 1.55, .95, [.1, .46, .7, .92]), 'brain5': ('t13', 0, 1.3, 1.0, [.22, .5, .62]),
 'gus2': ('t17', 0, 2.2, 1.0, [.12, .86, 1.08, 1.4, 1.76]), 'milo5': ('t5', 0, 1.2, 1.0, [.18, .44]), 'brain6': ('t14', 0, 1.45, 1.0, [.08, .48, .78]),
 'milo6': ('t6', 0, 1.6, 1.05, [.3, .98]), 'gus3': ('okay', 0, 2.36, 1.05, [.26, 1.16, 1.84]), 'milo7': ('t7', .5, 1.3, 1.0, [.6])}
words = {}
for i, (take, a, b, tempo, ws) in PICK.items():
    x, r = sf.read(f'{D}/{take}.wav'); h = r // 100; x = x[int(a * r):int(b * r)]  # cut the breathy silence at both ends
    e = np.array([np.sqrt((x[k:k + h] ** 2).mean()) for k in range(0, len(x), h)]); on = np.nonzero(e > e.max() * .07)[0]
    b = min(b, a + on[-1] / 100 + .05); a = max(a, a + on[0] / 100 - .02); tempo *= 1.24
    p = 1.1 if i.startswith('brain') else 1  # Brain is small, so his voice sits a little higher
    d = (b - a) / tempo
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{D}/{take}.wav', '-af', f'atrim={a}:{b},asetpts=PTS-STARTPTS,asetrate={48000 * p},aresample=48000,atempo={tempo / p},afade=t=out:st={d - .05:.3f}:d=0.05', '-ac', '1', f'audio/ep07/{i}.flac'], check=True)
    words[i] = [round(max(0, w - a) / tempo, 3) for w in ws]
json.dump(words, open('audio/ep07/words.json', 'w'), indent=1)
