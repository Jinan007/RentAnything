// Episode 23: "When your phone is at 1%". The message was a little too short.
import * as THREE from 'three';
import {tree} from '../ep02/street';
import {X, B, CutOut, HL, HR, c, cut, director, hood, inside, lerp, near, resetIds, seg, sharp, spring, stage, type MiloLook, type Pose, type Shot} from '../kit/stage';
import {FONT, INK, box, flat, paint, rnd, rounded, signs, solid, tiled, toon} from '../kit/props';
import {bouquet, funeralHat, paddle, tear, workCap} from '../characters/draw.js';
import timing from './timing.json';

const ST = [[timing.events.freeze, timing.events.unfreeze]];
const {A, Z, E, milo: drawMilo, person, clock, world, cold} = director(timing, ST);
export const STOPS = ST;
const MX = .4, OPEN = c(.04, 1.14, 0, 3.15, 0, .03), TWO = c(.06, 1.14, 0, 3.0, 0, .03);
const SHOTS: Shot[] = [
  [0, 0, OPEN], cut(E.freeze, c(.36, 1.12, 0, 3.3, 0, .04)), cut(A.milo2 - .06, near(MX)), cut(A.brain2 - .06, hood(MX)), cut(E.dim, TWO), cut(A.brain3 - .06, hood(MX)), cut(E.unfreeze, c(.02, 1.1, .1, 2.75, 0, .02)), cut(E.dead - .02, TWO), cut(E.tree, near(MX, 2.6)), cut(A.brain4 - .1, c(.5, 1.46, 0, 4.3, 0, -.1)), cut(A.brain4 + .95, c(.05, 1.5, -.3, 4.7, 0, -.1)),
  cut(E.funeral, c(-.02, 1.14, 0, 4.0, 0, .05)), cut(A.grandma1 - .1, c(.5, 1.12, 0, 4.2, 0, .05)), cut(A.milo6 - .08, near(MX - .04, 2.7)), cut(E.medic, c(-.16, 1.1, 0, 4.3, 0, .05)), cut(A.brain5 - .1, c(.36, 1.12, 0, 3.3, 0, .04)), cut(Z.brain5 + .2, OPEN),
];
const HOLD = [[-98, 172], [-190, 236], [-196, 178]], SET: Record<string, Pose> = {hold: [HOLD, HR], face: [HOLD, [[98, 172], [196, 150], [128, 66]]], type: [HOLD, [[98, 172], [60, 250], [-150, 140]]], down: [[[-98, 172], [-156, 236], [-140, 292]], HR], look: [HL, [[98, 172], [200, 110], [120, -20]]], show: [HOLD, [[98, 172], [190, 236], [176, 160]]]};
const MILO: MiloLook = {
  set: SET, poses: [[-9, 'face'], [E.freeze, 'hold'], [E.dim, 'show'], [E.unfreeze, 'type'], [E.dead, 'show'], [E.tree, 'down'], [A.brain4 - .1, 'look'], [E.funeral, 'down'], [A.milo6 - .1, 'show'], [E.medic, 'show'], [Z.brain5 + .2, 'face']],
  faces: [[-9, X('panic', {look: [-13, 2], pup: 7, mouth: 'open'})], [E.freeze, X('panic', {look: [-8, 0], mouth: 'flat'})], [A.milo2 - .06, X('panic', {look: [14, 0]})], [A.brain2 - .06, X('confused', {look: [15, 0], mouth: 'flat'})], [E.dim, X('confused', {look: [-14, 0], lid: .5})], [A.brain3 - .06, X('panic', {look: [15, 0], mouth: 'flat'})], [E.unfreeze, X('panic', {look: [-14, 2]})], [E.dead, X('dying', {lid: 0, look: [-14, 0], pup: 7, mouth: 'wobble'})], [E.tree, X('confused', {look: [4, -16], mouth: 'o'})], [A.brain4 - .1, X('sweet', {look: [6, -16], mouth: 'o'})], [E.funeral, X('confused', {look: [-14, 0], mouth: 'flat'})], [A.grandma1 - .1, X('confused', {look: [14, 0], mouth: 'flat'})], [A.milo6 - .06, X('panic', {look: [-10, 0]})], [E.medic, X('confused', {look: [-14, 0], mouth: 'flat'})], [E.zap, X('panic', {look: [-13, 0], pup: 7, mouth: 'open'})], [A.brain5 - .1, X('victory', {look: [-10, 0], lid: 0, mouth: 'grin'})], [Z.brain5 + .2, X('panic', {look: [-13, 2], pup: 7, mouth: 'open'})]],
  tilts: [[-9, 5], [E.freeze, -4], [A.milo2, 6], [E.dim, -9], [A.brain3, 4], [E.unfreeze, -6], [E.dead, 4], [E.tree, -5], [E.funeral, 5], [A.milo6, -6], [E.medic, 5], [A.brain5, -4], [Z.brain5 + .2, 5]], jolts: [E.freeze, E.unfreeze, E.dead, E.funeral, E.zap],
  brains: [{in: E.freeze + .05, out: E.unfreeze - .05, faces: [[-9, X('panic', {look: [-12, 0]})], [A.brain2 - .1, X('certain')], [A.brain3 - .1, X('panic')]], arms: [[-9, B.open], [A.brain2 - .1, B.point], [A.brain3 - .1, B.up]]}, {in: A.brain4 - .2, out: E.funeral - .1, faces: [[-9, X('certain', {look: [-4, -14]})]], arms: [[-9, B.point]]}, {in: A.brain5 - .25, out: Z.brain5 + .15, faces: [[-9, X('victory')]], arms: [[-9, B.up]], over: tear(60, 80, .8) as string}],
};

function park() {
  const root = new THREE.Group(), add = (...o: THREE.Object3D[]) => root.add(...o);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(40, 24), new THREE.MeshBasicMaterial({map: paint(64, 512, (g) => { const q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, '#7cc8ec'); q.addColorStop(1, '#f2f6e2'); g.fillStyle = q; g.fillRect(0, 0, 64, 512); })})); sky.position.set(0, 5, -14); add(sky);
  add(solid(box(40, .1, 18), toon('#8fca7a'), [0, -.06, -6], [0, 0, 0], 0), solid(box(12, .1, 3.2), toon('#ffffff', tiled(128, 128, 10, 3, (g) => { g.fillStyle = '#ecd3ae'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#d4b68a'; g.lineWidth = 8; g.strokeRect(0, 0, 128, 128); })), [0, -.045, 1.2], [0, 0, 0], 0));
  for (const [x, z, k, col] of [[-3.4, -7, 1.5, '#6fae62'], [3.6, -8, 1.7, '#5f9e58'], [-1.2, -10, 1.6, '#7fbb6d'], [1.6, -11, 1.8, '#6fae62']] as const) add(tree(x, z, k, col));
  const hero = tree(1.22, -1.5, 1.75, '#6fb25c'); hero.traverse((o) => { o.receiveShadow = false; }); add(hero); // THE tree
  for (let i = 0; i < 24; i++) add(solid(new THREE.SphereGeometry(.04, 10, 8), toon(['#fffaf0', '#ffd23f', '#f28aa5'][i % 3]), [-3 + 6 * rnd(i), .05, -.9 - 3 * rnd(i + 30)], [0, 0, 0], .006));
  // a bench, and a sign that has been waiting for this
  for (const y of [.45, .72, .9]) add(solid(box(1.3, .1, y < .5 ? .36 : .05), toon('#c98a5c'), [-1.1, y, -1.1 - (y < .5 ? 0 : .16)], [0, 0, 0], .012)); for (const q of [-1, 1]) add(solid(box(.07, .45, .3), toon('#5b5468'), [-1.1 + q * .5, .22, -1.1], [0, 0, 0], .01));
  add(solid(box(.07, 1.7, .07), toon('#a8653f'), [-.55, .85, -1.7], [0, 0, 0], .01), signs(.98, .46, '#2f6f5a', '#fffaf0', [['OUTSIDE', 170], ['no charger needed', 78]], [-.55, 1.98, -1.66], '#1f4a3c'));
  return root;
}
/** The phone is the other main character, so it is bigger than life. */
function phone() {
  const g = new THREE.Group(), cv = document.createElement('canvas'); cv.width = 500; cv.height = 900; const k = cv.getContext('2d')!, map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  g.add(solid(rounded(.56, .98, .08, .06), toon('#4a4f96'), [0, 0, 0], [0, 0, 0], .016)); const m = new THREE.Mesh(new THREE.PlaneGeometry(.5, .9), new THREE.MeshBasicMaterial({map})); m.position.z = .066; g.add(m); let last = '';
  const txt = (s: string, x: number, y: number, z: number, col: string, a: CanvasTextAlign = 'center') => { k.font = `${z}px ${FONT}`; k.fillStyle = col; k.textAlign = a; k.fillText(s, x, y); };
  const cell = (y: number, col: string, fill: number) => { k.strokeStyle = col; k.lineWidth = 18; k.strokeRect(90, y, 290, 150); k.fillStyle = col; k.fillRect(392, y + 46, 26, 58); k.fillRect(110, y + 20, 250 * fill, 110); };
  return {g, draw(mode: string, n: number, on: boolean) {
    const key = mode + n + on; if (key === last) return; last = key; k.fillStyle = mode === 'low' ? '#fff3e6' : mode === 'chat' ? '#eaf4ff' : mode === 'dim' ? '#2f2a38' : '#17131c'; k.fillRect(0, 0, 500, 900);
    if (mode === 'low' || mode === 'dim') { const col = mode === 'dim' ? '#4a4356' : '#e02d22'; cell(210, on ? col : mode === 'dim' ? col : '#f0a79f', .06); txt('1%', 250, 620, 260, col); txt(mode === 'dim' ? 'can you see this?' : 'GOODBYE', 250, 760, mode === 'dim' ? 46 : 66, mode === 'dim' ? '#4a4356' : INK); }
    if (mode === 'chat') { k.fillStyle = '#4a4f96'; k.fillRect(0, 0, 500, 170); txt('EVERYONE', 250, 84, 66, '#fffaf0'); txt('214 people', 250, 138, 40, '#c9d2ff'); txt('1%', 440, 220, 38, '#e02d22'); const s = 'DYING. BYE.'.slice(0, n), l = [s.slice(0, 6), s.slice(7)]; k.fillStyle = on ? '#3f9b57' : '#ffffff'; k.strokeStyle = INK; k.lineWidth = 9; k.beginPath(); k.roundRect(34, 270, 432, 250, 40); k.fill(); k.stroke(); l.forEach((q, i) => txt(q, 250, 270 + 112 + i * 100, 96, on ? '#fffaf0' : INK)); if (on) txt('sent ✓', 440, 580, 42, '#3f9b57', 'right'); }
    map.needsUpdate = true; }};
}
export function createScene(canvas: HTMLCanvasElement) {
  const s = stage(canvas, {bg: '#bfe6ee', hemi: 1.75}), ph = phone(); s.scene.add(park(), ph.g);
  const bird = [0, 1].map((i) => { const g = new THREE.Group(); g.add(solid(new THREE.SphereGeometry(.09, 18, 14), toon(i ? '#4fa6d8' : '#ffd23f'), [0, 0, 0], [0, 0, 0], .01), solid(new THREE.ConeGeometry(.03, .07, 10), toon('#f0913c'), [-.1, 0, .02], [0, 0, Math.PI / 2], .006)); const e = new THREE.Mesh(new THREE.CircleGeometry(.018, 12), flat(INK)); e.position.set(-.04, .03, .092); g.add(e); s.scene.add(g); return g; });
  const milo = new CutOut(s.scene, [MX, 0, .1]), gus = new CutOut(s.scene, [-.5, 0, .05], 4, .46), gran = new CutOut(s.scene, [1.22, 0, .05], 4), den = new CutOut(s.scene, [-.62, 0, .3], 6);
  return async (f: number) => {
    const t = clock(f), w = world(t), q = s.shot(SHOTS, t), res = sharp(q.d); resetIds();
    const down = inside(t, E.tree, A.milo6 - .1), zap = inside(t, E.zap, E.zap + .35), typed = Math.min(11, Math.max(0, Math.floor((t - A.milo4 + .1) / (E.send - .1 - A.milo4) * 11)));
    ph.draw(t < E.dim ? 'low' : t < E.unfreeze ? 'dim' : t < E.dead ? 'chat' : t < E.zap + .35 ? (zap && Math.floor(t * 20) % 2 ? 'dim' : 'dead') : 'low', inside(t, E.unfreeze, E.dead) ? typed : 0, inside(t, E.unfreeze, E.dead) ? t >= E.send : t >= A.brain5 - .1 && t < Z.brain5 || Math.floor((t + 9.1) * 2.2) % 2 === 0);
    ph.g.visible = !down; const big = inside(t, E.unfreeze, E.dead); ph.g.position.set(MX - .56 + (zap ? .02 * Math.sin(t * 90) : 0), 1.14 + (zap ? .03 : 0) + .008 * Math.sin(w * 2), .24); ph.g.rotation.set(-.04, .14, .05 + (big ? -.04 : 0) + (zap ? .06 * Math.sin(t * 70) : 0));
    const med = t >= E.medic && t < Z.brain5 + .2; if (med) { const back = 1 - seg(t, A.brain5 - .2, A.brain5); ph.g.position.x = lerp(MX - .56, -.13, back); ph.g.scale.setScalar(lerp(1, .8, back)); ph.g.position.z = lerp(.24, .16, back); } else ph.g.scale.setScalar(1);
    await drawMilo(milo, t, res, {...MILO, dress: () => ({})});
    bird.forEach((g, i) => { const k = seg(t, E.tree + .2 * i, E.tree + 1.1 + .2 * i); g.visible = t >= E.tree && t < E.funeral; g.position.set(lerp(i ? -3 : 3, i ? -.95 : MX - .1, k), (i ? 1.05 : 1.55) + .06 * Math.sin(t * 9 + i) * (1 - k) + .015 * Math.sin(t * 8 + i) + .8 * (1 - k), i ? -1 : .2); });
    const fu = inside(t, E.funeral, E.medic), inn = spring(t, E.funeral, 1.4, 9); gus.pivot.visible = fu; gran.pivot.visible = inside(t, E.funeral, E.medic) || t >= E.medic && t < A.brain5 - .1;
    if (fu) await person(gus, 'bigguy', 'gus', t, res, 31, {on: funeralHat() as string, expr: X('panic', {look: [13, 0], mouth: 'wobble'}), arms: [HL, [[98, 172], [180, 226], [96, 214]]], over: (bouquet(86, 188, 1.05, 8) as string) + (tear(-62, 70, .8) as string)}); gus.pivot.position.x = lerp(-1.6, -.5, inn);
    if (gran.pivot.visible) { gran.pivot.position.x = lerp(2.4, 1.22, inn); await person(gran, 'grandma', 'grandma', t, res, 41, {on: funeralHat() as string, expr: X('sweet', {look: [-14, 0]}), arms: [[[-98, 172], [-180, 226], [-100, 214]], HR], over: bouquet(-92, 188, 1, -8) as string}); }
    den.pivot.visible = inside(t, E.medic, A.brain5 - .1); if (den.pivot.visible) { den.pivot.position.x = lerp(-1.8, -.72, spring(t, E.medic, 1.4, 9)); const pr = seg(t, E.zap - .12, E.zap) * (1 - seg(t, E.zap + .3, E.zap + .5)), px = 150 + 46 * pr; await person(den, 'denise', 'denise', t, res, 37, {on: workCap('MEDIC', '#fffaf0', '#d9cfc4', '#cf3a2f', 58) as string, expr: X('stare', {look: [14, 4], lid: .3}), arms: [[[-98, 172], [-130, 262], [px - 88, 236]], [[98, 172], [190, 180], [px, 116]]], over: (paddle(px + 12, 104, zap ? 1 : 0) as string) + (paddle(px - 76, 226, 0) as string)}); }
    s.render(t, q, cold(t), [[E.freeze, 1], [E.dead, .8], [E.funeral, .8], [E.zap, 1.6]]); void Z;
  };
}
