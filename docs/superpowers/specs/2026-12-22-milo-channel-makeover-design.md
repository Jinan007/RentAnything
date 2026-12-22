# Milo: channel makeover design

Status: waiting for approval. Nothing here is built yet.

## Why
The channel is stuck at 1-2k views and 80 subscribers. The stick-figure advice videos give people no reason to come back. The owner asked for a new character, a niche people relate to, a new animation style and a new directing style. They picked Milo.

## Goals
- A character people recognise from one frame and want to see again.
- Every episode makes a viewer think "that's literally me".
- A look and rhythm that share nothing with the stickman videos.
- A test batch that shows which kind of moment to make more of.

**Not in this round:** long episodes, merch, other languages, ads.

**It has failed if:** Milo gives advice, a narrator explains the joke, the joke makes fun of Milo for being poor, or it looks like a copy of another channel.

## The show
**Working name:** *Milo Overthinks*. "Milo" alone is a drinks brand and an existing kids' TV series, so the channel shouldn't be called just "Milo".
**One line:** Small everyday problems, handled as badly as possible by a man and his own brain.
**Audience (assumed):** English speakers, about 16-30.

### Milo
- Mid-20s, broke, kind, polite to a fault. Wants to get through one day without being noticed.
- Big round head on a small body, heavy eyelids, bags under the eyes, one tuft of hair that never lies flat.
- Oversized mustard hoodie in every video. Sleeves cover his hands; only fingertips show.
- Voice: soft, quick, trails off. Goes higher when he lies.
- Running trait: the tuft of hair droops or springs up with his mood.

### Brain
- Milo's own face at about one fifth of the size, in a navy suit and red tie, with neat hair and wide-awake eyes.
- Lives in the hood of the hoodie. Only Milo sees or hears him.
- Voice: a confident salesman. Always certain, always wrong, never sorry.

### The engine of every episode
1. Something small goes wrong in front of people.
2. Brain offers a plan with total confidence.
3. Milo follows it and makes it worse, three times.
4. He "wins" in a way that is clearly a loss.
5. The last line leads back into the first.

## Look
- Flat 2D characters in a warm, slightly wonky 3D toon world.
- Colour: cream, peach and soft teal sets. Mustard belongs to Milo; nobody else wears it.
- Real skin tones, thick sleeves and solid legs. The shorts kit's default white ball heads and thin stick limbs are a known look from another channel, so we don't use them for our cast.
- Captions: 1-3 words at a time, white with a dark outline, about 70% down the frame. Brain's captions are yellow.

## Directing
- The first frame is already the problem. No intro, logo or greeting.
- Mostly one travelling camera that moves from person to person on the word. Hard cuts are saved for punchlines.
- Something changes at least every 1-3 seconds.
- **The freeze** is the signature move: when panic hits, the world stops and dims, sound drops out, and only Milo and Brain can move.
- Silence before the biggest joke in each episode.
- Dialogue only, no narrator.

## Format
Vertical 1080x1920, 30 fps, 25-40 seconds. About 10 Shorts in the test batch.

## Test batch
| # | Title | The moment |
|---|---|---|
| 1 | Your card has been declined | Four seconds to act normal at the till |
| 2 | Just say hi back | Waving at someone who wasn't waving at you |
| 3 | 5 more minutes | Brain negotiates with the alarm like a lawyer |
| 4 | I'm on my way | Said from bed, in a towel, with no trousers |
| 5 | You too | The waiter says "enjoy your meal" |
| 6 | Quick call? | The boss's message with no context |
| 7 | Same direction | You say goodbye, then walk the same way |
| 8 | Seen 2:14 PM | The message was read. Nobody replied |
| 9 | Say your name and a fun fact | Milo forgets every fact, then his name |
| 10 | It's 3 AM | Brain presents a slideshow of 2014 |

Card-decline jokes are already a popular meme. That shows people get it, but it's crowded, so episode 1 depends on Brain and the candle being the joke, not the decline itself.

**How we decide:** compare the 10 with each other on viewed vs swiped away, average percentage viewed, and subscribers gained per 1,000 views. Make more of the best two kinds of moment. If every one of them is worse than the old videos, change the character or format before making more.

## Channel page
- Keep the existing channel and its old videos.
- Once three Milo Shorts are ready, change the name, picture, banner and description together.
- Picture: Milo's face, with Brain peeking out of the hood, on teal.
- Banner: Milo in a queue, everyone staring. Text: "It's fine. It's fine."
- Description: "Milo is doing his best. His brain is not helping."
- Handle availability must be checked on YouTube before we commit to the name.

## Approaches considered
| Way of making it | For | Against |
|---|---|---|
| **Flat characters in a 3D toon world (picked)** | Expressive faces, real camera moves, sets and characters reused each week | Most setup work before episode 1 |
| Restyle the stickman studio | Already in the repo | Still looks like what isn't working |
| AI-generated video | Quick single clips | Milo would change from shot to shot, and per-clip costs |

## How it gets made
- A new `milo-studio/` folder based on the Animated Shorts Kit, separate from the existing project because the two need different React versions.
- Reused: camera system, walking and expressions, checks, captions.
- New: Milo, Brain, the hoodie, the freeze effect, and a modern checkout. The kit's grocery store is 1930s style, so its shell is reused and re-dressed with a belt, card reader and scanner.
- Voices: two contrasting ElevenLabs voices plus side characters, using the owner's credits. The same voices are kept for every episode.
- Final renders are best run on the owner's own computer. Cloud rendering works but is slow.

## Order of work
1. Character sheet: Milo and Brain, front, side and six expressions. **Owner approves.**
2. First 10 seconds of episode 1, with voices. **Owner approves.**
3. The rest of episode 1.
4. Episodes 2-10, then the channel page.

## Left to the builder
Exact colours, prop details, sound effects, small timing changes, and which minor characters are in the queue.
