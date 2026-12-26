// Episode 20: "When your stomach growls in a silent room". The last growl is not his.
import * as THREE from 'three';
import {X, B, CutOut, HL, HR, c, cut, director, hood, inside, near, pair, resetIds, seg, sharp, spring, stage, type MiloLook, type Pose, type Shot} from '../kit/stage';
import {INK, box, checks, rnd, signs, solid, toon} from '../kit/props';
import {chip, chips, soupBowl, soupPot, tear} from '../characters/draw.js';
import timing from './timing.json';

const ST = [[timing.events.freeze, timing.events.unfreeze], [timing.events.freeze2, timing.events.unfreeze2]];
const {A, Z, E, milo: drawMilo, person, clock, world, cold} = director(timing, ST);
export const STOPS = ST;
const MX = .42, GX = -.52, DX = -.05, RX = 1.36, OPEN = c(0, 1.16, 0, 4.9, 0, .06);
const SHOTS: Shot[] = [
  [0, 0, OPEN], cut(E.freeze, pair(MX)), cut(A.milo2 - .06, near(MX)), cut(A.brain2 - .06, hood(MX)), cut(A.milo3 - .06, near(MX)), cut(A.brain3 - .06, hood(MX)), cut(E.unfreeze, c(MX - .1, 1.0, 0, 3.5, 0, .05)), cut(E.stop, c(DX, 1.5, -.7, 3.0, 0, .03)), cut(E.growl2, c(.05, 1.14, 0, 4.4, 0, .06)),
  cut(E.freeze2, hood(MX)), cut(E.unfreeze2, c(MX, .98, 0, 3.1, 0, .05)), cut(A.denise2 - .1, c(.06, 1.2, 0, 4.4, 0, .04)), cut(A.milo4 - .06, near(MX)), cut(E.growl3, c(-.05, 1.14, 0, 4.5, 0, .06)), cut(A.gus1 - .08, c(GX + .16, 1.14, 0, 3.0, 0, .04)), cut(A.brain5 - .1, pair(MX)),
  cut(E.soup, c(RX - .32, 1.08, 0, 3.4, 0, .04)), cut(A.denise3 - .08, c(DX, 1.5, -.7, 3.0, 0, .03)), cut(E.slurp, c(.1, 1.12, 0, 4.9, 0, .06)), cut(A.milo5 - .08, pair(MX)), [Z.brain6 - .04, Z.brain6 + .3, c(MX + .2, 1.21, 0, 2.9, 0, .03)],
];
const SET: Record<string, Pose> = {belly: [[[-98, 172], [-168, 236], [-46, 244]], [[98, 172], [168, 236], [46, 250]]], hang: [HL, HR], chair: [[[-98, 172], [-186, 230], [-160, 290]], [[98, 172], [186, 230], [160, 290]]], eat: [[[-98, 172], [-176, 236], [-70, 214]], [[98, 172], [190, 190], [44, 118]]], mark: [[[-98, 172], [-176, 236], [-70, 230]], [[98, 172], [196, 186], [150, 96]]], soup: [[[-98, 172], [-170, 236], [-60, 200]], [[98, 172], [170, 236], [60, 200]]]};
const MILO: MiloLook = {
  set: SET, poses: [[-9, 'belly'], [E.freeze, 'hang'], [A.milo2, 'belly'], [E.unfreeze, 'chair'], [E.growl2, 'belly'], [E.unfreeze2, 'eat'], [A.denise2 - .1, 'mark'], [E.growl3, 'hang'], [E.slurp, 'soup']], snap: [E.slurp],
  faces: [[-9, X('panic', {look: [0, 4], pup: 7, mouth: 'flat'})], [A.milo1 - .06, X('fake', {look: [-13, 0]})], [E.freeze, X('fake', {look: [14, 0], sweat: 2})], [A.milo2 - .06, X('panic', {look: [12, 4]})], [A.brain2, X('confused', {look: [15, 0], mouth: 'flat'})], [E.unfreeze, X('lying', {look: [-10, -14], lid: .1, mouth: 'o', sweat: 2})], [E.stop, X('fake', {look: [-13, -6]})], [E.growl2, X('panic', {look: [0, 14], pup: 7, mouth: 'wobble'})], [E.freeze2, X('dying', {lid: .1, look: [15, 0]})], [E.unfreeze2, X('confused', {look: [6, 12], mouth: 'open'})], [E.bite, X('panic', {look: [0, 0], pup: 6, mouth: 'flat'})], [A.denise2, X('fake', {look: [-13, -8], sweat: 2})], [A.milo4 - .06, X('lying', {look: [-15, -4], sweat: 2})], [E.growl3, X('panic', {look: [-15, 0], pup: 9, mouth: 'o'})], [A.brain5 - .1, X('winning', {look: [-13, 0], mouth: 'open'})], [E.slurp, X('victory', {mouth: 'o'})], [A.milo5 - .06, X('proud', {look: [8, 0]})], [A.brain6, X('confused', {look: [14, 0], mouth: 'flat'})]],
  tilts: [[-9, 0], [A.milo1, 5], [E.freeze, -4], [A.milo2, 6], [A.brain2, -5], [E.unfreeze, 0], [E.stop, -4], [E.growl2, 5], [E.unfreeze2, 0], [A.milo4, 8], [E.growl3, -6], [E.slurp, 0], [A.milo5, 5]], jolts: [.05, E.freeze, E.growl2, E.bite, E.growl3, E.tail],
  brains: [{in: E.freeze + .05, out: E.unfreeze - .05, faces: [[-9, X('whisper', {look: [-12, 0]})], [A.brain2 - .1, X('scheming')], [A.brain3 - .1, X('certain')]], arms: [[-9, B.point], [A.brain2 - .1, B.tie], [A.brain3 - .1, B.open]]}, {in: E.freeze2 + .02, out: E.unfreeze2 - .02, faces: [[-9, X('whisper', {look: [-8, 0]})]], arms: [[-9, B.chin]]}, {in: A.brain5 - .25, out: E.soup - .02, faces: [[-9, X('proud')]], arms: [[-9, B.up]], over: tear(60, 80, .8) as string}, {in: A.brain6 - .2, out: E.tail - .4, faces: [[-9, X('scheming', {look: [-14, 0]})]], arms: [[-9, B.point]]}],
};

function library() {
  const root = new THREE.Group(), add = (...o: THREE.Object3D[]) => root.add(...o), cols = ['#a8483c', '#3f6f7f', '#c9973f', '#5f7a4a', '#6d4a7a', '#d9b98c', '#33507a'];
  add(solid(box(10, 5, .1), toon('#8a5f4a'), [0, 2.2, -1.9], [0, 0, 0], 0), solid(box(10, .1, 8), toon('#ffffff', checks('#b9805c', '#ad7552', 9, 7)), [0, -.05, 1.6], [0, 0, 0], 0));
  for (let r = 0; r < 6; r++) { add(solid(box(7, .06, .36), toon('#6d4433'), [0, .2 + r * .52, -1.66], [0, 0, 0], .01)); for (let i = 0; i < 46; i++) { const h = .28 + .14 * rnd(r * 50 + i), x = -2.5 + i * .11; if (Math.abs(x) < .8 && r === 5) continue; add(solid(box(.088, h, .2), toon(cols[Math.floor(rnd(i + r * 31) * 7)]), [x, .23 + r * .52 + h / 2, -1.6], [0, 0, i % 9 === 4 ? .12 : 0], .008)); } }
  for (const x of [-1.3, 1.3]) add(solid(box(.12, 4, .42), toon('#7d5040'), [x, 2, -1.64], [0, 0, 0], .012)); add(signs(1.36, .5, '#2f6f5a', '#fffaf0', [['SILENCE', 250]], [0, 2.86, -1.4], '#1f4a3c'));
  add(solid(box(5, .07, .74), toon('#d9a06c'), [.3, .6, .62], [0, 0, 0], .014), solid(box(4.8, .55, .6), toon('#a8653f'), [.3, .28, .62], [0, 0, 0], .012));
  const book = signs(.62, .4, '#cf3a2f', '#fffaf0', [['HOW TO', 100], ['BE NORMAL', 100]], [.98, 2.06, -1.36], '#962a28'); add(book, solid(box(.5, .06, .3), toon('#5b7fb5'), [-1.02, .665, .66], [0, .2, 0], .01), solid(box(.44, .06, .28), toon('#ffd23f'), [-1.0, .725, .66], [0, -.1, 0], .01));
  void INK; return root;
}
export function createScene(canvas: HTMLCanvasElement) {
  const s = stage(canvas, {bg: '#8a5f4a', hemi: 1.6}); s.scene.add(library());
  const milo = new CutOut(s.scene, [MX, 0, .1]), gus = new CutOut(s.scene, [GX, 0, .04], 4, .46), den = new CutOut(s.scene, [DX, .46, -.75], 3), gran = new CutOut(s.scene, [RX, .22, .06], 4);
  return async (f: number) => {
    const t = clock(f), w = world(t), q = s.shot(SHOTS, t), res = sharp(q.d), sq = inside(t, E.unfreeze + .1, E.stop), eat = inside(t, E.unfreeze2, E.growl3), sup = t >= E.slurp && t < E.tail - .02, g1 = t < E.quiet, g3 = inside(t, E.growl3, E.growl3 + .9), rum = (on: boolean) => on ? 5 * Math.sin(t * 60) : 0; resetIds();
    milo.pivot.position.x = MX + (sq ? .05 * Math.sin(t * 21) : 0) + .002 * rum(g1 && t >= 0 || inside(t, E.growl2, E.freeze2)); const got = seg(t, E.bite - .3, E.bite);
    await drawMilo(milo, t, res, {...MILO, dress: ([, r]) => ({over: eat ? (chips(-66, 226, -6) as string) + (t < E.bite ? chip(r[0], r[1] - 14 * got, .9) as string : t > A.denise2 - .1 ? chip(r[0], r[1] - 34, 1, 20) as string : '') : sup ? soupBowl(0, 196, .9) as string : ''})});
    const duck = inside(t, E.stop, E.growl2) || inside(t, A.denise3 - .08, E.slurp) ? -.95 : 0; milo.pivot.position.y = gus.pivot.position.y = duck; // everybody hides from her
    const stare = t < E.freeze || t >= E.unfreeze && t < E.growl3, hero = inside(t, E.growl3, E.soup);
    await person(gus, 'bigguy', 'gus', t, res, 31, {head: [rum(g3) * .6, 0, 0], expr: sup ? X('victory', {mouth: 'o'}) : inside(t, A.gus1 - .06, E.soup) ? X('winning', {look: [12, 0], mouth: 'grin'}) : g3 ? X('panic', {look: [0, 14], pup: 8, mouth: 'flat'}) : stare ? X('stare', {lid: .12, look: [15, 0]}) : X('stare', {look: [15, 0]}), arms: sup ? SET.soup : inside(t, A.gus1 - .06, A.brain5) ? [HL, [[98, 172], [204, 90], [180, -40]]] : hero ? SET.belly : [HL, HR], over: sup ? soupBowl(0, 196, .9) as string : ''});
    // the library itself is hungry
    const last = t < 0 || t < E.quiet; await person(den, 'denise', 'denise', t, res, 37, {hold: g1, head: [t >= E.tail || t < 0 ? 4 * Math.sin(t * 60) : 0, 0, 0], expr: X('stare', {lid: .3, look: sup ? [inside(t, A.brain6, E.tail) ? 0 : 10, 14] : [13, 8]}), arms: last ? SET.belly : [[[-98, 172], [-168, 262], [-30, 246]], inside(t, A.denise1 - .1, E.growl2) || inside(t, A.denise3 - .1, E.slurp) ? [[98, 172], [160, 200], [20, 116]] : [[98, 172], [168, 262], [30, 262]]]});
    gran.pivot.visible = t >= E.soup || t < E.quiet && t < 0; gran.pivot.position.x = RX; if (gran.pivot.visible) await person(gran, 'grandma', 'grandma', t, res, 41, {expr: X('sweet', {look: [-14, 0]}), arms: [[[-98, 172], [-170, 200], [-112, 196]], [[98, 172], [170, 200], [112, 196]]], over: soupPot(0, 214) as string});
    s.render(t, q, cold(t), [[E.freeze, 1], [E.unfreeze, .7], [E.growl2, .8], [E.bite, 1.3], [E.growl3, .8]]); void spring;
  };
}
