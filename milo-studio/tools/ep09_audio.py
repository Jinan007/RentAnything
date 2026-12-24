"""Builds public/ep09/mix.mp3 and src/ep09/timing.json. usage (from milo-studio): ep09_audio.py audio/ep09"""
import os, sys, json, subprocess, numpy as np, soundfile as sf
V = sys.argv[1]; R = 48000; FPS = 30
SCRIPT = [  # id, gap after the previous line (negative = talks over it), words
    ('bob1', .07, "I'm Bob!"), ('milo1', .1, 'Nice to meet you...'),
    ('milo2', .66, 'What was his name?'), ('brain1', .16, 'I threw it out.'), ('milo3', .1, 'He just said it!'), ('brain2', .2, 'Storage was full.'), ('brain3', .5, 'Call him buddy.'),
    ('milo4', .42, 'So... Buddy.'), ('denise1', 1.45, 'Name for his cup?'), ('brain4', .14, 'Make one up.'), ('milo5', .18, 'Big... Steve.'),
    ('bob2', 1.95, 'I love it!'), ('brain5', .95, 'Nailed it.'), ('bob3', .3, 'And your name?'),
    ('brain6', 1.5, 'Storage was full.'), ('milo6', .85, '...Bob?'), ('bob4', .5, 'No way!')]  # and "I'm Bob!" is frame 0: one sentence, cut in two
voice = {}; at = {}; end = {}; t = 0
for i, gap, _ in SCRIPT:
    x, r = sf.read(f'{V}/{i}.flac'); assert r == R
    voice[i] = x; at[i] = round((t + gap) * FPS) / FPS; t = end[i] = at[i] + len(x) / R
E = dict(freeze=end['milo1'] + .1, boxes=at['brain2'] - .08, unfreeze=end['brain3'] + .12, hug=end['milo4'] + .04, drop=at['denise1'] - .34, write=end['milo5'] + .04, pic=end['milo5'] + .74, stick=at['bob2'] + .62, cheer=end['bob2'] + .08,
         lean=at['bob3'] - .14, freeze2=end['bob3'] + .16, turn=end['bob3'] + .78, unfreeze2=end['brain6'] + .26, rip=at['bob4'] + .3, tail=end['bob4'] + .05)  # tail = he grabs the hand again
E = {k: round(v * FPS) / FPS for k, v in E.items()}
DUR = E['tail'] + 6 / FPS; STOPS = [(E['freeze'], E['unfreeze']), (E['freeze2'], E['unfreeze2'])]; HUSH = (E['pic'], at['bob2'] - .1)  # HUSH: only the music stops
N = int(DUR * R); T = np.arange(N) / R; rng = np.random.default_rng(4); mix = np.zeros(N)
def add(x, at, g=1.0):
    i = int(at * R); x = x[max(0, -i):]; i = max(0, i); over = x[max(0, N - i):][:R]; x = x[:max(0, N - i)]; mix[i:i + len(x)] += x * g; mix[:len(over)] += over * g  # what runs past the end rings on at the start: the video loops
def env(n, a=.004, d=.2): t = np.arange(n) / R; return np.minimum(1, t / a) * np.exp(-t / d)
def lowpass(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / R); return np.fft.irfft(X / (1 + (f / fc) ** 4), len(x))
def beep(f, d, g=.3):
    t = np.arange(int(d * R)) / R; e = np.minimum(1, np.minimum(t / .004, (d - t) / .01)); return g * e * (np.sin(2 * np.pi * f * t) + .3 * np.sin(6 * np.pi * f * t))
# --- coffee-shop music: soft bossa keys that tape-stop whenever the world freezes
CH = [[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65]]; rate = np.ones(N); live = np.ones(N)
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
room = sfx('cafe')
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
for w in np.arange(-.12, E['freeze'], .21):  # a very long handshake
    w = w if w >= 0 else DUR + w; thud(w, 120, .15, .1); rustle(w, .12, .06, int(w * 100) + 7)
for w in (E['freeze'] + .12, at['milo2'] - .1, at['brain1'] - .06, E['unfreeze'], E['hug'] + .02, E['drop'], at['brain4'] - .06, at['milo5'] - .08, E['cheer'], E['lean'], E['unfreeze2'], at['bob4'] - .08): whoosh(w)
for a, b in STOPS: tone(lambda u: 38 * u + 6 * (1 - np.exp(-u * 9)), 1.0, .004, .3, .45, a); z = sfx('freeze'); z[-1200:] *= np.linspace(1, 0, 1200); add(z, a + .06 - len(z) / R, .4)
pop(E['freeze'] + .26, 300, .16); shred(E['freeze'] + .34, .42, .1); shred(at['brain1'] - .02, end['brain1'] - at['brain1'] + .1, .075)
for k in range(5): thud(E['boxes'] + .1 + .09 * k, 105 - 6 * k, .42, .16); tap(E['boxes'] + .1 + .09 * k, 700, .2, 60 + k)      # the archive arrives
q = E['hug']; thud(q + .16, 70, .55); rustle(q + .04, .4, .22, 11)                                                             # a hug with some squeak in it
for k, f in enumerate((620, 760, 900)): tone(lambda u, f=f: f * u + 900 * u ** 2, .16, .02, .06, .09, q + .2 + .24 * k)
thud(E['drop'] + .16, 100, .36)
for k in range(9): rustle(E['write'] + .1 + .055 * k, .07, .13 + .04 * (k % 2), 200 + k)                                       # marker on a paper cup
tap(E['write'] + .62, 1500, .3, 33); ping(E['pic'] + .06, .09)                                                                # the cup lands. Silence
thud(E['stick'], 130, .5, .12); tap(E['stick'], 1900, .4, 34)                                                                 # slap
z = sfx('party'); add(z, E['cheer'], .34)
n = int(1.3 * R); u = np.arange(n) / R; crowd = sum(np.sin(2 * np.pi * (f * u + 6 * np.sin(2 * np.pi * (4 + k * .4) * u) / 6 + 30 * u * (1 - u))) * (1 + .3 * np.sin(2 * np.pi * (7 + k) * u)) for k, f in enumerate((262, 311, 349, 415, 494, 587)))
crowd = lowpass(norm(crowd) + .8 * norm(noise(1.3, 1500, 12)[:n]), 1700); add(norm(crowd) * np.minimum(1, u / .08) * np.exp(-u / .5), E['cheer'], .1)
for k in range(14): tap(E['cheer'] + .06 + .083 * k + .02 * (k % 3), 1600 + 130 * (k % 4), .12 * (1 - k / 18), 300 + k)         # clapping
tone(lambda u: 250 * u - 70 * u ** 2, .7, .02, .25, .09, E['turn'])                                                           # oh no
shred(at['brain6'] - .32, end['brain6'] - at['brain6'] + .5, .06)
for k in range(2): thud(at['milo6'] - .56 + .28 * k, 58, .3, .16); thud(at['milo6'] - .47 + .28 * k, 50, .2, .16)             # his heart
rustle(E['rip'], .2, .5, 77); tap(E['rip'] + .17, 3400, .3, 78)                                                               # sticker off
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
json.dump(dict(duration=float(DUR), events=E, lines=lines), open('src/ep09/timing.json', 'w'), indent=1)
sf.write('/tmp/ep09.wav', np.tanh(mix), R)
subprocess.run('ffmpeg -v error -y -i /tmp/ep09.wav -af loudnorm=I=-12:TP=-1.5:LRA=11 -ar 48000 -ac 2 -b:a 192k public/ep09/mix.mp3', shell=True, check=True)
print('length', DUR, {k: round(v, 2) for k, v in E.items()}); print([(l['id'], round(l['start'], 2)) for l in lines])
