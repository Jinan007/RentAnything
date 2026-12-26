"""Sound engine shared by episode 15 and later: voices, music that stops in a freeze, room tone, effects, and timing.json.
   m = Mix('15', SCRIPT, events, ...); m.whoosh(...); ...; m.finish()       run from milo-studio"""
import os, json, subprocess, numpy as np, soundfile as sf
R = 48000; FPS = 30
def env(n, a=.004, d=.2): t = np.arange(n) / R; return np.minimum(1, t / a) * np.exp(-t / d)
def lowpass(x, fc): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / R); return np.fft.irfft(X / (1 + (f / fc) ** 4), len(x))
def noise(d, fc, seed=1): return lowpass(np.random.default_rng(seed).standard_normal(int(d * R)), fc)
def norm(x): return x / np.abs(x).max()
def shapes(word):
    """Letters to mouth shapes, so the mouth follows the word and not only the volume."""
    out = []
    for c in word.lower():
        k = 'talkA' if c == 'a' else 'talkE' if c in 'eiyksztdnlrcgh' else 'o' if c in 'ouwq' else 'flat' if c in 'mbpfv' else None
        if k and (not out or out[-1] != k): out.append(k)
    return out or ['talkE', 'o', 'talkE', 'talkA']  # a number
class Mix:
    def __init__(s, n, script, events, stops=(('freeze', 'unfreeze'),), hush=(), tail=9, keys=0, step=.22, kick=0, level=.72, scenes=()):
        """events(at, end) -> dict with at least tail. hush = pairs of event names where the music stops. keys = semitones up."""
        s.n, s.script, s.V = n, script, f'audio/ep{n}'; s.voice, s.at, s.end = {}, {}, {}; t = 0
        for i, gap, _ in script:
            x, r = sf.read(f'{s.V}/{i}.flac'); assert r == R; s.voice[i] = x; gap = gap * .72 if gap <= .45 else gap  # quick answers: the real voices already carry a little air
            s.at[i] = round((t + gap) * FPS) / FPS; t = s.end[i] = s.at[i] + len(x) / R
        s.E = E = {k: round(v * FPS) / FPS for k, v in events(s.at, s.end).items()}; s.dur = E['tail'] + tail / FPS; N = s.N = round(s.dur * FPS) * R // FPS; T = np.arange(N) / R; s.mix = np.zeros(N); s.stops = [(E[a], E[b]) for a, b in stops]; s.rng = np.random.default_rng(int(n))
        CH = [[q + keys for q in ch] for ch in ([53, 57, 60, 65], [58, 62, 65, 70], [55, 58, 62, 65], [48, 52, 55, 60])]; rate = np.ones(N); live = np.ones(N)
        for a, b in s.stops + [(E[a], E[b]) for a, b in hush]: q = (T >= a) & (T < b); rate[q] = np.clip(1 - (T[q] - a) / .4, 0, 1); live[q] = np.exp(-(T[q] - a) / .06)
        M = int(round(rate.sum())); mu = np.zeros(M); S = 32 * max(1, round(M / R / (32 * step))); beat = M / R / S
        for i in range(S):
            ch = CH[(i // 8) % 4]; notes = [ch[0] - 12] if i % 4 == 0 else []
            if i % 8 in (1, 3, 6): notes += ch[1:]
            if i % 16 in (10, 12, 13): notes += [ch[(i * 7) % 4] + 12]
            for q in notes: f = 440 * 2 ** ((q - 69) / 12); k = int(.6 * R); u = np.arange(k) / R; np.add.at(mu, (int(i * beat * R) + np.arange(k)) % M, (np.sin(2 * np.pi * f * u) + .25 * np.sin(4 * np.pi * f * u)) * env(k, .008, .22) * .1)
            if i % 2 == 0: k = int(.06 * R); np.add.at(mu, (int(i * beat * R) + np.arange(k)) % M, np.diff(np.random.default_rng(300 + i % 4).standard_normal(k + 1)) * env(k, .004, .015) * (.012 if i % 4 else .022))
            if kick and i % 4 == 0: k = int(.16 * R); u = np.arange(k) / R; np.add.at(mu, (int(i * beat * R) + np.arange(k)) % M, np.sin(2 * np.pi * (52 * u + 3 * (1 - np.exp(-u * 40)))) * env(k, .002, .05) * kick)
        mu = np.interp(np.cumsum(rate) - 1, np.arange(M), mu, period=M) * (rate > 0); hum = lowpass(s.rng.standard_normal(N), 500); hum *= .012 / hum.std() * live; duck = np.ones(N)
        for i in s.at: duck[int(s.at[i] * R):int(s.end[i] * R)] = .6
        s.mix += lowpass(mu, 6500) * level * lowpass(duck, 6) + hum
        for a, b in s.stops: s.tone(lambda u: 38 * u + 6 * (1 - np.exp(-u * 9)), 1.0, .004, .3, .45, a); z = s.file('audio/ep14/sfx_freeze.mp3'); z[-1200:] *= np.linspace(1, 0, 1200); s.add(z, a + .06 - len(z) / R, .4)
    def file(s, p): x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').astype(float); return x / np.abs(x).max()
    def add(s, x, at, g=1.0):  # what runs past the end rings on at the start: the video loops
        i = int(at * R); x = x[max(0, -i):]; i = max(0, i); over = x[max(0, s.N - i):][:R]; x = x[:max(0, s.N - i)]; s.mix[i:i + len(x)] += x * g; s.mix[:len(over)] += over * g
    # --- effects
    def tone(s, fn, d, a, dec, g, when): n = int(d * R); u = np.arange(n) / R; s.add(np.sin(2 * np.pi * fn(u)) * env(n, a, dec), when, g)
    def whoosh(s, *times, d=.32, g=.12):
        for w in times: n = int(d * R); x = np.diff(lowpass(s.rng.standard_normal(n + 1), 1800)); s.add(g * norm(x) * np.sin(np.pi * np.arange(n) / n) ** 2, w)
    def thud(s, when, f=80, g=.45, d=.24): s.tone(lambda u: f * u - f * .5 * u ** 2, d, .003, .08, g, when)
    def tap(s, when, fc=2600, g=.3, seed=41): n = int(.12 * R); s.add(norm(noise(.12, fc, seed)) * env(n, .001, .02), when, g)
    def pop(s, when, f=300, g=.15): s.tone(lambda u: f * u + 900 * u ** 2, .1, .003, .03, g, when)
    def ping(s, when, g=.13, notes=(1175, 1568)): [s.tone(lambda u, q=q: q * u, .6, .003, .16, g, when + .09 * k) for k, q in enumerate(notes)]
    def ting(s, when, f=1900, g=.1): s.tone(lambda u: f * u, .5, .002, .12, g, when); s.tone(lambda u: f * 2.7 * u, .3, .002, .05, g * .5, when)
    def rustle(s, when, d=.3, g=.12, seed=1): x = np.diff(noise(d + 1 / R, 5200, seed))[:int(d * R)]; s.add(norm(x) * np.sin(np.pi * np.arange(len(x)) / len(x)) * (.55 + .45 * np.sin(np.arange(len(x)) / R * 107)), when, g)
    def beep(s, when, f=1000, d=.1, g=.12, sq=.3): n = int(d * R); u = np.arange(n) / R; s.add((np.sin(2 * np.pi * f * u) + sq * np.sin(6 * np.pi * f * u)) * np.minimum(1, np.minimum(u / .004, (d - u) / .01)), when, g)
    def steps(s, when, n, gap=.3, g=.22): [s.thud(when + gap * k, 120 - 14 * (k % 2), g, .1) for k in range(n)]
    def cheer(s, when, d=1.2, g=.1, seed=5):  # a small crowd
        n = int(d * R); u = np.arange(n) / R; x = noise(d + 1 / R, 1500, seed)[:n] - noise(d + 1 / R, 420, seed)[:n]; s.add(norm(x) * np.minimum(1, np.minimum(u / .12, (d - u) / .4)) * (.7 + .3 * np.sin(u * 40 + np.sin(u * 7) * 3)), when, g)
    def buzz(s, when, d, f=150, g=.2, wob=30, fc=3200, attack=.05):  # motors
        n = int(d * R); u = np.arange(n) / R; q = np.cumsum(f * (1 - .5 * np.exp(-u / attack)) + wob * np.sin(2 * np.pi * 5.5 * u)) / R; x = sum(np.sin(2 * np.pi * q * k) / k for k in (1, 2, 3, 5, 7)) + .8 * norm(noise(d + 1 / R, fc, 14)[:n]); s.add(norm(x) * np.minimum(1, np.minimum(u / .03, np.maximum(0, d - u) / .06)), when, g)
    def horn(s, when, d=.9, f=440, g=.2):  # air horn
        n = int(d * R); u = np.arange(n) / R; x = sum(np.sign(np.sin(2 * np.pi * f * k * u)) for k in (1, 1.26, 1.5)); s.add(norm(lowpass(x, 3800)) * np.minimum(1, np.minimum(u / .015, np.maximum(0, d - u) / .05)), when, g)
    def tune(s, when, notes, beat, voice='kazoo', g=.09, detune=0.0):  # notes = [(midi, beats)]
        t = when
        for m, b in notes:
            d = b * beat * .93; n = int(d * R); u = np.arange(n) / R; f = 440 * 2 ** ((m - 69) / 12) * (1 + detune); q = np.cumsum(f * (1 + .012 * np.sin(2 * np.pi * 5.8 * u) - .05 * np.exp(-u * 30))) / R
            x = np.sin(2 * np.pi * q) + .12 * np.sin(4 * np.pi * q) if voice == 'whistle' else lowpass(np.sign(np.sin(2 * np.pi * q)) * (.8 + .2 * np.sin(2 * np.pi * 71 * u)), 2600) + .15 * norm(noise(d + 1 / R, 4000, 8)[:n])
            s.add(norm(x) * np.minimum(1, np.minimum(u / .02, np.maximum(0, d - u) / .04)), t, g); t += b * beat
        return t
    def growl(s, when, d=1.0, g=.4, seed=3):  # a stomach
        n = int(d * R); u = np.arange(n) / R; f = 62 + 26 * np.sin(2 * np.pi * 1.7 * u + seed) + 14 * np.sin(2 * np.pi * 4.3 * u); q = np.cumsum(f) / R; x = sum(np.sin(2 * np.pi * q * k) / k ** .7 for k in range(1, 9)) * (.45 + .55 * np.abs(np.sin(2 * np.pi * 7.5 * u + 2 * np.sin(5 * u)))) + 2 * norm(noise(d + 1 / R, 420, seed)[:n]); s.add(norm(x) * np.minimum(1, np.minimum(u / .06, np.maximum(0, d - u) / .2)), when, g)
    def squeak(s, when, d=.35, f=900, to=1500, g=.12):
        n = int(d * R); u = np.arange(n) / R; q = np.cumsum(f + (to - f) * u / d + 45 * np.sin(2 * np.pi * 31 * u)) / R; s.add(norm(sum(np.sin(2 * np.pi * q * k) / k for k in (1, 2, 3))) * np.minimum(1, np.minimum(u / .02, np.maximum(0, d - u) / .05)), when, g)
    def crunch(s, when, d=.45, g=.4, seed=7):
        n = int(d * R); x = np.zeros(n); r = np.random.default_rng(seed)
        for _ in range(int(60 * d)): i = r.integers(0, n - 700); x[i:i + 700] += r.standard_normal(700) * np.exp(-np.arange(700) / 110) * r.uniform(.3, 1)
        s.add(norm(lowpass(x, 6000)), when, g)
    def slurp(s, when, d=.6, g=.14, seed=2):
        n = int(d * R); u = np.arange(n) / R; x = np.diff(noise(d + 1 / R, 2600, seed))[:n - 1]; u = u[:n - 1]; s.add(norm(x) * (.5 + .5 * np.sin(2 * np.pi * (18 + 30 * u) * u)) * np.sin(np.pi * u / d), when, g)
    def siren(s, when, d=1.2, g=.09):
        n = int(d * R); u = np.arange(n) / R; q = np.cumsum(np.where((u / .3).astype(int) % 2, 620, 820)) / R; s.add((np.sin(2 * np.pi * q) + .3 * np.sin(6 * np.pi * q)) * np.minimum(1, np.minimum(u / .1, np.maximum(0, d - u) / .3)), when, g)
    def finish(s):
        starts = json.load(open(f'{s.V}/words.json')); lines = []
        for i, _, text in s.script:
            words = text.split(); x = s.voice[i]; x = x / np.sqrt((x ** 2)[np.abs(x) > .02].mean()) * .16; d = len(x) / R; s.add(x, s.at[i]); F = R / FPS
            amp = [float(np.sqrt((x[int(k * F):int((k + 1) * F)] ** 2).mean())) for k in range(int(np.ceil(d * FPS))) if len(x[int(k * F):int((k + 1) * F)])]; top = max(amp); c = np.array(starts[i] + [d]); assert len(c) == len(words) + 1, i; mouth = []
            for k, a in enumerate(amp): u = (k + .5) / FPS; n = max(0, min(len(words) - 1, int(np.searchsorted(c, u, 'right')) - 1)); sh = shapes(words[n]); mouth.append('flat' if a / top < .1 else sh[min(len(sh) - 1, int(max(0, u - c[n]) / max(.01, c[n + 1] - c[n]) * len(sh)))])
            lines.append(dict(id=i, who=i.rstrip('0123456789'), start=s.at[i], end=round(s.end[i], 3), amp=[round(a / top, 2) for a in amp], mouth=mouth, words=[dict(t=q, s=round(s.at[i] + c[k], 3)) for k, q in enumerate(words)]))
        os.makedirs(f'src/ep{s.n}', exist_ok=True); os.makedirs(f'public/ep{s.n}', exist_ok=True); json.dump(dict(duration=float(s.dur), events=s.E, lines=lines), open(f'src/ep{s.n}/timing.json', 'w'), indent=1)
        w = f'/tmp/ep{s.n}.wav'; sf.write(w, np.tanh(s.mix), R); subprocess.run(f'ffmpeg -v error -y -i {w} -af loudnorm=I=-12:TP=-1.5:LRA=11 -ar 48000 -ac 2 -b:a 192k public/ep{s.n}/mix.mp3', shell=True, check=True)
        print(s.n, 'length', round(s.dur, 2), {k: round(v, 2) for k, v in s.E.items()}); print('  ', [(l['id'], round(l['start'], 2)) for l in lines])
