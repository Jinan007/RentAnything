# World: sets, light and props

Built in `studio/src/shop/store.ts`. Metres; Milo is about 1.7 tall. Flat characters stand in a real 3D toy set and turn towards the camera.

## Look
Warm, slightly wonky, never perfectly straight. Cream, peach, soft teal, coral. Three-step toon shading plus an ink outline on every object. Font: Archivo Black.

Building blocks: `toon(colour)`, `solid(shape, material, position, rotation, ink)`, `paint(w, h, draw)` for signs and labels.

## The set
Checkered floor, mint back wall with cream stripe, red MEH MART sign, fridges, two wonky shelves, red lamps, coral counter with cream top, dark belt, till showing 47.30, green TILL 3 sign.

## Props returned by `buildStore()`
| Prop | Notes |
|---|---|
| `reader`, `screen('on' / 'off' / 'yes' / 'bag')` | DECLINED :( bright and dim, APPROVED :), BAG $0.10 |
| `eggs`, `bread`, `milk` | fly off to Denise when put back |
| `candle` | FINANCIAL STABILITY, pink, treasure light from `rays` and `glow` |
| `apple` | falls off the belt in the silence |

A prop that is both on the set and in Milo's hands exists twice (3D and drawn). Keep the colours matched **by eye in a frame**, because the 3D light changes them: the candle is `#eaa3b6` in 3D and `#f4b6c4` drawn.

## Positions
Milo [.32, 0, 0], Denise [-1.12, 0, .05], card reader [-.42, .82, 1.02], queue behind Milo from z = -1.0 to -3.7.

## Light
| | Normal | Freeze |
|---|---|---|
| Sky light | `#fff4e0` / ground `#e9b79a`, 1.7 | `#7f96e0`, .95 |
| Sun | `#ffe9c4`, 2.1, from [3, 6, 5], soft shadows | .8 |
| Background and fog | `#f6cfa8`, fog 7 to 16 m | `#26304f` |
| Other people | full colour | tinted `#6474ad` |

Darker than this in the freeze looks dull on a phone.

## The street
`src/street/street.ts`, `buildStreet()`: houses across the road, MILO'S PLACE with a red door, Grandma's bench, bus stop, and a red bus with wheels, opening doors, a sign and see-through windows. Sky `#bfe3e0`, fog 11 to 30 m, same sun and freeze values as the shop. Milo [.3, 0, 0], bench x -1.42, bus side z -1.75, stranger starts at [-.92, 0, -4.9]. Riding shots: put the actor behind the side panel at .85 size and let the camera follow the bus.

## The bedroom and the courtroom
`src/courtroom/bedroom.ts`, `buildBedroom()`. The bed faces the camera: Milo is propped on the pillow, the blanket slopes towards us. Striped peach wall, morning window, MAYBE TOMORROW poster, patchwork blanket, bedside table.
- **Phone:** stands on the table. Its screen is a drawing made by `Screen` in `scene.ts`: `ring`, `judge` or `snooze`. Any character can appear on it, so it works for calls and messages too.
- **Courtroom:** the freeze version of the same room. A MILO vs. 7:00 sign drops in, a judge's bench rises, five odd socks (`jury`) watch from behind the headboard, and there is a gavel.
- **Contract:** `unroll(k)` rolls it out, `write(k)` signs it. Its text is in `write`.

Positions: Milo [.29, 0, 0], phone [-.37, 1.04, .3], blanket top y .67. Keep pillows at least .3 behind Milo or they poke through his face.

## The bed-car, Gus's room and Meh Bistro
`src/bedcar/ride.ts`. Milo's room is still `../courtroom/bedroom`.
- **`buildCar(room)`** turns the bed into a car: a painted cardboard road behind him, a cardboard TREE that slides past, two torches for headlights, a NOT A BED number plate, and Brain's rope. The pillow swells up as the airbag.
- **`buildGusRoom()`**: green stripes, blue headboard, plaid blanket, NAP CHAMPION poster and the same tree.
- **`buildBistro()`**: a table for two, two empty chairs, menus, a RESERVED card, a candle with flame and smoke, a MEH BISTRO sign.
- **Several places in one episode:** each stands 20 m from the next (`GX`, `BX`); only the one in use is visible, and the sun moves with the camera.
- **Phone calls:** `Screen` has `call` (a still contact photo, with a ring that pulses with the voice) and `video` (the caller, live). `pip` is the small picture of the caller while the camera is on Milo.

## The long table at Meh Bistro
`src/bistro/bistro.ts`, `buildBistro5({name, chairs, glasses})`: coral stripes over teal panels, red lamps, one long checked table. The table hides everybody's legs, so people can sit, stand and swap places freely.
- **`buildDinner('spaghetti' | 'burger')`**: a real 3D plate of food. Returns `g` and `food`, so the food can disappear and leave the plate.
- **`buildPhoto()`**: the EMPLOYEE OF THE MONTH frame. `draw(svg)` puts any character in it. It is on the wall from frame 0: that is the hidden clue.

## The office, Meh & Co.
`src/office/office.ts`, `buildOffice({name, desk, chair, door, clock})`: soft green-blue stripes, a wooden desk, a MEH & CO. / WE ARE A FAMILY sign.
- **`buildPhone('Two words')`**: the message, big enough to read in frame 0. It prints exactly two words, one per line.
- **`things`**: the mug and plant he sweeps into the box.
- **`buildSlice()`, `buildBalloon()`**: a SORRY slice and a BYE balloon left over from the last goodbye. They are the hidden clue.
- **Denise's doorway:** pass `door` to get a frame and a door hinged on the left (`door.rotation`) with a DENISE / BOSS plate. The low wall between desks disappears then, because it hid her.

## The investigation (Milo's bedroom, Gus's bedroom, two front doors)
`src/detective/case.ts`. The rooms are still `../courtroom/bedroom` and `../bedcar/ride`.
- **`Chat`**: the big phone with a conversation, readable in frame 0. States: `typing`, `sent`, `seen`, `flood`, `reply`. `pop` makes the newest message jump in.
- **`buildCase('milo' | 'gus')`**: a cork board with title, photos, pins and red string. Every item arrives on its own (`items`, `pins`, `strings[i].grow(k)`), and `circle(k)` draws the red ring round a face. `buildSnap(name, colour).draw(svg)` puts any character in a photo.
- **`buildDoor(name, stripe, stripe, colour)`**: a front door seen from the hall, with a name plate. Use it twice with different names to show the same visitor at two homes.
- **`buildNoWorries()`**: a message bubble that lands on the screen itself. Fourteen fill it.
- **`buildLeftovers()`**: a loose string and pins from last time, on the wall in frame 0. This is the hidden clue.

String must run **behind** the photos, never across a face. Keep every board item in front of the cork, or it disappears inside it.

## A new set
Write a new set file for the episode with the same blocks and the same light. Keep the same palette so every episode looks like the same town.
