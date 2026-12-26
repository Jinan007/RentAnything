// Episode 17: "When you accidentally say 'love you' to your boss".
import {X, B, CROSS, CutOut, HL, HR, c, cut, director, inside, lerp, resetIds, seg, sharp, spring, stage, type MiloLook, type Pose, type Shot} from '../kit/stage';
import {buildRooms, DESKX, DOOR, HALL as H} from './office';
import {armsOf, heart, sunglasses, teacup} from '../characters/draw.js';
import timing from './timing.json';

const ST = [[timing.events.freeze, timing.events.unfreeze], [timing.events.freeze2, timing.events.unfreeze2]];
const {A, Z, E, milo: drawMilo, person, clock, world, cold} = director(timing, ST);
export const STOPS = ST;
const MX = DOOR, OPEN = c(.02, 1.34, 0, 5.0, 0, .05);
const SHOTS: Shot[] = [
  [0, 0, OPEN], cut(E.freeze, c(MX + .2, 1.1, -.4, 2.9, 0, .04)), cut(A.milo2 - .06, c(MX, 1.08, -.4, 2.5, 0, .03)), cut(A.brain2 - .06, c(MX + .46, 1.0, -.4, 1.9, 0, .03)), cut(A.milo3 - .06, c(MX + .1, 1.08, -.4, 2.6, 0, .03)), cut(A.brain3 - .06, c(MX + .4, 1.0, -.4, 1.9, 0, .03)),
  cut(E.unfreeze, c(H - .02, 1.24, 0, 4.7, 0, .05)), cut(E.hug, c(H - .14, 1.14, 0, 3.7, 0, .04)), cut(A.brain4 - .06, c(H + .3, 1.08, 0, 2.5, 0, .03)), cut(A.milo5 - .1, c(H + .66, 1.16, 0, 3.9, 0, .04)), [E.heart, E.heart + .5, c(H + .98, 1.14, -.2, 3.0, 0, .04)], cut(E.tea, c(H - .2, 1.1, 0, 4.0, 0, .05)),
  cut(E.party, c(H, 1.5, 0, 5.7, 0, .03)), [A.brain5 - .2, A.brain5 + .3, c(H + .06, 1.32, 0, 4.7, 0, .04)], cut(E.dead, c(H, 1.12, .3, 2.9, 0, .02)), cut(E.freeze2, c(H + .28, 1.06, 0, 2.4, 0, .03)),
  cut(E.unfreeze2, c(DESKX + .06, 1.06, 0, 3.0, 0, .03)), cut(A.milo6 - .06, c(MX, 1.08, -.4, 2.6, 0, .03)), cut(A.denise3 - .3, c(DESKX + .06, 1.06, 0, 3.0, 0, .03)), cut(Z.denise3 + .2, OPEN),
];
const WIDE: Pose = [[[-98, 172], [-200, 190], [-226, 110]], [[98, 172], [200, 190], [226, 110]]];
const SET: Record<string, Pose> = {wave: [HL, [[98, 172], [204, 150], [184, 50]]], hang: [HL, HR], shrug: [[[-98, 172], [-190, 250], [-206, 178]], [[98, 172], [190, 250], [206, 178]]], heart: [[[-98, 172], [-150, 262], [-40, 206]], [[98, 172], [150, 262], [40, 214]]], wide: WIDE, hug: [[[-98, 172], [-190, 210], [-236, 170]], [[98, 172], [170, 262], [120, 300]]], point: [HL, [[98, 172], [196, 200], [232, 134]]]};
const MILO: MiloLook = {
  set: SET, poses: [[-9, 'wave'], [E.freeze, 'hang'], [A.milo2, 'shrug'], [A.brain2, 'hang'], [E.unfreeze, 'wide'], [E.hug, 'hug'], [A.milo5 - .1, 'point'], [E.heart + .3, 'heart'], [E.tea, 'heart'], [E.party, 'wide'], [E.dead, 'hang'], [E.unfreeze2, 'hang'], [Z.denise3 + .2, 'wave']], snap: [E.unfreeze, E.hug, E.party, E.unfreeze2],
  faces: [[-9, X('fake', {look: [-13, 2]})], [Z.milo1 - .1, X('panic', {look: [-13, 2], pup: 6, mouth: 'flat'})], [E.freeze, X('panic', {look: [14, 0], pup: 7, mouth: 'wobble'})], [A.milo2 - .06, X('panic', {look: [10, 0]})], [A.brain2 - .06, X('confused', {look: [15, 0], mouth: 'flat'})], [E.unfreeze, X('sweet', {look: [-13, 0]})], [E.hug, X('fake', {look: [-12, 0], lid: 0, pup: 8, mouth: 'flat'})], [A.brain4 - .06, X('proud', {look: [6, 0]})], [A.milo5 - .1, X('winning', {look: [15, 2]})], [E.heart + .3, X('sweet', {look: [14, 4]})], [E.tea, X('sweet', {look: [-14, 2]})], [E.party, X('victory')], [E.dead, X('panic', {pup: 6, mouth: 'flat', look: [0, 0]})], [E.freeze2 + .1, X('confused', {look: [15, 0], mouth: 'flat'})], [E.unfreeze2, X('sweet', {look: [-14, 0], mouth: 'flat'})], [Z.denise2 - .3, X('dying', {lid: .1, look: [-13, 0]})], [A.milo6 - .06, X('fake', {look: [-13, 2], sweat: 2})], [Z.denise3 + .2, X('fake', {look: [-13, 2]})]],
  tilts: [[-9, -4], [E.freeze, 4], [A.milo3, 8], [E.unfreeze, -6], [E.hug, -9], [A.brain4, 4], [A.milo5, 7], [E.tea, -7], [E.party, 5], [E.dead, 0], [E.freeze2, 6], [E.unfreeze2, -4]], jolts: [E.freeze, E.unfreeze, E.hug, E.party, E.dead],
  brains: [{in: E.freeze + .05, out: E.unfreeze - .05, faces: [[-9, X('panic', {pup: 9, sweat: 0})], [A.brain2 - .1, X('selling')], [A.brain3 - .1, X('certain')]], arms: [[-9, B.up], [A.brain2 - .1, B.open], [A.brain3 - .1, B.tie]]}, {in: A.brain4 - .25, out: A.milo5 - .12, faces: [[-9, X('scheming', {look: [-6, 0]})]], arms: [[-9, B.tie]]}, {in: E.party + .3, out: E.dead - .02, faces: [[-9, X('proud')]], arms: [[-9, B.open]], on: sunglasses() as string}, {in: E.freeze2 + .05, out: E.unfreeze2 - .02, faces: [[-9, X('sweet', {look: [0, -8]})]], arms: [[-9, [[[-70, 168], [-138, 230], [-14, 206], -10], [[70, 168], [138, 230], [22, 210], 190]]]], over: heart(0, 232, .7) as string}],
};
/** Two arms of a guest, laid over the person they hold. From = the side they stand on. */
const hold = (who: string, q: number) => armsOf(who, [[[q * 190, 190], [q * 84, 250], [-q * 74, 236]], [[q * 196, 216], [q * 90, 312], [-q * 66, 300]]] as never) as string;

export function createScene(canvas: HTMLCanvasElement) {
  const s = stage(canvas, {bg: '#8fb29a'}), rooms = buildRooms(); s.scene.add(rooms.root);
  const milo = new CutOut(s.scene, [MX, 0, -.4]), den = new CutOut(s.scene, [DESKX, 0, -.1], 4), gus = new CutOut(s.scene, [H, 0, 0], 4, .46), gran = new CutOut(s.scene, [H, 0, 0], 4), her = new CutOut(s.scene, [H, 0, 0], 3), teen = new CutOut(s.scene, [H, 0, 0], 3);
  return async (f: number) => {
    const t = clock(f), w = world(t), q = s.shot(SHOTS, t), res = sharp(q.d), out = inside(t, E.unfreeze, E.unfreeze2), party = inside(t, E.party, E.unfreeze2), hug = inside(t, E.hug, A.milo5 - .1), tea = inside(t, E.tea, E.party), dead = inside(t, E.dead, E.unfreeze2); resetIds();
    s.sun.position.x = -3 + (out ? H : 0); s.sun.target.position.x = out ? H : 0; const wp = party ? Math.min(w, E.dead) : w; rooms.set(wp, t < E.party ? spring(t, E.heart + .1, 1.6, 6) : 0, party ? wp - E.party : -1);
    const bop = party && !dead ? .03 * Math.abs(Math.sin(t * 9)) : 0;
    milo.pivot.position.set(out ? (party ? H : hug || t < A.milo5 - .1 ? H + .38 : H + .4) : MX, bop, out ? .1 : -.4);
    await drawMilo(milo, t, res, {...MILO, dress: () => ({over: hug ? hold('bigguy', -1) : ''})});
    // Gus was waiting for someone to say it
    gus.pivot.visible = out && t < A.milo5 || party; const come = seg(t, E.hug - .3, E.hug + .1);
    if (gus.pivot.visible) { gus.pivot.position.set(party ? H - .8 : H - lerp(.62, .2, come), party ? bop : 0, party ? -.35 : 0); await person(gus, 'bigguy', 'gus', t, res, 31, {hold: dead, expr: dead ? X('panic', {look: [12, 2], pup: 8, mouth: 'flat'}) : hug || party ? X('sweet', {lid: party ? 1 : .15, look: [12, 4], mouth: 'grin'}) : X('sweet', {look: [14, 0], pup: 15}), arms: party || hug ? [[[-98, 172], [-176, 236], [-120, 270]], [[98, 172], [150, 200], [190, 210]]] : [HL, HR]}); }
    // Grandma brings tea to the revolution
    gran.pivot.visible = tea || party; rooms.cart.visible = tea; if (gran.pivot.visible) { gran.pivot.position.set(party ? H - 1.0 + .5 : H - .66 - .5 * (1 - seg(t, E.tea, E.tea + .4)), bop, party ? -.62 : .04); rooms.cart.position.set(gran.pivot.position.x - H - .1, 0, .42);
      await person(gran, 'grandma', 'grandma', t, res, 41, {hold: dead, expr: dead ? X('stare', {look: [6, 2]}) : X('sweet', {look: party ? [-10, 0] : [14, 0], lid: party ? 1 : 0}), arms: party ? [[[-98, 172], [-190, 200], [-220, 180]], [[98, 172], [160, 250], [110, 290]]] : [HL, [[98, 172], [184, 214], [196, 140]]], over: tea ? teacup(206, 126, 6 * Math.sin(w * 3)) as string : ''}); }
    her.pivot.visible = teen.pivot.visible = party; if (party) { her.pivot.position.set(H + .52, bop, -.5); teen.pivot.position.set(H + .9, bop, -.4);
      await person(her, 'office', 'her', t, res, 51, {hold: dead, expr: dead ? X('panic', {look: [-10, 2], pup: 8, mouth: 'flat'}) : X('sweet', {lid: 1}), arms: [[[-98, 172], [-150, 262], [-60, 290]], [[98, 172], [190, 200], [230, 190]]]});
      await person(teen, 'teen', 'teen', t, res, 57, {hold: dead, expr: dead ? X('panic', {look: [-12, 2], pup: 8, mouth: 'flat'}) : X('sweet', {lid: 1}), arms: [[[-98, 172], [-180, 210], [-226, 200]], [[98, 172], [150, 262], [40, 280]]]}); }
    // Denise. In the party she is simply suddenly there
    den.pivot.visible = !out || inside(t, E.dead, E.freeze2); milo.pivot.visible = !inside(t, E.dead, E.freeze2); den.pivot.position.set(out ? H : DESKX, out ? 0 : .06, out ? .3 : -.1);
    if (den.pivot.visible) await person(den, 'denise', 'denise', t, res, 37, {expr: X('stare', {look: out ? [0, 0] : inside(t, A.denise3 + .4, Z.denise3 + .2) ? [8, 6] : [13, -2], lid: inside(t, .9, E.unfreeze) ? .2 : .34}), arms: CROSS});
    s.render(t, q, cold(t), [[E.freeze, 1], [E.unfreeze, .7], [E.hug, .8], [E.party, .8], [E.dead, 1.1], [E.freeze2, .6]]);
  };
}
