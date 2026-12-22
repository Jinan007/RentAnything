"""Test voices with Kokoro (free, runs locally). usage: voices_kokoro.py <dir with model.onnx + voices.bin> <out dir>"""
import sys, os, subprocess, soundfile as sf
from kokoro_onnx import Kokoro
src, out = sys.argv[1:3]
os.makedirs(out, exist_ok=True)
k = Kokoro(f'{src}/model.onnx', f'{src}/voices.bin')
# id, text, voice, speed, pitch. Voices are kept close to natural; only Brain is nudged up, because he is small.
LINES = [
    ('denise1', 'It says declined.', 'af_kore', 1.0, 1),
    ('milo1', 'Weird.', 'am_puck', 1.0, 1),
    ('milo2', "That is so weird.", 'am_puck', 1.12, 1),
    ('brain1', 'Okay, nobody panic.', 'am_fenrir', 1.2, 1.07),
    ('brain2', 'Just act rich.', 'am_fenrir', 1.1, 1.07),
    ('milo3', 'Uh, how?', 'am_puck', 1.0, 1),
    ('brain3', 'Look really confused.', 'am_fenrir', 1.12, 1.07),
    ('milo4', 'Hmm.', 'am_puck', .9, 1),
    ('grandma1', 'Take your time, sweetheart.', 'bf_emma', 1.0, 1),
    ('milo5', 'I have another card!', 'am_puck', 1.2, 1),
    ('denise2', "That's a library card.", 'af_kore', 1.05, 1),
    ('brain4', 'Never been declined.', 'am_fenrir', 1.12, 1.07),
    ('denise3', 'You wanna put something back?', 'af_kore', 1.15, 1),
    ('brain5', 'Not the candle.', 'am_fenrir', .92, 1.07),
    ('denise4', 'Approved.', 'af_kore', 1.0, 1),
    ('brain6', "We're rich!", 'am_fenrir', 1.05, 1.07),
    ('denise5', 'Need a bag?', 'af_kore', 1.1, 1),
    ('milo6', 'Yes, please.', 'am_puck', 1.05, 1),
    ('denise6', "That's ten cents.", 'af_kore', 1.0, 1),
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
