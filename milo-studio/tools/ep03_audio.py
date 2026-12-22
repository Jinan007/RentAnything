"""Builds public/ep03/mix.mp3 and src/ep03/timing.json. usage (from milo-studio): ep03_audio.py audio/ep03"""
import os, sys, json, subprocess, numpy as np, soundfile as sf
V = sys.argv[1]; R = 48000; FPS = 30
SCRIPT = [  # id, gap after the previous line (negative = talks over it), words
    ('denise1', .1, 'Wake up.'), ('milo1', .12, 'Five more minutes.'), ('denise2', .16, 'No.'),
    ('brain1', .72, 'Let me handle this.'), ('brain2', .12, 'My client is exhausted.'), ('denise3', .16, 'He set me.'), ('brain3', .12, 'Under pressure.'),
    ('denise4', .5, 'Fine. Five minutes.'), ('brain4', .74, 'Three! Final offer.'), ('milo2', .2, "That's less."), ('brain5', .06, "Don't speak."), ('denise5', .3, 'Deal.'),
    ('milo3', 2.1, 'Is that my Saturday?'), ('brain6', .22, "You weren't using it."), ('brain7', 1.0, 'We won!'), ('milo4', .42, 'Three whole minutes.')]  # then Saturday comes, which is frame 0
voice = {}; at = {}; end = {}; t = 0
for i, gap, _ in SCRIPT:
    x, r = sf.read(f'{V}/{i}.flac'); assert r == R
    voice[i] = x; at[i] = round((t + gap) * FPS) / FPS; t = end[i] = at[i] + len(x) / R
E = dict(freeze=end['denise2'] + .1, court=end['denise2'] + .22, slam=at['brain3'] + .3, relief=end['denise4'] - .02, lips=at['brain5'] - .1, gavel=end['denise5'] + .04, scroll=end['denise5'] + .16, read=end['denise5'] + 1.0,
         pen=end['brain6'] - .1, sign=end['brain6'] + .16, signed=end['brain6'] + .74, unfreeze=at['brain7'] - .06, bed=at['milo4'] - .12, dark=end['milo4'] + .2, saturday=end['milo4'] + .76, tail=end['milo4'] + 1.64)  # tail = the opening shot again, just before "Wake up."
E = {k: round(v * FPS) / FPS for k, v in E.items()}
DUR = E['tail'] + 15 / FPS; STOPS = [(E['freeze'], E['unfreeze'])]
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
room = sfx('room')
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
def buzz_sound():  # a phone shaking on a wooden table: two buzzes and a thin ring
    n = int(.62 * R); u = np.arange(n) / R; on = ((u % .31) < .2) * 1.0; on = lowpass(on, 60)
    return norm((np.sign(np.sin(2 * np.pi * 148 * u)) * .5 + .35 * norm(noise(.62, 900, 3)) + .22 * np.sin(2 * np.pi * 1568 * u) + .16 * np.sin(2 * np.pi * 2093 * u)) * on)
def gavel_sound():
    n = int(1.1 * R); u = np.arange(n) / R; hit = np.sin(2 * np.pi * (210 * u - 60 * u ** 2)) * np.exp(-u / .05) + .8 * norm(noise(1.1, 3200, 5)) * np.exp(-u / .012); out = hit.copy()
    for d, g in ((.09, .3), (.17, .2), (.29, .12), (.43, .07)): k = int(d * R); out[k:] += g * lowpass(hit, 1500)[:-k]  # a big room
    return norm(out)
def paper_sound():
    n = int(1.0 * R); u = np.arange(n) / R; x = np.diff(lowpass(np.random.default_rng(8).standard_normal(n + 1), 5200)); return norm(norm(x) * (.35 + .65 * (np.sin(2 * np.pi * (14 * u + 9 * u ** 2)) > 0)) * np.sin(np.pi * u) ** .5)
fx = lambda name, make: sfx(name) if sfx(name) is not None else make()
for w in (at['milo1'] - .12, E['court'], at['brain1'] - .1, E['relief'], at['brain4'] - .1, E['lips'], E['pen'], E['unfreeze'] - .1, E['bed'] - .05): whoosh(w)
z = fx('alarm', buzz_sound)[:int(.62 * R)]; add(z, E['saturday'], .34); add(z, end['denise1'] - .02, .13)                 # the phone shakes: Saturday, and after "Wake up."
for a, b in STOPS: tone(lambda u: 38 * u + 6 * (1 - np.exp(-u * 9)), 1.0, .004, .3, .45, a); z = sfx('freeze'); z[-1200:] *= np.linspace(1, 0, 1200); add(z, a + .06 - len(z) / R, .4)
for w in (E['court'] + .16, E['pen']): tone(lambda u: 420 * u + 1500 * u ** 2, .22, .005, .1, .16, w)            # Brain pops up, the pen pops out
for k in range(3): tone(lambda u: 85 * u - 40 * u ** 2, .14, .003, .05, .35, E['court'] + .1 + .1 * k)            # the courtroom lands
# --- the courtroom: a sneaky plucked bass, from Brain's first line to the deal
i0, i1 = at['brain1'], at['denise5'] - .12; walk = [45, 48, 50, 51, 52, 51, 50, 48]; st = .27
for k in range(int((i1 - i0) / st)):
    f0 = 440 * 2 ** ((walk[k % 8] - 69) / 12); w = i0 + k * st; talk = any(at[i] - .05 < w < end[i] for i in at)
    n = int(.24 * R); u = np.arange(n) / R; add((np.sin(2 * np.pi * f0 * u) + .5 * np.sin(4 * np.pi * f0 * u) + .22 * np.sin(6 * np.pi * f0 * u)) * env(n, .003, .085), w, .1 if talk else .15)
    if k % 2: add(norm(noise(.04, 7000, k)) * env(int(.04 * R), .001, .01), w, .03)
tone(lambda u: 60 * u - 30 * u ** 2, .22, .002, .06, .6, E['slam']); add(norm(noise(.12, 2600, 11)) * env(int(.12 * R), .001, .03), E['slam'], .25)  # the briefcase
for k, m in enumerate((523, 659, 784)): tone(lambda u, m=m: m * u, .5, .005, .16, .07, E['relief'] + .07 * k)       # it's over! (it isn't)
z = np.arange(int(.34 * R)) / R; add(np.sin(2 * np.pi * np.cumsum(500 - 900 * z) / R) * np.sin(np.pi * z / .34) ** .5, end['brain4'] - .02, .07)                               # his smile drops
add(fx('gavel', gavel_sound), E['gavel'], .75); add(fx('paper', paper_sound), E['scroll'], .3)
for k in range(5): add(norm(noise(.09, 4200, 20 + k)) * np.sin(np.pi * np.arange(int(.09 * R)) / (.09 * R)), E['sign'] + .02 + .1 * k, .09)  # the pen
for k, m in enumerate((523, 659, 784, 1047)): tone(lambda u, m=m: m * u, .7, .004, .2, .08, E['unfreeze'] + .06 * k)  # ta-da
tone(lambda u: 1200 * u - 500 * u ** 2, .1, .002, .03, .12, E['dark'])                                       # screen off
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
json.dump(dict(duration=float(DUR), events=E, lines=lines), open('src/ep03/timing.json', 'w'), indent=1)
sf.write('/tmp/ep03.wav', np.tanh(mix), R)
subprocess.run('ffmpeg -v error -y -i /tmp/ep03.wav -af loudnorm=I=-12:TP=-1.5:LRA=11 -ar 48000 -ac 2 -b:a 192k public/ep03/mix.mp3', shell=True, check=True)
print('length', DUR, {k: round(v, 2) for k, v in E.items()}); print([(l['id'], round(l['start'], 2)) for l in lines])
