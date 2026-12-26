// Episode 16: "When you leave a store without buying anything".
import {X, B, CROSS, CutOut, HL, HR, c, cut, director, inside, lerp, resetIds, seg, sharp, spring, stage, type MiloLook, type Pose, type Shot} from '../kit/stage';
import {buildExit, TILL} from './store';
import {candle, guardCap, libraryCard, lint, notes, pockets, sunglasses, tillCap} from '../characters/draw.js';
import timing from './timing.json';

const ST = [[timing.events.freeze, timing.events.unfreeze], [timing.events.freeze2, timing.events.unfreeze2]];
const {A, Z, E, milo: drawMilo, person, clock, world, cold} = director(timing, ST);
export const STOPS = ST;
const DX = -.52, MX = .5, GX = 1.34, OPEN = c(0, 1.36, 0, 5.1, 0, .05), T = TILL;
const SHOTS: Shot[] = [
  [0, 0, OPEN], cut(E.freeze, c(MX + .2, 1.1, 0, 2.9, 0, .04)), cut(A.milo2 - .06, c(MX + .02, 1.08, 0, 2.5, 0, .03)), cut(A.brain2 - .06, c(MX + .5, .98, 0, 1.7, 0, .03)), cut(A.brain3 - .06, c(MX + .34, 1.04, 0, 2.2, 0, .03)), cut(A.milo3 - .06, c(MX + .1, 1.08, 0, 2.6, 0, .03)), cut(A.brain4 - .06, c(MX + .44, 1.0, 0, 1.9, 0, .03)),
  cut(E.unfreeze, c(.3, 1.12, 0, 4.9, 0, .05)), cut(A.denise1 - .1, c(DX + .1, 1.14, 0, 2.7, 0, .03)), cut(A.milo4 - .08, c(MX - .04, .92, 0, 3.0, 0, .05)), cut(A.denise2 - .08, c(-.02, 1.1, 0, 3.7, 0, .04)), cut(A.grandma1 - .1, c(MX + .4, 1.04, 0, 3.4, 0, .04)), cut(A.milo5 - .06, c(MX, 1.0, 0, 2.7, 0, .03)), cut(E.alarm, c(.04, 1.2, 0, 4.4, 0, .05)),
  cut(E.freeze2, c(MX + .4, 1.0, 0, 2.0, 0, .03)), cut(E.till, c(T + .02, 1.26, 0, 4.6, 0, .08)), [A.denise3 - .1, A.denise3 + .5, c(T - .1, 1.2, 0, 4.1, 0, .06)], cut(A.brain6 - .08, c(T + .8, 1.1, 0, 2.5, 0, .04)), cut(A.milo6 - .06, c(T + .5, 1.12, 0, 2.7, 0, .04)), cut(A.denise4 - .08, c(T - .5, 1.14, 0, 2.6, 0, .04)), cut(A.milo7 - .06, c(T + .04, 1.36, 0, 4.4, 0, .06)), cut(E.tail, OPEN),
];
const SET: Record<string, Pose> = {empty: [[[-98, 172], [-186, 254], [-190, 168]], [[98, 172], [186, 254], [190, 168]]], hang: [HL, HR], heart: [[[-98, 172], [-150, 262], [-40, 206]], [[98, 172], [150, 262], [40, 214]]], stroll: [[[-98, 180], [-176, 236], [-122, 300]], [[98, 180], [176, 236], [122, 300]]], up: [[[-98, 172], [-206, 110], [-190, 6]], [[98, 172], [206, 110], [190, 6]]], out: [[[-98, 172], [-170, 220], [-158, 268]], [[98, 172], [170, 220], [158, 268]]], candle: [[[-98, 172], [-150, 262], [-44, 262]], [[98, 172], [150, 262], [48, 266]]], ask: [HL, [[98, 172], [178, 236], [156, 152]]]};
const MILO: MiloLook = {
  set: SET, poses: [[-9, 'empty'], [E.freeze, 'hang'], [A.milo2, 'heart'], [A.brain2, 'hang'], [E.unfreeze, 'stroll'], [A.milo4 - .1, 'up'], [A.milo4 + .32, 'out'], [A.grandma1 - .1, 'hang'], [E.give, 'candle'], [E.till, 'hang'], [A.milo6 - .1, 'ask'], [A.milo7 - .1, 'empty']], snap: [E.till],
  faces: [[-9, X('fake', {look: [-10, 0], mouth: 'flat'})], [E.freeze, X('panic', {pup: 9, look: [12, 0], mouth: 'flat'})], [A.milo2 - .06, X('panic', {look: [-8, 0], pup: 9})], [A.brain2 - .06, X('dying', {lid: .1, look: [15, 0]})], [A.milo3 - .06, X('confused', {look: [15, 0]})], [E.unfreeze, X('lying', {look: [0, -16], lid: .1, mouth: 'o', sweat: 2})], [A.denise1, X('panic', {look: [-14, 0], pup: 6, mouth: 'o'})], [A.milo4 - .06, X('panic', {look: [-10, 0]})], [Z.milo4 + .1, X('fake', {look: [-14, 0], sweat: 2})], [A.grandma1 - .06, X('confused', {look: [15, 2]})], [E.give + .2, X('confused', {look: [4, 18], mouth: 'flat'})], [A.milo5 - .06, X('panic')], [E.freeze2, X('panic', {look: [14, 0], mouth: 'wobble'})], [E.till, X('fake', {look: [0, 0]})], [A.brain6 - .06, X('proud', {look: [6, 0]})], [A.milo6 - .06, X('sweet', {look: [-13, 0]})], [A.milo7 - .06, X('dying', {lid: .22, look: [-13, 2], tuft: 40})], [E.tail - .02, X('fake', {look: [-10, 0], mouth: 'flat'})]],
  tilts: [[-9, 3], [E.freeze, -4], [A.milo3, 8], [E.unfreeze, 0], [A.denise1, -6], [A.milo4, 5], [A.grandma1, 7], [A.milo5, -5], [E.freeze2, 4], [E.till, -3], [A.brain6, 4], [A.milo6, -7], [E.tail, 3]], jolts: [E.freeze, E.unfreeze, A.denise1, A.milo4, E.alarm, E.till],
  brains: [{in: E.freeze + .05, out: E.unfreeze - .05, faces: [[-9, X('whisper', {look: [-14, 0]})], [A.brain2 - .1, X('offended')], [A.brain3 - .1, X('certain')], [A.brain4 - .1, X('scheming', {look: [-10, 0]})]], arms: [[-9, B.point], [A.brain2 - .1, B.tie], [A.brain3 - .1, B.open], [A.brain4 - .1, B.point]]}, {in: E.freeze2 + .02, out: E.till - .02, faces: [[-9, X('panic', {pup: 9, sweat: 0})]], arms: [[-9, B.up]]}, {in: A.brain6 - .2, out: A.milo7 - .1, faces: [[-9, X('proud')]], arms: [[-9, B.tie]], on: sunglasses() as string}],
};

export function createScene(canvas: HTMLCanvasElement) {
  const s = stage(canvas, {bg: '#a5d3ca'}), shop = buildExit(); s.scene.add(shop.root);
  const milo = new CutOut(s.scene, [MX, 0, .1]), den = new CutOut(s.scene, [DX, 0, .06], 4), gran = new CutOut(s.scene, [GX, 0, .17], 4);
  return async (f: number) => {
    const t = clock(f), w = world(t), q = s.shot(SHOTS, t), res = sharp(q.d), buy = inside(t, E.till, E.tail), walk = inside(t, E.unfreeze, E.stop), ring = inside(t, E.alarm, E.till); resetIds();
    s.sun.position.x = -3 + (buy ? T : 0); s.sun.target.position.x = buy ? T : 0; shop.alarm(w, ring); shop.pile(buy ? t - E.till : -1);
    const k = walk ? (t - E.unfreeze) / (E.stop - E.unfreeze) : 1, beat = walk ? (t - E.unfreeze) / .42 * Math.PI : 0; milo.pivot.position.set(buy ? T + .52 : walk ? lerp(1.02, MX, k) : MX, walk ? .025 * Math.abs(Math.sin(beat)) : buy ? .13 : 0, buy ? .06 : .1);
    const got = inside(t, E.give + .15, E.till), empty = t >= A.milo4 + .32 && t < E.till, fall = t - A.milo4 - .36;
    await drawMilo(milo, t, res, {...MILO, step: walk ? [34 * Math.max(0, Math.sin(beat)), 34 * Math.max(0, -Math.sin(beat))] : [0, 0], bob: walk ? 6 * Math.sin(beat * 2) : 0, tilts: walk ? [[-9, 7 * Math.sin(beat)]] : MILO.tilts,
      dress: ([l, r]) => ({front: (empty ? pockets(Math.min(1.1, spring(t, A.milo4 + .32, 2, 10))) as string : '') + (got ? candle((l[0] + r[0]) / 2, 188) as string : ''), over: (empty && fall < 3.4 && !got && t < A.grandma1 ? (lint(-176, Math.min(414, 300 + 900 * fall * fall), 1, fall * 200) as string) + (libraryCard(196, Math.min(400, 290 + 800 * fall * fall), Math.min(90, fall * 260)) as string) : '') + (walk ? [0, .5].map((o) => { const z = ((t - E.unfreeze) * .9 + o) % 1; return notes(70 + 90 * o, 40 - 60 * z, z, .9); }).join('') : '')})});
    // Denise: two jobs, one face
    den.pivot.position.x = buy ? T - .56 : DX; const swap = buy ? 1 - Math.min(1.1, spring(t, E.till + .1, 2, 10)) : 0;
    await person(den, 'denise', 'denise', t, res, 37, {hold: ring, expr: X('stare', {lid: walk ? .4 : .32, look: buy ? [14, 2] : walk ? [lerp(17, 14, k), 0] : t >= A.denise2 - .1 ? [15, 6] : [15, 0], brow: ring ? [-10, 0, 14] : [0, 0, 0]}), arms: buy ? [HL, [[98, 172], [170, 240], [150, 190]]] : CROSS, on: buy ? (tillCap() as string).replace(/^/, `<g transform="translate(0 ${-120 * swap}) rotate(${-30 * swap})">`) + '</g>' : guardCap() as string});
    const held = 1 - seg(t, E.give, E.give + .22); gran.pivot.visible = inside(t, A.grandma1 - .12, E.freeze2);
    if (gran.pivot.visible) await person(gran, 'grandma', 'grandma', t, res, 41, {expr: X('sweet', {look: [-14, 2]}), arms: [[[-98, 172], [lerp(-150, -196, held), 236], [lerp(-132, -186, held), lerp(300, 190, held)]], HR], over: t < E.give + .15 ? candle(-196 - 60 * (1 - held), 150) as string : ''});
    s.hemi.color.set('#ffffff'); s.render(t, q, cold(t), [[E.freeze, 1], [E.unfreeze, .6], [A.denise1 - .05, .6], [E.alarm, 1.2], [E.freeze2, 1], [E.till + .1, .9], [E.till + .4, .7]]);
  };
}
