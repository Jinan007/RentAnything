# Voices and sound

## Voices (ElevenLabs, model `eleven_v4`)
| Who | Voice | ID | Direction that worked |
|---|---|---|---|
| Milo | Will - Relaxed Optimist | `bIHbv24MWmeRgasZH58o` | soft, nervous, trailing off |
| Brain | **Eric - Vivid & Natural**, pitched up 10% | `tGjegxe7yxhGMzd3SOmH` | confident salesman, whisper for bad advice |
| Denise | Caty - Droll, Wry and Dry (also listed as Cat - Droll and Dry) | `54Cze5LrTSyLgbO6Fhlc` | [bored] [deadpan] |
| Grandma | Grandma Oxley | `vFLqXa8bgbofGarf6fZh` | [warmly] [elderly voice] |
| Gus (`gus`) | Tom - Australian Bloke for Conversations and Books | `DYkrAHD8iwork3YSUBbs` | [casually] [suspicious] [flat], warm underneath; [sobbing] works too |
| Stranger (`her`) | Jessica was suggested; the user made the recording | `cgSgspJ2msm6clMCkdW9` | [excited] [calling out from far away] |

**Brain's voice is locked: Eric - Vivid & Natural.** ElevenLabs has many voices called Eric, so always write the full name on the voice sheet. Never use "Eric - Smooth, Trustworthy". The voice is listed under Spanish: when searching the library, clear the language filter.

Every voice can be heard in `studio/audio/voice_refs/` (Brain before the pitch change). Match new recordings to those files.

Check that a voice still exists before using it. IDs come from the ElevenLabs voice list, never from a guess.

## Default way of working: the user makes the voices
**You give the speakers and the script. The user generates them in ElevenLabs and uploads the MP3s here. You build the video from those files.** Do this every time without asking. Use an ElevenLabs connection yourself only if the user asks for that (see "When the user asks you to make them").

**1. After the script is approved, send a voice sheet.** One block per character, in this layout, ready to copy:

````
## 1. MILO
Voice: Will - Relaxed Optimist        Model: Eleven v4        Save as: milo_a.mp3, milo_b.mp3, milo_c.mp3
```
[nervous] [whispers] Do I KNOW her? [long pause] [awkwardly] [forced cheerful] Heyyyy... YOU! [long pause] [panicked] [whispers] My arm's still up.
```
````

Rules for the sheet:
- Every speaker in the episode gets a block with **name, voice, model, file names and full script**. A new character gets a named voice suggestion from the ElevenLabs library that sounds like nobody else in the cast; say it is a suggestion if you cannot check that it exists.
- All of one character's lines go in one script, in story order, with `[long pause]` between lines.
- Acting directions go in [brackets], stressed words in CAPITALS. No line may differ from the approved script.
- Ask for three takes of Milo and Brain and two of everyone else. One take is enough to build with.
- Tell them not to change Brain's pitch. It is raised 10% later.
- Add optional sound-effect prompts at the end, with length and file name (`sfx_bus.mp3`). Code-made sounds are the fallback.
- Say how to send them: separate files, or one file with all characters in the order of the sheet. Both work.

**2. While you wait,** build the picture with stand-in voices (`tools/draft_voices.py`) if you can run code, and label it clearly as a draft.

**3. When the files arrive:**
1. `python3 tools/split_takes.py <takes> <out>` cuts them at the silences. The number of pieces must match the lines.
2. Check the words with speech-to-text if you have it. If a line is missing or wrong, name exactly that line and give the script for it alone. Never ask for everything again.
3. Compare each voice with `studio/audio/voice_refs/`. If one has changed, say so, build with it anyway and let the user decide.
4. Fill in `PICK` in the fit script: take, trim start, trim end, speed, and when each word starts. Run it with the cut folder.
5. Speed up gently (1.1-1.5 times) and trim the breath at both ends. Raw takes are too slow for a Short.
6. Rebuild the sound, then look at every line again: the timing has moved.
7. Run speech-to-text over the finished mix if you can.

## When the user asks you to make them
This has worked several times with exactly the voices above.
1. Check the account's remaining credits first and tell the user. An episode took about 1,700-2,100. Several ElevenLabs connections may be listed; use the one that answers and has credits.
2. Use the voices and IDs above with `eleven_v4`. Send one script per character, exactly like the voice sheet: directions in [brackets], `[long pause]` between lines. Three takes of Milo and Brain, two of Denise and Gus, one of Grandma was enough.
3. Every retry costs again. Never repeat a call just because it is slow: check its status.
4. Download every take as `milo_a.mp3`, `milo_b.mp3` and so on, and save ElevenLabs' word times in `words.json` beside them: `{"milo_a": [["Quick", start, end], ...]}`.
5. Check the words with speech-to-text, pick the liveliest clear take of each line, and fill in `PICK`, `SAY` and `HEARD` in `tools/epNN_fit_voices.py` (from the bistro, office or detective template).
6. **Don't trust the given word times for the start of a line:** they run late, and takes often open with a breath. Measure the real start, then cut breaths and gaps inside a line with `HEARD`.
7. If one line is misheard, first try the same line from another take, then a slightly longer gap before it. Making it louder did not help.
8. Send only the lines and voice settings. No names, channel details or personal information.
9. Never buy credits or change a plan without a clear yes.

**Two kinds of fit script:** `shop`, `street`, `courtroom` and `bedcar` cut files the user uploaded. `bistro`, `office` and `detective` need the word times from the connection. `new_episode.sh` gives you both when you copy one of those three: use `epNN_fit_uploads.py` for uploaded files.

**Cost:** about 1 credit per letter per take, sound effects 10 credits per second. A whole episode takes about 1,500-2,100, so a free month of 10,000 is about five.
**Licence:** ElevenLabs' free plan is for non-commercial use only. The voices and effects bundled here were made on the free plan. Tell the user before they publish on a channel that earns money.
**No account, or voices not ready?** `python3 tools/draft_voices.py <model dir> NN` makes free robot stand-ins for every line in that episode's `SCRIPT`, so the picture can be built first. Real voices run slower, by up to 5 seconds, so tighten the gaps again. Never deliver stand-ins as the finished episode.

## Sounds in the shop template
| ElevenLabs (`audio/shop/sfx_*.mp3`) | Prompt idea |
|---|---|
| `declined` | card declined buzzer |
| `sigh` | small group of impatient people in a queue sigh and groan, comedic, close, no words |
| `freeze` | time freezes: quick deep reverse whoosh ending in a low boom |
| `choir` | heavenly choir "aah" with chimes, treasure reveal |
| `party` | party popper bang, confetti, tiny cheer |
| `store` | quiet supermarket, distant beeps, fridge hum, no music (10 s loop) |

Made in code by `shop_audio.py`: approved ding, grocery thuds, whooshes, heads popping out, heartbeat, victory chord, bossa shop music.

## Sounds in the street template
All made in code by `street_audio.py`, except `freeze`: bus arriving and braking, folding doors, one crow, running feet, the hug landing, stretch, engine. If `audio/street/` holds `sfx_bus.mp3`, `sfx_door.mp3`, `sfx_crow.mp3` or `sfx_street.mp3`, those are used instead.

## Sounds in the courtroom template
All made in code by `courtroom_audio.py`, except `freeze`: phone buzz, courtroom bass, briefcase slam, gavel with echo, paper unrolling, pen, ta-da. If `audio/courtroom/` holds `sfx_alarm.mp3`, `sfx_gavel.mp3`, `sfx_paper.mp3` or `sfx_room.mp3`, those are used instead.

## Sounds in the bedcar template
All made in code by `bedcar_audio.py`, except `freeze`: phone ring, driving gloves, sunglasses ting, a weak engine, cardboard sliding, airbag, egg honk, candle, a sad little tune. If `audio/bedcar/` holds `sfx_ring.mp3`, `sfx_honk.mp3`, `sfx_cardboard.mp3`, `sfx_candle.mp3` or `sfx_restaurant.mp3`, those are used instead.
Gus sounds like a phone call (`phone()`) until we see him in person. Keep that effect light.

## Sounds in the bistro template
ElevenLabs: `freeze`, `plate` (one plate set down, close, dry), `stack` (tall stack of plates wobbling, comedic), `restaurant` (cosy ambience, no clear words, loop). Made in code by `bistro_audio.py`: noodle slurp, camera and flash, plate clinks, whooshes.

## Sounds in the office template
All made in code by `office_audio.py`, except `freeze`: phone buzzing on a desk, door hinge, party blower, thuds. If `audio/office/` holds `sfx_office.mp3`, that is used as the room sound.

## Sounds in the detective template
All made in code by `detective_audio.py`, except `freeze`: four notes of detective music, message pops that speed up, knocks, a door hinge, pins, string pulled tight, a squeaky marker, a reply ping, the phone put face down. If `audio/detective/` holds `sfx_office.mp3`, that is used as the room sound.

## The mix
- Every sound hangs off a voice line (`SCRIPT` gaps and `E` events), so changing a line moves picture and sound together.
- A build-up sound must **land** on its moment: place it by its end, not its start.
- Voices are levelled to the same loudness. Music drops under speech and slows to a stop in a freeze.
- Music is built in whole phrases and the shop sound is crossfaded, so the loop is seamless.
- Finished loudness about -14 LUFS, no clipping.
- The script writes `public/epNN/mix.mp3` and `src/epNN/timing.json` (line times, loudness, mouth shapes, word times). Run it before looking at the picture.
