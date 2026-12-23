# Channel trailer

42 seconds, two versions from one timeline: `Trailer` (1920x1080) and `TrailerShort` (1080x1920).

- `stage.ts`: the drawn parts (opening, cast cards, button gag, brand frame). Every function takes the time and the frame size.
- `Trailer.tsx`: the edit, captions, PLAN stamps, and `FRAMING`, how each montage shot is framed in each shape.
- `Shot.tsx` / `view.ts`: film a finished episode's scene again at any size.
- `timing.json`: made by the audio script. Do not edit it by hand.
- `../../tools/trailer_audio.py`: music, effects, voices, shot list (`SHOTS`), cut times (`CUT`). Separate voice and music tracks go to `audio/trailer/stems/`.

Rebuild (from `milo-studio`):

    python3 tools/trailer_audio.py
    npx remotion render src/index.tsx Trailer out/Channel-trailer-16x9.mp4 --crf=16
    npx remotion render src/index.tsx TrailerShort out/Channel-trailer-9x16.mp4 --crf=16

If a full render stalls (the outlined close-ups are heavy), render 30 frames at a time with `--frames=0-29 --muted`, join the pieces with ffmpeg's concat, and add `public/trailer/mix.mp3`.
