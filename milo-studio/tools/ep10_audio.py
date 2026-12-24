"""Builds public/ep10/mix.mp3 and src/ep10/timing.json. usage (from milo-studio): ep10_audio.py audio/ep10"""
import os, sys, json, subprocess, numpy as np, soundfile as sf
V = sys.argv[1]; R = 48000; FPS = 30
SCRIPT = [  # id, gap after the previous line (negative = talks over it), words
    ('denise1', .07, 'You like it?'), ('milo1', .3, 'I... love it.'),
    ('brain1', 1.0, 'She built a road.'), ('milo2', .2, 'Should I tell her?'), ('brain2', .14, 'Never. Say it louder.'),
    ('milo3', .4, 'I LOVE it!'), ('denise2', .34, 'Want it shorter?'), ('milo4', .4, '...Yes?'),
    ('brain3', 2.05, "Now it's a crossroads."), ('grandma1', 1.1, 'I only wanted directions.'), ('denise3', .5, "That's eighty."), ('brain4', .14, 'Tip her.'), ('milo5', .3, 'Keep the change.'), ('denise4', .5, "Next one's free."),
    ('milo6', .85, 'I can say no.'), ('brain5', .3, "It's FREE."), ('milo7', .4, "Can't wait!")]
voice = {}; at = {}; end = {}; t = 0
for i, gap, _ in SCRIPT:
    x, r = sf.read(f'{V}/{i}.flac'); assert r == R
    voice[i] = x; at[i] = round((t + gap) * FPS) / FPS; t = end[i] = at[i] + len(x) / R
E = dict(freeze=end['milo1'] + .12, car=end['milo1'] + .5, unfreeze=at['milo3'] - .1, buzz=end['milo4'] + .12, pic=end['milo4'] + 1.05, honk=end['brain3'] + .1, towel=at['grandma1'] - .4, pay=at['milo5'] - .06, stamp=at['denise4'] + .4,
         freeze2=end['denise4'] + .22, unfreeze2=at['milo7'] - .1, week=end['milo7'] + .08, regrow=end['milo7'] + .68, buzz2=end['milo7'] + .98, tail=end['milo7'] + 1.5)  # tail = the last hairs fall, the mirror comes up, and it is frame 0 again
E = {k: round(v * FPS) / FPS for k, v in E.items()}
DUR = E['tail'] + 8 / FPS; STOPS = [(E['freeze'], E['unfreeze']), (E['freeze2'], E['unfreeze2'])]; HUSH = (E['pic'] - .1, at['brain3'] - .1)  # HUSH: only the music stops
N = int(DUR * R); T = np.arange(N) / R; rng = np.random.default_rng(4); mix = np.zeros(N)
def add(x, at, g=1.0):
    i = int(at * R); x = x[max(0, -i):]; i = max(0, i); over = x[max(0, N - i):][:R]; x = x[:max(0, N - i)]; mix[i:i + len(x)] += x * g; mix[:len(over)] += over * g  # what runs past the end rings on at the start: the video loops
def env(n, a=.004, d=.2): t = np.arange(n) / R; return np.minimum(1, t / a) * np.exp(-t / d)
def lowpass(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / R); return np.fft.irfft(X / (1 + (f / fc) ** 4), len(x))
def beep(f, d, g=.3):
    t = np.arange(int(d * R)) / R; e = np.minimum(1, np.minimum(t / .004, (d - t) / .01)); return g * e * (np.sin(2 * np.pi * f * t) + .3 * np.sin(6 * np.pi * f * t))
# --- barber-shop music: soft bossa keys that tape-stop whenever the world freezes
CH = [[53, 57, 60, 64], [50, 53, 57, 60], [55, 58, 62, 65], [48, 52, 55, 58]]; rate = np.ones(N); live = np.ones(N)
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
room = sfx('shop')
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
def rustle(when, d=.3, g=.12, seed=1): x = np.diff(noise(d + 1 / R, 5200, seed)); x = x[:int(d * R)]; add(norm(x) * np.sin(np.pi * np.arange(len(x)) / len(x)) * (.55 + .45 * np.sin(np.arange(len(x)) / R * 2 * np.pi * 17)), when, g)
def shred(when, d, g=.13):  # a small motor chewing paper
    n = int(d * R); u = np.arange(n) / R; f = 118 + 16 * np.exp(-u * 6) - 14 * np.sin(np.pi * np.clip(u / d, 0, 1)); q = np.cumsum(f) / R
    x = .5 * np.sign(np.sin(2 * np.pi * q)) + .5 * norm(np.random.default_rng(9).standard_normal(n)) * (np.sin(2 * np.pi * 31 * u) > .1); x = lowpass(x, 2300) - lowpass(x, 180); add(norm(x) * np.minimum(1, np.minimum(u / .04, (d - u) / .07)), when, g)
def clippers(when, d, g=.16, press=()):  # hair clippers: a buzz that sinks when it meets hair
    n = int(d * R); u = np.arange(n) / R; f = 122 - 26 * np.sum([np.exp(-((u - p) / .09) ** 2) for p in press] or [0 * u], axis=0); q = np.cumsum(f) / R
    x = sum(np.sin(2 * np.pi * q * k) / k for k in (1, 2, 3, 5, 7, 9)) + .35 * norm(noise(d + 1 / R, 5000, 14)[:n]); add(norm(x) * np.minimum(1, np.minimum(u / .03, (d - u) / .05)), when, g)
def honk(when, f, g=.12): tone(lambda u: f * u, .13, .004, .5, g, when); tone(lambda u: f * 1.26 * u, .13, .004, .5, g * .8, when); tone(lambda u: 3 * f * u, .13, .004, .5, g * .3, when)
for w in (E['freeze'] + .12, at['milo2'] - .08, at['brain2'] - .06, E['unfreeze'], at['denise2'] - .1, E['towel'], at['denise3'] - .08, at['brain4'] - .06, E['pay'], at['denise4'] - .1, E['unfreeze2'], E['week'], E['regrow'], E['tail'] + .1): whoosh(w)
for a, b in STOPS: tone(lambda u: 38 * u + 6 * (1 - np.exp(-u * 9)), 1.0, .004, .3, .45, a); z = sfx('freeze'); z[-1200:] *= np.linspace(1, 0, 1200); add(z, a + .06 - len(z) / R, .4)
pop(E['freeze'] + .26, 300, .16)
n = int(1.1 * R); u = np.arange(n) / R; add(norm(lowpass(np.sign(np.sin(2 * np.pi * (58 * u + 8 * u ** 2))), 700)) * np.sin(np.pi * u / 1.1) ** .6, E['car'], .1)   # a very small car
for k in (0, .13): honk(E['car'] + .62 + k, 830, .06)
clippers(at['denise2'] - .16, end['denise2'] - at['denise2'] + .3, .05); clippers(E['buzz'], .9, .2, (.25, .45, .65))
for k in range(12): rustle(E['buzz'] + .14 + .06 * k, .08, .1, 100 + k)
tap(E['pic'] + .02, 900, .25, 33); pop(E['pic'] + .34, 420, .1)                                                               # the hard hat. Silence
for k, f in ((0, 740), (.2, 560), (.34, 930), (.56, 640)): honk(E['honk'] + k, f)
rustle(E['towel'] + .04, .34, .3, 21); thud(E['towel'] + .3, 95, .2, .16)
for k in range(5): rustle(E['pay'] + .1 + .07 * k, .09, .2, 50 + k)
thud(E['stamp'], 105, .6, .18); tap(E['stamp'], 1300, .5, 35); ping(E['stamp'] + .12, .11)                                      # the last box
for k in range(2): thud(at['milo6'] - .56 + .28 * k, 58, .3, .16); thud(at['milo6'] - .47 + .28 * k, 50, .2, .16)             # his heart
for k in range(7): tap(E['week'] + .06 + .062 * k, 2300 + 120 * k, .34, 80 + k)                                                 # seven days
pop(E['regrow'] + .04, 260, .16); clippers(E['buzz2'], .62, .2, (.16, .36))
for k in range(9): rustle(E['buzz2'] + .1 + .055 * k, .08, .1, 130 + k)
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
json.dump(dict(duration=float(DUR), events=E, lines=lines), open('src/ep10/timing.json', 'w'), indent=1)
sf.write('/tmp/ep10.wav', np.tanh(mix), R)
subprocess.run('ffmpeg -v error -y -i /tmp/ep10.wav -af loudnorm=I=-12:TP=-1.5:LRA=11 -ar 48000 -ac 2 -b:a 192k public/ep10/mix.mp3', shell=True, check=True)
print('length', DUR, {k: round(v, 2) for k, v in E.items()}); print([(l['id'], round(l['start'], 2)) for l in lines])
