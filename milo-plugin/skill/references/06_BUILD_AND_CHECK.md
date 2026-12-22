# Build and check

Needs Node 20 or newer, ffmpeg, and Python 3 with `pip install numpy soundfile`. Copy `studio/` to the user's folder first and run everything from there.

```bash
npm ci
```
```bash
npm run studio
```
```bash
npm run render
```

`npm run studio` opens a live preview. Rendering is best on the user's own computer; in a cloud session episode 1 takes about 4-6 minutes, so run it in the background.

## The pieces
| File | Holds |
|---|---|
| `src/characters/draw.js` | every character and held prop |
| `src/ep01/store.ts` | set, props |
| `src/ep01/scene.ts` | camera list, faces, poses, freeze, light, movement |
| `src/ep01/Episode.tsx` | captions, flashes, confetti, sound |
| `src/ep01/timing.json` | made by the audio script, don't edit |
| `tools/ep01_audio.py` | script, gaps, events, sounds, mix |
| `tools/fit_voices.py` | chosen takes, trims, speeds |

## New episode
```bash
bash tools/new_episode.sh 02
```
It copies episode 1 as `Ep02` with its own voices, sound script and set. It plays episode 1 until you change it. Then:
1. Put the new lines in `SCRIPT` and new moments in `E` in `tools/ep02_audio.py`. Line ids are the speaker plus a number (`milo3`), used for faces, captions and mouths.
2. Put voices in `audio/ep02/` as `<id>.flac` (48 kHz) with `words.json`, and run `python3 tools/ep02_audio.py audio/ep02`.
3. Rework `scene.ts` and `Episode.tsx`: names like `A.milo3` (start) and `Z.milo3` (end) must match the new ids. The special first caption (`words.splice`) and the confetti belong to episode 1; remove or replace them.

## Checks, every time
```bash
npm run typecheck
```
```bash
npx remotion bundle src/index.tsx --out-dir build
```
```bash
bash tools/sheet_frames.sh build sheet.jpg 0 10 30 60 90
```
```bash
python3 tools/check_video.py out/ep01.mp4
```
For another episode put `COMP=Ep02` in front of the `sheet_frames.sh` line.

- **Contact sheet:** open it and look. One frame for every line and event, plus frame 0 and the last frame.
- **check_video:** no still or dark frames, no one-frame flashes, last-to-first change no bigger than an ordinary step, about -14 LUFS.
- If a number looks odd, look at those frames before explaining it away.
- Tell the user what you could not check. You cannot hear.
