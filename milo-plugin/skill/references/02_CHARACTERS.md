# Characters: every property

All drawn in code by `studio/src/characters/draw.js`. Pictures of everything: `library/overview.png`, single SVG files beside it, and `library/character-sheet.png`. Rebuild with `node tools/export_library.mjs <folder>`.

Origin is the centre of the head, y goes down, feet at about y = 452. Ink is heavier at the lower left; light comes from the upper right; one flat shadow per shape.

## Colours (`C`)
| Part | Main | Shadow | Light |
|---|---|---|---|
| Ink | `#2b1a2a` | | |
| Skin (Milo, Brain) | `#e8b08a` | `#cf8a6c` | eye bags `#b9707a` |
| Hair | `#4a2c33` | `#351d27` | `#6b434a` |
| Hoodie (Milo only) | `#e5a62c` | `#bd7d1f` | `#f3c355` |
| Jeans | `#4d6584` | `#384b68` | |
| Shoes | `#f4ead6` | `#cdbda6` | |
| Brain's suit | `#2c3b6e` | `#1e2950` | lapel `#3a4c89` |
| Shirt / tie | `#fbf3e0` / `#cf3a2f` | | |
| Mouth / tongue / white | `#6e1f2e` / `#e0705f` / `#fffaf0` | | |

## Functions
| Call | Draws | Options |
|---|---|---|
| `miloFront` | Milo, front | `expr`, `arms` (`hang`, `shrug` or point lists), `brain` (a Brain drawing), `rise` 0-1 (Brain coming out of the hood), `head` [x, y, tilt], `front` (prop in front), `over` (prop hugged to his cheek) |
| `miloSide` | Milo, facing right | `expr`, `brain` |
| `brainFront` | Brain | `expr`, `arms` (`tie`, `point`, `open` or point lists), `head` tilt |
| `extra(who, ...)` | Supporting cast | `expr`, `head`, `arms`; who = `denise`, `grandma`, `bigguy`, `teen`, `office` |
| `briefcase`, `penDraw` | Brain's lawyer props | add them after `brainFront(...)`, in Brain's own space |
| `hush(k)` | Brain's arm across Milo's face, finger on his lips | pass as `over`; k = reach 0-1 |
| `signingArm()` | Milo's sleeve holding a pen | its own cut-out, close-ups only |
| `judgeWig(x, y)` | A tiny wig for Denise | |
| `libraryCard(x, y, turn)`, `candle(x, y)` | Held props | |
| `blend(a, b, k)` | A face between two faces | k from 0 to 1 |
| `withColours(changes, fn)` | Draw with other colours | |
| `resetIds()` | Call once per frame | keeps every render identical |

Episode poses for Milo (in `scene.ts`, `POSE`): ep. 1 `hang`, `shrug`, `think`, `card`, `reach`, `hug`; ep. 2 `wave`, `stuck`, `stretch`, `bigger`, `point`; ep. 3 `reach` (for the phone), `clutch` (the blanket). Keep hands within about 255 units of the middle, left or right, or the edge of the drawing cuts them off.

## Expressions
A face is numbers: `lid` 0 open to 1 shut, `eye` size, `look` [x, y] pupil offset, `pup` pupil size, `brow` [height, inner angle, asymmetry], `mouth`, `tuft` hair angle, `sweat` drops, `shine` big highlight, `blink`, `drool` 0-1. `left` and `right` change one eye only: `{right: {blink: 1}}` is one eye open.

| Milo and cast | Use it for | | Brain | Use it for |
|---|---|---|---|---|
| `tired` | normal | | `certain` | default |
| `fake` | "everything's fine" grin | | `selling` | pitching a plan |
| `panic` | tiny pupils, wobbly mouth | | `scheming` | waiting |
| `lying` | eyes slide away | | `whisper` | bad advice |
| `dying` | dead inside, hair flops | | `offended` | insulted |
| `winning` | tiny victory | | `victory` | "we're rich" |
| `confused`, `proud`, `tempted` | as named | | | |
| `sweet`, `stare` | Grandma's kindness, strangers | | | |

Mouths: `flat fake wobble side sad open smirk grin o talkA talkE`. The last three do the talking.

## The cast
| Who | Looks | Acts |
|---|---|---|
| **Milo** | big round head, bags, one tuft of hair, mustard hoodie, sleeves over his hands | soft, quick, trails off, always polite |
| **Brain** | Milo's face at about a third of the size, combed, navy suit, red tie, lives in the hood | always certain, always wrong, never sorry; only Milo sees him |
| **Denise** | tall red beehive, cat-eye glasses, teal uniform, name badge | has seen everything, doesn't care |
| **Grandma** | white bun, round glasses, purple cardigan | truly kind, which makes it worse |
| **Big guy** | bald, big dark beard, coral top, wide | judges silently |
| **Teen** | blue beanie, red headphones, cream top | bored |
| **Office worker / the stranger** (`office`) | cloud of dark curls, pink top | in a hurry in ep. 1; in ep. 2 she waves, runs and hugs the big guy, and speaks as `her` |

## A new character
Add an entry to `CAST`: `pal` (skin, hair colours), `dark`, `top`, `topD`, and any of `glasses` (`cat`, `round`), `beard`, `phones`, `wide`, `back()`, `front`, `body()`. Give each one a **silhouette** you can recognise in black, a colour nobody else has, and never mustard.
