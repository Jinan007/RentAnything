# Voices and sound

## Voices (ElevenLabs, model `eleven_v4`)
| Who | Voice | ID | Direction that worked |
|---|---|---|---|
| Milo | Will | `bIHbv24MWmeRgasZH58o` | soft, nervous, trailing off |
| Brain | Eric, pitched up 10% | `cjVigY5qzO86Huf0OWal` | confident salesman, whisper for bad advice |
| Denise | Caty, Droll, Wry and Dry | `54Cze5LrTSyLgbO6Fhlc` | [bored] [deadpan] |
| Grandma | Grandma Oxley | `vFLqXa8bgbofGarf6fZh` | [warmly] [elderly voice] |

Check that a voice still exists before using it. IDs come from the ElevenLabs voice list, never from a guess.

**How**
1. One take per character with all their lines, a `[long pause]` between lines. The acting stays consistent and it costs less.
2. Make 2-3 takes for Milo, whose timing matters most. Repeating a call charges again, so never repeat one just because it is slow.
3. `python3 tools/split_takes.py <takes> <out>` cuts them into lines.
4. Fill in `PICK` in the fit script: take, trim start, trim end, speed, and when each word starts. Then run it with the cut folder.
5. Speed up gently (1.1-1.5 times, by ear) and trim the breath at both ends. Raw takes are too slow for a Short.
6. If a speech-to-text tool is available, run it over every line **in the finished mix** to be sure the words are clear.

**Cost:** about 1 credit per letter per take, sound effects 10 credits per second. All of episode 1 took 1,476 credits.
**Licence:** ElevenLabs' free plan is for non-commercial use only. The voices and effects bundled here were made on the free plan. Tell the user before they publish on a channel that earns money.
**No account?** `tools/voices_kokoro.py` makes free test voices on the computer. They are flatter. It writes .wav; convert each to .flac and add a `words.json` before building.

## Sounds in episode 1
| ElevenLabs (`audio/ep01/sfx_*.mp3`) | Prompt idea |
|---|---|
| `declined` | card declined buzzer |
| `sigh` | small group of impatient people in a queue sigh and groan, comedic, close, no words |
| `freeze` | time freezes: quick deep reverse whoosh ending in a low boom |
| `choir` | heavenly choir "aah" with chimes, treasure reveal |
| `party` | party popper bang, confetti, tiny cheer |
| `store` | quiet supermarket, distant beeps, fridge hum, no music (10 s loop) |

Made in code by `ep01_audio.py`: approved ding, grocery thuds, whooshes, heads popping out, heartbeat, victory chord, bossa shop music.

## The mix
- Every sound hangs off a voice line (`SCRIPT` gaps and `E` events), so changing a line moves picture and sound together.
- A build-up sound must **land** on its moment: place it by its end, not its start.
- Voices are levelled to the same loudness. Music drops under speech and slows to a stop in a freeze.
- Music is built in whole phrases and the shop sound is crossfaded, so the loop is seamless.
- Finished loudness about -14 LUFS, no clipping.
- The script writes `public/epNN/mix.mp3` and `src/epNN/timing.json` (line times, loudness, mouth shapes, word times). Run it before looking at the picture.
