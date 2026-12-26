// Episode 22: "When the dentist asks you a question". He never says a real word until the wedding is planned.
import * as THREE from 'three';
import {X, B, CutOut, HL, HR, c, cut, director, hood, inside, lerp, near, pair, resetIds, seg, sharp, spring, stage, type MiloLook, type Pose, type Shot} from '../kit/stage';
import {balloon, box, checks, cols, confetti, cyl, flat, rounded, signs, solid, stripes, toon} from '../kit/props';
import {bouquet, bowTie, cup, dentalBib, dentistMouth, drill, headLamp, weddingCake} from '../characters/draw.js';
import timing from './timing.json';

const ST = [[timing.events.freeze, timing.events.unfreeze], [timing.events.freeze2, timing.events.unfreeze2]];
const {A, Z, E, loud, milo: drawMilo, person, clock, world, cold} = director(timing, ST);
export const STOPS = ST;
const MX = .34, DX = -.52, OPEN = c(-.03, 1.14, 0, 3.7, 0, .06);
const SHOTS: Shot[] = [
  [0, 0, OPEN], cut(A.milo1 - .08, near(MX - .1, 2.6)), cut(E.freeze, pair(MX)), cut(A.milo2 - .06, near(MX - .04)), cut(A.brain2 - .06, hood(MX)), cut(E.unfreeze, near(MX - .08, 2.4)), cut(A.denise2 - .08, c(DX + .16, 1.14, 0, 3.0, 0, .04)), cut(A.milo3 - .08, near(MX - .08, 2.4)), cut(E.news, c(DX + .2, 1.16, 0, 3.3, 0, .04)),
  cut(E.party, c(.22, 1.12, 0, 4.9, 0, .08)), cut(A.gus1 - .08, c(.72, 1.2, -.3, 3.4, 0, .05)), cut(E.freeze2, pair(MX)), cut(A.milo4 - .06, near(MX - .04)), cut(A.brain4 - .06, hood(MX)), cut(E.unfreeze2, OPEN), cut(E.rinse + .3, near(MX, 2.7)), cut(E.stop, c(DX + .16, .82, 0, 3.3, 0, .05)), cut(A.milo6 - .1, near(MX, 2.6)), cut(A.denise6 - .1, OPEN),
];
const REST: Pose = [[[-98, 172], [-186, 238], [-190, 316]], [[98, 172], [186, 238], [190, 316]]], SET: Record<string, Pose> = {rest: REST, no: [[[-98, 172], [-206, 180], [-176, 90]], [[98, 172], [206, 180], [176, 90]]], cup: [REST[0], [[98, 172], [190, 230], [96, 190]]], shout: [[[-98, 172], [-214, 130], [-206, 30]], [[98, 172], [214, 130], [206, 30]]]};
const MILO: MiloLook = {
  set: SET, poses: [[-9, 'rest'], [A.milo3 - .1, 'no'], [E.news, 'shout'], [E.freeze2, 'rest'], [E.unfreeze2, 'rest'], [E.rinse, 'cup'], [A.milo5 - .06, 'shout'], [E.stop, 'rest']],
  faces: [[-9, X('panic', {look: [-13, 0], pup: 9})], [E.freeze, X('confused', {look: [15, 0]})], [A.milo2 - .06, X('panic', {look: [14, 0]})], [A.brain2, X('confused', {look: [15, 0]})], [E.unfreeze, X('victory', {look: [-13, 0], lid: 0, brow: [-26, -14, 0]})], [E.unfreeze + .25, X('confused', {look: [-13, 0], brow: [10, 16, 26]})], [E.unfreeze + .5, X('panic', {look: [-13, 0], brow: [-30, 0, 0]})], [E.unfreeze + .75, X('confused', {look: [-13, 0], brow: [8, -18, 30]})], [A.denise2, X('panic', {look: [-14, 0], pup: 7})], [E.freeze2, X('dying', {lid: .1, look: [15, 0]})], [A.milo4 - .06, X('panic', {look: [14, 0]})], [A.brain4 - .06, X('dying', {lid: .1, look: [15, 0]})], [E.unfreeze2, X('dying', {lid: .2, look: [-13, 0]})], [E.rinse, X('stare', {lid: .2, look: [6, 12]})], [A.milo5 - .06, X('panic', {look: [-10, 0]})], [E.stop, X('confused', {look: [-14, 6], mouth: 'flat'})], [A.milo6 - .06, X('sweet', {look: [-14, 8]})], [Z.milo6 + .1, X('winning', {look: [-14, 0]})], [E.tail - .1, X('panic', {look: [-13, 0], pup: 9})]],
  tilts: [[-9, 0], [E.freeze, 4], [A.milo2, -5], [E.unfreeze, 0], [A.milo3, -6], [E.news, 6], [E.freeze2, -4], [E.unfreeze2, 0], [A.milo5, -5], [E.stop, 0], [A.milo6, 7], [E.tail - .1, 0]], jolts: [E.freeze, A.denise2 + .3, E.news, E.party, E.freeze2, A.denise5 - .1],
  brains: [{in: E.freeze + .05, out: E.unfreeze - .05, faces: [[-9, X('certain')], [A.brain2 - .1, X('scheming')]], arms: [[-9, B.tie], [A.brain2 - .1, B.point]]}, {in: E.freeze2 + .02, out: E.unfreeze2 - .02, faces: [[-9, X('winning')], [A.brain4 - .1, X('proud')]], arms: [[-9, B.chin], [A.brain4 - .1, B.open]]}],
};

function clinic() {
  const root = new THREE.Group(), add = (...o: THREE.Object3D[]) => root.add(...o);
  add(solid(box(10, 5, .1), toon('#ffffff', stripes('#bfe3df', '#b2dad6', 12)), [0, 2.2, -1.7], [0, 0, 0], 0), solid(box(10, .5, .06), toon('#fffaf0'), [0, .25, -1.62], [0, 0, 0], .012), solid(box(10, .1, 7), toon('#ffffff', checks('#fff6e6', '#f0d9c0', 10, 7)), [0, -.05, 1.6], [0, 0, 0], 0));
  add(signs(1.16, .5, '#e2574a', '#fffaf0', [['JUST ONE', 170], ['QUESTION', 170]], [-.62, 2.42, -1.6], '#a83a30', .02), signs(.72, .5, '#ffd23f', '#2b1a2a', [['FLOSS.', 180], ['we can tell', 84]], [1.16, 2.2, -1.6], '#c99a1f', -.04));
  // the chair
  add(solid(rounded(.72, 1.5, .24, .14), toon('#3f8fa0'), [MX, .98, -.2], [0, 0, 0], .016), solid(rounded(.5, .36, .14, .1), toon('#57a9b8'), [MX, 1.62, -.16], [0, 0, 0], .014), solid(cyl(.09, .3, .34), toon('#d8d4e6'), [MX, .12, -.15], [0, 0, 0], .012)); for (const q of [-1, 1]) add(solid(rounded(.13, .1, .04, .5), toon('#57a9b8'), [MX + q * .46, .36, -.5], [0, 0, 0], .012));
  // the big lamp, the counter, the tooth
  add(solid(cyl(.025, .025, 1.6, 10), toon('#d8d4e6'), [MX + .02, 3.05, -.47], [0, 0, 0], .01), solid(cyl(.24, .15, .12), toon('#fffaf0'), [MX + .02, 2.2, -.45], [.4, 0, 0], .014), solid(cyl(.18, .18, .02), flat('#fff2a8'), [MX + .02, 2.14, -.42], [.4, 0, 0], 0));
  add(solid(box(1.5, .9, .5), toon('#fffaf0'), [1.42, .45, -1.2], [0, 0, 0], .014), solid(box(1.56, .06, .56), toon('#e58f8a'), [1.42, .93, -1.2], [0, 0, 0], .012)); for (const [x, h] of [[1.1, .2], [1.36, .26], [1.6, .16]]) add(solid(cyl(.07, .07, h), toon(cols[Math.round(h * 20) % 5]), [x, .96 + h / 2, -1.14], [0, 0, 0], .01));
  const party = new THREE.Group(); add(party); for (const [i, x] of [-1.15, -.9, 1.5, 1.72].entries()) party.add(balloon(x, 1.9 + .2 * (i % 2), -.9, cols[i]));
  const banner = signs(1.5, .32, '#fffaf0', '#cf3a2f', [['JUST MARRIED (ALMOST)', 120]], [.28, 2.62, -.2], '#e6d3c0'); party.add(banner);
  return {root, party, banner};
}
export function createScene(canvas: HTMLCanvasElement) {
  const s = stage(canvas, {bg: '#bfe3df', hemi: 1.75}), set = clinic(), paper = confetti(90); s.scene.add(set.root, paper.g);
  const milo = new CutOut(s.scene, [MX, .02, .06]), den = new CutOut(s.scene, [DX, 0, .22], 6), gran = new CutOut(s.scene, [1.12, 0, .1], 5), gus = new CutOut(s.scene, [.9, .6, -.5], 3, .01);
  return async (f: number) => {
    const t = clock(f), w = world(t), q = s.shot(SHOTS, t), res = sharp(q.d); resetIds();
    const party = inside(t, E.party - .05, E.stop), back = t >= A.denise6 + .15, tools = t < E.rinse || back, u = w - E.party; set.party.visible = party; set.banner.position.y = 2.62 + .9 * (1 - spring(w, E.party, 1.6, 8)); paper.at(party ? u : -1, .3);
    await drawMilo(milo, t, res, {...MILO, dress: ([, r]) => ({on: tools ? dentistMouth(loud('milo', t) * 2.2) as string : '', under: dentalBib() as string, front: inside(t, E.rinse, A.milo5 - .06) ? cup(r[0], r[1] - 20) as string : ''})});
    // Denise hears whatever she likes
    const cake = t >= E.stop && !back, tell = inside(t, E.news, E.party), at = tools && !tell && !inside(t, A.denise2 - .1, A.milo3 - .1), j = 3 * Math.sin(w * 70), tip: [number, number] = [(MX - DX) / .0024 - 50, 92 + (.22 - .06) * 0];
    den.pivot.position.x = DX; await person(den, 'denise', 'denise', t, res, 37, {on: headLamp() as string, expr: tell ? X('stare', {look: [-6, 0], lid: .2}) : cake ? X('stare', {look: [14, 4]}) : inside(t, A.denise2 - .1, A.milo3) ? X('confused', {look: [14, 0], mouth: 'flat'}) : X('stare', {look: [14, 6], lid: .34}),
      arms: cake ? [[[-98, 172], [-176, 230], [-104, 250]], [[98, 172], [176, 230], [104, 250]]] : tell ? [[[-98, 172], [-206, 120], [-150, 40]], HR] : at ? [HL, [[98, 172], [170, 210], [226, 150]]] : [HL, [[98, 172], [180, 220], [170, 150]]], over: cake ? weddingCake(0, 214, .95) as string : at ? drill(236, 142 + j, tip[0] + j, tip[1]) as string : ''});
    const inn = spring(w, E.party, 1.5, 9); gran.pivot.visible = gus.pivot.visible = party; if (party) { gran.pivot.position.x = lerp(2.1, 1.12, inn); gus.pivot.position.x = lerp(2.2, .92, spring(w, E.party + .12, 1.5, 9)); const g = t >= A.gus1 - .1;
      await person(gran, 'grandma', 'grandma', t, res, 41, {expr: X('sweet', {look: [-14, 0]}), arms: [[[-98, 172], [-180, 226], [-130, 220]], HR], over: bouquet(-120, 190, 1.05, -8) as string}); if (t > A.gus1 - .1) gran.pivot.position.x = t < E.freeze2 ? 1.42 : 1.95; if (t > E.freeze2) gus.pivot.position.x = 1.95;
      await person(gus, 'bigguy', 'gus', t, res, 31, {over: bowTie() as string, expr: g ? X('winning', {look: [-10, 0], mouth: 'grin', drool: 0}) : X('victory', {mouth: 'grin'}), arms: [[[-98, 172], [-190, 230], [-60, 220]], [[98, 172], [206, 100], [196, -10]]]}); }
    s.render(t, q, cold(t), [[E.freeze, 1], [A.denise2, .6], [E.party, 1], [E.freeze2, 1], [A.denise5 - .1, .9]]); void c; void seg;
  };
}
