// Episode 21: "When you hold the door for someone too far away".
import * as THREE from 'three';
import {tree} from '../ep02/street';
import {X, B, CROSS, CutOut, HL, HR, c, cut, director, hood, inside, lerp, near, night, pair, resetIds, seg, sharp, spring, stage, type MiloLook, type Pose, type Shot} from '../kit/stage';
import {box, checks, cyl, flat, pic, paint, rnd, signs, solid, stripes, tiled, toon} from '../kit/props';
import {coin, workCap} from '../characters/draw.js';
import timing from './timing.json';

const ST = [[timing.events.freeze, timing.events.unfreeze]];
const {A, Z, E, milo: drawMilo, person, clock, world, cold} = director(timing, ST);
export const STOPS = ST;
const MX = .42, OPEN = c(-.12, 1.28, 0, 5.3, 0, .1);
const SHOTS: Shot[] = [
  [0, 0, OPEN], cut(E.freeze, pair(MX)), cut(A.milo2 - .06, near(MX)), cut(A.brain2 - .06, hood(MX)), cut(A.milo3 - .06, near(MX)), cut(A.brain3 - .06, hood(MX)), cut(E.run, c(-.22, 1.24, -2, 4.4, 0, .05)), cut(A.milo4 - .08, near(MX - .04, 2.7)), cut(A.grandma1 - .15, c(-.04, 1.12, 0, 4.2, 0, .05)), cut(A.milo5 - .08, near(MX)),
  cut(E.boss, c(-.3, 1.16, 0, 3.4, 0, .04)), cut(A.milo6 - .08, near(MX)), cut(A.denise2 - .08, c(-.04, 1.12, 0, 3.8, 0, .04)), cut(A.brain4 - .1, pair(MX)), cut(E.lapse, c(0, 1.4, 0, 5.4, 0, .06)), [E.night - .1, E.night + .3, c(.1, 1.2, 0, 4.3, 0, .05)], cut(A.brain5 - .1, pair(MX, 2.7)), cut(A.milo8 - .08, near(MX, 2.8)),
];
const DOOR = [[98, 172], [200, 214], [262, 158]], SET: Record<string, Pose> = {hold: [HL, DOOR], wave: [[[-98, 172], [-204, 130], [-184, 30]], DOOR], heart: [[[-98, 172], [-150, 262], [-20, 200]], DOOR], palm: [[[-98, 172], [-186, 236], [-176, 160]], DOOR], up: [[[-98, 172], [-206, 100], [-190, -10]], DOOR]};
const MILO: MiloLook = {
  set: SET, poses: [[-9, 'hold'], [A.milo2, 'palm'], [A.brain2, 'hold'], [E.run, 'wave'], [A.milo4 - .1, 'heart'], [E.tip - .2, 'palm'], [A.milo6 - .1, 'heart'], [E.hat, 'hold'], [A.brain4 - .1, 'up'], [E.night - .1, 'hold'], [A.gus2 - .2, 'palm'], [A.brain5, 'hold']], snap: [E.night - .1],
  faces: [[-9, X('confused', {look: [-13, -4], mouth: 'flat'})], [E.freeze, X('confused', {look: [15, 0], mouth: 'flat'})], [A.brain2 - .06, X('panic', {look: [14, 0], pup: 8})], [A.milo3 - .06, X('dying', {lid: .1, look: [15, 0]})], [E.run, X('fake', {look: [-14, -2]})], [A.milo4 - .06, X('panic', {look: [-13, 0]})], [A.grandma1, X('confused', {look: [-14, 2], mouth: 'flat'})], [E.tip, X('confused', {look: [-13, 14], mouth: 'o'})], [A.milo5 - .06, X('confused', {look: [-10, 0]})], [E.boss, X('confused', {look: [-14, 0]})], [A.milo6 - .06, X('panic', {look: [-13, 0]})], [E.hat + .1, X('stare', {lid: 0, look: [0, -17], pup: 9, mouth: 'o'})], [A.brain4 - .1, X('proud', {look: [10, 0], mouth: 'grin'})], [E.lapse, X('tired', {look: [-12, 0]})], [E.night - .1, X('dying', {lid: .45, look: [-12, 0], tuft: 40})], [A.gus2 - .1, X('winning', {look: [-14, 0]})], [E.leave, X('dying', {lid: 0, look: [-14, 0], mouth: 'flat'})], [A.brain5 - .1, X('dying', {lid: .1, look: [14, 0]})], [A.milo8 - .1, X('sweet', {look: [-14, -4]})]],
  tilts: [[-9, -5], [E.freeze, 4], [A.milo2, 7], [A.brain2, -4], [E.run, 5], [A.milo4, -7], [E.tip, 5], [A.milo6, -6], [E.hat + .1, 0], [A.brain4, 5], [E.night, 9], [A.gus2, -5], [E.leave, 6], [A.milo8, -6]], jolts: [E.freeze, E.unfreeze, E.hat + .16, A.gus2 - .1],
  brains: [{in: E.freeze + .05, out: E.unfreeze - .05, faces: [[-9, X('certain')], [A.brain2 - .1, X('whisper', {look: [-15, 0]})], [A.brain3 - .1, X('fake', {sweat: 0})]], arms: [[-9, B.tie], [A.brain2 - .1, B.point], [A.brain3 - .1, B.open]]}, {in: A.brain4 - .25, out: E.lapse - .02, faces: [[-9, X('victory')]], arms: [[-9, B.up]]}, {in: A.brain5 - .25, out: A.milo8 - .1, faces: [[-9, X('offended', {look: [-10, 0]})]], arms: [[-9, B.point]]}],
};

function outside() {
  const root = new THREE.Group(), add = (...o: THREE.Object3D[]) => root.add(...o), D = -.24, L = D - .78, R = D + .78, Zw = -.55;
  const skyMat = new THREE.MeshBasicMaterial({map: paint(64, 512, (g) => { const q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, '#6fc0ea'); q.addColorStop(1, '#eaf7f2'); g.fillStyle = q; g.fillRect(0, 0, 64, 512); })}), sky = new THREE.Mesh(new THREE.PlaneGeometry(60, 34), skyMat); sky.position.set(0, 8, -34); add(sky);
  const sun = new THREE.Mesh(new THREE.CircleGeometry(1.5, 32), flat('#ffd23f')), moon = new THREE.Mesh(new THREE.CircleGeometry(1.2, 32), flat('#fffaf0')); add(sun, moon);
  const lawn = toon('#86c474'); add(solid(box(50, .1, 34), lawn, [0, -.08, -17], [0, 0, 0], 0)); const path = tiled(128, 128, 1, 22, (g) => { g.fillStyle = '#e6cfa6'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#d3b98c'; g.fillRect(0, 0, 128, 8); }); add(solid(box(1.5, .06, 32), toon('#ffffff', path), [D, -.04, -16.5], [0, 0, 0], 0));
  for (const [x, z, k] of [[-2.4, -5, 1.1], [2.0, -7, 1.3], [-3.0, -11, 1.4], [2.6, -14, 1.5], [-3, -19, 1.6], [3, -22, 1.6]] as const) add(tree(D + x, z, k, k > 1.3 ? '#5f9e58' : '#6fae62'));
  // our side: a lobby
  const wall = toon('#ffffff', stripes('#e8b8a0', '#e3b097', 10)); for (const [w, h, x, y] of [[4, 5, L - 2, 2.2], [4, 5, R + 2, 2.2], [R - L, 2.6, D, 3.5]]) add(solid(box(w, h, .16), wall, [x, y, Zw], [0, 0, 0], 0)); add(solid(box(9, .1, 5), toon('#ffffff', checks('#f4dfc4', '#dcb99a', 9, 5)), [0, -.05, 2], [0, 0, 0], 0));
  for (const [w, h, x, y] of [[.1, 2.24, L, 1.1], [.1, 2.24, R, 1.1], [R - L + .1, .1, D, 2.2]]) add(solid(box(w, h, .22), toon('#2f8f88'), [x, y, Zw], [0, 0, 0], .014)); add(solid(box(R - L + .2, .02, .5), toon('#5b5468'), [D, .01, Zw + .3], [0, 0, 0], .006), signs(1.5, .44, '#2f6f7f', '#fffaf0', [['MEH TOWER', 200], ['PLEASE HOLD THE DOOR', 104]], [D, 2.62, Zw + .12], '#1f4a55'));
  // the door he is holding
  const leaf = new THREE.Group(); leaf.position.set(R, 0, Zw + .1); leaf.rotation.y = -.5; for (const [w, h, x, y] of [[.09, 2.1, .05, 1.06], [.09, 2.1, .69, 1.06], [.7, .12, .37, 2.06], [.7, .3, .37, .16]]) leaf.add(solid(box(w, h, .06), toon('#2f8f88'), [x, y, 0], [0, 0, 0], .012)); const glass = new THREE.Mesh(new THREE.PlaneGeometry(.58, 1.74), flat('#c8ecf2', {transparent: true, opacity: .5})); glass.position.set(.37, 1.15, 0); leaf.add(glass, signs(.34, .17, '#ffd23f', '#2b1a2a', [['PUSH', 110]], [.4, 1.64, .04])); add(leaf);
  add(solid(cyl(.16, .12, .3), toon('#c8704c'), [1.75, .15, -.2], [0, 0, 0], .012), solid(new THREE.SphereGeometry(.3, 20, 16), toon('#5f9a4e'), [1.75, .55, -.2], [0, 0, 0], .014));
  const stars = Array.from({length: 26}, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(.09, 8), flat('#fffaf0')); m.position.set(D - 7 + 14 * rnd(i), 5 + 9 * rnd(i + 40), -33); add(m); return m; }); void pic;
  const K: [number, string][] = [[0, '#ffffff'], [.35, '#ffb08a'], [.6, '#4a4f96'], [1, '#4a4f96']], a = new THREE.Color(), b = new THREE.Color();
  return {root, /** k: 0 day .. 1 night */ time(k: number) { let i = 0; while (i < 2 && k > K[i + 1][0]) i++; a.set(K[i][1]).lerp(b.set(K[i + 1][1]), Math.min(1, (k - K[i][0]) / (K[i + 1][0] - K[i][0]))); skyMat.color.copy(a); sun.position.set(-2.4 + 3 * k, 9.4 - 16 * k, -32); moon.position.set(2.4, 2 + 8 * k, -32); moon.visible = k > .5; stars.forEach((m) => { m.visible = k > .55; }); }};
}
export function createScene(canvas: HTMLCanvasElement) {
  const s = stage(canvas, {bg: '#9fd6ea'}), out = outside(); s.scene.add(out.root); s.sun.shadow.camera.far = 20;
  const milo = new CutOut(s.scene, [MX, 0, .1]), gus = new CutOut(s.scene, [-.24, 0, -20], 3, .46), gran = new CutOut(s.scene, [-.4, 0, .1], 4), den = new CutOut(s.scene, [-.5, 0, .2], 6);
  return async (f: number) => {
    const t = clock(f), w = world(t), q = s.shot(SHOTS, t), res = sharp(q.d), k = t < E.lapse ? 0 : t < A.brain5 - .1 ? seg(t, E.lapse, E.night) : 0, dark = .55 * Math.max(0, (k - .3) / .7); resetIds(); out.time(k); night(dark * .8, milo, gus, gran, den);
    const hat = 1 - spring(t, E.hat, 2, 11), capped = t >= E.hat;
    await drawMilo(milo, t, res, {...MILO, dress: ([l]) => ({on: capped ? `<g transform="translate(0 ${-150 * hat})">${workCap('DOORMAN', '#cf3a2f', '#962a28', '#ffd23f', 44)}</g>` : '', over: inside(t, E.tip, E.boss) ? coin(l[0], l[1] - 34, .9) as string : ''})});
    // the man on the path. He never gets closer quickly
    const come = seg(t, A.gus2 - .55, A.gus2 - .1), go = seg(t, E.leave, E.leave + .7), run = t >= E.run && t < A.gus2, z = t < E.run ? -21 : t < A.gus2 - .55 ? lerp(-13, -9.5, Math.min(1, (t - E.run) / 2)) : t < E.dawn ? lerp(-9, .02, come) : -21, hop = run && !(t > E.lapse && t < E.night) ? Math.abs(Math.sin(t * 12)) : 0;
    gus.pivot.position.set(t >= A.gus2 - .55 && t < E.dawn ? lerp(-.24, -.42, come) - 1.4 * go : -.24, .1 * hop, z);
    await person(gus, 'bigguy', 'gus', t, res, 31, {expr: t >= A.gus2 - .3 && t < E.dawn ? X('winning', {look: [13, 0], mouth: 'grin'}) : run ? X('panic', {look: [6, 0], mouth: 'open'}) : X('sweet', {look: [0, 0]}), step: run ? [40 * hop, 40 * (1 - hop)] : [0, 0], arms: run && t < A.gus2 - .1 ? [[[-98, 172], [-200, 180], [-150, 90 + 60 * hop]], [[98, 172], [200, 180], [150, 150 - 60 * hop]]] : [HL, [[98, 172], [200, 130], [176, 30]]]});
    // people who were nearer
    const gi = seg(t, A.grandma1 - .3, A.grandma1 + .2); gran.pivot.visible = inside(t, A.grandma1 - .3, E.boss); gran.pivot.position.set(lerp(-.24, -.46, gi), 0, lerp(-2.4, .06, gi)); if (gran.pivot.visible) await person(gran, 'grandma', 'grandma', t, res, 41, {expr: X('sweet', {look: [14, 0]}), arms: [HL, t >= E.tip - .35 && t < E.tip + .3 ? [[98, 172], [180, 220], [186, 170]] : HR], over: inside(t, E.tip - .35, E.tip) ? coin(190, 136, .9) as string : '', step: [12 * Math.max(0, Math.sin(t * 9)) * (1 - gi), 12 * Math.max(0, -Math.sin(t * 9)) * (1 - gi)]});
    den.pivot.visible = inside(t, E.boss, A.brain4 - .1); if (den.pivot.visible) await person(den, 'denise', 'denise', t, res, 37, {expr: X('stare', {look: [14, 0]}), arms: t >= E.hat - .35 ? [HL, [[98, 172], [220, 100], [290, -60]]] : CROSS, over: inside(t, E.hat - .35, E.hat) ? `<g transform="translate(300 -20)">${workCap('DOORMAN', '#cf3a2f', '#962a28', '#ffd23f', 44)}</g>` : ''});
    s.render(t, q, cold(t), [[E.freeze, 1], [E.unfreeze, .6], [E.hat + .16, .8]], dark); void Z;
  };
}
