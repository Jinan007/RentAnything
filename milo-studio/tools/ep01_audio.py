"""Builds public/ep01/mix.mp3 and src/ep01/timing.json. usage: ep01_audio.py <voice dir>"""
import sys, json, subprocess, numpy as np, soundfile as sf
V = sys.argv[1]; R = 48000; FPS = 30; DUR = 10.0; FREEZE = 5.6
N = int(DUR * R); T = np.arange(N) / R; rng = np.random.default_rng(4)
mix = np.zeros(N)
def add(x, at, g=1.0):
    i = int(at * R); x = x[:max(0, N - i)]; mix[i:i + len(x)] += x * g
def env(n, a=.004, d=.2): t = np.arange(n) / R; return np.minimum(1, t / a) * np.exp(-t / d)
def lowpass(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / R); return np.fft.irfft(X / (1 + (f / fc) ** 4), len(x))
def beep(f, d, g=.3):
    t = np.arange(int(d * R)) / R; e = np.minimum(1, np.minimum(t / .004, (d - t) / .01)); return g * e * (np.sin(2 * np.pi * f * t) + .3 * np.sin(6 * np.pi * f * t))
# --- supermarket music: soft bossa keys, tape-stops at the freeze
CH = [[57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71]]; music = np.zeros(N + R)
beat = .27; t = 0; i = 0
while t < DUR:
    ch = CH[(i // 8) % 4]
    notes = [ch[0] - 12] if i % 4 == 0 else []
    if i % 8 in (1, 3, 6): notes += ch[1:]
    for m in notes:
        f = 440 * 2 ** ((m - 69) / 12); n = int(.6 * R); tt = np.arange(n) / R
        x = (np.sin(2 * np.pi * f * tt) + .25 * np.sin(4 * np.pi * f * tt)) * env(n, .008, .22); a = int(t * R); music[a:a + n] += x[:len(music) - a] * .1
    t += beat; i += 1
stop = .45; rate = np.ones(N); s = (T >= FREEZE); rate[s] = np.clip(1 - (T[s] - FREEZE) / stop, 0, 1)
pos = np.cumsum(rate); music = np.interp(pos, np.arange(len(music)), music) * np.where(T < FREEZE + stop, 1, 0)
hum = lowpass(rng.standard_normal(N), 500); hum *= .012 / hum.std() * np.where(T < FREEZE, 1, np.exp(-(T - FREEZE) / .06))
mix += lowpass(music, 2600) * .75 + hum
# --- effects
add(np.concatenate([beep(330, .13), np.zeros(int(.05 * R)), beep(247, .22)]), 0.0, .8)      # declined
add(beep(1150, .07), 4.95, .10)                                                              # a far-away till, in the silence
def whoosh(d, g):
    n = int(d * R); x = np.diff(lowpass(rng.standard_normal(n + 1), 1800)); return g * x / np.abs(x).max() * np.sin(np.pi * np.arange(n) / n) ** 2
for at, d, g in [(.5, .4, .16), (1.7, .4, .12), (4.0, .45, .12), (5.75, .45, .12), (8.3, .3, .12)]: add(whoosh(d, g), at)
for j, at in enumerate([4.3, 4.55, 4.8, 5.05]):                                              # heads popping out
    n = int(.12 * R); tt = np.arange(n) / R; add(np.sin(2 * np.pi * (300 + 60 * j) * tt * (1 + 2.2 * tt)) * env(n, .003, .035), at, .28)
n = int(1.2 * R); tt = np.arange(n) / R; add(np.sin(2 * np.pi * (38 * tt + 6 * (1 - np.exp(-tt * 9)))) * env(n, .004, .35), FREEZE, .75)
for at in (7.72, 7.9): add(np.sin(2 * np.pi * 55 * np.arange(int(.2 * R)) / R) * env(int(.2 * R), .006, .06), at, .5)  # heartbeat
n = int(.22 * R); tt = np.arange(n) / R; add(np.sin(2 * np.pi * (420 * tt + 1500 * tt ** 2)) * env(n, .005, .1), 6.1, .2)  # Brain pops up
# --- voices
CUES = [('denise1', .32, 'denise', ['It', 'says', 'declined.']), ('milo1', 2.15, 'milo', ['Weird.']), ('milo2', 2.95, 'milo', ["That's", 'so', 'weird.']),
        ('brain1', 6.35, 'brain', ['Nobody', 'panic!']), ('brain2', 7.2, 'brain', ['Act', 'rich.']), ('milo3', 8.0, 'milo', ['How?']), ('brain3', 8.55, 'brain', ['Look', 'confused.'])]
lines = []
for i, at, who, words in CUES:
    x, r = sf.read(f'{V}/{i}.wav'); assert r == R
    x = x / np.sqrt((x ** 2)[np.abs(x) > .02].mean()) * .16; d = len(x) / R
    add(x, at)
    amp = [float(np.sqrt((x[int(k * R / FPS):int((k + 1) * R / FPS)] ** 2).mean())) for k in range(int(d * FPS) + 1) if len(x[int(k * R / FPS):])]
    top = max(amp); w = np.array([len(q) + 1.5 for q in words]); c = np.concatenate([[0], np.cumsum(w) / w.sum()]) * d
    lines.append(dict(id=i, who=who, start=at, end=round(at + d, 3), amp=[round(a / top, 2) for a in amp], words=[dict(t=q, s=round(at + c[k], 3)) for k, q in enumerate(words)]))
for a, b in zip(lines, lines[1:]): assert a['end'] <= b['start'], (a['id'], a['end'], b['start'])
json.dump(dict(duration=DUR, freeze=FREEZE, lines=lines), open('src/ep01/timing.json', 'w'), indent=1)
sf.write('/tmp/ep01.wav', np.tanh(mix), R)
subprocess.run('ffmpeg -v error -y -i /tmp/ep01.wav -af loudnorm=I=-12.7:TP=-1.5:LRA=11 -ar 48000 -ac 2 -b:a 192k public/ep01/mix.mp3', shell=True, check=True)
print([(l['id'], l['start'], l['end']) for l in lines])
