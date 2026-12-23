# Build and check

Needs Node 20 or newer, ffmpeg, and Python 3 with `pip install numpy soundfile`. Copy `studio/` to the user's folder first and run everything from there.

```bash
npm ci
```
```bash
npm run studio
```
```bash
npx remotion render src/index.tsx Ep06 out/ep06.mp4
```

`npm run studio` opens a live preview. Rendering is best on the user's own computer; in a cloud session an episode takes about 4-6 minutes, so run it in the background.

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
| `src/ep02/`, `tools/ep02_audio.py`, `tools/ep02_fit_voices.py` | the same for episode 2; its set is `street.ts` |
| `src/ep03/`, `tools/ep03_audio.py`, `tools/ep03_fit_voices.py` | episode 3; its set is `bedroom.ts` |
| `src/ep04/`, `tools/ep04_audio.py`, `tools/ep04_fit_voices.py` | episode 4; its sets are `ride.ts`, plus the bedroom from episode 3 (keep `src/ep03/`) |
| `src/ep05/`, `tools/ep05_audio.py`, `tools/ep05_fit_voices.py` | episode 5; its set is `bistro.ts` (needs `src/ep01/` and `src/ep03/`) |
| `src/ep06/`, `tools/ep06_audio.py`, `tools/ep06_fit_voices.py` | episode 6; its set is `office.ts` (needs `src/ep01/` and `src/ep03/`) |
| `tools/draft_voices.py` | free stand-in voices for any episode |

## New episode
```bash
bash tools/new_episode.sh 07 06
```
The first number is the new episode, the second is the one to copy: `06` for the office and party, `05` for the long restaurant table and customers, `04` for phone calls and the bed-car, `03` for the bedroom and courtroom, `02` for the street and bus, `01` for the shop. It plays the old episode until you change it. **Below, NN is the new number.** Then:
1. Put the new lines in `SCRIPT` and new moments in `E` in `tools/epNN_audio.py`. Line ids are the speaker plus a number (`milo3`), used for faces, captions and mouths.
2. Put the voices the user uploaded in `audio/epNN/` as `<id>.flac` (48 kHz) with `words.json`, and run `python3 tools/epNN_audio.py audio/epNN`.
3. Rework `scene.ts` and `Episode.tsx`: names like `A.milo3` (start) and `Z.milo3` (end) must match the new ids. The special first caption (`words.splice`) and the confetti belong to episode 1; the bus and "ONE BUS RIDE LATER" belong to episode 2; the courtroom, contract and alarm screens belong to episode 3; the bed-car, Gus's room and the bistro belong to episode 4; the apron, plates and photo belong to episode 5; the big phone, box, party and cake belong to episode 6. Remove or replace them.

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
For another episode put `COMP=Ep06` in front of the `sheet_frames.sh` line.

- **Contact sheet:** open it and look. One frame for every line and event, plus frame 0 and the last frame.
- **check_video:** no still or dark frames, no one-frame flashes, last-to-first change no bigger than an ordinary step, about -14 LUFS.
- **Whole video:** look at two frames a second from the finished file, not only the preview. In episode 6 the last three caption problems showed up only there.
- **Shared drawings:** after changing `draw.js`, render one frame of two older episodes and compare them with the finished videos.
- If a number looks odd, look at those frames before explaining it away.
- Tell the user what you could not check. You cannot hear.
