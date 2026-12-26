// Episode 24: "When you're home alone and hear a noise". He is right to worry, just not about burglars.
import * as THREE from 'three';
import {X, B, CutOut, HL, HR, c, cut, director, hood, inside, lerp, near, night, pair, resetIds, seg, sharp, spring, stage, type MiloLook, type Pose, type Shot} from '../kit/stage';
import {box, checks, cyl, flat, halo, paint, rnd, rounded, signs, solid, stripes, toon} from '../kit/props';
import {armor, horns, knitting, nameTag, sandwich} from '../characters/draw.js';
import timing from './timing.json';

const ST = [[timing.events.freeze, timing.events.unfreeze]];
const {A, Z, E, milo: drawMilo, person, clock, world, cold} = director(timing, ST);
export const STOPS = ST;
const MX = .3, MY = .3, GX = -.64, RX = 1.22, OPEN = c(.02, 1.28, 0, 3.9, 0, .05), n = (d = 2.6) => near(MX, d, 1.36);
const SHOTS: Shot[] = [
  [0, 0, OPEN], cut(E.freeze, pair(MX, 2.9, 1.38)), cut(A.milo2 - .06, n()), cut(A.brain2 - .06, hood(MX, 1.3)), cut(A.milo3 - .06, n()), cut(A.brain3 - .06, hood(MX, 1.3)), cut(A.milo4 - .06, n()), cut(A.brain4 - .06, hood(MX, 1.3)), cut(E.unfreeze, c(-.02, 1.28, 0, 4.0, 0, .05)), cut(A.milo5 - .08, n(2.7)),
  cut(A.gus1 - .3, c(-.28, 1.24, -.4, 3.9, 0, .05)), cut(A.brain5 - .1, pair(MX, 2.8, 1.38)), cut(E.light, c(-.2, 1.18, 0, 4.0, 0, .05)), cut(A.milo6 - .08, n()), cut(A.gus3 - .08, c(GX + .14, 1.14, 0, 3.0, 0, .04)), cut(E.gran, c(RX - .34, 1.02, 0, 3.6, 0, .05)), cut(E.under, c(.16, .62, 0, 4.2, 0, .12)), cut(A.milo7 - .08, c(.2, .6, 0, 5.2, 0, .14)), cut(A.brain6 - .1, pair(MX, 2.8, 1.38)), cut(A.milo8 - .08, n()), cut(E.out - .1, c(.2, .6, 0, 5.2, 0, .14)), cut(E.dark + .3, pair(MX, 3.1, 1.36)),
];
const SET: Record<string, Pose> = {in: [[[-98, 172], [-150, 232], [-96, 200]], [[98, 172], [150, 232], [96, 200]]], out: [[[-98, 172], [-214, 120], [-196, 20]], [[98, 172], [214, 120], [196, 20]]], ask: [HL, [[98, 172], [200, 190], [186, 100]]], relax: [[[-98, 172], [-150, 232], [-60, 246]], [[98, 172], [150, 232], [60, 250]]]};
const MILO: MiloLook = {
  set: SET, poses: [[-9, 'in'], [E.light, 'ask'], [A.milo7 - .1, 'out'], [A.brain6, 'ask'], [A.milo8 - .1, 'out'], [E.dark, 'relax']], snap: [E.light],
  faces: [[-9, X('panic', {look: [-13, 0], pup: 8, mouth: 'flat'})], [E.freeze, X('panic', {look: [14, 0], mouth: 'flat'})], [A.milo2 - .06, X('fake', {look: [13, 0]})], [A.brain2 - .06, X('panic', {look: [15, 0], pup: 8, mouth: 'flat'})], [A.milo3 - .06, X('panic', {look: [12, 0]})], [A.milo4 - .06, X('confused', {look: [13, 6]})], [A.brain4 - .06, X('confused', {look: [15, 0], mouth: 'flat'})], [E.unfreeze, X('fake', {look: [-12, 0], sweat: 2})], [E.thump, X('panic', {look: [-14, 0], pup: 6, mouth: 'wobble'})], [A.milo5 - .06, X('lying', {look: [-14, 0], sweat: 2})], [A.gus1 - .1, X('panic', {look: [-14, 0], pup: 7, mouth: 'flat'})], [A.brain5 - .1, X('panic', {look: [14, 0], mouth: 'o'})], [E.light, X('confused', {look: [-14, 0], mouth: 'flat'})], [A.milo6 - .06, X('confused', {look: [-14, 0]})], [E.gran, X('panic', {look: [15, 0], pup: 8, mouth: 'o'})], [E.under, X('panic', {look: [-4, 16], pup: 7, mouth: 'o'})], [A.milo7 - .06, X('panic', {look: [-8, 0]})], [A.brain6 - .1, X('dying', {lid: .1, look: [15, 0]})], [A.milo8 - .06, X('offended', {look: [-8, 0]})], [E.dark, X('tired', {look: [0, 0], mouth: 'flat'})], [A.brain7 - .1, X('sweet', {look: [12, 0]})]],
  tilts: [[-9, 0], [E.freeze, 4], [A.milo2, -5], [A.brain2, 4], [A.milo3, -5], [A.milo4, 6], [E.thump, 0], [A.milo5, -6], [A.gus1, -4], [A.brain5, 5], [E.light, -4], [E.gran, 5], [E.under, 0], [A.milo8, -5], [E.dark, 4], [E.tail, 0]], jolts: [.02, E.freeze, E.thump, E.thump + .32, E.light, E.gran, E.under, E.tail + .03],
  brains: [{in: E.freeze + .05, out: E.unfreeze - .05, faces: [[-9, X('whisper', {look: [-12, 0]})], [A.brain2 - .1, X('certain')], [A.brain3 - .1, X('panic', {look: [-12, 6]})], [A.brain4 - .1, X('proud')]], arms: [[-9, B.point], [A.brain2 - .1, B.tie], [A.brain3 - .1, B.open], [A.brain4 - .1, B.up]]}, {in: A.brain5 - .25, out: E.light - .05, faces: [[-9, X('panic', {look: [-14, 0]})]], arms: [[-9, B.open]]}, {in: A.brain6 - .2, out: A.milo8 - .1, faces: [[-9, X('confused', {look: [-10, 4], mouth: 'flat'})]], arms: [[-9, B.chin]]}, {in: A.brain7 - .3, out: E.tail - .1, faces: [[-9, X('tired', {look: [-6, 0]})]], arms: [[-9, B.tie]]}],
};

function room() {
  const root = new THREE.Group(), add = (...o: THREE.Object3D[]) => root.add(...o), D = -.8;
  add(solid(box(10, 5, .1), toon('#ffffff', stripes('#8fb3c9', '#86aac1', 12)), [0, 2.2, -1.7], [0, 0, 0], 0), solid(box(10, .5, .06), toon('#f4ead6'), [0, .25, -1.62], [0, 0, 0], .012), solid(box(10, .1, 7), toon('#ffffff', checks('#c08a62', '#b98259', 10, 7)), [0, -.05, 1.6], [0, 0, 0], 0));
  // the door Gus uses, and the light behind it
  add(solid(box(.96, 2.2, .08), toon('#f4ead6'), [D, 1.1, -1.62], [0, 0, 0], .014)); const gap = new THREE.Mesh(new THREE.PlaneGeometry(.8, 2.04), flat('#ffe2a0')); gap.position.set(D, 1.04, -1.57); add(gap);
  const door = new THREE.Group(); door.position.set(D - .4, 0, -1.54); door.add(solid(box(.8, 2.04, .06), toon('#a8653f'), [.4, 1.04, 0], [0, 0, 0], .014), solid(new THREE.SphereGeometry(.05, 14, 12), toon('#ffd23f'), [.7, 1, .06], [0, 0, 0], .008)); const plate = signs(.56, .3, '#fffaf0', '#cf3a2f', [['ALONE', 130], ['(I THINK)', 78]], [.4, 1.5, .05]); door.add(plate); add(door);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(.7, .8), new THREE.MeshBasicMaterial({map: paint(280, 320, (g) => { g.fillStyle = '#26306b'; g.fillRect(0, 0, 280, 320); g.fillStyle = '#fff6c4'; g.beginPath(); g.arc(180, 110, 50, 0, 7); g.fill(); g.fillStyle = '#26306b'; g.beginPath(); g.arc(156, 96, 46, 0, 7); g.fill(); g.fillStyle = '#fffaf0'; for (let i = 0; i < 16; i++) g.fillRect(280 * rnd(i), 300 * rnd(i + 20), 6, 6); })})); win.position.set(1.36, 2.3, -1.58); add(solid(box(.84, .94, .06), toon('#fffaf0'), [1.36, 2.3, -1.62]), win, solid(box(.03, .8, .02), toon('#fffaf0'), [1.36, 2.3, -1.57], [0, 0, 0], 0), solid(box(.7, .03, .02), toon('#fffaf0'), [1.36, 2.3, -1.57], [0, 0, 0], 0));
  // the bed: headboard, pillow, front end, a dark gap under it
  add(solid(rounded(1.3, 1.5, .26, .12), toon('#b4705c'), [MX, 1.1, -.36], [0, 0, 0], .018), solid(rounded(.92, .56, .2, .16), toon('#fbeedd'), [MX, 1.34, -.2], [0, 0, 0], .014));
  add(solid(rounded(1.24, .44, .14, .1), toon('#3a9d95'), [MX, .56, .2], [0, 0, 0], .016), solid(box(1.3, .1, .12), toon('#8a5138'), [MX, .33, .26], [0, 0, 0], .014)); for (const q of [-1, 1]) add(solid(box(.1, .72, .12), toon('#8a5138'), [MX + q * .66, .36, .26], [0, 0, 0], .014)); const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.22, .3), flat('#1c1526')); hole.position.set(MX, .15, .21); add(hole);
  // grandma's armchair has always been there
  add(solid(rounded(.86, 1.16, .24, .16), toon('#8d6bb0'), [RX + .06, .72, -.42], [0, 0, 0], .016)); for (const q of [-1, 1]) add(solid(rounded(.18, .5, .08, .4), toon('#7a5a9c'), [RX + .06 + q * .43, .3, -.34], [0, 0, 0], .014)); const glow = halo(1.5, 'rgba(255,226,150,.55)'); glow.position.set(D, 1.4, -1.5); add(glow); void cyl;
  return {root, door, gap, glow};
}
export function createScene(canvas: HTMLCanvasElement) {
  const s = stage(canvas, {bg: '#5a6c96', hemi: 1.7}), set = room(); s.scene.add(set.root);
  const milo = new CutOut(s.scene, [MX, MY, .06], 5, .01), gus = new CutOut(s.scene, [GX, 0, .02], 4, .46), gran = new CutOut(s.scene, [RX, -.02, -.1], 4), den = new CutOut(s.scene, [MX - .1, -.42, .42], 7, .01);
  return async (f: number) => {
    const t = clock(f), w = world(t), q = s.shot(SHOTS, t), res = sharp(q.d), lit = t >= E.light && t < E.dark, k = lit ? 0 : 1; resetIds(); night(k * .62, milo, gus, gran, den);
    const open = t < E.light - .35 ? 0 : t < E.dark ? spring(t, E.light - .35, 1.2, 8) : 1 - seg(t, E.dark, E.dark + .15); set.door.rotation.y = -1.25 * open; set.gap.visible = set.glow.visible = open > .03;
    const wrap = t < E.light, up = t < A.milo1 - .1 ? 18 : inside(t, E.thump, A.milo5 - .1) ? 18 : 0;
    await drawMilo(milo, t, res, {...MILO, dress: () => ({tuck: wrap, over: wrap ? armor(up) as string : ''})});
    // Gus: the fridge
    const go = seg(t, E.out, E.dark - .02); gus.pivot.visible = inside(t, E.light - .1, E.dark); if (gus.pivot.visible) { gus.pivot.position.set(lerp(-.8, GX, seg(t, E.light - .1, E.light + .25)) - 1.3 * go, .05 * Math.abs(Math.sin(t * 22)) * Math.min(1, go * 4), lerp(-1.3, .34, seg(t, E.light - .1, E.light + .25))); const eat = inside(t, Z.gus2, A.gus3 - .1) || t > Z.gus3; await person(gus, 'bigguy', 'gus', t, res, 31, {expr: eat ? X('sweet', {look: [13, 0], lid: .2, mouth: Math.floor(w * 7) % 2 ? 'flat' : 'wobble'}) : X('sweet', {look: [14, 0]}), arms: [HL, [[98, 172], [196, 190], [146, 130]]], over: sandwich(172, 96, -12, .62, 1) as string}); }
    // Grandma: the armchair. In the dark she is only a shape nobody looks at
    gran.pivot.visible = t >= E.light && t < E.dark && !inside(t, A.brain6 - .1, A.milo8 - .08); if (gran.pivot.visible) { gran.pivot.position.x = RX + 1.4 * go; await person(gran, 'grandma', 'grandma', t, res, 41, {expr: X('sweet', {look: [-13, 0]}), arms: [[[-98, 172], [-170, 240], [-70, 232]], [[98, 172], [170, 240], [70, 232]]], over: knitting(Math.sin(w * 9)) as string}); }
    const rise = spring(t, E.under, 1.5, 9) * (1 - seg(t, E.out, E.out + .25)); den.pivot.visible = inside(t, E.under, E.dark) && !inside(t, A.brain6 - .1, E.out); if (den.pivot.visible) { den.pivot.position.y = lerp(-1.75, -.68, rise); await person(den, 'denise', 'denise', t, res, 37, {on: horns() as string, expr: X('stare', {look: [4, -8], lid: .34}), arms: [HL, HR], over: nameTag('MONSTER', 'night shift', -152) as string}); }
    s.render(t, q, cold(t), [[E.freeze, .8], [E.thump, 1.4], [E.thump + .32, 1.1], [E.under, .7], [.02, 1.2]], .5 * k * (1 - .4 * cold(t)));
  };
}
