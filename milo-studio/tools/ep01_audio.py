"""Builds public/ep01/mix.mp3 and src/ep01/timing.json. usage (from milo-studio): ep01_audio.py audio/ep01"""
import os, sys, json, subprocess, numpy as np, soundfile as sf
V = sys.argv[1]; R = 48000; FPS = 30
SCRIPT = [  # id, gap after the previous line (negative = talks over it), words
    ('denise1', .2, 'It says declined.'), ('milo1', .22, 'Weird.'), ('milo2', .1, 'That is so weird.'),
    ('brain1', 1.3, 'Okay, nobody panic.'), ('brain2', .02, 'Just act rich.'), ('milo3', .06, 'Uh, how?'), ('brain3', .02, 'Look really confused.'),
    ('grandma1', .55, 'Take your time, sweetheart.'), ('milo5', .4, 'I have another card!'), ('denise2', .24, "That's a library card."),
    ('brain4', .06, 'Never been declined.'), ('denise3', .16, 'You wanna put something back?'),
    ('brain5', 2.86, 'Not the candle.'), ('denise4', .42, 'Approved.'), ('brain6', .12, "We're rich!"), ('denise5', .3, 'Need a bag?'), ('milo6', .16, 'Yes, please.'),
    ('denise6', .14, "That's ten cents.")]  # ten cents he doesn't have: that is why the card is declined again and the story loops
voice = {}; at = {}; end = {}; t = 0
for i, gap, _ in SCRIPT:
    x, r = sf.read(f'{V}/{i}.flac'); assert r == R
    voice[i] = x; at[i] = round((t + gap) * FPS) / FPS; t = end[i] = at[i] + len(x) / R
E = dict(queue=end['milo2'] + .14, freeze=end['milo2'] + 1.0, unfreeze=end['brain3'] + .1, belt=at['denise3'] + .66, eggs=end['denise3'] + .62, bread=end['denise3'] + .92, milk=end['denise3'] + 1.22,
         reach=end['denise3'] + 1.56, freeze2=at['brain5'] - .3, unfreeze2=end['brain5'] + .06, ding=end['brain5'] + .24, tail=end['denise6'] + 1.0)  # tail = the opening shot again, just before the beep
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
room = sfx('store')
if room is None: hum = lowpass(rng.standard_normal(N), 500); hum *= .012 / hum.std() * live
else:  # the shop, crossfaded over the loop join
    k = np.clip((T - T[-1] + .5) / .5, 0, 1); n = np.arange(N); hum = room[n % len(room)] * (1 - k) + room[(n - N) % len(room)] * k; hum *= .02 / hum.std() * live
duck = np.ones(N)
for i in at: duck[int(at[i] * R):int(end[i] * R)] = .6
mix += lowpass(music, 2600) * .72 * lowpass(duck, 6) + hum
# --- effects
def tone(fn, d, a, dec, g, when): n = int(d * R); tt = np.arange(n) / R; add(np.sin(2 * np.pi * fn(tt)) * env(n, a, dec), when, g)
add(np.concatenate([beep(330, .1), np.zeros(int(.04 * R)), beep(247, .16)]), 0, .45); add(sfx('declined'), 0, .6)   # declined!
q = sfx('sigh'); s = E['queue'] + .3; n = min(len(q), int((E['freeze'] - s) * R)); add(q[:n] * np.minimum(1, (n - np.arange(n)) / 400), s, .42)   # the queue sighs until time stops
add(beep(1150, .07), E['queue'] + .75, .10)                                                                # a far-away till, in the silence
def whoosh(when, d=.32, g=.12): n = int(d * R); x = np.diff(lowpass(rng.standard_normal(n + 1), 1800)); add(g * x / np.abs(x).max() * np.sin(np.pi * np.arange(n) / n) ** 2, when)
for w in (at['denise1'] + .2, at['milo1'] - .3, E['queue'] - .1, E['freeze'] + .05, at['grandma1'] - .2, at['milo5'] - .25, at['denise3'] - .15, E['belt']): whoosh(w)
for j in range(4): tone(lambda u, j=j: (300 + 60 * j) * u * (1 + 2.2 * u), .12, .003, .035, .28, E['queue'] + .14 + .14 * j)   # heads popping out
for a, b in STOPS: tone(lambda u: 38 * u + 6 * (1 - np.exp(-u * 9)), 1.0, .004, .3, .45, a); z = sfx('freeze'); z[-1200:] *= np.linspace(1, 0, 1200); add(z, a + .06 - len(z) / R, .4)   # the freeze: the build-up lands on the stop
for w in (E['freeze'] + .3, at['brain4'] - .12, E['freeze2'] + .1): tone(lambda u: 420 * u + 1500 * u ** 2, .22, .005, .1, .16, w)  # Brain pops up
for k in ('eggs', 'bread', 'milk'):                                                                          # put back: swish, then thud
    whoosh(E[k] - .06, .2, .14); tone(lambda u: 95 * u - 60 * u ** 2, .18, .003, .05, .55, E[k] + .2)
for j, m in enumerate((84, 88, 91, 96)): tone(lambda u, m=m: 440 * 2 ** ((m - 69) / 12) * u, .9, .004, .3, .05, E['belt'] + .5 + j * .07)   # the candle, like treasure
add(sfx('choir')[:int(1.1 * R)] * np.minimum(1, (1.1 * R - np.arange(int(1.1 * R))) / (.3 * R)), E['belt'] + .35, .4)
for w in (E['reach'] + .35, E['reach'] + .6): tone(lambda u: 55 * u, .2, .006, .06, .5, w)                # heartbeat
add(np.concatenate([beep(880, .08), beep(1318, .22)]), E['ding'], .75)                                     # approved!
for j, m in enumerate((72, 76, 79, 84)): tone(lambda u, m=m: 440 * 2 ** ((m - 69) / 12) * u, .7, .005, .25, .1, at['brain6'] - .05 + j * .06)
if sfx('party') is not None: add(sfx('party'), at['brain6'] - .16, .4)
add(beep(1150, .06), E['tail'] + .12, .12)                                                                 # he taps the card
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
    who = i.rstrip('0123456789'); words = text.split(); x = voice[i]; x = x / np.sqrt((x ** 2)[np.abs(x) > .02].mean()) * .16; d = len(x) / R; add(x, at[i], 1.0 if i != 'brain5' else .85)
    F = R / FPS; amp = [float(np.sqrt((x[int(k * F):int((k + 1) * F)] ** 2).mean())) for k in range(int(np.ceil(d * FPS))) if len(x[int(k * F):int((k + 1) * F)])]
    top = max(amp); c = np.array(starts[i] + [d]); assert len(c) == len(words) + 1, i; mouth = []
    for k, a in enumerate(amp):
        u = (k + .5) / FPS; n = max(0, min(len(words) - 1, int(np.searchsorted(c, u, 'right')) - 1)); sh = shapes(words[n]); mouth.append('flat' if a / top < .1 else sh[min(len(sh) - 1, int(max(0, u - c[n]) / (c[n + 1] - c[n]) * len(sh)))])
    lines.append(dict(id=i, who=who, start=at[i], end=round(end[i], 3), amp=[round(a / top, 2) for a in amp], mouth=mouth, words=[dict(t=q, s=round(at[i] + c[k], 3)) for k, q in enumerate(words)]))
json.dump(dict(duration=float(DUR), events=E, lines=lines), open('src/ep01/timing.json', 'w'), indent=1)
sf.write('/tmp/ep01.wav', np.tanh(mix), R)
subprocess.run('ffmpeg -v error -y -i /tmp/ep01.wav -af loudnorm=I=-12:TP=-1.5:LRA=11 -ar 48000 -ac 2 -b:a 192k public/ep01/mix.mp3', shell=True, check=True)
print('length', DUR, {k: round(v, 2) for k, v in E.items()}); print([(l['id'], round(l['start'], 2)) for l in lines])
