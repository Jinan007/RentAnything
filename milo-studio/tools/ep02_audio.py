"""Builds public/ep02/mix.mp3 and src/ep02/timing.json. usage (from milo-studio): ep02_audio.py audio/ep02"""
import os, sys, json, subprocess, numpy as np, soundfile as sf
V = sys.argv[1]; R = 48000; FPS = 30
SCRIPT = [  # id, gap after the previous line (negative = talks over it), words
    ('her1', .04, 'Heyyy!'), ('milo1', .08, 'Do I know her?'),
    ('brain1', .62, 'No idea.'), ('brain2', .04, 'Just say hi back.'), ('milo2', .24, 'Heyyy... you!'), ('her2', .5, 'I missed you!'),
    ('grandma1', 1.25, "That wasn't for you, dear."), ('milo3', .45, "My arm's still up."), ('brain3', .08, "Don't lower it."), ('brain4', .06, "They'll know."),
    ('brain5', .32, 'Stretch.'), ('brain6', .34, 'Bigger.'), ('brain7', .4, 'Now point.'),
    ('denise1', 1.62, 'You getting on?'), ('milo4', .3, 'Yes.'), ('milo5', .62, 'I live here.'), ('brain8', .16, 'Not anymore.'),
    ('denise2', 1.85, 'Last stop.'), ('brain9', .42, 'New street.'), ('brain10', .08, 'Fresh start.')]  # and the first thing that happens on the "new" street is frame 0
voice = {}; at = {}; end = {}; t = 0
for i, gap, _ in SCRIPT:
    x, r = sf.read(f'{V}/{i}.flac'); assert r == R
    voice[i] = x; at[i] = round((t + gap) * FPS) / FPS; t = end[i] = at[i] + len(x) / R
E = dict(freeze=end['milo1'] + .1, unfreeze=end['brain2'] + .06, run=end['milo2'] - .12, hug=at['her2'] - .04, crow=end['her2'] + .42, freeze2=end['grandma1'] + .16, unfreeze2=end['brain4'] + .06,
         point=at['brain7'] + .2, bus=end['brain7'] + .5, stop=end['brain7'] + 1.12, sign=end['brain7'] + 1.12, door=at['denise1'] - .3, board=end['milo4'] + .16, drive=end['milo4'] + .5,
         away=end['brain8'] + .06, back=end['brain8'] + .86, stop2=end['brain8'] + 1.5, out=end['denise2'] + .1, leave=end['denise2'] + .5, tail=end['brain10'] + .24)  # tail = the opening shot again, just before "Heyyy!"
E = {k: round(v * FPS) / FPS for k, v in E.items()}
DUR = E['tail'] + 15 / FPS; STOPS = [(E['freeze'], E['unfreeze']), (E['freeze2'], E['unfreeze2'])]
N = int(DUR * R); T = np.arange(N) / R; rng = np.random.default_rng(4); mix = np.zeros(N)
def add(x, at, g=1.0):
    i = int(at * R); x = x[max(0, -i):]; i = max(0, i); x = x[:max(0, N - i)]; mix[i:i + len(x)] += x * g
def env(n, a=.004, d=.2): t = np.arange(n) / R; return np.minimum(1, t / a) * np.exp(-t / d)
def lowpass(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / R); return np.fft.irfft(X / (1 + (f / fc) ** 4), len(x))
def beep(f, d, g=.3):
    t = np.arange(int(d * R)) / R; e = np.minimum(1, np.minimum(t / .004, (d - t) / .01)); return g * e * (np.sin(2 * np.pi * f * t) + .3 * np.sin(6 * np.pi * f * t))
# --- supermarket music: soft bossa keys that tape-stop whenever the world freezes
CH = [[57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71]]; rate = np.ones(N); live = np.ones(N)
for a, b in STOPS:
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
room = sfx('street')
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
def bus_sound():  # stand-in until the recorded one exists: engine, squeal, hiss
    n = int(2 * R); u = np.arange(n) / R; f = 2300 - 500 * u; ph = 2 * np.pi * np.cumsum(f) / R
    return norm(.5 * norm(noise(2, 180)) * np.exp(-((u - .55) / .5) ** 2) + .25 * np.sin(ph) * np.exp(-((u - .62) / .2) ** 2) + .4 * norm(noise(2, 6000, 2)) * (u > .85) * np.exp(-(u - .85).clip(0) / .22))
def door_sound(): n = int(.6 * R); u = np.arange(n) / R; return norm(.7 * norm(noise(.6, 7000, 3)) * np.exp(-u / .16) + np.sin(2 * np.pi * 90 * u) * np.exp(-((u - .32) / .03) ** 2))
def crow_sound(): n = int(.42 * R); u = np.arange(n) / R; ph = np.cumsum(620 - 300 * u) / R; return norm(np.sign(np.sin(2 * np.pi * ph)) * .5 + norm(noise(.42, 2400, 5)) * .5) * np.sin(np.pi * u / .42) ** .6
def engine(a, b, g):  # drives off, or in
    n = int((b - a) * R); u = np.arange(n) / R; x = norm(noise(b - a, 260, 6)) + .5 * np.sin(2 * np.pi * np.cumsum(55 + 40 * u) / R); add(norm(x) * np.sin(np.pi * u / (b - a)) ** .7, a, g)
fx = lambda name, make: sfx(name) if sfx(name) is not None else make()
for w in (E['run'], E['run'] + .3, at['grandma1'] - .2, at['brain5'] - .1, at['brain6'] - .1, E['point'] - .1, E['board'] - .06, E['out'] - .04): whoosh(w)
for j in range(5): tone(lambda u: 120 * u - 60 * u ** 2, .09, .002, .03, .35, E['run'] + .06 + .13 * j)      # running feet
tone(lambda u: 90 * u - 40 * u ** 2, .2, .003, .07, .5, E['hug'])                                           # the hug lands
add(lowpass(fx('crow', crow_sound), 5000), E['crow'], .2)                                                    # nobody says anything
for a, b in STOPS: tone(lambda u: 38 * u + 6 * (1 - np.exp(-u * 9)), 1.0, .004, .3, .45, a); z = sfx('freeze'); z[-1200:] *= np.linspace(1, 0, 1200); add(z, a + .06 - len(z) / R, .4)
for w in (E['freeze'] + .3, E['freeze2'] + .2, at['brain8'] - .12, at['brain9'] - .12): tone(lambda u: 420 * u + 1500 * u ** 2, .22, .005, .1, .16, w)  # Brain pops up
for k, m in (('brain5', 330), ('brain6', 440)): tone(lambda u, m=m: m * u * (1 + .5 * u), .3, .01, .12, .12, end[k] + .02)      # a stretch, badly done
tone(lambda u: 900 * u + 300 * u ** 2, .5, .005, .16, .1, E['point'])                                       # ta-da, there is nothing there
z = fx('bus', bus_sound); add(z, E['bus'] - .1, .5); add(z, E['back'] - .1, .4)
for w in (E['door'], at['denise2'] - .34): add(fx('door', door_sound), w, .32)
tone(lambda u: 70 * u - 30 * u ** 2, .16, .003, .05, .5, E['out'] + .16)                                    # both feet on the "new" street
engine(E['drive'], E['away'] + .75, .16); engine(E['leave'], E['tail'] + .2, .14)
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
    who = i.rstrip('0123456789'); words = text.split(); x = voice[i]; x = x / np.sqrt((x ** 2)[np.abs(x) > .02].mean()) * .16; d = len(x) / R; add(x, at[i], .8 if i == 'her1' else 1.0)
    F = R / FPS; amp = [float(np.sqrt((x[int(k * F):int((k + 1) * F)] ** 2).mean())) for k in range(int(np.ceil(d * FPS))) if len(x[int(k * F):int((k + 1) * F)])]
    top = max(amp); c = np.array(starts[i] + [d]); assert len(c) == len(words) + 1, i; mouth = []
    for k, a in enumerate(amp):
        u = (k + .5) / FPS; n = max(0, min(len(words) - 1, int(np.searchsorted(c, u, 'right')) - 1)); sh = shapes(words[n]); mouth.append('flat' if a / top < .1 else sh[min(len(sh) - 1, int(max(0, u - c[n]) / (c[n + 1] - c[n]) * len(sh)))])
    lines.append(dict(id=i, who=who, start=at[i], end=round(end[i], 3), amp=[round(a / top, 2) for a in amp], mouth=mouth, words=[dict(t=q, s=round(at[i] + c[k], 3)) for k, q in enumerate(words)]))
json.dump(dict(duration=float(DUR), events=E, lines=lines), open('src/ep02/timing.json', 'w'), indent=1)
sf.write('/tmp/ep02.wav', np.tanh(mix), R)
subprocess.run('ffmpeg -v error -y -i /tmp/ep02.wav -af loudnorm=I=-12:TP=-1.5:LRA=11 -ar 48000 -ac 2 -b:a 192k public/ep02/mix.mp3', shell=True, check=True)
print('length', DUR, {k: round(v, 2) for k, v in E.items()}); print([(l['id'], round(l['start'], 2)) for l in lines])
