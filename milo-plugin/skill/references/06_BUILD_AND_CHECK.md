# Build and check

Needs Node 20 or newer, ffmpeg, and Python 3 with `pip install numpy soundfile`. Copy `studio/` to the user's folder first and run everything from there.

```bash
npm ci
```
```bash
npm run studio
```
```bash
npx remotion render src/index.tsx Ep09 out/ep09.mp4
```

(Ep09 stands for your episode; it exists after `new_episode.sh`, below.) `npm run studio` opens a live preview. Rendering is best on the user's own computer; in a cloud session an episode takes about 5-7 minutes, so run it in the background.

## The pieces
| File | Holds |
|---|---|
| `src/characters/draw.js` | every character and held prop |
| `src/<template>/` | a complete working scene: `scene.ts` (camera list, faces, poses, freeze, light, movement), `Episode.tsx` (captions, flashes, sound), its set file, and `timing.json` (made by the audio script, don't edit) |
| `tools/<template>_audio.py` | script, gaps, events, sounds, mix |
| `tools/<template>_fit_voices.py` | chosen takes, trims, speeds |
| `tools/draft_voices.py` | free stand-in voices for any episode |

## The templates
Each one is a working scene to copy and rewrite. Its story, lines and jokes are placeholders: replace all of them.

| Template | Set file | Copy it for |
|---|---|---|
| `shop` | `store.ts` | a counter, a queue, things to pay for |
| `street` | `street.ts` | outdoors, passers-by, the bus |
| `courtroom` | `bedroom.ts` | Milo's bedroom, an imagined place inside a freeze |
| `bedcar` | `ride.ts` | phone and video calls, several places in one episode |
| `bistro` | `bistro.ts` | a long table, customers, carrying things |
| `office` | `office.ts` | a desk, a doorway, a party |
| `detective` | `case.ts` | messages on a phone, a wall board, front doors, a twist in another home |

Keep all the folders: they share parts. Everything uses `src/shop/`; `bedcar`, `bistro`, `office` and `detective` also use `src/courtroom/`, and `detective` uses `src/bedcar/`.

## New episode
```bash
bash tools/new_episode.sh 09 detective
```
A two-digit number of your choice, then the template. It plays the template's scene until you change it. **Below, NN is your number.** Then:
1. Put the new lines in `SCRIPT` and new moments in `E` in `tools/epNN_audio.py`. Line ids are the speaker plus a number (`milo3`), used for faces, captions and mouths.
2. Put the voices the user uploaded in `audio/epNN/` as `<id>.flac` (48 kHz) with `words.json`, and run `python3 tools/epNN_audio.py audio/epNN`.
3. Rework `scene.ts` and `Episode.tsx`: names like `A.milo3` (start) and `Z.milo3` (end) must match the new ids. Then go through the scene from top to bottom and remove or replace every prop, sign, caption trick and sound that belongs to the template.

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
python3 tools/check_video.py out/ep09.mp4
```
Put `COMP=EpNN` in front of the `sheet_frames.sh` line to choose your episode.

- **Contact sheet:** open it and look. One frame for every line and event, plus frame 0 and the last frame.
- **check_video:** no still or dark frames, no one-frame flashes, last-to-first change no bigger than an ordinary step, about -14 LUFS.
- **Whole video:** look at two frames a second from the finished file, not only the preview. Caption problems often show up only there. A small render of the whole video (`--scale=0.4`) finds most of them before the slow one.
- **Shared drawings:** after changing `draw.js`, render one frame of two templates before and after, and compare them.
- If a number looks odd, look at those frames before explaining it away.
- Tell the user what you could not check. You cannot hear.
