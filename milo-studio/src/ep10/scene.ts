// Episode 10: "When you hate your haircut but say you love it". Everything is a pure function of time, so every render is identical.
import * as THREE from 'three';
import {INK} from '../ep01/store';
import {buildHair, buildShop, CALENDAR, CARD, SEAT} from './shop';
import {miloFront, brainFront, extra, blend, EXPR, resetIds, barberCape, roadOnHead, hairCloud, clippers, handMirror, barberApron, hardHat, stopSign, loyaltyCard, stamper, cash, bill, towel, streetMap} from '../characters/draw.js';
import timing from './timing.json';
import type {View} from '../trailer/view';

export const FPS = 30, W = 1080, H = 1920, E = timing.events;
const A = Object.fromEntries(timing.lines.map((l) => [l.id, l.start])), Z = Object.fromEntries(timing.lines.map((l) => [l.id, l.end]));
/** The world stops during these; Milo and Brain don't. */
export const STOPS = [[E.freeze, E.unfreeze], [E.freeze2, E.unfreeze2]];
const cl = (x: number) => Math.min(1, Math.max(0, x));
/** Fast start, soft landing: speed peaks early in the move. */
const ease = (x: number) => { x = cl(x); const s = x ** .85; return s * s * s * (s * (s * 6 - 15) + 10); };
const seg = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const spring = (t: number, a: number, f = 3.2, d = 7) => t < a ? 0 : 1 - Math.exp(-(t - a) * d) * Math.cos((t - a) * f * Math.PI * 2);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Smooth noise, -1..1. Drives everything a living body does that isn't on purpose. */
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
const noise = (t: number, seed: number) => { const i = Math.floor(t), k = t - i, u = k * k * (3 - 2 * k); return lerp(hash(i + seed * 57), hash(i + 1 + seed * 57), u); };
/** Eyes jump, then rest. They don't float. */
const dart = (t: number, seed: number, size = 6): [number, number] => { const r = t * 1.5 + seed * .37, i = Math.floor(r), k = cl((r - i) / .1); return [lerp(hash(i - 1 + seed), hash(i + seed), k) * size, lerp(hash(i + 40 + seed), hash(i + 41 + seed), k) * size * .4]; };

type Expr = (typeof EXPR)[keyof typeof EXPR] & {mouth: string; blink?: number; tuft?: number; drool?: number};
const track = (t: number, keys: [number, string][], fade = .12): Expr => { let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++; return blend(i ? keys[i - 1][1] : keys[0][1], keys[i][1], i ? cl((t - keys[i][0]) / fade) : 1) as Expr; };
/** Loudness of a speaker, smoothed: heads and brows move with the words. */
function loud(who: string, t: number) { let v = 0; for (const l of timing.lines) if (l.who === who) for (const [d, w] of [[-.07, .25], [0, .5], [.07, .25]]) { const k = Math.floor((t + d - l.start) * FPS); v += (l.amp[k] ?? 0) * w; } return v; }
function talk(who: string, t: number, e: Expr): Expr {
  for (const l of timing.lines) if (l.who === who && t >= l.start && t < l.end) return {...e, mouth: l.mouth[Math.min(l.mouth.length - 1, Math.floor((t - l.start) * FPS))], brow: [e.brow[0] - 7 * loud(who, t), e.brow[1], e.brow[2]]};
  return e;
}
/** Natural blinks at uneven gaps, plus any we ask for. */
const speaking = (who: string, t: number) => timing.lines.some((l) => l.who === who && t > l.start - .1 && t < l.end + .15);
const blink = (e: Expr, t: number, seed: number, at: number[] = [], hold = false): Expr => { if (hold) return e; const n = Math.floor(t / 2.3), b = n * 2.3 + 1.1 + .9 * hash(n + seed); return (t >= b && t < b + .1) || at.some((x) => t >= x && t < x + .1) ? {...e, blink: 1} : e; };
const eyes = (e: Expr, d: [number, number]): Expr => ({...e, look: [e.look[0] + d[0], e.look[1] + d[1]]});

/** A flat character standing in the 3D world. Redrawn only when its drawing changes. */
class CutOut {
  canvas = document.createElement('canvas'); tex = new THREE.CanvasTexture(this.canvas); mesh: THREE.Mesh; pivot = new THREE.Group(); mat: THREE.MeshBasicMaterial; last = '';
  static X = 470; static Y0 = -400; static Y1 = 470;
  constructor(public unit: number, public pos: [number, number, number], blob = .42) {
    this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8; this.tex.generateMipmaps = true; this.tex.minFilter = THREE.LinearMipmapLinearFilter;
    const w = CutOut.X * 2 * unit, h = (CutOut.Y1 - CutOut.Y0) * unit, g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2 - (CutOut.Y1 - 452) * unit, 0);
    this.mat = new THREE.MeshBasicMaterial({map: this.tex, transparent: true, alphaTest: .02, depthWrite: true}); this.mesh = new THREE.Mesh(g, this.mat); this.pivot.add(this.mesh); this.pivot.position.set(...pos);
    const s = new THREE.Mesh(new THREE.CircleGeometry(blob, 28), new THREE.MeshBasicMaterial({color: INK, transparent: true, opacity: .22, depthWrite: false})); s.rotation.x = -Math.PI / 2; s.scale.y = .45; s.position.y = .006; this.pivot.add(s);
  }
  async draw(svg: string, res: number) {
    const key = res + svg; if (key === this.last) return; this.last = key;
    const w = Math.round(CutOut.X * 2 * res), h = Math.round((CutOut.Y1 - CutOut.Y0) * res), img = new Image(w, h);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${-CutOut.X} ${CutOut.Y0} ${CutOut.X * 2} ${CutOut.Y1 - CutOut.Y0}">${svg}</svg>`);
    await img.decode();
    if (this.canvas.width !== w) { this.canvas.width = w; this.canvas.height = h; this.tex.dispose(); }
    const g = this.canvas.getContext('2d')!; g.clearRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h); this.tex.needsUpdate = true;
  }
}

// ---- camera: [move starts, move lands (same time = cut), look-at, distance, yaw, height above the target]
type Cam = {p: [number, number, number]; d: number; yaw: number; up: number};
const c = (x: number, y: number, z: number, d: number, yaw = 0, up = .05): Cam => ({p: [x, y, z], d, yaw, up});
const cut = (t: number, q: Cam): [number, number, Cam] => [t, t, q];
const U = .0024, DX = -.86, DU = .0026, GX = 1.42, BRX = .51; // Milo sits at 0; Denise, Grandma and Brain
const OPEN = c(-.36, 1.3, 0, 3.9, 0, .06), CUT = c(-.3, 1.3, 0, 3.3, 0, .05), LAW = c(BRX, 1.02, 0, 1.5, .03, .03), ROAD = c(.15, 1.24, 0, 2.25, 0, .03), DEN = c(DX + .12, 1.14, 0, 2.6, 0, .05);
const CAMS: [number, number, Cam][] = [
  [0, 0, OPEN], // the haircut, the mirror, and nine photos of it
  [A.milo1 - .1, A.milo1 + .3, c(0, 1.2, 0, 2.3, -.02, .03)],
  cut(E.freeze, c(.1, 1.2, 0, 2.9, 0, .04)), cut(E.car - .06, ROAD), cut(A.milo2 - .08, c(.13, 1.18, 0, 2.5, -.02, .03)), cut(A.brain2 - .06, LAW),
  cut(E.unfreeze, c(0, 1.2, 0, 2.5, 0, .04)), [A.milo3 + .1, A.milo3 + .3, c(0, 1.2, 0, 2.05, 0, .03)], cut(A.denise2 - .16, DEN), cut(A.milo4 - .1, c(-.02, 1.2, 0, 2.15, 0, .03)),
  cut(E.buzz, CUT), cut(E.pic, c(.2, 1.24, 0, 2.95, 0, .04)), cut(A.brain3 - .08, ROAD),
  cut(E.towel - .04, c(GX, 1.2, 0, 2.6, 0, .05)), cut(A.denise3 - .08, DEN), cut(A.brain4 - .06, LAW), cut(E.pay, c(-.38, 1.1, 0, 3.0, 0, .05)), cut(A.denise4 - .1, c(DX + .06, .84, 0, 2.5, 0, .05)),
  cut(E.freeze2, c(.13, 1.2, 0, 2.5, 0, .03)), cut(A.brain5 - .06, LAW), cut(E.unfreeze2, c(0, 1.2, 0, 2.1, 0, .03)),
  cut(E.week, c(CALENDAR[0], CALENDAR[1] - .1, -1.15, 2.7, 0, .03)), cut(E.regrow, CUT), cut(E.tail, OPEN),
];
function camera(t: number): Cam {
  let q = CAMS[0][2];
  for (let i = 1; i < CAMS.length; i++) { const [a, b, n] = CAMS[i]; if (t < a) break; const k = a === b ? 1 : seg(t, a, b); q = {p: [0, 1, 2].map((j) => lerp(q.p[j], n.p[j], k)) as Cam['p'], d: lerp(q.d, n.d, k), yaw: lerp(q.yaw, n.yaw, k), up: lerp(q.up, n.up, k)}; }
  let i = CAMS.length - 1; while (i && t < CAMS[i][1]) i--; // never still: creep in while holding
  const nx = CAMS[i + 1], rel = nx && nx[0] < nx[1] ? 1 - seg(t, nx[0], nx[1]) : 1;
  return {...q, d: q.d * (1 - .08 * cl((t - CAMS[i][1]) / 1.8) * rel)};
}

export function createScene(canvas: HTMLCanvasElement, view: View = {w: W, h: H}) { // view = another frame shape and framing (the trailer)
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true}); renderer.setPixelRatio(1); renderer.setSize(view.w, view.h, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#f6cfa8');
  const hemi = new THREE.HemisphereLight('#fff4e0', '#e9b79a', 1.7), sun = new THREE.DirectionalLight('#ffe9c4', 2.1); sun.position.set(-3, 5, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, {left: -3, right: 3, top: 4, bottom: -3, near: .5, far: 16}); scene.add(hemi, sun);
  const shop = buildShop(), hair = buildHair(); scene.add(shop.root, hair.g);
  const milo = new CutOut(U, [0, SEAT, .02], .01), denise = new CutOut(DU, [DX, 0, .08], .4), gran = new CutOut(U, [GX, SEAT, .02], .01); scene.add(milo.pivot, denise.pivot, gran.pivot);
  const wall = new CutOut(.0014, [CARD[0], CARD[1] - .632, -1.13], .01); scene.add(wall.pivot); // his loyalty card, until she takes it down
  const cam = new THREE.PerspectiveCamera(40, view.w / view.h, .05, 60); scene.add(cam);

  const L = (a: number[][], b: number[][], k: number) => a.map((p, i) => p.map((v, j) => Math.round(lerp(v, b[i][j], k) * 10) / 10));
  type Pose = [number[][], number[][]];
  const REST = [[-98, 172], [-150, 232], [-132, 300]], RIGHT = [[98, 172], [150, 232], [132, 300]];
  const DARM: Record<string, Pose> = {mirror: [REST, [[98, 172], [206, 262], [164, 196]]], ready: [REST, [[98, 172], [206, 226], [176, 96]]], cutting: [REST, [[98, 172], [262, 110], [292, -164]]], rest: [REST, RIGHT], bill: [REST, [[98, 172], [206, 262], [176, 178]]], take: [REST, [[98, 172], [190, 270], [170, 236]]], card: [[[-98, 172], [-172, 246], [-104, 204]], [[98, 172], [196, 196], [128, 92]]]};
  const DARMS: [number, string][] = [[-9, 'cutting'], [-.24, 'mirror'], [A.denise2 - .3, 'ready'], [E.buzz, 'cutting'], [E.pic - .1, 'rest'], [A.denise3 - .3, 'bill'], [E.pay, 'take'], [A.denise4 - .1, 'card'], [E.unfreeze2, 'rest'], [E.week, 'ready'], [E.buzz2 - .16, 'cutting']];
  const pick = (list: [number, string][], set: Record<string, Pose>, t: number, snap: number[] = [], f = 1.7, d = 13): Pose => { let i = 0; while (i + 1 < list.length && t >= list[i + 1][0]) i++; const a = set[list[i][1]], b = set[list[Math.max(0, i - 1)][1]], k = !i || snap.includes(list[i][0]) ? 1 : spring(t, list[i][0], f, d); return [L(b[0], a[0], k), L(b[1], a[1], k)]; };
  const X = (e: object) => e as unknown as Expr;
  const FACES: [number, string | Expr][] = [[-9, X({...EXPR.victory, mouth: 'flat'})], [-.1, X({...EXPR.fake, look: [-15, 0], sweat: 1})], [A.milo1 - .06, X({...EXPR.fake, look: [-14, -2]})], [Z.milo1 - .05, X({...EXPR.fake, look: [0, 0], pup: 8, sweat: 2})], [E.freeze + .02, X({...EXPR.panic, pup: 4})], [E.car - .06, X({...EXPR.panic, pup: 9, look: [4, -18], sweat: 0})], [A.milo2 - .08, X({...EXPR.panic, pup: 9, look: [15, 0]})], [A.brain2, X({...EXPR.confused, look: [15, 0]})],
    [E.unfreeze, X({...EXPR.fake, look: [-14, 0], mouth: 'smirk'})], [A.milo3, X({...EXPR.panic, pup: 9, look: [-8, 0], mouth: 'fake'})], [Z.milo3, X({...EXPR.fake, look: [-14, 0]})], [A.denise2, X({...EXPR.panic, pup: 7, look: [-15, -6]})], [A.milo4 - .1, X({...EXPR.fake, look: [-15, -8], pup: 8, sweat: 2})], [E.buzz, X({...EXPR.victory, mouth: 'fake'})], [E.pic, X({...EXPR.stare, look: [0, 0], lid: .24, pup: 11})], [A.brain3 - .08, X({...EXPR.dying, lid: .3, look: [4, -14], tuft: 0})],
    [A.denise3, X({...EXPR.stare, look: [-14, 0]})], [E.pay, X({...EXPR.fake, look: [-14, 2]})], [A.denise4, X({...EXPR.fake, look: [-14, 2]})], [E.freeze2, X({...EXPR.stare, look: [0, 0], lid: .1, pup: 9})], [A.milo6 - .16, X({...EXPR.certain, look: [15, 0], lid: .2, brow: [2, 16, 0], mouth: 'flat'})], [A.brain5, X({...EXPR.panic, pup: 9, look: [15, 0], sweat: 0})], [E.unfreeze2, X({...EXPR.fake, look: [-10, 0], lid: .34, sweat: 0})], [Z.milo7 + .04, X({...EXPR.fake, look: [0, 0], lid: .34, sweat: 0})], [E.regrow, X({...EXPR.stare, look: [-14, -6], lid: .3})], [E.buzz2 - .14, X({...EXPR.panic, pup: 6, look: [-14, -14]})], [E.buzz2 + .06, X({...EXPR.victory, mouth: 'flat'})]];
  const face = (t: number): Expr => { let i = 0; while (i + 1 < FACES.length && t >= FACES[i + 1][0]) i++; return blend(i ? FACES[i - 1][1] : FACES[0][1], FACES[i][1], i ? cl((t - FACES[i][0]) / .1) : 1) as Expr; };

  let ready = false;
  return async (f: number) => {
    // The last part is the moment BEFORE frame 0: time runs up to zero, so the end joins the start exactly.
    const t = f / FPS >= E.tail ? f / FPS - timing.duration : f / FPS;
    const cold01 = STOPS.reduce((k, [a, b]) => Math.max(k, seg(t, a, a + .18) * (1 - seg(t, b, b + .12))), 0), q = camera(t), near = q.d, frozen = STOPS.some(([a, b]) => t >= a && t < b);
    const world = STOPS.reduce((w, [a, b]) => (t >= a && t < b ? a : w), t); // the clock for everything that stops in a freeze
    const inside = (a: number, b: number) => t >= a && t < b, res = near < 1.7 ? 3.6 : near < 2.7 ? 2.8 : 2.2, law = inside(A.brain2 - .06, E.unfreeze) || inside(A.brain4 - .06, E.pay) || inside(A.brain5 - .06, E.unfreeze2);
    if (!ready) { ready = true; // the photos on the wall: the same haircut, nine times
      const moods = [EXPR.fake, EXPR.fake, EXPR.dying, EXPR.fake, EXPR.lying, EXPR.fake, EXPR.stare, EXPR.fake, EXPR.fake];
      for (let i = 0; i < shop.photos.length; i++) { resetIds(); const {canvas: cv, tex} = shop.photos[i], img = new Image(480, 560), body = miloFront({expr: X({...moods[i], cut: 1, sweat: 0, look: [0, 0]}), head: [0, 0, [-4, 3, 6, -2, 5, -5, 2, 4, -3][i]], front: barberCape()} as never) as string;
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="560" viewBox="-210 -230 420 490"><rect x="-210" y="-230" width="420" height="490" fill="${['#f4b6c4', '#ffe2a0', '#a9dbe6'][i % 3]}"/>${body}</svg>`); await img.decode(); const g = cv.getContext('2d')!; g.drawImage(img, 0, 0, 240, 280); g.strokeStyle = '#fffaf0'; g.lineWidth = 16; g.strokeRect(0, 0, 240, 280); tex.needsUpdate = true; }
      resetIds(); await wall.draw(loyaltyCard(0, 0, -5) as string, 1.6); }
    resetIds();
    wall.pivot.visible = t < E.pay + .3 || t >= E.week; shop.stripes.offset.y = -world * .5; shop.flip(cl((t - E.week - .05) / .46));
    hair.g.visible = false; for (const a of [E.buzz + .12, E.buzz2 + .1]) if (t > a && t < a + 1.9) hair.at(world - a, 0, SEAT + 1.42, t < 0); if (t >= 0 && t < .5) hair.at(t + timing.duration - E.buzz2 - .1, 0, SEAT + 1.42, true);
    const buzzing = inside(E.buzz + .02, E.buzz + .86) || t >= E.buzz2 && t < E.tail || t < -.22, shiver = buzzing ? Math.sin(t * 190) * 2.4 : 0, c1 = (t - E.buzz - .16) / .74, c2 = t < .3 && t > -9 && (t < 0 || f < 9) ? (t + timing.duration - E.buzz2 - .1) / .62 : (t - E.buzz2 - .1) / .62;
    milo.pivot.visible = !(t >= E.towel - .04 && t < A.denise3 - .08) && !(t >= E.week && t < E.regrow); denise.pivot.visible = milo.pivot.visible && !law; gran.pivot.visible = !law && !(t >= E.week && t < E.regrow);

    // ---- Milo in the chair
    if (milo.pivot.visible) {
      const vm = loud('milo', t), jolts = [E.freeze, E.buzz + .1, E.pic, E.honk, E.freeze2, E.buzz2 + .08], jolt = jolts.reduce((n, a) => n + (t > a ? Math.exp(-(t - a) * 9) * Math.sin((t - a) * 34) : 0), 0), still = inside(E.pic, A.brain3 - .1) ? .2 : 1;
      let e = face(t); e = eyes(e, dart(t, 3, e.pup < 8 ? 2 : 4)); e = blink(talk('milo', t, e), t, 5, [E.pic + .4, E.pic + .62, Z.milo7 + .02], speaking('milo', t) || Math.abs(t) < .5 || frozen || inside(E.pic, A.brain3) || e.lid >= 1);
      const twitch = inside(Z.milo1 - .3, E.freeze) ? Math.max(0, Math.sin(t * 34)) * .5 : 0; if (twitch) e = X({...e, right: {lid: .2 + twitch}}); // one eye tells the truth
      const cutNow = t < 0 ? 1 : t < E.buzz + .5 ? 1 : t < E.week ? 2 : t < E.buzz2 + .38 ? 0 : 1; e = X({...e, cut: cutNow, tuft: noise(t * 1.6, 14) * 8 - jolt * 24});
      const base = [[-9, -2], [-.1, -4], [A.milo1, 3], [E.freeze, 0], [E.car - .06, 0], [A.milo2 - .1, 6], [A.brain2, 4], [E.unfreeze, -4], [A.milo3 + .1, 0], [A.denise2, 5], [A.milo4 - .1, 4], [E.buzz, 0], [E.pic, 0], [A.brain3 - .1, -2], [A.denise3, -4], [E.pay, -5], [E.freeze2, 0], [A.milo6 - .16, 7], [E.unfreeze2, -3], [E.regrow, 0]];
      let b0 = base[0][1]; for (const [a, v] of base) if (t >= a) b0 = lerp(b0, v, Math.min(1.12, spring(t, a, 1.4, 9)));
      const tilt = b0 + noise(t * .9, 11) * 1.6 * still + jolt * 3 + vm * 3 * hash(Math.floor(t * 2.2)) + shiver * .5, hx = noise(t * .7, 12) * 4 * still + shiver, hy = noise(t * 1.1, 13) * 3 * still - jolt * 8 + vm * 6 - (inside(A.milo3, Z.milo3 + .1) ? 12 * vm : 0);
      // ---- his traffic
      let on = ''; const parked = cl((t - E.car) / 1.35);
      if (inside(E.freeze + .3, E.unfreeze + .12)) on = roadOnHead(seg(t, E.freeze + .3, E.freeze + .5) * (1 - seg(t, E.unfreeze, E.unfreeze + .12)), 0, t >= E.car && t < E.unfreeze + .04 ? [[2 * Math.sin(t * 30), lerp(-168, -84, parked) + Math.sin(t * 43), lerp(.45, .98, parked)]] as never : []) as string;
      if (inside(E.pic + .24, E.towel)) { const u = t - E.pic - .3, go = (d: number) => ease((u - d) / .5), h = t > E.honk ? 3 * Math.sin((t - E.honk) * 40) * Math.exp(-(t - E.honk) * 2) : 0; on = roadOnHead(seg(t, E.pic + .24, E.pic + .4), 1, (u > 0 ? [[lerp(-170, -66, go(.05)) + h, -112, .92, '#5b7fb5', 1], [lerp(170, 68, go(.16)) - h, -112, .92, '#5f9a4e', -1], [0, lerp(-196, -146, go(.3)), .74, '#f4b6c4'], [h, lerp(-60, -76, go(.42)), .92]] : []) as never) as string; }
      on += hairCloud(c1) + hairCloud(c2);
      // ---- Brain
      const rise = t < 0 ? 0 : Math.max(0, spring(t, E.freeze + .2, 2.1, 10)) * (1 - seg(t, E.week - .02, E.week)); let brain: string | null = null;
      if (rise > .01) {
        const works = inside(E.pic + .3, A.denise3 - .1), sold = t >= A.brain5 - .1;
        let b = track(t, [[0, 'scheming'], [E.car - .06, 'panic'], [A.brain1 - .06, 'certain'], [A.milo2, 'offended'], [A.brain2 - .1, 'certain'], [E.unfreeze, 'whisper'], [A.milo3, 'certain'], [A.denise2, 'panic'], [E.pic, 'certain'], [A.brain4 - .1, 'scheming'], [E.pay, 'certain'], [E.stamp, 'selling'], [E.freeze2, 'selling'], [A.milo6, 'offended'], [A.brain5 - .1, 'tempted'], [E.unfreeze2, 'victory']]); b = {...b, sweat: 0, ...(inside(E.freeze + .3, A.milo2 - .1) ? {look: [-17, -12]} : inside(E.pic, A.brain3 - .1) ? {look: [0, 0]} : works ? {look: [-14, -6]} : {})} as Expr;
        const vb = loud('brain', t), wag = noise(t * 5, 21) * 12 * (vb > .1 ? 1 : .2) - vb * 14; b = blink(talk('brain', t, eyes(b, dart(t, 8, 3))), t, 9, [], speaking('brain', t) || inside(E.pic, A.brain3) || b.lid >= 1);
        const right = works ? [[70, 168], [140, 216], [164, 150 + wag * .4], -80] : sold ? [[70, 168], [206, 236], [214, 132], -90] : inside(A.brain1 - .1, A.milo2) ? [[70, 168], [140, 220], [196, 158 + wag], -20] : [[70, 168], [128, 214], [176, 146 + wag], -62, inside(A.brain2 - .1, E.unfreeze) || inside(A.brain4 - .1, E.pay)];
        const left = sold ? [[-70, 168], [-10, 262], [120, 128], -60] : inside(A.brain1 - .1, A.milo2) ? [[-70, 168], [-140, 130], [-190, 60 - wag], 230] : [[-70, 168], [-138, 230], [-20, 206], -10];
        brain = brainFront({expr: b, arms: [left, right], head: noise(t * 1.4, 22) * 4 + vb * 8 * hash(Math.floor(t * 2.6) + 5) + (sold ? 9 : 0), on: works ? hardHat(-180 * (1 - cl((t - E.pic - .3) / .1)) + (t > E.pic + .4 ? 8 * Math.exp(-(t - E.pic - .4) * 14) : 0)) : '', over: works ? stopSign(178, 20 + wag * .4, 5 + wag * .3, .92) : sold ? loyaltyCard(196, 66 + 3 * Math.sin(t * 9), 9, .6, 1) : ''} as never) as string;
      }
      const paying = inside(E.pay, A.denise4 - .1), pk = paying ? Math.max(0, spring(t, E.pay + .02, 1.5, 12)) : 0, hx2 = lerp(-120, -196, pk), hy2 = lerp(290, 150, pk) - vm * 8, given = t > Z.milo5 + .1;
      const over = paying ? given ? ' ' : cash(hx2 - 8, hy2 - 34, -14 + 5 * noise(t * 4, 71)) : '';
      await milo.draw(miloFront({expr: e, arms: paying ? [[[-98, 180], [-190, 250], [hx2, hy2]], RIGHT] : 'hang', brain, rise, head: [hx, hy, tilt], front: barberCape(t < 0 ? 5 : t < E.buzz + .3 ? 5 : t < E.week ? 8 : t < E.buzz2 + .3 ? 0 : 5), on, over} as never), res);
      const br = noise(t * .8, 16); milo.pivot.position.set(0, SEAT + .04 * Math.max(0, spring(t, E.freeze, 2, 9) - spring(t, E.freeze + .3, 2, 9)), .02); milo.mesh.scale.set(1 - br * .004, 1 + br * .007 + jolt * .02, 1);
    }
    // ---- Denise cuts hair the way she does everything
    if (denise.pivot.visible) {
      const w = world, vd = loud('denise', t), cutting = buzzing, stamping = cl((w - E.stamp + .1) / .1) * (1 - seg(w, E.stamp + .16, E.stamp + .34));
      let e: Expr = X({...EXPR.stare, lid: .42, look: t < E.buzz ? [14, 0] : [12, -2]}); if (cutting) e = X({...EXPR.stare, lid: .5, look: [16, -14]}); else if (inside(A.denise4 - .1, E.unfreeze2)) e = X({...EXPR.stare, lid: .5, look: [6, 12]});
      e = blink(talk('denise', t, e), w, 31, [Z.denise1 + .12, Z.denise3 + .08], speaking('denise', t) || frozen || Math.abs(t) < .3);
      const sweep = cutting ? 16 * Math.sin(t * 12) : 0, arms = pick(DARMS, DARM, w, [], 1.6, 13).map((a, n) => [a[0], [a[1][0] + noise(w * 1.1, 50 + n) * 3, a[1][1] + noise(w, 52 + n) * 3], [a[2][0] + noise(w * 1.2, 54 + n) * 3 + (n ? sweep + shiver : 0), a[2][1] + noise(w * 1.3, 56 + n) * 3 - (n ? vd * 6 : 0)]]), [hx, hy] = arms[1][2], isCard = w >= A.denise4 - .1 && t < E.unfreeze2; let over = '';
      if (t >= -.24 && t < A.denise2 - .3) over = handMirror(hx, hy - 118, 5, .78); else if (inside(A.denise2 - .3, E.pic - .1) || t >= E.week || t < -.24) { const up = cl((hy + 164) / 250); over = clippers(hx + 4, hy - 20 + (1 - up) * 60, (1 - up) * 196 + up * 12, inside(A.denise2 - .16, E.buzz) ? Math.sin(t * 190) * 1.6 : 0); }
      else if (inside(A.denise3 - .3, E.pay)) over = bill(hx + 6, hy - 62, 5); else if (inside(E.pay, A.denise4 - .1) && t > Z.milo5 + .1) over = cash(hx + 4, hy - 40, 8);
      if (isCard) { arms[1] = [[98, 172], [200, 206], [lerp(134, 112, stamping), lerp(80, 176, stamping)]]; over = loyaltyCard(8, 204, -4, .84, cl((w - E.stamp) / .07)) + stamper(lerp(130, 104, stamping), lerp(146, 238, stamping), lerp(14, 0, stamping)); }
      await denise.draw(extra('denise', {expr: e, head: [noise(w * .6, 32) * 3, vd * 5 + (isCard ? 6 : 0), 3 * noise(w * .7, 34) + (cutting ? 6 : isCard ? 4 : 2)], arms, under: barberApron(), over} as never), res);
    }
    // ---- Grandma only came in to ask the way
    if (gran.pivot.visible) {
      const w = world, vg = loud('grandma', t), off = cl((t - E.towel) / .3), gone = t > E.towel + .3 && t < E.week, out = gone || inside(E.towel, E.week);
      const e = blink(talk('grandma', t, X({...EXPR.sweet, look: [0, 0], cut: 1})), w, 37, [E.towel + .36], speaking('grandma', t));
      await gran.draw(extra('grandma', {expr: e, head: [noise(w * .6, 38) * 3, vg * 6, noise(w * .7, 39) * 3 + (gone ? -4 : 2)], arms: [[[-98, 180], [-158, 250], [-88, 268 - vg * 5]], [[98, 180], [158, 250], [88, 268 - vg * 5]]], under: barberCape(gone ? 6 : 0, '#f6c9b4', '#dba38b'), over: streetMap(0, 262 - vg * 5, noise(w, 40) * 2), on: gone ? '' : towel(out ? off * off : 0)} as never), near < 2.8 && inside(E.towel - .1, A.denise3) ? 2.8 : 1.6);
    }
    // ---- light: a freeze is cold
    hemi.intensity = lerp(1.7, 1.5, cold01); sun.intensity = lerp(2.1, 1.25, cold01); hemi.color.set('#fff4e0').lerp(new THREE.Color('#8b9be8'), cold01); hemi.groundColor.set('#d9b79a').lerp(new THREE.Color('#7f78b8'), cold01);
    // ---- camera, held by a human
    const shake = [E.freeze, A.milo3 + .12, E.buzz + .1, E.pic, E.stamp, E.freeze2, E.buzz2 + .1].reduce((n, a) => n + (t >= a ? Math.exp(-(t - a) * 10) * .016 : 0), 0) + (buzzing ? .003 : 0), hand = .006 * q.d;
    cam.position.set(q.p[0] + Math.sin(q.yaw) * q.d + noise(t * 1.2, 91) * hand + shake * Math.sin(t * 90), q.p[1] + q.up + noise(t * 1.4, 92) * hand + shake * Math.cos(t * 80), q.p[2] + Math.cos(q.yaw) * q.d); cam.lookAt(q.p[0] + noise(t * .9, 93) * hand, q.p[1] + noise(t, 94) * hand, q.p[2]);
    cam.rotation.z += noise(t * .6, 95) * .006; view.lens?.(cam);
    renderer.render(scene, cam);
  };
}
