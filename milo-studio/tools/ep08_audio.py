"""Builds public/ep08/mix.mp3 and src/ep08/timing.json. usage (from milo-studio): ep08_audio.py audio/ep08"""
import os, sys, json, subprocess, numpy as np, soundfile as sf
V = sys.argv[1]; R = 48000; FPS = 30
SCRIPT = [  # id, gap after the previous line (negative = talks over it), words
    ('milo1', .2, 'He saw it.'),
    ('brain1', .86, 'He hates us.'), ('milo2', .16, "It's been one minute."), ('brain2', .18, 'What did you send?'), ('milo3', .2, 'Hey.'), ('brain3', .2, 'With a period?!'),
    ('milo4', .56, "I'll fix it."), ('denise1', 1.66, 'String delivery.'), ('brain4', .42, "Everyone's a suspect."), ('milo5', .5, 'Even Grandma?'), ('brain5', .14, 'Especially Grandma.'),
    ('milo6', 2.06, 'He replied!'), ('brain6', .84, 'With a period.'), ('milo7', .2, 'What do I say?'), ('brain7', .16, 'Nothing. Look busy.'),
    ('gus1', .92, 'He saw it.'), ('denise2', .58, 'String delivery.')]  # then Milo sends it again, which is frame 0
voice = {}; at = {}; end = {}; t = 0
for i, gap, _ in SCRIPT:
    x, r = sf.read(f'{V}/{i}.flac'); assert r == R
    voice[i] = x; at[i] = round((t + gap) * FPS) / FPS; t = end[i] = at[i] + len(x) / R
E = dict(freeze=end['milo1'] + .26, unfreeze=end['brain3'] + .4, flood=end['milo4'] + .16, door=at['denise1'] - .34, wall=at['brain4'] - .12, circle=at['brain5'] + .5, pic=end['brain5'] + .16, ping=at['milo6'] - .4,
         freeze2=end['milo6'] + .22, unfreeze2=end['brain7'] + .06, flip=end['brain7'] + .14, gus=at['gus1'] - .3, door2=at['denise2'] - .3, tail=end['denise2'] + .42)  # tail = he gives in and sends it again
E = {k: round(v * FPS) / FPS for k, v in E.items()}
DUR = E['tail'] + 32 / FPS; STOPS = [(E['freeze'], E['unfreeze']), (E['freeze2'], E['unfreeze2'])]; HUSH = (E['pic'], E['ping'])  # HUSH: only the music stops
N = int(DUR * R); T = np.arange(N) / R; rng = np.random.default_rng(4); mix = np.zeros(N)
def add(x, at, g=1.0):
    i = int(at * R); x = x[max(0, -i):]; i = max(0, i); x = x[:max(0, N - i)]; mix[i:i + len(x)] += x * g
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
FLOOD = [E['flood'] + 1.0 * (k / 13) ** .72 for k in range(14)]                                                  # fourteen messages, faster and faster (scene.ts uses the same times)
whoosh(E['tail'] + .34, .3, .16); pop(E['tail'] + .5, 520); tap(E['tail'] + 1.0, 3400, .1); tone(lambda u: 880 * u, .3, .003, .07, .07, E['tail'] + 1.0)   # sent ... and seen
for w in (E['freeze'] + .12, at['milo2'] - .1, at['milo4'] - .1, E['door'], E['wall'], at['milo5'] - .1, E['pic'], E['ping'], at['milo7'] - .1, E['gus'], E['door2'], E['tail'] - .04): whoosh(w)
for a, b in STOPS: tone(lambda u: 38 * u + 6 * (1 - np.exp(-u * 9)), 1.0, .004, .3, .45, a); z = sfx('freeze'); z[-1200:] *= np.linspace(1, 0, 1200); add(z, a + .06 - len(z) / R, .4)
tone(lambda u: 420 * u + 1500 * u ** 2, .22, .005, .1, .16, E['freeze'] + .2)                                    # Brain pops up
for k, m in enumerate((220, 262, 247, 208)): tone(lambda u, m=m: m * u + .8 * np.sin(2 * np.pi * 5 * u) / 5, .4 if k == 3 else .13, .01, .16, .08, at['brain1'] - .42 + .11 * k)   # detective music, four notes of it
for k, f in enumerate((2900, 3700, 2400)): tone(lambda u, f=f: f * u, .3, .001, .05 + .02 * k, .07, end['brain3'] + .2 + .035 * k)   # the magnifying glass
for k, q in enumerate(FLOOD): pop(q, 420 + 46 * k); whoosh(q - .05, .12, .03)
for q in (E['door'] - .3, E['door'] - .16): thud(q, 150, .32, .12); tap(q, 1500, .2)                               # knock knock
for q in (E['door'], E['door2']): add(creak(), q + .02, .06)
thud(E['wall'] + .16, 70, .55); tap(E['wall'] + .16, 1200, .3)                                                     # the board lands
for k in range(7): tap(E['wall'] + .4 + .1 * k, 3000 - 120 * k, .24, 50 + k); thud(E['wall'] + .4 + .1 * k, 190 + 14 * k, .16, .08)   # pins
for k in range(5): tone(lambda u, k=k: (520 + 90 * k) * u + 300 * u ** 2, .16, .004, .05, .05, E['wall'] + .62 + .11 * k)   # string, pulled tight
n = int(.42 * R); u = np.arange(n) / R; add(norm(np.sin(2 * np.pi * (1500 * u + 26 * np.sin(2 * np.pi * 5 * u))) * noise(.42, 400, 60)) * np.sin(np.pi * u / .42), E['circle'], .06)   # a squeaky red marker
tone(lambda u: 196 * u, 1.2, .01, .4, .07, E['pic'] + .1); tone(lambda u: 208 * u, 1.2, .01, .4, .05, E['pic'] + .1)   # the board, in silence
ping(E['ping'])
tap(E['flip'] + .16, 1600, .45); thud(E['flip'] + .16, 105, .5)                                                    # face down
tone(lambda u: 330 * u - 60 * u ** 2, .4, .004, .16, .08, E['gus'] + .02)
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
json.dump(dict(duration=float(DUR), events=E, lines=lines), open('src/ep08/timing.json', 'w'), indent=1)
sf.write('/tmp/ep08.wav', np.tanh(mix), R)
subprocess.run('ffmpeg -v error -y -i /tmp/ep08.wav -af loudnorm=I=-12:TP=-1.5:LRA=11 -ar 48000 -ac 2 -b:a 192k public/ep08/mix.mp3', shell=True, check=True)
print('length', DUR, {k: round(v, 2) for k, v in E.items()}); print([(l['id'], round(l['start'], 2)) for l in lines])
