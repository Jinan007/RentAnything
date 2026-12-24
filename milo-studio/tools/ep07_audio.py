"""Builds public/ep07/mix.mp3 and src/ep07/timing.json. usage (from milo-studio): ep07_audio.py audio/ep07"""
import os, sys, json, subprocess, numpy as np, soundfile as sf
V = sys.argv[1]; R = 48000; FPS = 30
SCRIPT = [  # id, gap after the previous line (negative = talks over it), words
    ('brain1', .08, "He's following us."), ('milo1', .12, 'We just said bye.'),
    ('brain2', .5, "So we can't be here."), ('milo2', .14, 'What do I do?'), ('brain3', .12, 'Tie your shoe. Forever.'),
    ('gus1', .46, 'Take your time.'), ('milo3', .22, "He's waiting!"), ('brain4', .14, 'Be a plant.'),
    ('milo4', .72, "It's working."), ('denise1', .56, "Plants don't wear shoes."), ('brain5', .2, 'Lose the shoes.'),
    ('gus2', 2.35, 'I think Milo hates me.'), ('milo5', .5, "He's sad!"), ('brain6', .12, "Plants don't care."),
    ('milo6', .5, 'Gus! Hi!'), ('gus3', .18, 'Milo! Okay, bye!'), ('milo7', .1, 'Bye!')]  # then they both turn the same way, which is frame 0
voice = {}; at = {}; end = {}; t = 0
for i, gap, _ in SCRIPT:
    x, r = sf.read(f'{V}/{i}.flac'); assert r == R
    voice[i] = x; at[i] = round((t + gap) * FPS) / FPS; t = end[i] = at[i] + len(x) / R
E = dict(freeze=end['milo1'] + .2, unfreeze=end['brain3'] + .12, plant=end['brain4'] + .1, sweep=at['denise1'] - .44, shoes=end['brain5'] + .06, pic=end['brain5'] + .5, bird=end['brain5'] + .9,
         sit=at['gus2'] - .62, freeze2=end['gus2'] + .3, unfreeze2=end['brain6'] + .1, burst=at['milo6'] - .22, hug=at['gus3'] + .06, wave=at['milo7'] - .16, tail=end['milo7'] + .92)  # tail = they walk off, the same way
E = {k: round(v * FPS) / FPS for k, v in E.items()}
DUR = E['tail'] + 18 / FPS; STOPS = [(E['freeze'], E['unfreeze']), (E['freeze2'], E['unfreeze2'])]; HUSH = (E['pic'], E['sit'])  # HUSH: only the music stops
N = int(DUR * R); T = np.arange(N) / R; rng = np.random.default_rng(4); mix = np.zeros(N)
def add(x, at, g=1.0):
    i = int(at * R); x = x[max(0, -i):]; i = max(0, i); over = x[max(0, N - i):][:R]; x = x[:max(0, N - i)]; mix[i:i + len(x)] += x * g; mix[:len(over)] += over * g  # what runs past the end rings on at the start: the video loops
def env(n, a=.004, d=.2): t = np.arange(n) / R; return np.minimum(1, t / a) * np.exp(-t / d)
def lowpass(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / R); return np.fft.irfft(X / (1 + (f / fc) ** 4), len(x))
def beep(f, d, g=.3):
    t = np.arange(int(d * R)) / R; e = np.minimum(1, np.minimum(t / .004, (d - t) / .01)); return g * e * (np.sin(2 * np.pi * f * t) + .3 * np.sin(6 * np.pi * f * t))
# --- morning music: soft bossa keys that tape-stop whenever the world freezes
CH = [[57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71]]; rate = np.ones(N); live = np.ones(N)
for a, b in STOPS + [HUSH]:
    s = (T >= a) & (T < b); rate[s] = np.clip(1 - (T[s] - a) / .4, 0, 1); live[s] = np.exp(-(T[s] - a) / .06)
M = int(round(rate.sum())); music = np.zeros(M); STEPS = 32 * round(M / R / (32 * .22)); beat = M / R / STEPS  # whole phrases, so the end runs into the start
for i in range(STEPS):
    t = i * beat
    ch = CH[(i // 8) % 4]; notes = [ch[0] - 12] if i % 4 == 0 else []
    if i % 8 in (1, 3, 6): notes += ch[1:]
    if i % 16 in (10, 12, 13): notes += [ch[(i * 7) % 4] + 12]
    for m in notes:
        f = 440 * 2 ** ((m - 69) / 12); n = int(.6 * R); tt = np.arange(n) / R
        x = (np.sin(2 * np.pi * f * tt) + .25 * np.sin(4 * np.pi * f * tt)) * env(n, .008, .22); np.add.at(music, (int(t * R) + np.arange(n)) % M, x * .1)  # notes ring over the join
music = np.interp(np.cumsum(rate) - 1, np.arange(M), music, period=M) * (rate > 0)
def sfx(name):  # ElevenLabs sound, or None if that one was never made
    p = f'{V}/sfx_{name}.mp3'
    if not os.path.exists(p): return None
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').astype(float); return x / np.abs(x).max()
room = sfx('office')
if room is None: hum = lowpass(rng.standard_normal(N), 500); hum *= .012 / hum.std() * live
else:  # the room, crossfaded over the loop join
    k = np.clip((T - T[-1] + .5) / .5, 0, 1); n = np.arange(N); hum = room[(n + R) % len(room)] * (1 - k) + room[(n - N + R) % len(room)] * k; hum *= .016 / hum.std() * live
duck = np.ones(N)
for i in at: duck[int(at[i] * R):int(end[i] * R)] = .6
mix += lowpass(music, 2600) * .72 * lowpass(duck, 6) + hum
# --- effects
def tone(fn, d, a, dec, g, when): n = int(d * R); tt = np.arange(n) / R; add(np.sin(2 * np.pi * fn(tt)) * env(n, a, dec), when, g)
def whoosh(when, d=.32, g=.12): n = int(d * R); x = np.diff(lowpass(rng.standard_normal(n + 1), 1800)); add(g * x / np.abs(x).max() * np.sin(np.pi * np.arange(n) / n) ** 2, when)
def noise(d, fc, seed=1): return lowpass(np.random.default_rng(seed).standard_normal(int(d * R)), fc)
def norm(x): return x / np.abs(x).max()
def creak(d=.34, f=310):  # an old hinge
    n = int(d * R); u = np.arange(n) / R; q = f * u + 260 * u ** 2; return norm(np.sign(np.sin(2 * np.pi * q)) * (.5 + .5 * np.sin(2 * np.pi * 38 * u)) * np.sin(np.pi * u / d))
def thud(when, f=80, g=.45, d=.24): tone(lambda u: f * u - f * .5 * u ** 2, d, .003, .08, g, when)
def tap(when, fc=2600, g=.3, seed=41): add(norm(noise(.12, fc, seed)) * env(int(.12 * R), .001, .02), when, g)
def pop(when, f, g=.13): tone(lambda u: f * u + 900 * u ** 2, .1, .003, .03, g, when)
def ping(when, g=.13):
    for k, m in enumerate((1175, 1568)): tone(lambda u, m=m: m * u, .6, .003, .16, g, when + .09 * k)
STEPS_PER_S = 1.15 / .42                                                                                        # scene.ts walks at the same pace
k = 0
while True:  # two pairs of feet, exactly together
    w = E['freeze'] - (k + .5) / STEPS_PER_S
    if w < -18 / FPS: break
    w = w if w >= 0 else DUR + w
    thud(w, 120, .2, .1); tap(w, 1700, .16, int(k * 2) + 70); tap(w + .012, 1300, .12, int(k * 2) + 90); k += 1
for w in (E['freeze'] + .12, at['milo2'] - .1, E['unfreeze'], at['milo3'] - .1, E['plant'], E['sweep'], E['pic'], E['sit'], at['milo5'] - .1, E['burst'], E['tail'] - .04): whoosh(w)
for a, b in STOPS: tone(lambda u: 38 * u + 6 * (1 - np.exp(-u * 9)), 1.0, .004, .3, .45, a); z = sfx('freeze'); z[-1200:] *= np.linspace(1, 0, 1200); add(z, a + .06 - len(z) / R, .4)
tone(lambda u: 300 * u - 260 * u ** 2, .24, .004, .1, .16, E['unfreeze'] + .04)                                 # down he goes
for k in range(5): tap(E['unfreeze'] + .4 + .2 * k, 3200, .09, 100 + k)                                          # laces
def rustle(when, d=.3, g=.12, seed=1): x = np.diff(noise(d + 1 / R, 5200, seed)); x = x[:int(d * R)]; add(norm(x) * np.sin(np.pi * np.arange(len(x)) / len(x)) * (.55 + .45 * np.sin(np.arange(len(x)) / R * 2 * np.pi * 17)), when, g)
rustle(E['plant'] - .06, .34, .2); thud(E['plant'] + .1, 90, .4)
for k in range(5):  # the pot shuffles
    w = E['plant'] + .3 + .26 * k
    if w < E['sweep'] - .1: thud(w + .15, 130, .26, .12); tap(w + .15, 900, .2, 120 + k); rustle(w, .14, .07, 130 + k)
for k in range(5): rustle(E['sweep'] + .06 + .34 * k, .26, .11, 140 + k)                                          # broom
for k in range(2): pop(E['shoes'] + .02 + .1 * k, 300 + 120 * k, .2); thud(E['shoes'] + .5 + .13 * k, 150 - 20 * k, .34, .12); tap(E['shoes'] + .5 + .13 * k, 1200, .22, 150 + k)
for k in range(5): tap(E['bird'] - .34 + .07 * k, 900, .08, 160 + k)                                             # wings
for q in (E['bird'] + .22, E['bird'] + .36): tone(lambda u: 2900 * u + 3600 * u ** 2, .09, .006, .05, .07, q)      # the only one with something to say
thud(E['sit'] + .5, 74, .4); tone(lambda u: 300 * u - 90 * u ** 2, .5, .03, .2, .05, E['sit'] + .5)               # he sits down
tone(lambda u: 330 * u + 900 * u ** 2, .26, .004, .1, .18, E['burst']); rustle(E['burst'], .6, .26, 170); thud(E['burst'] + .24, 84, .4)
for k, m in enumerate((523, 659, 784)): tone(lambda u, m=m: m * u, .5, .006, .16, .06, E['hug'] + .2 + .07 * k)     # friends
thud(E['hug'] + .2, 95, .34)
# --- voices
starts = json.load(open(f'{V}/words.json')); lines = []
def shapes(word):
    """Letters to mouth shapes, so the mouth follows the word and not only the volume."""
    out = []
    for c in word.lower():
        k = 'talkA' if c == 'a' else 'talkE' if c in 'eiyksztdnlrcgh' else 'o' if c in 'ouwq' else 'flat' if c in 'mbpfv' else None
        if k and (not out or out[-1] != k): out.append(k)
    return out
for i, _, text in SCRIPT:
    who = i.rstrip('0123456789'); words = text.split(); x = voice[i]; x = x / np.sqrt((x ** 2)[np.abs(x) > .02].mean()) * .16; d = len(x) / R; add(x, at[i], 1.0)
    F = R / FPS; amp = [float(np.sqrt((x[int(k * F):int((k + 1) * F)] ** 2).mean())) for k in range(int(np.ceil(d * FPS))) if len(x[int(k * F):int((k + 1) * F)])]
    top = max(amp); c = np.array(starts[i] + [d]); assert len(c) == len(words) + 1, i; mouth = []
    for k, a in enumerate(amp):
        u = (k + .5) / FPS; n = max(0, min(len(words) - 1, int(np.searchsorted(c, u, 'right')) - 1)); sh = shapes(words[n]); mouth.append('flat' if a / top < .1 else sh[min(len(sh) - 1, int(max(0, u - c[n]) / (c[n + 1] - c[n]) * len(sh)))])
    lines.append(dict(id=i, who=who, start=at[i], end=round(end[i], 3), amp=[round(a / top, 2) for a in amp], mouth=mouth, words=[dict(t=q, s=round(at[i] + c[k], 3)) for k, q in enumerate(words)]))
json.dump(dict(duration=float(DUR), events=E, lines=lines), open('src/ep07/timing.json', 'w'), indent=1)
sf.write('/tmp/ep07.wav', np.tanh(mix), R)
subprocess.run('ffmpeg -v error -y -i /tmp/ep07.wav -af loudnorm=I=-12:TP=-1.5:LRA=11 -ar 48000 -ac 2 -b:a 192k public/ep07/mix.mp3', shell=True, check=True)
print('length', DUR, {k: round(v, 2) for k, v in E.items()}); print([(l['id'], round(l['start'], 2)) for l in lines])
