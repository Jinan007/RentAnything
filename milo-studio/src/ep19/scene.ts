// Episode 19: "When everyone sings happy birthday to you".
import * as THREE from 'three';
import {X, B, CutOut, HL, HR, c, cut, director, inside, lerp, resetIds, seg, sharp, stage, type MiloLook, type Pose, type Shot} from '../kit/stage';
import {buildBirthday} from './room';
import {kazoo, notes, partyHat, smallPhone, tear} from '../characters/draw.js';
import timing from './timing.json';

const ST = [[timing.events.freeze, timing.events.unfreeze]];
const {A, Z, E, milo: drawMilo, person, clock, world, cold} = director(timing, ST);
export const STOPS = ST;
const GX = -.72, BX = .74, DX = -.42, OPEN = c(0, .98, 0, 4.9, 0, .06);
const SHOTS: Shot[] = [
  [0, 0, OPEN], cut(E.freeze, c(.2, 1.1, 0, 2.9, 0, .04)), cut(A.milo2 - .06, c(0, 1.08, 0, 2.5, 0, .03)), cut(A.brain2 - .06, c(.46, 1.0, 0, 1.9, 0, .03)), cut(A.milo3 - .06, c(0, .94, 0, 3.0, 0, .05)), cut(A.brain3 - .06, c(.24, 1.04, 0, 2.7, 0, .04)), cut(A.brain4 - .06, c(.24, 1.0, 0, 2.9, 0, .04)), cut(A.milo4 - .06, c(0, 1.02, 0, 2.7, 0, .04)), cut(A.brain5 - .06, c(.44, 1.0, 0, 1.9, 0, .03)),
  cut(E.unfreeze, c(0, 1.1, 0, 4.8, 0, .05)), [A.milo5 - .3, A.milo5 + .9, c(0, 1.04, 0, 3.2, 0, .04)], cut(A.grandma1 - .1, c(GX + .14, 1.12, 0, 2.9, 0, .03)), cut(A.gus1 - .08, c(BX - .16, 1.14, 0, 2.9, 0, .03)), cut(A.milo6 - .08, c(0, .98, 0, 3.0, 0, .06)), cut(E.dark, c(.06, 1.08, 0, 4.4, 0, .05)), [A.brain6 - .1, A.brain6 + .25, c(.2, 1.06, 0, 3.0, 0, .04)],
  cut(E.light, c(0, 1.12, 0, 4.7, 0, .05)), cut(A.denise1 - .12, c(DX + .1, 1.78, -.4, 2.9, 0, .03)), cut(A.gus2 - .1, c(.24, 1.1, 0, 4.1, 0, .04)), cut(E.tail - .55, OPEN),
];
const SET: Record<string, Pose> = {down: [[[-98, 172], [-150, 220], [-128, 250]], [[98, 172], [150, 220], [128, 250]]], ask: [[[-98, 172], [-186, 214], [-176, 124]], [[98, 172], [186, 214], [176, 124]]], hide: [[[-98, 172], [-168, 226], [-92, 262]], [[98, 172], [168, 226], [92, 262]]], clap: [HL, HR], beg: [[[-98, 172], [-150, 240], [-16, 176]], [[98, 172], [150, 240], [16, 178]]], up: [[[-98, 172], [-206, 110], [-190, 0]], [[98, 172], [206, 110], [190, 0]]]};
const MILO: MiloLook = {
  set: SET, poses: [[-9, 'down'], [A.milo3 - .1, 'ask'], [E.hide, 'hide'], [E.clap, 'clap'], [E.quiet, 'down'], [A.milo6 - .1, 'beg'], [E.blow, 'down'], [A.brain6, 'up'], [E.light, 'up'], [A.denise1 + .1, 'down']], snap: [],
  faces: [[-9, X('fake', {look: [0, 0]})], [.7, X('fake', {look: [-14, 0]})], [1.15, X('fake', {look: [14, 0]})], [E.freeze, X('fake', {look: [12, 0], sweat: 2})], [A.milo2 - .06, X('panic', {look: [14, 0], pup: 9})], [A.brain2 - .06, X('dying', {lid: .1, look: [15, 0]})], [A.milo3 - .06, X('panic', {look: [0, 17], pup: 9})], [E.hide, X('fake', {look: [14, 0]})], [A.milo4 - .06, X('confused', {look: [14, 0]})], [E.unfreeze, X('fake', {look: [-12, 0], sweat: 2})], [A.milo5 - .06, X('dying', {lid: .12, look: [0, 0], brow: [-16, -26, 0]})], [A.grandma1, X('fake', {look: [-14, 0]})], [A.milo6 - .08, X('dying', {lid: 1, tuft: 10})], [E.blow, X('fake', {lid: .3, look: [0, 16], mouth: 'o'})], [E.dark + .15, X('stare', {lid: 0, look: [0, 0], mouth: 'flat', pup: 14})], [A.brain6, X('victory')], [E.light, X('panic', {look: [0, 0], pup: 7, mouth: 'flat'})], [A.denise1, X('fake', {look: [-12, 0]})], [A.gus2 - .1, X('dying', {lid: .1, look: [14, 0]})], [E.tail - .5, X('fake', {look: [0, 0]})]],
  tilts: [[-9, 0], [E.freeze, 4], [A.milo2, -6], [A.milo3, 6], [E.clap, -4], [E.unfreeze, 3], [A.milo5, -6], [A.grandma1, -4], [A.milo6, 0], [E.blow, 0], [A.brain6, 5], [E.light, 0], [A.denise1, -5], [A.gus2, 7], [E.tail - .5, 0]], jolts: [E.freeze, E.unfreeze, E.light, A.gus2],
  brains: [{in: E.freeze + .05, out: E.unfreeze - .05, faces: [[-9, X('fake', {look: [0, 0], sweat: 0})], [A.brain2 - .1, X('whisper', {look: [-10, 0]})], [A.brain3 - .1, X('certain')], [E.hide + .45, X('offended', {look: [-12, 10]})], [A.brain4 - .1, X('certain')], [A.brain5 - .1, X('scheming')]], arms: [[-9, B.tie], [A.brain2 - .1, B.chin], [A.brain3 - .1, B.point], [A.brain4 - .1, B.open], [A.brain5 - .1, B.point]]}, {in: A.brain6 - .2, out: E.light + .1, faces: [[-9, X('victory')]], arms: [[-9, B.up]]}],
};

export function createScene(canvas: HTMLCanvasElement) {
  const s = stage(canvas, {bg: '#7cc0bb', hemi: 1.75}), room = buildBirthday(); s.scene.add(room.root); const NIGHT = new THREE.Color('#4b4f8f'), DAY = new THREE.Color('#ffffff');
  const milo = new CutOut(s.scene, [0, 0, .1]), gran = new CutOut(s.scene, [GX, 0, -.25], 4), gus = new CutOut(s.scene, [BX, 0, -.3], 4, .46), den = new CutOut(s.scene, [DX, .74, -.62], 3);
  return async (f: number) => {
    const t = clock(f), w = world(t), q = s.shot(SHOTS, t), res = sharp(q.d), dark = inside(t, E.dark, E.light) ? .72 : 0, tune = t < E.quiet - .05 || t >= E.tail - .15, bang = Math.max(0, Math.sin(w * Math.PI * 2 / .3)); resetIds();
    room.set(w, t < E.dark || t >= E.light + .0 && t >= A.gus2 - .1, seg(t, E.blow, E.blow + .2), t - E.dark); for (const p of [milo, gran, gus, den]) p.mat.color.copy(DAY).lerp(NIGHT, dark ? .78 : 0);
    const cl = Math.abs(Math.sin((t - E.clap) / .3 * Math.PI)), gap = 12 + 62 * cl, clap: Pose = [[[-98, 172], [-170, 224], [-gap, 168]], [[98, 172], [170, 224], [gap, 170]]];
    await drawMilo(milo, t, res, {...MILO, set: {...SET, clap}, dress: () => ({on: partyHat(-16) as string})});
    // the orchestra
    const sway = tune ? 5 * Math.sin(w * Math.PI / .6) : 0, puff = X('sweet', {lid: .3, look: [10, 0], mouth: 'o'}), song = (k: number) => tune ? [0, .5].map((o) => { const z = ((w * .55 + o + k) % 1 + 1) % 1; return notes(k ? 120 : -150, -120 - 40 * z, z, .8) as string; }).join('') : '';
    const horn = (x = 0) => kazoo(x, 74 + 5 * bang, 0) as string, blowing: Pose = [HL, [[98, 172], [160, 250], [26, 160]]];
    await person(gran, 'grandma', 'grandma', t, res, 41, {hold: false, head: [0, 0, sway], expr: tune ? puff : X('sweet', {look: [14, 2], brow: [-12, -18, 0]}), on: (partyHat(10) as string).replace(/#4fa6b8/g, '#f28aa5').replace(/#33798a/g, '#d2647f') + (inside(t, A.grandma1 - .1, A.gus1) ? tear(58, 80, .8) as string : ''), arms: tune ? blowing : [[[-98, 172], [-150, 262], [-34, 236]], [[98, 172], [150, 262], [34, 240]]], over: (tune ? horn() : '') + song(0)});
    const cheer = t >= A.gus2 - .1 && !tune; await person(gus, 'bigguy', 'gus', t, res, 31, {head: [0, 0, -sway], expr: tune ? {...puff, look: [-10, 0]} : X('winning', {look: [-13, 0], mouth: 'grin'}), on: (partyHat(-4) as string).replace(/#4fa6b8/g, '#e2574a').replace(/#33798a/g, '#a83a30'), arms: tune ? [[[-98, 172], [-160, 250], [-26, 160]], HR] : cheer || inside(t, A.gus1 - .1, A.milo6) ? SET.up : undefined, over: (tune ? horn() : '') + song(.3)});
    // Denise is not recording
    const rec = 1 - seg(t, A.denise1 - .05, A.denise1 + .15), show = t >= E.tail - .5 ? 1 : rec; await person(den, 'denise', 'denise', t, res, 37, {expr: X('stare', {look: inside(t, A.denise1 - .1, A.gus2) ? [0, 0] : [8, 4]}), on: (partyHat(4) as string).replace(/#4fa6b8/g, '#8f87b0').replace(/#33798a/g, '#6b6390'), arms: [HL, [[98, 172], [190, 200], [lerp(120, 112, show), lerp(300, 100, show)]]], over: smallPhone(lerp(118, 108, show), lerp(290, 62, show), 4, .95, '#8fd0f0', true) as string});
    s.render(t, q, cold(t), [[E.freeze, 1], [E.unfreeze, .7], [E.light, 1], [A.gus2, .5]], dark);
  };
}
void Z;
