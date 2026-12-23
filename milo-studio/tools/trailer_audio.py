"""Channel trailer: builds public/trailer/mix.mp3 and src/trailer/timing.json. usage (from milo-studio): python3 tools/trailer_audio.py
Voices come from the finished episodes (audio/epNN) and from audio/trailer/raw (three new Brain lines). Music and effects are made here, except the sfx_*.mp3 files."""
import json, os, subprocess, numpy as np, soundfile as sf
R = 48000; FPS = 30; DUR = 42.0; N = int(DUR * R); T = np.arange(N) / R; rng = np.random.default_rng(7)
# ---- new Brain lines: from, to, word starts (seconds in the recording)
NEW = {'watched': (.1, 1.12, ["We're", 'being', 'WATCHED!'], [.13, .31, .5]), 'hide': (1.28, 2.12, ['HIDE', 'the', 'button!'], [1.32, 1.55, 1.6]), 'be': (2.48, 3.3, ['BE', 'the', 'button.'], [2.5, 2.68, 2.78])}
P, TEMPO = 1.1, 1.08
for k, (a, b, _, _) in NEW.items():
    d = (b - a) / TEMPO
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'audio/trailer/raw/brain.mp3', '-af', f'aresample=48000,atrim={a}:{b},asetpts=PTS-STARTPTS,asetrate={48000 * P},aresample=48000,atempo={TEMPO / P},afade=t=out:st={d - .05:.3f}:d=0.05', '-ac', '1', f'audio/trailer/{k}.flac'], check=True)
# ---- montage: trailer start, episode, episode second it starts from. A shot lasts until the next one
SHOTS = [(10, '01', .12), (11.25, '01', 6.0), (12.25, '04', 6.02), (13.5, '04', 7.48), (14.75, '04', 10.7), (15.75, '04', 11.7), (17, '07', 9.24), (18, '07', 10.3), (19.75, '07', 12.3),
         (21.25, '08', 11.82), (22.5, '08', 13.5), (25, '01', 20.84), (26, '04', 18.26), (27, '03', 18.36), (27.75, '05', 16.93)]
CUT = dict(milo=3.5, brain=5.0, denise=6.5, gus=8.5, montage=10.0, void=29.25, button=29.55, cursor=30.1, suit=34.3, click=36.0, approve=36.42, brand=37.25, late=38.95)
# ---- lines outside the montage: name, episode, line, time
FREE = [('brain', 'new', 'watched', .03), ('milo', '02', 'milo2', 1.2), ('brain', '01', 'brain1', 2.33), ('milo', '03', 'milo1', 3.78), ('brain', '03', 'brain1', 5.3), ('denise', '03', 'denise2', 7.95), ('gus', '04', 'gus6', 8.95),
        ('milo', '07', 'milo2', 30.42), ('brain', 'new', 'hide', 31.66), ('milo', '01', 'milo3', 32.5), ('brain', 'new', 'be', 33.48), ('milo', '07', 'milo4', 34.66), ('denise', '01', 'denise4', 36.6), ('gus', '05', 'gus1', 39.15)]
ep = {e: json.load(open(f'src/ep{e}/timing.json')) for e in {s[1] for s in SHOTS} | {f[1] for f in FREE if f[1] != 'new'}}
mix = np.zeros(N); voice = np.zeros(N); talk = np.zeros(N); lines = []
def add(x, at, g=1.0, to=None):
    to = mix if to is None else to; i = int(round(at * R)); x = x[max(0, -i):]; i = max(0, i); x = x[:max(0, N - i)]; to[i:i + len(x)] += x * g
def lowpass(x, fc): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / R); return np.fft.irfft(X / (1 + (f / fc) ** 4), len(x))
def highpass(x, fc): return x - lowpass(x, fc)
def shapes(w):
    out = []
    for c in w.lower():
        k = 'talkA' if c == 'a' else 'talkE' if c in 'eiyksztdnlrcgh' else 'o' if c in 'ouwq' else 'flat' if c in 'mbpfv' else None
        if k and (not out or out[-1] != k): out.append(k)
    return out
def say(who, e, i, at):
    if e == 'new': x, _ = sf.read(f'audio/trailer/{i}.flac'); a, _, words, ws = NEW[i]; ws = [max(0, (w - a) / TEMPO) for w in ws]
    else: x, _ = sf.read(f'audio/ep{e}/{i}.flac'); l = next(l for l in ep[e]['lines'] if l['id'] == i); words = [w['t'] for w in l['words']]; ws = [w['s'] - l['start'] for w in l['words']]
    x = x / np.sqrt((x ** 2)[np.abs(x) > .02].mean()) * .16; d = len(x) / R
    y = highpass(lowpass(x, 3000), 420) * 1.5 if i == 'gus6' else x                                     # he is only on the phone
    add(y, at, 1, voice); talk[int(at * R):int((at + d) * R)] = 1; F = R / FPS
    amp = [float(np.sqrt((x[int(k * F):int((k + 1) * F)] ** 2).mean())) for k in range(int(d * FPS))]; top = max(amp); c = np.array(ws + [d]); mouth = []
    for k, a in enumerate(amp):
        u = (k + .5) / FPS; n = max(0, min(len(words) - 1, int(np.searchsorted(c, u, 'right')) - 1)); sh = shapes(words[n]); mouth.append('flat' if a / top < .1 else sh[min(len(sh) - 1, int(max(0, u - c[n]) / (c[n + 1] - c[n]) * len(sh)))])
    lines.append(dict(id=f'{e}-{i}', who=who, start=round(at, 3), end=round(at + d, 3), amp=[round(a / top, 2) for a in amp], mouth=mouth, words=[dict(t=w, s=round(at + s, 3)) for w, s in zip(words, ws)]))
for who, e, i, at in FREE: say(who, e, i, at)
shots = []
for n, (at, e, src) in enumerate(SHOTS):
    end = SHOTS[n + 1][0] if n + 1 < len(SHOTS) else CUT['void']; shots.append(dict(at=at, end=end, ep='ep' + e, src=src))
    for l in ep[e]['lines']:
        if src - .02 <= l['start'] < src + end - at: assert l['end'] < src + end - at + .06, (l['id'], e, l['end'], src + end - at); say(l['who'], e, l['id'], at + l['start'] - src)
lines.sort(key=lambda l: l['start'])
# ---- music: the show's soft keys, grown up. 120 beats a minute, so every cut sits on a beat or a half
B = .5; music = np.zeros(N); drums = np.zeros(N)
def env(n, a=.004, d=.2): t = np.arange(n) / R; return np.minimum(1, t / a) * np.exp(-t / d)
def f_(m): return 440 * 2 ** ((m - 69) / 12)
def key(m, at, g=.1, d=.24, n=.7): u = np.arange(int(n * R)) / R; f = f_(m); add((np.sin(2 * np.pi * f * u) + .25 * np.sin(4 * np.pi * f * u) + .08 * np.sin(6 * np.pi * f * u)) * env(len(u), .006, d), at, g, music)
def bass(m, at, g=.2, d=.2): u = np.arange(int(.5 * R)) / R; f = f_(m); add((np.sin(2 * np.pi * f * u) + .5 * np.sin(4 * np.pi * f * u) + .2 * np.sin(6 * np.pi * f * u)) * env(len(u), .004, d), at, g, music)
def horn(m, at, d=.3, g=.05):  # a short toy brass stab
    u = np.arange(int((d + .12) * R)) / R; e = np.minimum(1, u / .02) * np.clip((d + .1 - u) / .1, 0, 1); f = f_(m); x = sum(np.sin(2 * np.pi * f * k * u + .1 * k) / k for k in range(1, 7)); add(lowpass(x * e, 1900), at, g, music)
def kick(at, g=.5): u = np.arange(int(.25 * R)) / R; add(np.sin(2 * np.pi * (48 * u + 7 * (1 - np.exp(-u * 30)))) * env(len(u), .002, .08), at, g, drums)
def snap(at, g=.2): n = int(.14 * R); add(highpass(lowpass(rng.standard_normal(n), 5200), 900) * env(n, .001, .035), at, g, drums)
def hat(at, g=.05): n = int(.05 * R); add(highpass(rng.standard_normal(n), 6000) * env(n, .001, .012), at, g, drums)
CH = [[57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71]]
def groove(a, b, level):
    for i in range(int(round((b - a) / (B / 2)))):
        t = a + i * B / 2; ch = CH[(i // 8) % 4]
        if i % 4 == 0: bass(ch[0] - 24 + 12, t)
        if i % 8 in (3, 6): bass(ch[2] - 24, t, .14)
        if i % 8 in (1, 3, 6): [key(m, t, .085) for m in ch[1:]]
        if i % 16 in (10, 12, 13): key(ch[(i * 7) % 4] + 12, t, .1)
        if level > 0: hat(t, .05 if i % 2 else .03)
        if level > 0 and i % 4 == 0: kick(t, .4)
        if level > 0 and i % 4 == 2: snap(t, .14)
        if level > 1 and i % 8 == 7: kick(t, .28)
        if level > 1: hat(t + B / 4, .025)
        if level > 1 and i % 8 in (0, 3): [horn(m, t, .16, .028) for m in ch[1:]]
for i in range(9): key(45 + (i % 2) * 1, i * .25, .16, .1)                                              # tip-toe: two notes that do not agree
groove(3.5, 8.5, 1); groove(10, 17, 1); groove(17, 25, 2)
for i, t in enumerate(np.arange(25, 29, .25)):                                                          # the victory lap climbs a step every beat
    up = [0, 2, 4, 5, 7, 9, 11, 12][i // 2]; bass(48 + up - 12, t, .17); hat(t, .06); hat(t + .125, .04); key(72 + up + [0, 4, 7, 4][i % 4], t, .1)
    if i % 2 == 0: kick(t, .5); [horn(60 + up + m, t, .2, .035) for m in (0, 4, 7)]
    else: snap(t, .17)
for i, t in enumerate(np.arange(30.5, 34.2, .5)): key(45 + (i % 2), t, .15, .1)                         # tip-toe again
for t in (37.25, 37.75, 38.25, 38.5): kick(t, .5); snap(t, .1)
for t, ch in ((37.25, [53, 57, 60, 65]), (37.75, [55, 59, 62, 67]), (38.25, [60, 64, 67, 72])): [horn(m, t, .34 if t < 38 else .7, .05) for m in ch]; [key(m + 12, t, .1, .5, 1.6) for m in ch]; bass(ch[0] - 12, t, .24, .4)
for i, t in enumerate(np.arange(40, 42, .25)): key([72, 76, 79, 83, 84, 83, 79, 76][i], t, .07 * (1 - i / 11), .3, 1.2); (i % 4 == 0) and bass(48, t, .14)
key(84, 41.75, .05, .5, 1)
duck = np.clip(1 - .6 * lowpass(talk, 7), .4, 1); out = np.clip((DUR - T) / .5, 0, 1)
hush = np.ones(N)                                                                                       # full stop when they notice you, and when the flash goes off
for a, b in ((8.5, 9.98), (29.2, 30.2), (36.0, 37.2)): k = (T >= a) & (T < b); hush[k] = np.exp(-(T[k] - a) / .05)
mix += (lowpass(music, 3400) * .72 + drums * .62) * duck * hush * out
# ---- effects
def tone(fn, d, a, dec, g, at): u = np.arange(int(d * R)) / R; add(np.sin(2 * np.pi * fn(u)) * env(len(u), a, dec) * np.clip((d - u) / .01, 0, 1), at, g)
def norm(x): return x / np.abs(x).max()
def whoosh(at, d=.32, g=.13, fc=1800): n = int(d * R); x = np.diff(lowpass(rng.standard_normal(n + 1), fc)); add(norm(x) * np.sin(np.pi * np.arange(n) / n) ** 2, at, g)
def thud(at, f=80, g=.45, d=.24): tone(lambda u: f * u - f * .5 * u ** 2, d, .003, .08, g, at)
def tap(at, fc=2600, g=.3): n = int(.12 * R); add(norm(lowpass(rng.standard_normal(n), fc)) * env(n, .001, .02), at, g)
def pop(at, f=420, g=.15): tone(lambda u: f * u + 1500 * u ** 2, .2, .005, .08, g, at)
def ding(at, g=.16):
    for k, m in enumerate((1319, 1976)): tone(lambda u, m=m: m * u, 1.1, .002, .3, g, at + .09 * k); tone(lambda u, m=m: 2 * m * u, .5, .002, .12, g * .3, at + .09 * k)
def sfx(p): x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').astype(float); return norm(x)
def riser(a, b, g=.1): n = int((b - a) * R); u = np.arange(n) / n; add(norm(highpass(lowpass(rng.standard_normal(n), 5000), 700)) * u ** 2.5, a, g); add(np.sin(2 * np.pi * np.cumsum(220 + 660 * u ** 2) / R) * u ** 2.5, a, g * .5)
for k in range(9): pop(.02 + .045 * k, 260 + 50 * k, .05)                                                # the eyes open
thud(0, 60, .5); whoosh(1.02, .24); whoosh(2.2, .2); thud(2.33, 52, .5)
for t in (CUT['milo'], CUT['brain'], CUT['denise'], CUT['gus']): whoosh(t - .16, .3, .16); thud(t + .1, 74, .42); tap(t + .1, 1500, .2)
for t in (7.0, 7.5): pop(t, 380, .13); tap(t, 3000, .2)
for q in (9.72, 9.8): tone(lambda u: 4300 * u, .05, .004, .02, .05, q); 
for q in (8.72, 8.8): tone(lambda u: 4300 * u, .05, .004, .02, .05, q)                                    # crickets, waiting for Gus
riser(9.2, 10, .1)
dec = sfx('audio/ep01/sfx_declined.mp3'); add(dec[:int(.7 * R)] * np.clip((.7 - np.arange(int(.7 * R)) / R) / .1, 0, 1)[:len(dec)], 9.98, .16)
for t, *_ in SHOTS[1:]: whoosh(t - .1, .2, .1)
for t in (11.25, 12.25, 17.0, 21.25): thud(t + .12, 150, .26, .12); tap(t + .12, 1800, .26)               # the PLAN stamp
n = int(1.25 * R); u = np.arange(n) / R; q = 46 * u + 9 * u ** 2; add(lowpass(np.sign(np.sin(2 * np.pi * q)) * .5 + np.sin(2 * np.pi * q * 2) * .4, 520) * np.clip(u / .08, 0, 1) * np.clip((1.25 - u) / .12, 0, 1), 15.75, .16)   # the bed starts
for k in (0, .16): [tone(lambda u, m=m: m * u, .12, .006, .2, .07, 16.35 + k) for m in (392, 494)]        # honk
for k in range(6): tap(18.02 + .05 * k, 4200, .16)                                                        # leaves
thud(18.0, 90, .4); riser(24.2, 25, .08)
tap(29.17, 6000, .5); tap(29.23, 3000, .4); tone(lambda u: 5200 * u + 2600 * u ** 2, .5, .01, .3, .025, 29.2)   # the camera
thud(CUT['button'] + .12, 58, .6, .3); tap(CUT['button'] + .12, 900, .4)
for k in range(5): tap(CUT['cursor'] + .28 * k, 3600, .08)
whoosh(CUT['suit'] - .12, .3, .2); thud(CUT['suit'] + .06, 88, .5); tone(lambda u: 180 * u + 26 * np.sin(2 * np.pi * 8 * u) / 8, .5, .004, .16, .16, CUT['suit'] + .08)   # boing
for k in range(2): tap(CUT['click'] + .07 * k, 5200, .45 - .15 * k)
ding(CUT['click'] + .08); whoosh(CUT['approve'] - .1, .28, .14); whoosh(CUT['brand'] - .2, .34, .18); thud(CUT['brand'] + .06, 56, .6, .32)
party = sfx('audio/ep01/sfx_party.mp3'); m = min(len(party), int(1.2 * R)); add(party[:m] * np.clip((1.2 - np.arange(m) / R) / .4, 0, 1), CUT['brand'] + .02, .13)
for k in range(5): thud(CUT['late'] - .5 + .11 * k, 170, .2, .08)                                         # running feet
thud(CUT['late'] + .06, 84, .5); tap(CUT['late'] + .06, 1400, .3); whoosh(CUT['late'] - .2, .3, .14)
mix += voice
json.dump(dict(duration=DUR, cut=CUT, shots=shots, lines=lines), open('src/trailer/timing.json', 'w'), indent=1)
sf.write('/tmp/trailer.wav', np.tanh(mix), R)
m = json.loads(subprocess.run('ffmpeg -hide_banner -i /tmp/trailer.wav -af loudnorm=I=-14:TP=-2:LRA=11:print_format=json -f null -', shell=True, capture_output=True, text=True).stderr.rsplit('{', 1)[1].join(['{', '']))
subprocess.run(f"ffmpeg -v error -y -i /tmp/trailer.wav -af loudnorm=I=-14:TP=-2:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true -ar 48000 -ac 2 -b:a 256k public/trailer/mix.mp3", shell=True, check=True)
stem = lambda x, p: sf.write(p, np.clip(x * out, -1, 1), R)
os.makedirs('audio/trailer/stems', exist_ok=True); stem(voice, 'audio/trailer/stems/voices.flac'); stem((lowpass(music, 3400) * .72 + drums * .62) * hush * duck, 'audio/trailer/stems/music.flac')
print('mix', DUR, m['input_i']); prev = 0
for l in lines: print(f"{l['start']:6.2f}-{l['end']:5.2f} gap {l['start'] - prev:5.2f} {l['who']:8}", ' '.join(w['t'] for w in l['words'])); prev = l['end']
