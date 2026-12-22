---
name: milo-overthinks
description: Plan, write, build, voice, check and render episodes of the YouTube Shorts series Milo and His Brain (formerly Milo Overthinks) (Milo in the mustard hoodie, his Brain in the hood). Use whenever the user mentions Milo, Brain, Denise, Meh Mart, "the next episode", or wants a new Short, script, character, set, voice, title, thumbnail, channel art or fix for this channel.
---

# Milo and His Brain

Small everyday problems, handled as badly as possible by a man and his own brain. Vertical 1080x1920, 30 fps, about 20-30 seconds, always looping.

`<skill>` below means the folder that holds this file.

## Read what the job needs
| Job | File |
|---|---|
| Idea or script | `references/01_SHOW_AND_STORY.md` |
| Draw or change a character | `references/02_CHARACTERS.md`, pictures in `library/` |
| Set, props, light | `references/03_WORLD.md` |
| Camera, acting, captions, the freeze, the loop | `references/04_DIRECTING.md` |
| Voices, sound effects, music | `references/05_VOICE_AND_SOUND.md` |
| Build, render, check | `references/06_BUILD_AND_CHECK.md` |
| Before you call anything finished | `references/07_LESSONS.md` |
| Logo, banner, titles, descriptions, tags | `studio/brand/` |
| See the finished standard | `example/ep01_preview.mp4`, `example/ep01_story.md` |

`studio/` is the complete, working project for episode 1. Copy it into the user's own folder before changing it; never edit it inside the plugin.

## How to make an episode
1. **Moment.** One small, familiar, embarrassing problem. Ten are waiting in the story file.
2. **Script.** Show it as lines with speakers. The user approves it before anything is built.
3. **Voices.** Generate, pick takes, trim. All timing comes from the voice files, so do this before animating.
4. **Picture.** `bash tools/new_episode.sh 02` makes a working copy of episode 1. Replace script, set, props, camera, faces.
5. **Look.** Make a contact sheet of the key moments and really look at it. Fix, repeat.
6. **Render and check** with `tools/check_video.py`.
7. **Deliver** the video with a suggested title, and say what you could not verify.

## Never
- Milo gives advice, or a narrator explains the joke.
- The joke is that Milo is poor. The joke is how he and Brain handle it.
- Anyone but Milo wears mustard.
- A greeting, logo or intro. The first frame is already the problem.
- Claim the voices sound good. You cannot hear them: say the user should listen once.
- Spend money or buy a plan without a clear yes.
