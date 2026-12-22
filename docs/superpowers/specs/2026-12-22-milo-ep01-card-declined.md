# Milo ep. 1: "Your card has been declined"

About 29 seconds, vertical. Cast: Milo, Brain, Denise (cashier, deadpan, has seen everything), Grandma, three people in the queue.

**On the belt:** eggs, bread, milk, and one large candle labelled *FINANCIAL STABILITY (scented)*.

| Time | Picture and camera | Sound and lines |
|---|---|---|
| 0:00-0:01.5 | Close on the card reader flashing red, whip up to Denise | *BEEP.* **Denise:** "It says declined." |
| 0:01.5-0:04 | Fast push into Milo. One eye twitches, the tuft of hair droops | **Milo:** "Weird. That's so weird." |
| 0:04-0:05.5 | Pull back past his shoulder. The whole queue leans out, one head at a time | Silence. One cough |
| 0:05.5-0:09 | **The freeze.** World dims. Brain rises from the hood, fixing his tie | **Brain:** "Nobody panic. Act rich." **Milo:** "How?" **Brain:** "Look confused." |
| 0:09-0:12 | World snaps back. Milo studies the card reader like a painting. Camera slides to Grandma | **Grandma:** "Take your time, sweetheart." Milo dies inside |
| 0:12-0:16.5 | Milo proudly holds up another card. Push in to read it | **Milo:** "I have another card." **Denise:** "That's a library card." **Brain:** "Never been declined." |
| 0:16.5-0:19.5 | Camera travels along the belt: eggs, bread, milk. It lands on the candle, lit like treasure | **Denise:** "Want to put something back?" |
| 0:19.5-0:23.5 | Eggs go. Bread goes. Milk goes. Milo's hand hovers over the candle. Extreme close-up | Three thuds, then silence. **Brain** (whispers): "Not the candle." |
| 0:23.5-0:26.5 | Green light on Milo's face. Hair springs up. Confetti only he can see | *DING.* **Denise:** "Approved." **Brain:** "We're rich." |
| 0:26.5-0:29 | Milo hugs the candle, chin up. Slow push in | **Denise:** "Need a bag?" **Milo:** "Yes, please." |
| Loop | Hard cut back to the first frame: he can't afford the bag | *BEEP.* "It says declined." |

**Why it should work:** the first line is the problem, everyone knows the feeling, and the candle gives people something to quote. The bag makes the video start again naturally.

**First 10 seconds to build:** up to "Look confused." It tests both characters, both voices, the queue and the freeze.

## As built (v2, 22 seconds)
Tightened after the owner asked for a faster, more natural version. Final lines and start times:

- 0.2s **Denise:** It says declined.
- 1.4s **Milo:** Weird.
- 1.9s **Milo:** That is so weird.
- 4.3s **Brain:** Okay, nobody panic.
- 5.2s **Brain:** Just act rich.
- 6.1s **Milo:** Uh, how?
- 6.6s **Brain:** Look really confused.
- 7.9s **Milo:** Hmm.
- 8.6s **Grandma:** Take your time, sweetheart.
- 10.5s **Milo:** I have another card!
- 11.6s **Denise:** That's a library card.
- 12.7s **Brain:** Never been declined.
- 13.7s **Denise:** You wanna put something back?
- 17.7s **Brain:** Not the candle.
- 18.9s **Denise:** Approved.
- 19.6s **Brain:** We're rich!
- 20.4s **Denise:** Need a bag?
- 21.2s **Milo:** Yes, please.

## Story loop (v3, 24 seconds)
After "Yes, please." Denise says "That's ten cents." Milo panics, the reader shows BAG $0.10, and the card is declined again: that is frame 0.
The last half second is the opening shot at negative time, and the music is built in whole phrases, so picture and sound both run across the join.

## ElevenLabs voices and review fixes (v4, 25.6 seconds)
- **Voices (ElevenLabs v4):** Denise = Caty (Droll, Wry and Dry), Milo = Will, Brain = Eric (pitched up 10%), Grandma = Grandma Oxley. Chosen takes, trims and speeds are in `milo-studio/tools/fit_voices.py`; the finished files are in `milo-studio/audio/ep01/`.
- **Sound effects (ElevenLabs):** declined buzzer, queue sigh, time freeze, angel choir on the candle, party popper, shop background. The approved ding, grocery thuds, whooshes and music are made in code by `ep01_audio.py`.
- Rebuild the sound from `milo-studio/`: `python3 tools/ep01_audio.py audio/ep01`.
- **Licence:** these were made on the free plan, which does not allow commercial use.
- **Picture:** first frame shows Milo's face and DECLINED together; Milo's "Hmm" is gone; captions show whole phrases; the freeze is brighter; nobody stands behind Brain in his close-ups; the queue rolls its eyes with the sigh; big confetti; candle is one colour; no blinks while speaking; Grandma looks sweet.
