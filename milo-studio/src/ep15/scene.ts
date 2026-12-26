// Episode 15: "When you say 'what?' three times and still can't hear them".
import {X, B, CROSS, CutOut, HL, HR, c, cut, director, inside, resetIds, sharp, spring, stage, seg, lerp, type MiloLook, type Pose, type Shot} from '../kit/stage';
import {confetti} from '../kit/props';
import {buildBar, buildRace} from './places';
import {airHorn, barberApron, bib, headband, tear} from '../characters/draw.js';
import timing from './timing.json';

const {A, Z, E, milo: drawMilo, person, clock, world, cold} = director(timing, [[timing.events.freeze, timing.events.unfreeze], [timing.events.freeze2, timing.events.unfreeze2]]);
export const STOPS = [[E.freeze, E.unfreeze], [E.freeze2, E.unfreeze2]];
const GX = -.52, MX = .5, NX = 1.62, OPEN = c(0, 1.24, 0, 4.9, 0, .06);
const SHOTS: Shot[] = [
  [0, 0, OPEN], [E.b1 + .1, E.b1 + .8, c(-.06, 1.3, 0, 4.0, 0, .05)], cut(E.b2 - .06, c(GX + .22, 1.24, 0, 2.9, 0, .04)),
  cut(E.freeze, c(MX + .2, 1.1, 0, 2.9, 0, .04)), cut(A.milo3 - .06, c(MX + .06, 1.08, 0, 2.5, 0, .03)), cut(A.brain2 - .08, c(MX + .5, .98, 0, 1.7, 0, .03)), cut(A.milo4 - .06, c(MX + .14, 1.08, 0, 2.7, 0, .03)), cut(A.brain3 - .06, c(MX + .44, 1.0, 0, 1.9, 0, .03)),
  cut(E.unfreeze, c(MX + .04, 1.08, 0, 2.6, 0, .03)), cut(A.gus1 - .08, c(-.06, 1.16, 0, 3.7, 0, .05)), cut(A.brain4 - .08, c(MX + .3, 1.06, 0, 2.5, 0, .03)),
  cut(E.race, c(.06, 1.5, 0, 5.6, 0, .02)), [E.race + .3, E.race + 1.3, c(MX - .12, 1.24, 0, 3.7, 0, .03)], cut(A.grandma1 - .1, c(NX - .5, 1.12, 0, 3.4, 0, .04)), cut(A.milo7 - .08, c(MX - .16, 1.72, 0, 4.3, 0, -.25)),
  cut(E.freeze2, c(MX + .26, 1.06, 0, 2.4, 0, .03)), cut(E.unfreeze2, c(-.02, 1.2, 0, 4.2, 0, .05)), cut(E.horn, c(-.02, 1.58, 0, 4.9, 0, .04)), cut(E.tail, OPEN),
];
const EAR: Pose = [[[-98, 172], [-214, 150], [-176, 44]], HR], SET: Record<string, Pose> = {ear: EAR, ear2: [[[-98, 172], [-214, 150], [-176, 44]], [[98, 172], [214, 150], [176, 44]]], hang: [HL, HR], wring: [[[-98, 172], [-150, 262], [-34, 252]], [[98, 172], [150, 262], [36, 256]]], yes: [[[-98, 172], [-196, 190], [-176, 84]], [[98, 172], [196, 190], [176, 84]]], shrug: [[[-98, 172], [-190, 250], [-206, 178]], [[98, 172], [172, 268], [232, 238]]], call: [[[-98, 172], [-190, 150], [-150, 70]], HR]};
const MILO: MiloLook = {
  set: SET, poses: [[-9, 'ear'], [E.b2 + .1, 'ear2'], [E.freeze, 'hang'], [A.milo3, 'wring'], [A.milo4, 'shrug'], [A.brain3, 'hang'], [E.unfreeze, 'yes'], [A.brain4 - .1, 'hang'], [E.race, 'wring'], [A.milo7, 'hang'], [E.freeze2, 'wring'], [E.unfreeze2, 'call'], [E.horn + .1, 'ear'], [E.horn + .55, 'ear2'], [E.tail - .02, 'ear']], snap: [E.race, E.tail - .02],
  faces: [[-9, X('confused', {look: [-15, 0]})], [E.b1 + .1, X('confused', {look: [-16, -2], lid: .3, brow: [4, 14, 16]})], [A.milo2 - .1, X('confused', {look: [-15, 0]})], [E.b2 + .1, X('stare', {look: [-16, 0], lid: .55, brow: [8, 18, 0], mouth: 'wobble', sweat: 1})], [E.freeze, X('panic', {pup: 9, look: [8, 0], mouth: 'flat'})], [A.milo3 - .06, X('dying', {lid: .1, look: [14, -4], tuft: 10})], [A.milo4 - .06, X('confused', {look: [15, 0]})],
    [E.unfreeze, X('fake', {look: [-12, 0]})], [A.gus1, X('fake', {look: [-15, 0], sweat: 1})], [A.brain4 - .1, X('sweet', {look: [12, 4]})], [E.race, X('panic', {look: [0, 0], mouth: 'flat', pup: 7})], [A.milo6, X('panic', {look: [12, 0]})], [A.grandma1 - .1, X('fake', {look: [16, 0]})], [A.milo7 - .1, X('panic', {look: [-6, -17], pup: 8, mouth: 'o'})], [E.freeze2, X('dying', {lid: .1, look: [15, 4], tuft: 30})], [E.unfreeze2, X('fake', {look: [-15, 0]})], [E.horn + .1, X('confused', {look: [-15, -6]})], [E.horn + .55, X('stare', {look: [-16, -4], lid: .5, brow: [8, 18, 0], mouth: 'wobble', sweat: 2})], [E.tail - .02, X('confused', {look: [-15, 0]})]],
  tilts: [[-9, -9], [E.b1 + .1, -14], [E.b2 + .1, -16], [E.freeze, 4], [A.milo4, 8], [E.unfreeze, -4], [A.brain4, 5], [E.race, 0], [A.grandma1, 6], [A.milo7, -5], [E.freeze2, 7], [E.unfreeze2, -6], [E.horn + .1, -14], [E.tail - .05, -9]], jolts: [E.b1, E.b2, E.freeze, E.unfreeze, E.race, E.horn],
  brains: [{in: E.freeze + .05, out: E.unfreeze - .05, faces: [[-9, X('certain')], [A.brain2 - .1, X('offended', {look: [-8, 0]})], [A.brain3 - .1, X('selling')]], arms: [[-9, [B.point[0], [[70, 168], [140, 190], [150, 96], -90, true]]], [A.brain2 - .1, B.point], [A.brain3 - .1, B.open]]}, {in: A.brain4 - .2, out: E.race - .3, faces: [[-9, X('proud')]], arms: [[-9, B.up]]}, {in: E.freeze2 + .05, out: E.unfreeze2 - .05, faces: [[-9, X('scheming')]], on: headband('#5b7fb5', '#3f5d8c') as string}],
};

export function createScene(canvas: HTMLCanvasElement) {
  const s = stage(canvas, {bg: '#bfe0b4', hemi: 1.75}), bar = buildBar(), race = buildRace(), paper = confetti(90); s.scene.add(bar.root, race.root, paper.g);
  const milo = new CutOut(s.scene, [MX, 0, .1]), gus = new CutOut(s.scene, [GX, 0, .02], 4, .46), gran = new CutOut(s.scene, [NX, 0, .04], 4), den = new CutOut(s.scene, [0, .36, -1.12], 2);
  return async (f: number) => {
    const t = clock(f), w = world(t), q = s.shot(SHOTS, t), res = sharp(q.d), run = inside(t, E.race, E.tail), loudly = t < .34 || inside(t, E.b1, E.b1e) || inside(t, E.b2, E.freeze), blast = inside(t, E.horn, E.tail - .06); resetIds();
    bar.root.visible = !run; race.root.visible = run; bar.set(w, loudly || inside(t, E.freeze, E.unfreeze)); race.tick(w, 1); paper.at(run ? w - E.race : -1);
    milo.pivot.position.set(MX, 0, .1); await drawMilo(milo, t, res, {...MILO, dress: () => run ? {under: bib('YES!') as string, on: headband() as string} : {}});
    // Gus: every word matters to him
    const hop = inside(t, A.gus1 - .05, A.brain4 - .1), beg = 14 * Math.sin(w * 9), g = blast || loudly;
    gus.pivot.position.y = hop ? .09 * Math.abs(Math.sin((t - A.gus1) * 11)) : 0;
    await person(gus, 'bigguy', 'gus', t, res, 31, {babble: g, hold: g, expr: hop || run ? X('winning', {look: [13, 0], mouth: 'grin'}) : t >= A.brain4 - .1 && t < E.race ? X('winning', {look: [0, -14], mouth: 'grin', shine: 1}) : X('sweet', {look: [15, 0], pup: 15, brow: [-14, -18, 0], mouth: 'flat'}),
      arms: hop ? [[[-98, 172], [-206, 90], [-186, -40]], [[98, 172], [206, 90], [186, -40]]] : g ? [[[-98, 172], [-190, 236 + beg], [-214, 160 - beg]], [[98, 172], [184, 240 - beg], [206, 176 + beg]]] : run ? [[[-98, 172], [-176, 240], [-104, 256]], [[98, 172], [176, 240], [104, 256]]] : undefined,
      on: (run ? headband('#5b7fb5', '#3f5d8c') as string : '') + (t >= A.brain4 - .1 && t < E.race ? tear(62, 80, .8) : ''), under: run ? bib('GUS') as string : ''});
    gran.pivot.visible = run; if (run) await person(gran, 'grandma', 'grandma', t, res, 41, {expr: X('sweet', {look: [-12, 0]}), on: headband('#8d6bb0', '#6a4c8c') as string, under: bib('1ST') as string, arms: [[[-98, 172], [-186, 214], [-170, 120 + 8 * Math.sin(w * 8)]], HR], step: [14 * Math.max(0, Math.sin(w * 8)), 14 * Math.max(0, -Math.sin(w * 8))]});
    // Denise makes the noise. That is her job
    const press = spring(t, E.horn, 3, 14); den.pivot.position.set(run ? -.02 : -.02, run ? .5 : .66, run ? -1.04 : -1.14);
    await person(den, 'denise', 'denise', t, res, 37, {expr: X('stare', {lid: loudly || blast ? .56 : .38, look: run ? [0, 0] : [0, loudly ? 12 : 4]}), head: loudly ? [3 * Math.sin(t * 95), 0, 1.5 * Math.sin(t * 80)] : [0, 0, 0], under: run ? '' : barberApron() as string,
      arms: run ? (t >= E.unfreeze2 ? [HL, [[98, 172], [206, 90], [178, lerp(20, -30, seg(t, E.unfreeze2, E.horn))]]] : CROSS) : [[[-98, 172], [-140, 250], [-30, 236]], [[98, 172], [150, 250], [36, 238]]], over: run && t >= E.unfreeze2 ? airHorn(178, lerp(-6, -56, seg(t, E.unfreeze2, E.horn)), 0, blast ? .5 + .5 * Math.abs(Math.sin(t * 40)) * press : 0) as string : ''});
    s.render(t, q, cold(t), [[E.b1, .6], [E.b2, .6], [E.freeze, 1], [E.unfreeze, .8], [E.race, 1], [E.freeze2, .8], [E.horn, 1.4], [E.horn + .4, .9]]);
  };
}
void Z;
