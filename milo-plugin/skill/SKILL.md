---
name: milo-overthinks
description: Plan, write, build, voice, check and render episodes of the YouTube Shorts series Milo and His Brain (formerly Milo Overthinks) (Milo in the mustard hoodie, his Brain in the hood). Use whenever the user mentions Milo, Brain, Denise, Meh Mart, the bus to Anywhere But Here, the alarm courtroom, Gus, the bed-car, Meh Bistro, the "you too" waiter, the "quick call?" office, "the next episode", or wants a new Short, script, character, set, voice, title, thumbnail, channel art or fix for this channel.
---

# Milo and His Brain

Small everyday problems, handled as badly as possible by a man and his own brain. Vertical 1080x1920, 30 fps, about 20-30 seconds, always looping.

`<skill>` below means the folder that holds this file.

**Read `references/00_CHANNEL_LOCK.md` first, every time.** The name, niche, look, format and title rules are decided. Follow them; don't offer alternatives unless the user asks.

## Read what the job needs
| Job | File |
|---|---|
| Niche, identity, titles, descriptions, tags | `references/00_CHANNEL_LOCK.md` |
| Pick and script the next episode | `references/08_NEXT_EPISODES.md` |
| Story rules | `references/01_SHOW_AND_STORY.md` |
| Draw or change a character | `references/02_CHARACTERS.md`, pictures in `library/` |
| Set, props, light | `references/03_WORLD.md` |
| Camera, acting, captions, the freeze, the loop | `references/04_DIRECTING.md` |
| Voices, sound effects, music | `references/05_VOICE_AND_SOUND.md` |
| Build, render, check | `references/06_BUILD_AND_CHECK.md` |
| Before you call anything finished | `references/07_LESSONS.md` |
| Logo, banner, titles, descriptions, tags | `studio/brand/` |
| See the finished standard | `example/`: a small video, a frame sheet and a timed story for episodes 1 to 6 |
| Hear the voices | `studio/audio/voice_refs/` |

`studio/` is the complete, working project for episodes 1 to 6. Copy it into the user's own folder before changing it; never edit it inside the plugin.

## How to make an episode
1. **Moment.** One small, familiar, embarrassing problem. Four briefs are waiting in `08_NEXT_EPISODES.md`.
2. **Script.** Show it as lines with speakers. The user approves it before anything is built.
3. **Voices: the user makes them.** Send a voice sheet: every speaker, which ElevenLabs voice, and a ready-to-paste script. The user uploads the MP3s and you cut and fit them. Layout and steps are in the voice file. If the user asks you to make the voices and an ElevenLabs connection works, use that instead (same file). All timing comes from these files.
4. **Picture.** `bash tools/new_episode.sh 07 06` makes a working copy of episode 6, the office and party (or `07 05` for the bistro and its customers, `07 04` for phone calls and the bed-car, `07 03` for the bedroom courtroom, `07 02` for the street, `07 01` for the shop). Replace script, set, props, camera, faces.
5. **Look.** Make a contact sheet of the key moments and really look at it. Fix, repeat.
6. **Render and check** with `tools/check_video.py`.
7. **Deliver** the video with title, description, tags and pinned comment in the locked style, and say what you could not verify.

## Never
- Milo gives advice, or a narrator explains the joke.
- The joke is that Milo is poor. The joke is how he and Brain handle it.
- Anyone but Milo wears mustard.
- A greeting, logo or intro. The first frame is already the problem.
- Claim the voices sound good. You cannot hear them: say the user should listen once.
- Spend money or buy a plan without a clear yes.
