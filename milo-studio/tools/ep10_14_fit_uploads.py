"""Cuts the two recordings for episodes 10 to 14 into audio/epNN/<line>.flac and words.json. usage (from milo-studio): python3 tools/ep10_14_fit_uploads.py
milo.mp3 holds Milo's 36 lines, brain.mp3 holds Brain, Denise, Grandma and Gus one after the other; every character speaks the episodes in order."""
import ast, json, re, subprocess, tempfile, numpy as np, soundfile as sf
R = 48000; H = 480; tmp = tempfile.mkdtemp(); EPS = range(10, 15)
def load(f):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-ac', '1', '-ar', str(R), f'{tmp}/a.wav'], check=True); return sf.read(f'{tmp}/a.wav')[0]
def rms(x): return np.array([np.sqrt((x[k:k + H] ** 2).mean()) for k in range(0, len(x) - H, H)])
def takes(x, join=()):  # spoken parts, split where it is quiet for .4 s; join = parts that belong to the one before
    on = np.nonzero(rms(x) > .006)[0]; p = [(q[0], q[-1]) for q in np.split(on, np.nonzero(np.diff(on) > 40)[0] + 1) if q[-1] - q[0] > 12]; out = []
    for i, (a, b) in enumerate(p):
        if i in join: out[-1] = (out[-1][0], b)
        else: out.append((a, b))
    return [x[max(0, a - 3) * H:(b + 7) * H] for a, b in out]
script = {n: next(ast.literal_eval(x.value) for x in ast.parse(open(f'tools/ep{n}_audio.py').read()).body if isinstance(x, ast.Assign) and getattr(x.targets[0], 'id', '') == 'SCRIPT') for n in EPS}
who = lambda i: i.rstrip('0123456789')
lines = lambda w: [(n, i, t) for n in EPS for i, _, t in script[n] if who(i) == w]
KEEP = {(10, 'milo1'): .22, (12, 'milo4'): .3, (14, 'gus1'): .2}  # pauses that are part of the joke; every other pause shrinks to .13
syl = lambda w: max(1, len(re.findall(r'[aeiouy]+', re.sub(r'e\b', '', w.lower())))) + .35
words = {n: {} for n in EPS}
milo = takes(load('audio/raw10-14/milo.mp3'), join=(35, 37)); rest = takes(load('audio/raw10-14/brain.mp3')); order = [l for w in ('brain', 'denise', 'grandma', 'gus') for l in lines(w)]
print(len(milo), 'milo parts for', len(lines('milo')), '|', len(rest), 'other parts for', len(order)); assert len(milo) == len(lines('milo')) and len(rest) == len(order)
for (n, i, text), x in list(zip(lines('milo'), milo)) + list(zip(order, rest)):
    e = rms(x); q = e < max(.006, e.max() * .045); on = np.nonzero(~q)[0]; x = x[max(0, on[0] - 2) * H:(on[-1] + 7) * H]; e = rms(x); q = e < max(.006, e.max() * .045)
    gaps = [g for g in np.split(np.nonzero(q)[0], np.nonzero(np.diff(np.nonzero(q)[0]) > 1)[0] + 1) if len(g) >= 9 and 5 < g[0] and g[-1] < len(e) - 9]
    ws = text.split(); marks = [k for k in range(1, len(ws)) if re.search(r'[.!?,]$', ws[k - 1])]; keep = KEEP.get((n, i), .13)
    parts, cuts, a = [], [], 0  # shorten the pauses
    f = int(.008 * R); ramp = np.linspace(0, 1, f); pos = 0
    for g in gaps:
        z = (g[-1] + 1) * H; s0 = g[0] * H; ln = min(z - s0, int(keep * 1.24 * R)); p = x[a:s0 + ln // 2].copy(); p[-f:] *= ramp[::-1]; parts.append(p); pos += len(p); a = z - (ln - ln // 2); cuts.append((pos + ln - ln // 2, len(g)))
    p = x[a:].copy(); p[:f] *= ramp if a else 1; x = np.concatenate(parts + [p]); T = len(x) - 5 * H
    use = sorted(c for c, _ in sorted(cuts, key=lambda c: -c[1])[:len(marks)]); at = {0: 0.0}  # a sentence starts where the longest pauses end
    if len(use) == len(marks): at.update(dict(zip(marks, use)))
    ks = sorted(at) + [len(ws)]; st = []
    for a0, b0 in zip(ks, ks[1:]):
        lo, hi = at[a0], at.get(b0, T); w = np.array([syl(z) for z in ws[a0:b0]]); st += list(lo + (hi - lo) * (np.cumsum(w) - w) / w.sum())
    tempo = 1.24; pitch = 1.1 if who(i) == 'brain' else 1; d = len(x) / R / tempo; sf.write(f'{tmp}/l.wav', x, R)  # Brain is small, so his voice sits a little higher
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{tmp}/l.wav', '-af', f'asetrate={R * pitch},aresample={R},atempo={tempo / pitch},afade=t=out:st={d - .05:.3f}:d=0.05', '-ac', '1', f'audio/ep{n}/{i}.flac'], check=True)
    words[n][i] = [round(float(s) / R / tempo, 3) for s in st]; print(n, i, round(d, 2), text, words[n][i], 'pauses', [round(len(g) / 100, 2) for g in gaps])
for n in EPS: json.dump({i: words[n][i] for i, _, _ in script[n]}, open(f'audio/ep{n}/words.json', 'w'), indent=1)
