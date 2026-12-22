"""Splits long voice takes at the silences. usage: split_takes.py <dir of mp3 or wav takes> <out dir>
denise_a.mp3 becomes denise_a1.wav, denise_a2.wav ... in spoken order. Listen, then fill in PICK in the fit_voices script."""
import sys, glob, os, subprocess, numpy as np, soundfile as sf
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); H = 480
for f in sorted(glob.glob(src + '/*.mp3') + glob.glob(src + '/*.wav')):
    a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4')
    e = np.array([np.sqrt((a[i:i + H] ** 2).mean()) for i in range(0, len(a) - H, H)]); on = np.nonzero(e > max(.004, e.max() * .025))[0]
    if not len(on): continue
    parts = [p for p in np.split(on, np.nonzero(np.diff(on) >= 38)[0] + 1) if p[-1] - p[0] > 8]  # 0.38 s of quiet = a new line
    for k, p in enumerate(parts, 1):
        x = a[max(0, p[0] - 3) * H:(p[-1] + 6) * H]; name = f'{os.path.splitext(os.path.basename(f))[0]}{k}'; sf.write(f'{out}/{name}.wav', x, 48000); print(name, round(len(x) / 48000, 2), 's')
