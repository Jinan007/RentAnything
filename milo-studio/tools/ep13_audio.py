"""Builds public/ep13/mix.mp3 and src/ep13/timing.json. usage (from milo-studio): ep13_audio.py audio/ep13"""
import os, sys, json, subprocess, numpy as np, soundfile as sf
V = sys.argv[1]; R = 48000; FPS = 30
SCRIPT = [  # id, gap after the previous line (negative = talks over it), words
    ('milo1', .12, 'Why am I here?'), ('gus1', .25, 'Hurry up, Milo!'),
    ('milo2', .85, 'Hurry up what?'), ('brain1', .2, 'I just had it.'), ('milo3', .3, 'Was it a snack?'), ('brain2', .15, "It's always a snack."),
    ('milo4', .3, 'Got it!'), ('gus2', 1.25, "That's a sandwich."), ('milo5', .3, "You're welcome."),
    ('grandma1', 1.9, 'Lovely pool, dear.'), ('gus3', .4, 'THE BUCKET!'), ('milo6', .25, 'Right! The bucket!'),
    ('milo7', 2.1, "It's gone."), ('brain3', .3, 'Doorways do that.')]
voice = {}; at = {}; end = {}; t = 0
for i, gap, _ in SCRIPT:
    x, r = sf.read(f'{V}/{i}.flac'); assert r == R
    voice[i] = x; at[i] = round((t + gap) * FPS) / FPS; t = end[i] = at[i] + len(x) / R
E = dict(freeze=end['gus1'] + .1, unfreeze=at['milo4'] - .12, dash=end['milo4'] + .05, back=at['gus2'] - .2, pic=end['milo5'] + .12, spit=at['gus3'] - .06, run=end['milo6'] + .05, freeze2=end['milo6'] + .8, tail=end['brain3'] + .75)  # tail = one finger goes up, and it is frame 0 again
E['unfreeze2'] = E['tail']
E = {k: round(v * FPS) / FPS for k, v in E.items()}
DUR = E['tail'] + 9 / FPS; STOPS = [(E['freeze'], E['unfreeze']), (E['freeze2'], E['unfreeze2'])]; HUSH = (E['pic'], at['grandma1'] - .1)  # HUSH: only the music stops
N = int(DUR * R); T = np.arange(N) / R; rng = np.random.default_rng(4); mix = np.zeros(N)
def add(x, at, g=1.0):
    i = int(at * R); x = x[max(0, -i):]; i = max(0, i); over = x[max(0, N - i):][:R]; x = x[:max(0, N - i)]; mix[i:i + len(x)] += x * g; mix[:len(over)] += over * g  # what runs past the end rings on at the start: the video loops
def env(n, a=.004, d=.2): t = np.arange(n) / R; return np.minimum(1, t / a) * np.exp(-t / d)
def lowpass(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / R); return np.fft.irfft(X / (1 + (f / fc) ** 4), len(x))
def beep(f, d, g=.3):
    t = np.arange(int(d * R)) / R; e = np.minimum(1, np.minimum(t / .004, (d - t) / .01)); return g * e * (np.sin(2 * np.pi * f * t) + .3 * np.sin(6 * np.pi * f * t))
# --- soft bossa keys that tape-stop whenever the world freezes
CH = [[55, 59, 62, 66], [52, 55, 59, 62], [57, 60, 64, 67], [50, 54, 57, 60]]; rate = np.ones(N); live = np.ones(N)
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
    if i % 2 == 0:  # shaker
        n = int(.06 * R); x = np.diff(np.random.default_rng(300 + i % 4).standard_normal(n + 1)) * env(n, .004, .015); np.add.at(music, (int(t * R) + np.arange(n)) % M, x * (.012 if i % 4 else .022))
music = np.interp(np.cumsum(rate) - 1, np.arange(M), music, period=M) * (rate > 0)
def sfx(name):  # ElevenLabs sound, or None if that one was never made
    p = f'{V}/sfx_{name}.mp3'
    if not os.path.exists(p): return None
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').astype(float); return x / np.abs(x).max()
room = sfx('none')
if room is None: hum = lowpass(rng.standard_normal(N), 500); hum *= .012 / hum.std() * live
else:  # the room, crossfaded over the loop join
    k = np.clip((T - T[-1] + .5) / .5, 0, 1); n = np.arange(N); hum = room[(n + R) % len(room)] * (1 - k) + room[(n - N + R) % len(room)] * k; hum *= .016 / hum.std() * live
duck = np.ones(N)
for i in at: duck[int(at[i] * R):int(end[i] * R)] = .6
mix += lowpass(music, 6500) * .72 * lowpass(duck, 6) + hum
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
def rustle(when, d=.3, g=.12, seed=1): x = np.diff(noise(d + 1 / R, 5200, seed)); x = x[:int(d * R)]; add(norm(x) * np.sin(np.pi * np.arange(len(x)) / len(x)) * (.55 + .45 * np.sin(np.arange(len(x)) / R * 2 * np.pi * 17)), when, g)
def shred(when, d, g=.13):  # a small motor chewing paper
    n = int(d * R); u = np.arange(n) / R; f = 118 + 16 * np.exp(-u * 6) - 14 * np.sin(np.pi * np.clip(u / d, 0, 1)); q = np.cumsum(f) / R
    x = .5 * np.sign(np.sin(2 * np.pi * q)) + .5 * norm(np.random.default_rng(9).standard_normal(n)) * (np.sin(2 * np.pi * 31 * u) > .1); x = lowpass(x, 2300) - lowpass(x, 180); add(norm(x) * np.minimum(1, np.minimum(u / .04, (d - u) / .07)), when, g)
def clippers(when, d, g=.16, press=()):  # hair clippers: a buzz that sinks when it meets hair
    n = int(d * R); u = np.arange(n) / R; f = 122 - 26 * np.sum([np.exp(-((u - p) / .09) ** 2) for p in press] or [0 * u], axis=0); q = np.cumsum(f) / R
    x = sum(np.sin(2 * np.pi * q * k) / k for k in (1, 2, 3, 5, 7, 9)) + .35 * norm(noise(d + 1 / R, 5000, 14)[:n]); add(norm(x) * np.minimum(1, np.minimum(u / .03, (d - u) / .05)), when, g)
def honk(when, f, g=.12): tone(lambda u: f * u, .13, .004, .5, g, when); tone(lambda u: f * 1.26 * u, .13, .004, .5, g * .8, when); tone(lambda u: 3 * f * u, .13, .004, .5, g * .3, when)
def squeak(when, d=.22, f=700, g=.07):  # skin on glass
    n = int(d * R); u = np.arange(n) / R; q = np.cumsum(f + 260 * np.sin(np.pi * u / d) + 40 * np.sin(2 * np.pi * 23 * u)) / R; add(norm(np.sin(2 * np.pi * q) + .4 * np.sin(4 * np.pi * q)) * np.sin(np.pi * u / d) ** .7, when, g)
def rattle(when, n=6, g=.2):
    for k in range(n): tap(when + .055 * k, 1500 + 300 * (k % 2), g, 200 + k); thud(when + .055 * k, 120, g * .5, .08)
def ting(when, f=1900, g=.1): tone(lambda u: f * u, .5, .002, .12, g, when); tone(lambda u: f * 2.7 * u, .3, .002, .05, g * .5, when)
for w in (at['gus1'] - .08, E['freeze'] + .12, at['brain1'] - .08, at['brain2'] - .06, E['dash'], E['dash'] + .3, E['back'], at['milo5'] - .1, at['gus3'] - .08, at['milo6'] - .1, E['run'], at['brain3'] - .06, E['tail'] + .02): whoosh(w)
for a, b in STOPS: tone(lambda u: 38 * u + 6 * (1 - np.exp(-u * 9)), 1.0, .004, .3, .45, a); z = sfx('freeze'); z[-1200:] *= np.linspace(1, 0, 1200); add(z, a + .06 - len(z) / R, .4)
pop(E['freeze'] + .26, 300, .16)
spray = noise(DUR + .1, 3800, 21)[:N] - noise(DUR + .1, 700, 21)[:N]; k = np.clip((T - T[-1] + .3) / .3, 0, 1); spray = spray * (1 - k) + spray[::-1] * k  # the leak never stops, except when the world does
near = np.full(N, .4)
for a, b in ((at['gus1'] - .08, E['freeze']), (E['back'], E['run'])): near[(T >= a) & (T < b)] = 1
near[(T >= E['pic']) & (T < at['grandma1'] - .1)] = .55; mix += spray / spray.std() * .022 * lowpass(near, 8) * np.clip(live + (T >= E['pic']) * (T < E['freeze2']), 0, 1) * lowpass(duck, 6)
def blub(when, f=300, g=.12): tone(lambda u: f * u + 1500 * u ** 2, .13, .006, .04, g, when)
def splash(when, g=.3, d=.4, seed=61): n = int(d * R); add(norm(noise(d + 1 / R, 3000, seed)[:n]) * env(n, .008, .1), when, g); blub(when + .12, 260, g * .4); blub(when + .2, 340, g * .3)
for k in range(9): rustle(E['freeze'] + .45 + .13 * k, .13, .22, 100 + k)                                                    # every file in the cabinet
thud(at['brain1'] - .16, 150, .25, .1); ting(at['brain1'] - .12, 900, .07)                                                   # the last drawer: empty
ping(E['unfreeze'] + .02, .13)
for k in range(5): tap(E['dash'] + .04 + .085 * k, 1500, .3, 70 + k); thud(E['dash'] + .04 + .085 * k, 110, .16, .07)       # running feet
thud(E['dash'] + .27, 85, .35, .14); pop(E['dash'] + .62, 380, .16); splash(E['back'] - .08, .4)                              # the fridge, over the bucket, in
tap(E['pic'] + .02, 900, .5, 62); pop(E['pic'] + .02, 220, .2)                                                              # sandwich, meet mouth. Silence, almost
for k in range(5): blub(E['pic'] + .5 + .21 * k, 260 + 60 * (k % 3), .09)
squeak(at['grandma1'] - .5, .3, 420, .05)                                                                                   # rubber ring
pop(E['spit'], 260, .3); splash(E['spit'] + .62, .25, .4, 63)
for k in range(5): tap(E['run'] + .1 + .1 * k, 1500, .3, 80 + k); thud(E['run'] + .1 + .1 * k, 110, .16, .07)
splash(E['run'], .3, .4, 64)
for k in range(2): thud(at['milo7'] - .7 + .28 * k, 58, .3, .16); thud(at['milo7'] - .61 + .28 * k, 50, .2, .16)             # his heart
shred(at['brain3'] - .1, end['brain3'] - at['brain3'] + .55, .07); ting(end['brain3'] + .5, 1500, .1)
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
json.dump(dict(duration=float(DUR), events=E, lines=lines), open('src/ep13/timing.json', 'w'), indent=1)
sf.write('/tmp/ep13.wav', np.tanh(mix), R)
subprocess.run('ffmpeg -v error -y -i /tmp/ep13.wav -af loudnorm=I=-12:TP=-1.5:LRA=11 -ar 48000 -ac 2 -b:a 192k public/ep13/mix.mp3', shell=True, check=True)
print('length', DUR, {k: round(v, 2) for k, v in E.items()}); print([(l['id'], round(l['start'], 2)) for l in lines])
