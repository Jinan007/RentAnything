"""Builds public/ep05/mix.mp3 and src/ep05/timing.json. usage (from milo-studio): ep05_audio.py audio/ep05"""
import os, sys, json, subprocess, numpy as np, soundfile as sf
V = sys.argv[1]; R = 48000; FPS = 30
SCRIPT = [  # id, gap after the previous line (negative = talks over it), words
    ('denise1', .1, 'Enjoy your meal.'), ('milo1', .14, 'You too!'),
    ('milo2', .9, "She's not eating."), ('brain1', .14, 'Then make it true.'),
    ('milo3', .36, 'Please. Sit.'), ('denise2', .44, 'Finally.'),
    ('brain2', .98, 'She needs a waiter.'), ('milo4', .5, "I'm a customer."), ('brain3', .12, 'Not anymore.'), ('grandma1', .24, 'Excuse me, young man?'),
    ('brain4', 2.3, 'Employee of the month!'), ('milo5', .5, "It's been four minutes."), ('gus1', .4, "Sorry I'm late."),
    ('milo6', .34, 'Enjoy your meal.'), ('gus2', .2, 'You too!'), ('denise3', 1.56, "Break's over.")]  # then she serves the next plate, which is frame 0
voice = {}; at = {}; end = {}; t = 0
for i, gap, _ in SCRIPT:
    x, r = sf.read(f'{V}/{i}.flac'); assert r == R
    voice[i] = x; at[i] = round((t + gap) * FPS) / FPS; t = end[i] = at[i] + len(x) / R
E = dict(freeze=end['milo1'] + .44, unfreeze=end['brain1'] + .08, slurp=end['denise2'] + .1, apron=end['brain2'] + .1, hands=end['grandma1'] + .02, pic=end['grandma1'] + .86, flash=end['brain4'] + .06, proof=at['milo5'] - .1, gus=at['gus1'] - .14, serve=end['milo6'] - .12,
         freeze2=end['gus2'] + .34, unfreeze2=at['denise3'] - .24, tail=end['denise3'] + .8)  # tail = she brings a fresh plate, just before "Enjoy your meal"
E = {k: round(v * FPS) / FPS for k, v in E.items()}
DUR = E['tail'] + 21 / FPS; STOPS = [(E['freeze'], E['unfreeze']), (E['freeze2'], E['unfreeze2'])]; HUSH = (E['pic'], at['brain4'] - .06)  # HUSH: only the music stops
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
room = sfx('restaurant')
if room is None: hum = lowpass(rng.standard_normal(N), 500); hum *= .012 / hum.std() * live
else:  # the shop, crossfaded over the loop join
    k = np.clip((T - T[-1] + .5) / .5, 0, 1); n = np.arange(N); hum = room[(n + R) % len(room)] * (1 - k) + room[(n - N + R) % len(room)] * k; hum *= .016 / hum.std() * live
duck = np.ones(N)
for i in at: duck[int(at[i] * R):int(end[i] * R)] = .6
mix += lowpass(music, 2600) * .72 * lowpass(duck, 6) + hum
# --- effects
def tone(fn, d, a, dec, g, when): n = int(d * R); tt = np.arange(n) / R; add(np.sin(2 * np.pi * fn(tt)) * env(n, a, dec), when, g)
def whoosh(when, d=.32, g=.12): n = int(d * R); x = np.diff(lowpass(rng.standard_normal(n + 1), 1800)); add(g * x / np.abs(x).max() * np.sin(np.pi * np.arange(n) / n) ** 2, when)
def noise(d, fc, seed=1): return lowpass(np.random.default_rng(seed).standard_normal(int(d * R)), fc)
def norm(x): return x / np.abs(x).max()
def clink(d=.3, k=1.0):  # one plate touching another
    n = int(d * R); u = np.arange(n) / R; return norm(sum(g * np.sin(2 * np.pi * f * k * u) * np.exp(-u / q) for f, g, q in ((2350, 1, .05), (3870, .6, .035), (5210, .4, .02), (1240, .5, .03))))
def slurp_sound():  # a long noodle, then the pop
    n = int(.72 * R); u = np.arange(n) / R; g = np.random.default_rng(8); f = 500 + 1500 * (u / .72) ** 1.6; q = 2 * np.pi * np.cumsum(f) / R; x = norm(lowpass(g.standard_normal(n), 3000)) * np.sin(q) * (.55 + .45 * np.sin(2 * np.pi * 27 * u)) * np.minimum(1, np.minimum(u / .05, (.64 - u).clip(0) / .02)); pop = np.zeros(n); m = int(.06 * R); v = np.arange(m) / R; pop[int(.655 * R):int(.655 * R) + m] = np.sin(2 * np.pi * (300 * v + 5200 * v ** 2)) * np.exp(-v / .014); return norm(norm(x) * .8 + pop)
def camera_sound():  # clack, pop, and the flash charging up again
    n = int(.8 * R); u = np.arange(n) / R; x = norm(noise(.8, 5200, 21)) * (np.exp(-u / .008) + .8 * (u > .07) * np.exp(-(u - .07).clip(0) / .01)) + .7 * norm(noise(.8, 1400, 22)) * np.exp(-u / .06); return norm(x + .05 * np.sin(2 * np.pi * (1800 * u + 1500 * u ** 2)) * np.minimum(1, u / .2) * np.exp(-u / .4))
fx = lambda name, make: sfx(name) if sfx(name) is not None else make()
def first(x, lead=.01): i = int(np.nonzero(np.abs(x) > .12)[0][0]); return x[max(0, i - int(lead * R)):]  # start at the hit, not at the silence before it
plate = first(fx('plate', clink))[:int(.5 * R)].copy(); plate[-2400:] *= np.linspace(1, 0, 2400)
add(plate, .05, .3); add(plate, E['serve'] + .06, .3)                                                          # dinner lands on the table
for w in (E['freeze'] + .12, at['milo3'] - .1, at['denise2'] - .16, at['brain2'] - .12, E['pic'] - .1, E['gus'] - .06, at['denise3'] - .1, E['tail'] - .06): whoosh(w)
for a, b in STOPS: tone(lambda u: 38 * u + 6 * (1 - np.exp(-u * 9)), 1.0, .004, .3, .45, a); z = sfx('freeze'); z[-1200:] *= np.linspace(1, 0, 1200); add(z, a + .06 - len(z) / R, .4)
tone(lambda u: 420 * u + 1500 * u ** 2, .22, .005, .1, .16, E['freeze'] + .2)                                    # Brain pops up
for k in range(2): tone(lambda u: 1400 * u, .05, .002, .012, .1, end['milo1'] + .12 + .15 * k)                   # he hears what he said
tone(lambda u: 70 * u - 30 * u ** 2, .2, .003, .07, .34, at['denise2'] - .04)                                    # she sits down
add(fx('slurp', slurp_sound), E['slurp'], .24)
tone(lambda u: 130 * u - 90 * u ** 2, .22, .003, .07, .5, E['apron'] + .1); add(norm(noise(.25, 1500, 12)) * env(int(.25 * R), .004, .06), E['apron'] + .08, .2)   # the apron lands
for k in range(3): tone(lambda u, k=k: (520 + 130 * k) * u + 500 * u ** 2, .12, .004, .05, .13, E['hands'] + .2 * k)   # hand, hand, hand
tone(lambda u: 85 * u - 40 * u ** 2, .2, .003, .07, .4, E['pic'])
st = fx('stack', lambda: np.concatenate([clink(.16, 1 + .06 * k) for k in range(12)])); i = int(np.argmax(np.abs(st) > .5)); st = st[max(0, i - int(1.15 * R)):][:int(2.2 * R)].copy(); st[-4800:] *= np.linspace(1, 0, 4800); add(st, E['pic'] + .1, .26)   # everything he is carrying
add(fx('camera', camera_sound), E['flash'], .34)
for k, m in enumerate((523, 659, 784, 1047)): tone(lambda u, m=m: m * u, .5, .004, .16, .06, E['flash'] + .12 + .07 * k)   # a tiny fanfare
for k in range(3): tone(lambda u: 150 * u - 60 * u ** 2, .09, .003, .03, .16, E['gus'] + .02 + .12 * k)              # slippers
add(norm(noise(.3, 1700, 14)) * env(int(.3 * R), .02, .07), at['denise3'] + .34, .2); tone(lambda u: 70 * u - 30 * u ** 2, .22, .003, .08, .4, end['denise3'] + .2)   # the apron goes, he drops into his chair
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
json.dump(dict(duration=float(DUR), events=E, lines=lines), open('src/ep05/timing.json', 'w'), indent=1)
sf.write('/tmp/ep05.wav', np.tanh(mix), R)
subprocess.run('ffmpeg -v error -y -i /tmp/ep05.wav -af loudnorm=I=-12:TP=-1.5:LRA=11 -ar 48000 -ac 2 -b:a 192k public/ep05/mix.mp3', shell=True, check=True)
print('length', DUR, {k: round(v, 2) for k, v in E.items()}); print([(l['id'], round(l['start'], 2)) for l in lines])
