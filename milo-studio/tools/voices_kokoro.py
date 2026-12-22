"""Test voices with Kokoro (free, runs locally). usage: voices_kokoro.py <dir with model.onnx + voices.bin> <out dir>"""
import sys, os, subprocess, soundfile as sf
from kokoro_onnx import Kokoro
src, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)
k = Kokoro(f'{src}/model.onnx', f'{src}/voices.bin')
# id, text, voice, speed, pitch
LINES = [
    ('denise1', 'It says, declined.', 'af_kore', .88, .96),
    ('milo1', 'Weird.', 'am_echo', 1.0, 1.08),
    ('milo2', "That's so weird.", 'am_echo', 1.12, 1.14),
    ('brain1', 'Nobody panic!', 'am_fenrir', 1.0, 1.2),
    ('brain2', 'Act rich.', 'am_fenrir', .92, 1.2),
    ('milo3', 'How?', 'am_echo', 1.0, 1.1),
    ('brain3', 'Look... confused.', 'am_fenrir', .92, 1.2),
]
for i, text, voice, speed, pitch in LINES:
    a, r = k.create(text, voice=voice, speed=speed, lang='en-us')
    raw = f'{out}/{i}_raw.wav'
    sf.write(raw, a, r)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af',
        f'asetrate={int(r * pitch)},aresample=48000,atempo={max(.5, 1 / pitch ** .6):.3f},silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse',
        '-ac', '1', f'{out}/{i}.wav'], check=True)
    os.remove(raw)
    print(i, round(sf.info(f'{out}/{i}.wav').duration, 2))
