"""Builds public/ep04/mix.mp3 and src/ep04/timing.json. usage (from milo-studio): ep04_audio.py audio/ep04"""
import os, sys, json, subprocess, numpy as np, soundfile as sf
V = sys.argv[1]; R = 48000; FPS = 30
SCRIPT = [  # id, gap after the previous line (negative = talks over it), words
    ('gus1', .1, 'Where are you?'), ('milo1', .14, 'On my way!'),
    ('milo2', .88, "I'm still in bed."), ('brain1', .14, "He doesn't know that."),
    ('gus2', .34, "I don't hear traffic."), ('brain2', .2, 'Be the traffic.'), ('milo3', .4, 'Vroom. Beep beep.'), ('gus3', .34, 'Turn your camera on.'),
    ('brain3', .86, 'Drive the bed.'), ('gus4', 1.3, 'Is that a pillow?'), ('milo4', .34, 'Airbag.'), ('gus5', 2.25, 'Okay. Drive safe.'),
    ('brain4', .24, 'He bought it!'), ('milo5', .66, 'Wait. Where are you?'), ('gus6', .36, 'On my way!'), ('denise1', .62, "Nobody's coming.")]  # then Gus calls again, which is frame 0
voice = {}; at = {}; end = {}; t = 0
for i, gap, _ in SCRIPT:
    x, r = sf.read(f'{V}/{i}.flac'); assert r == R
    voice[i] = x; at[i] = round((t + gap) * FPS) / FPS; t = end[i] = at[i] + len(x) / R
E = dict(freeze=end['milo1'] + .36, unfreeze=end['brain1'] + .1, freeze2=end['gus3'] + .06, shades=at['brain3'] + .42, drive=end['brain3'] + .1, puff=at['milo4'] + .04, tree=end['milo4'] + .3, tree2=end['milo4'] + 1.2,
         honk=end['brain4'] + .2, twist=at['gus6'] - .1, bistro=at['denise1'] - .1, blow=end['denise1'] + .16, tail=end['denise1'] + .86)  # tail = the phone rings again, just before "Where are you?"
E = {k: round(v * FPS) / FPS for k, v in E.items()}
DUR = E['tail'] + 21 / FPS; STOPS = [(E['freeze'], E['unfreeze']), (E['freeze2'], E['drive'])]; HUSH = (end['milo4'] + .06, at['gus5'] - .05)  # HUSH: only the music stops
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
room = None
if room is None: hum = lowpass(rng.standard_normal(N), 500); hum *= .012 / hum.std() * live
else:  # the shop, crossfaded over the loop join
    k = np.clip((T - T[-1] + .5) / .5, 0, 1); n = np.arange(N); hum = room[n % len(room)] * (1 - k) + room[(n - N) % len(room)] * k; hum *= .02 / hum.std() * live
duck = np.ones(N)
for i in at: duck[int(at[i] * R):int(end[i] * R)] = .6
mix += lowpass(music, 2600) * .72 * lowpass(duck, 6) + hum
# --- effects
def tone(fn, d, a, dec, g, when): n = int(d * R); tt = np.arange(n) / R; add(np.sin(2 * np.pi * fn(tt)) * env(n, a, dec), when, g)
def whoosh(when, d=.32, g=.12): n = int(d * R); x = np.diff(lowpass(rng.standard_normal(n + 1), 1800)); add(g * x / np.abs(x).max() * np.sin(np.pi * np.arange(n) / n) ** 2, when)
def noise(d, fc, seed=1): return lowpass(np.random.default_rng(seed).standard_normal(int(d * R)), fc)
def norm(x): return x / np.abs(x).max()
def ring_sound():  # a phone ringing and shaking on a wooden table
    n = int(.62 * R); u = np.arange(n) / R; on = lowpass(((u % .31) < .2) * 1.0, 60)
    return norm((np.sign(np.sin(2 * np.pi * 148 * u)) * .4 + .3 * norm(noise(.62, 900, 3)) + .3 * np.sin(2 * np.pi * 1175 * u) + .24 * np.sin(2 * np.pi * 1480 * u)) * on)
def honk_sound():  # two squeaky toy honks
    n = int(.42 * R); u = np.arange(n) / R; on = ((u < .13) | ((u > .2) & (u < .4))) * 1.0; f = 392 + 30 * np.sin(2 * np.pi * 9 * u); q = 2 * np.pi * np.cumsum(f) / R
    return norm(lowpass(np.sign(np.sin(q)) + .8 * np.sign(np.sin(q * 1.26)), 2600) * lowpass(on, 70))
def cardboard_sound(d=.8, seed=5):
    n = int(d * R); u = np.arange(n) / R; g = np.random.default_rng(seed); x = norm(noise(d, 1500, seed)) * .6 + .5 * norm(np.diff(lowpass(g.standard_normal(n + 1), 3200))); return norm(x * (.35 + .65 * np.abs(np.sin(2 * np.pi * 7.5 * u)) ** 3) * np.sin(np.pi * u / d) ** .6)
def candle_sound(): n = int(.4 * R); u = np.arange(n) / R; return norm(noise(.4, 1100, 9)) * np.minimum(1, u / .03) * np.exp(-u / .1)
fx = lambda name, make: sfx(name) if sfx(name) is not None else make()
for w in (at['milo1'] - .12, E['freeze'] + .12, at['brain2'] - .1, E['drive'] - .12, E['twist'] - .12, E['bistro'] - .1): whoosh(w)
z = fx('ring', ring_sound)[:int(.62 * R)].copy(); z[-900:] *= np.linspace(1, 0, 900); add(z, E['tail'] + .02, .3)   # Gus calls again
for a, b in STOPS: tone(lambda u: 38 * u + 6 * (1 - np.exp(-u * 9)), 1.0, .004, .3, .45, a); z = sfx('freeze'); z[-1200:] *= np.linspace(1, 0, 1200); add(z, a + .06 - len(z) / R, .4)
tone(lambda u: 420 * u + 1500 * u ** 2, .22, .005, .1, .16, E['freeze'] + .2)                                    # Brain pops up
for w in (at['brain1'] - .16, at['brain1'] - .04): add(norm(noise(.05, 5200, 6)) * env(int(.05 * R), .001, .009), w, .16)   # the gloves
for m in (2093, 3136): tone(lambda u, m=m: m * u, .5, .002, .13, .07, E['shades'] + .1)                         # sunglasses: ting
for k, w in enumerate((.62, .76)): tone(lambda u: 1400 * u, .05, .002, .012, .1, E['freeze2'] + w - .4)          # gulp-like ticks
for k in range(3): tone(lambda u: 85 * u - 40 * u ** 2, .14, .003, .05, .3, E['drive'] + .02 + .09 * k)          # the bed becomes a car
def idle(a, b):  # a small, very unconvincing engine
    n = int((b - a) * R); u = np.arange(n) / R; q = 2 * np.pi * 46 * u + .8 * np.sin(2 * np.pi * 3.1 * u); e = np.minimum(1, np.minimum(u / .1, (b - a - u) / .1)); add(lowpass(np.sign(np.sin(q)) * (.6 + .4 * np.sin(2 * np.pi * 11.5 * u)), 260) * e, a, .06)
idle(E['drive'], at['milo5'] - .15)
card = sfx('cardboard')
for k, w in enumerate((E['drive'] + .15, E['tree'], E['tree2'])): add((card if card is not None else cardboard_sound(seed=5 + k))[:int(.85 * R)], w, .1 if not k else .24)
tone(lambda u: 90 * u + 60 * u ** 2, .3, .004, .1, .4, E['puff']); add(norm(noise(.3, 900, 12)) * env(int(.3 * R), .01, .09), E['puff'], .22)   # the airbag
h = fx('honk', honk_sound)[:int(1.0 * R)]; add(h, E['honk'], .3)
add(cardboard_sound(.5, 31), E['twist'] + .1, .1); idle(E['twist'], E['bistro'])
for k, m in enumerate((392, 370, 349, 330)): tone(lambda u, m=m: m * u + .06 * np.sin(2 * np.pi * 5.5 * u), .42 if k == 3 else .2, .01, .16, .06, at['denise1'] + .02 + .15 * k)     # nobody came
r2 = sfx('restaurant')
if r2 is not None: n = int((E['tail'] - E['bistro']) * R); z = np.resize(r2, n) * np.minimum(1, np.minimum(np.arange(n), n - np.arange(n)) / 2400); add(z, E['bistro'], .1)
add(fx('candle', candle_sound), E['blow'], .3)
# --- voices
def phone(x):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / R); y = np.fft.irfft(X * (1 / (1 + (180 / np.maximum(f, 1)) ** 4)) / (1 + (f / 4600) ** 6), len(x)); y = .5 * y + .5 * x; return y * np.sqrt((x ** 2).mean() / (y ** 2).mean())
starts = json.load(open(f'{V}/words.json')); lines = []
def shapes(word):
    """Letters to mouth shapes, so the mouth follows the word and not only the volume."""
    out = []
    for c in word.lower():
        k = 'talkA' if c == 'a' else 'talkE' if c in 'eiyksztdnlrcgh' else 'o' if c in 'ouwq' else 'flat' if c in 'mbpfv' else None
        if k and (not out or out[-1] != k): out.append(k)
    return out
for i, _, text in SCRIPT:
    who = i.rstrip('0123456789'); words = text.split(); x = voice[i]; x = x / np.sqrt((x ** 2)[np.abs(x) > .02].mean()) * .16; d = len(x) / R; add(phone(x) if who == 'gus' and i != 'gus6' else x, at[i], 1.0)  # Gus is on the phone until we meet him
    F = R / FPS; amp = [float(np.sqrt((x[int(k * F):int((k + 1) * F)] ** 2).mean())) for k in range(int(np.ceil(d * FPS))) if len(x[int(k * F):int((k + 1) * F)])]
    top = max(amp); c = np.array(starts[i] + [d]); assert len(c) == len(words) + 1, i; mouth = []
    for k, a in enumerate(amp):
        u = (k + .5) / FPS; n = max(0, min(len(words) - 1, int(np.searchsorted(c, u, 'right')) - 1)); sh = shapes(words[n]); mouth.append('flat' if a / top < .1 else sh[min(len(sh) - 1, int(max(0, u - c[n]) / (c[n + 1] - c[n]) * len(sh)))])
    lines.append(dict(id=i, who=who, start=at[i], end=round(end[i], 3), amp=[round(a / top, 2) for a in amp], mouth=mouth, words=[dict(t=q, s=round(at[i] + c[k], 3)) for k, q in enumerate(words)]))
json.dump(dict(duration=float(DUR), events=E, lines=lines), open('src/ep04/timing.json', 'w'), indent=1)
sf.write('/tmp/ep04.wav', np.tanh(mix), R)
subprocess.run('ffmpeg -v error -y -i /tmp/ep04.wav -af loudnorm=I=-12:TP=-1.5:LRA=11 -ar 48000 -ac 2 -b:a 192k public/ep04/mix.mp3', shell=True, check=True)
print('length', DUR, {k: round(v, 2) for k, v in E.items()}); print([(l['id'], round(l['start'], 2)) for l in lines])
