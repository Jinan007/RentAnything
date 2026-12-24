// Episode 9: "When you forget someone's name one second after they say it". Everything is a pure function of time, so every render is identical.
import * as THREE from 'three';
import {INK} from '../ep01/store';
import {buildArchive, buildCafe, buildConfetti} from './cafe';
import {miloFront, brainFront, extra, blend, EXPR, resetIds, armsOf, bobCap, bobBadge, bobBuckle, steveSticker, cup, mug, cheekPrint, shredder, raisedArm, penDraw} from '../characters/draw.js';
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
  static X = 330; static Y0 = -330; static Y1 = 470;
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
const U = .0024, MX = -.5, BX = .45, BU = .0033, BRX = MX + .51, DY = .5; // where Milo, Bob and Brain are; DY = Denise stands on something back there
const OPEN = c(.06, 1.15, 0, 4.1, 0, .06), LAW = c(BRX, .85, 0, 1.5, .03, .03), CUPS = c(MX + .06, .84, 0, 2.15, 0, .03), COUNTER_CAM = c(0, 1.43, -1.35, 1.95, 0, .06);
const CAMS: [number, number, Cam][] = [
  [0, 0, OPEN], // the handshake, and his name everywhere
  [A.milo1 + .3, A.milo1 + .7, c(MX + .02, 1.05, 0, 2.3, -.02, .03)],
  cut(E.freeze, c(-.02, 1.1, 0, 3.7, 0, .05)), cut(A.milo2 - .1, c(-.16, 1.08, 0, 3.1, 0, .04)), cut(A.brain1 - .06, LAW), cut(A.milo3 - .08, c(-.16, 1.08, 0, 2.95, 0, .04)),
  cut(E.boxes, c(BRX + .14, 1.2, 0, 2.3, 0, .03)), cut(A.brain3 - .1, LAW),
  cut(E.unfreeze, c(-.08, 1.08, 0, 3.5, 0, .05)), [E.hug - .02, E.hug + .3, c(.1, 1.16, 0, 3.1, 0, .05)],
  cut(E.drop, c(.02, 1.13, 0, 4.0, 0, .06)), cut(A.denise1 - .06, COUNTER_CAM), cut(A.brain4 - .06, LAW), cut(A.milo5 - .08, c(-.2, 1.08, 0, 2.95, 0, .04)),
  cut(E.write, COUNTER_CAM), cut(E.pic, c(.1, 1.14, 0, 4.45, 0, .06)), cut(A.bob2 - .08, c(.42, 1.12, 0, 3.25, 0, .05)), cut(E.cheer, c(.04, 1.2, 0, 4.3, 0, .06)),
  cut(A.brain5 - .06, LAW), cut(E.lean, c(-.02, 1.12, 0, 3.8, 0, .05)), cut(E.freeze2, CUPS), [E.turn + .1, E.turn + .55, c(MX + .2, .86, 0, 2.45, 0, .03)], cut(A.brain6 - .3, LAW),
  cut(E.unfreeze2, CUPS), cut(A.bob4 - .08, c(.42, 1.12, 0, 3.25, 0, .05)), cut(E.tail, OPEN),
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
  const root = buildCafe(), arch = buildArchive(), conf = buildConfetti(); scene.add(root, arch.g, conf.g); arch.g.position.set(BRX, 1.12, -.34);
  const milo = new CutOut(U, [MX, 0, .06], .34), bob = new CutOut(BU, [BX, 0, 0], .5), hugArms = new CutOut(BU, [BX, 0, .1], .01), denise = new CutOut(.0023, [0, DY, -1.35], .01); scene.add(milo.pivot, bob.pivot, hugArms.pivot, denise.pivot);
  const crowd = ([[-.6, '#c85f86', '#99405f', '#8f5a44'], [-.24, '#8d6bb0', '#6a4c8c', '#f3cdb2'], [.2, '#e9e0d2', '#c2b6aa', '#dca37c'], [.6, '#5f9a4e', '#43703a', '#b9785a']] as const).map(([x, a, b, s], i) => { const o = new CutOut(.0021, [x, -2, .8], .01); scene.add(o.pivot); return {o, x, svg: raisedArm(a, b, s) as string, i}; });
  const cam = new THREE.PerspectiveCamera(40, view.w / view.h, .05, 60); scene.add(cam);

  const L = (a: number[][], b: number[][], k: number) => a.map((p, i) => p.map((v, j) => Math.round(lerp(v, b[i][j], k) * 10) / 10));
  type Pose = [number[][], number[][]];
  const POSE: Record<string, Pose> = {
    shake: [[[-98, 172], [-150, 232], [-136, 300]], [[98, 172], [152, 236], [192, 160]]], cover: [[[-98, 190], [-150, 220], [-104, 118]], [[98, 172], [152, 236], [192, 160]]], ask: [[[-98, 172], [-180, 214], [-84, 158]], [[98, 172], [152, 236], [192, 160]]],
    pinned: [[[-98, 172], [-186, 214], [-214, 130]], [[98, 172], [150, 250], [96, 300]]], hang: [[[-98, 172], [-150, 232], [-136, 300]], [[98, 172], [150, 232], [136, 300]]], ask2: [[[-98, 172], [-150, 232], [-136, 300]], [[98, 172], [176, 224], [92, 164]]],
    cup: [[[-98, 180], [-158, 244], [-66, 226]], [[98, 180], [158, 244], [66, 226]]]};
  const ARMS: [number, string][] = [[-9, 'shake'], [E.freeze - .02, 'cover'], [A.milo2 - .1, 'ask'], [A.brain2 - .1, 'shake'], [E.hug, 'pinned'], [E.drop, 'hang'], [A.milo5 - .1, 'ask2'], [E.write, 'cup']];
  // Bob's arms are drawn 1.2 times wider with the rest of him
  const BOB: Record<string, Pose> = {
    shake: [[[-98, 172], [-150, 262], [-126, 238]], [[98, 172], [128, 356], [-112, 268]]], open: [[[-98, 172], [-200, 190], [-226, 110]], [[98, 172], [200, 200], [214, 110]]], hug: [[[-98, 172], [-236, 262], [-146, 342]], [[98, 172], [120, 372], [-158, 286]]],
    rest: [[[-98, 172], [-150, 232], [-128, 300]], [[98, 172], [150, 232], [128, 300]]], show: [[[-98, 172], [-150, 232], [-128, 300]], [[98, 172], [176, 250], [126, 218]]], love: [[[-98, 172], [-170, 250], [-46, 268]], [[98, 172], [176, 250], [126, 218]]], slap: [[[-98, 172], [-176, 214], [-52, 196]], [[98, 172], [176, 250], [126, 218]]],
    cheer: [[[-98, 172], [-196, 170], [-178, 26]], [[98, 172], [176, 250], [126, 218]]], ask: [[[-98, 172], [-176, 250], [-190, 176]], [[98, 172], [176, 250], [126, 218]]], rip: [[[-98, 172], [-196, 200], [-200, 90]], [[98, 172], [176, 250], [126, 218]]]};
  const BARM: [number, string][] = [[-9, 'shake'], [E.unfreeze + .3, 'open'], [E.hug, 'hug'], [E.drop, 'rest'], [E.pic - .2, 'show'], [A.bob2 - .06, 'love'], [E.stick - .14, 'slap'], [E.cheer, 'cheer'], [E.lean, 'ask'], [A.bob4 - .1, 'slap'], [E.rip, 'rip']];
  const pick = (list: [number, string][], set: Record<string, Pose>, t: number, snap: number[] = [], f = 1.7, d = 13): Pose => { let i = 0; while (i + 1 < list.length && t >= list[i + 1][0]) i++; const a = set[list[i][1]], b = set[list[Math.max(0, i - 1)][1]], k = !i || snap.includes(list[i][0]) ? 1 : spring(t, list[i][0], f, d); return [L(b[0], a[0], k), L(b[1], a[1], k)]; };
  const X = (e: object) => e as unknown as Expr;
  const FACES: [number, string | Expr][] = [[-9, X({...EXPR.fake, look: [14, -10]})], [A.milo1 + .3, X({...EXPR.stare, lid: .1, look: [8, -6], sweat: 0})], [Z.milo1 - .02, X({...EXPR.panic, pup: 9, look: [0, 0], mouth: 'flat', sweat: 0})], [E.freeze + .02, X({...EXPR.panic, pup: 4})], [A.milo2 - .1, X({...EXPR.panic, pup: 9, look: [15, 0]})], [A.brain1, X({...EXPR.panic, pup: 8, look: [15, 0]})], [A.milo3 - .08, X({...EXPR.offended, pup: 10, lid: 0, look: [15, 0]})], [A.brain2, X({...EXPR.stare, look: [16, -2], lid: .4})],
    [E.unfreeze, X({...EXPR.fake, look: [14, -10]})], [A.milo4 + .4, X({...EXPR.lying, look: [-14, -4]})], [E.hug + .04, X({...EXPR.panic, pup: 7, look: [-8, -4], mouth: 'side'})], [E.drop, X({...EXPR.dying, lid: .3, look: [0, 0], mouth: 'flat', tuft: 60})], [A.milo5 - .1, X({...EXPR.lying, look: [16, -12]})], [A.milo5 + .5, X({...EXPR.lying, look: [-14, -6], mouth: 'smirk'})], [E.pic, X({...EXPR.fake, look: [0, 0]})], [E.cheer, X({...EXPR.confused, look: [14, -12]})],
    [E.lean, X({...EXPR.proud, look: [14, -10]})], [E.freeze2 - .1, X({...EXPR.stare, lid: .05, pup: 13, look: [0, 0]})], [E.freeze2 + .22, X({...EXPR.panic, pup: 4, look: [0, 0], sweat: 0})], [E.turn, X({...EXPR.panic, pup: 6, look: [16, 0]})], [E.unfreeze2, X({...EXPR.fake, pup: 7, look: [12, -10]})], [A.milo6 - .1, X({...EXPR.confused, pup: 9, look: [14, -12], sweat: 1})]];
  const face = (t: number): Expr => { let i = 0; while (i + 1 < FACES.length && t >= FACES[i + 1][0]) i++; return blend(i ? FACES[i - 1][1] : FACES[0][1], FACES[i][1], i ? cl((t - FACES[i][0]) / .1) : 1) as Expr; };
  const g = (d: string, s: string) => `<g transform="${d}">${s}</g>`, n1 = (v: number) => v.toFixed(1);

  return async (f: number) => {
    // The last part is the moment BEFORE frame 0: time runs up to zero, so the end joins the start exactly.
    const t = f / FPS >= E.tail ? f / FPS - timing.duration : f / FPS;
    const cold01 = STOPS.reduce((k, [a, b]) => Math.max(k, seg(t, a, a + .18) * (1 - seg(t, b, b + .12))), 0), q = camera(t), near = q.d, frozen = STOPS.some(([a, b]) => t >= a && t < b);
    const world = STOPS.reduce((w, [a, b]) => (t >= a && t < b ? a : w), t); // the clock for everything that stops in a freeze
    const inside = (a: number, b: number) => t >= a && t < b, law = inside(A.brain1 - .06, A.milo3 - .08) || inside(E.boxes, E.unfreeze) || inside(A.brain4 - .06, A.milo5 - .08) || inside(A.brain5 - .06, E.lean) || inside(A.brain6 - .3, E.unfreeze2), desk = inside(A.denise1 - .06, A.brain4 - .06) || inside(E.write, E.pic);
    const res = near < 1.7 ? 4 : near < 2.7 ? 3 : 2.4; resetIds();
    milo.pivot.visible = !desk; bob.pivot.visible = !desk && !law; denise.pivot.visible = desk;
    // ---- the handshake: one swing every .42 s, and it runs through the loop
    const grip = t < E.freeze || t < E.unfreeze + .3 ? 1 : 0, swing = grip * Math.sin(world * Math.PI * 2 / .42) * (world > E.freeze ? .3 : 1), sy = swing * 24;
    const hugK = t < E.drop ? Math.max(0, spring(t, E.hug, 1.6, 11)) : 0, fall = t >= E.drop ? cl((t - E.drop) / .16) : 1, land = t >= E.drop + .16 ? Math.exp(-(t - E.drop - .16) * 9) * Math.cos((t - E.drop - .16) * 26) : 0;
    // ---- the archive
    arch.g.visible = inside(E.boxes, A.brain3 - .1); arch.items.forEach(({b, y}, n) => { const a = E.boxes + .02 + n * .09, k = cl((t - a) / .09); b.visible = t >= a - .01; b.position.y = y + 1.1 * (1 - k * k); b.rotation.z = .03 * hash(n + 3) + .05 * Math.exp(-Math.max(0, t - a - .09) * 12) * (n % 2 ? 1 : -1); });
    conf.at(world - E.cheer);
    crowd.forEach(({o, x, i}) => { const k = spring(world, E.cheer + .02 + .05 * i, 1.6, 10) * (1 - seg(world, A.brain5 - .3, A.brain5 - .06)); o.pivot.visible = k > .01 && !law; o.pivot.position.set(x, -1.3 + 1.02 * k + .05 * Math.sin(t * 17 + i * 2), .8); o.pivot.rotation.z = .1 * Math.sin(t * 9 + i * 1.7); });
    if (crowd[0].o.pivot.visible) for (const {o, svg} of crowd) await o.draw(svg, 1.6);

    // ---- Milo
    if (milo.pivot.visible) {
      const vm = loud('milo', t), jolts = [E.freeze, E.boxes + .1, E.hug + .1, E.drop + .16, E.stick, E.freeze2], jolt = jolts.reduce((n, a) => n + (t > a ? Math.exp(-(t - a) * 9) * Math.sin((t - a) * 34) : 0), 0), still = inside(E.pic, A.bob2 - .1) || inside(E.freeze2, E.turn) ? .25 : 1;
      let e = face(t); e = eyes(e, dart(t, 3, e.pup < 8 ? 2 : 4)); e = blink(talk('milo', t, e), t, 5, [E.pic + .7, E.pic + .92, E.unfreeze2 + .3], speaking('milo', t) || t < .5 || frozen || inside(E.pic, A.bob2) || inside(E.hug, E.drop));
      const arms = pick(ARMS, POSE, t, [E.write]).map((a, n) => { const held = n === 1 && grip, sway = (m: number) => noise(t * 1.3, m) * 4 * still; return [a[0], [a[1][0] + sway(n + 1), a[1][1] + sway(n + 3) + (held ? sy * .5 : 0)], [a[2][0] + (held ? 0 : sway(n + 5)), a[2][1] + (held ? sy : sway(n + 7) - vm * 8)]]; });
      const base = [[-9, 3], [A.milo1 + .3, 0], [E.freeze, -2], [A.milo2 - .1, 6], [A.milo3 - .1, 9], [A.brain2, 3], [E.unfreeze, 4], [A.milo4 + .4, -5], [E.hug, 15], [E.drop, -3], [A.milo5 - .1, 7], [A.milo5 + .5, -6], [E.pic, 0], [E.cheer, 5], [E.lean, 6], [E.freeze2, 0], [E.turn, 8], [E.unfreeze2, 4], [A.milo6, 11]];
      let b0 = base[0][1]; for (const [a, v] of base) if (t >= a) b0 = lerp(b0, v, Math.min(1.12, spring(t, a, a === E.turn ? .4 : 1.4, a === E.turn ? 5 : 9)));
      const tilt = b0 + noise(t * .9, 11) * 2 * still + jolt * 4 + vm * 4 * hash(Math.floor(t * 2.2)) + (frozen ? 0 : swing * 3), hx = noise(t * .7, 12) * 4 * still + hugK * 16, hy = noise(t * 1.1, 13) * 3 * still - jolt * 10 + vm * 6 + hugK * 44 + sy * .3;
      e = {...e, tuft: (e.tuft ?? 0) + noise(t * 1.6, 14) * 6 * still - jolt * 24 + (frozen ? 0 : swing * 14)} as Expr;
      // ---- Brain and his filing system
      const rise = t < 0 ? 0 : Math.max(0, spring(t, E.freeze + .2, 2.1, 10)); let brain: string | null = null, front = '';
      if (rise > .01) {
        const feed = t < A.milo3 - .08, guilty = t >= E.freeze2, filing = inside(E.freeze, A.milo3 - .08) || guilty;
        let b = track(t, [[0, 'scheming'], [A.brain1 - .1, 'certain'], [A.milo3 - .1, 'offended'], [E.boxes - .1, 'certain'], [A.brain3 - .1, 'whisper'], [E.unfreeze, 'certain'], [E.hug, 'offended'], [E.drop, 'certain'], [A.brain4 - .1, 'scheming'], [A.milo5, 'whisper'], [E.pic, 'certain'], [E.cheer, 'victory'], [A.brain5 - .1, 'certain'], [E.lean, 'certain'], [E.freeze2 + .1, 'panic'], [A.brain6 - .3, 'offended'], [E.unfreeze2, 'offended']]);
        if (guilty) b = {...b, sweat: 1, pup: 10, look: inside(A.brain6 + .5, A.brain6 + .8) ? [-14, 2] : [14, -6]} as Expr; else b = {...b, sweat: 0} as Expr; if (inside(E.pic, A.bob2)) b = {...b, look: [0, 0]} as Expr;
        const vb = loud('brain', t), wag = noise(t * 5, 21) * 12 * (vb > .1 ? 1 : .2) - vb * 14; b = blink(talk('brain', t, eyes(b, dart(t, 8, 4))), t, 9, [Z.brain6 + .08], speaking('brain', t));
        const k = guilty ? .5 + .012 * Math.sin(t * 60) : .32 * seg(t, E.freeze + .34, E.freeze + .8) + 1.05 * seg(t, A.brain1 - .02, Z.brain1), run = guilty ? .55 : .3 * seg(t, E.freeze + .4, E.freeze + .8) + .8 * seg(t, A.brain1, Z.brain1 + .1), buzz = guilty && t < E.unfreeze2 || inside(E.freeze + .34, E.freeze + .76) || inside(A.brain1 - .02, Z.brain1 + .08) ? 1.3 * Math.sin(t * 150) : 0;
        if (filing) front = shredder(guilty ? 'MILO' : 'BOB', k, run, buzz) as string;
        const hy2 = 214 + Math.min(k, .6) * 110, arms2 = filing && (feed || guilty) && k < .9 ? [[[-70, 168], [-150, 236], [-128, hy2 - 10], -20], [[70, 168], [150, 236], [128, hy2 - 10], 200]] : inside(E.boxes, A.brain3 - .1) || inside(E.freeze2, A.brain6) || inside(A.brain1, A.milo3) ? [[[-70, 168], [-140, 220], [-196, 158 - wag], 200], [[70, 168], [140, 220], [196, 158 + wag], -20]] : inside(A.brain3 - .1, E.unfreeze) || inside(A.brain4 - .1, A.milo5) ? [[[-70, 168], [-138, 230], [-20, 206], -10], [[70, 168], [128, 214], [176, 146 + wag], -62, true]] : 'tie';
        brain = brainFront({expr: b, arms: arms2, head: noise(t * 1.4, 22) * 4 + vb * 8 * hash(Math.floor(t * 2.6) + 5) + (guilty ? 6 : 0)} as never) as string;
      }
      if (t >= E.write) front += cup(0, 208 + noise(t, 18) * 3 * still, ['MILO'], {s: .98});
      await milo.draw(miloFront({expr: e, arms, brain, rise, head: [hx, hy, tilt], front, on: t >= E.drop ? cheekPrint(1) : ''} as never), res);
      const br = noise(t * .8, 16), back = t >= E.drop ? 1 - fall : 0, k = Math.max(hugK, back); milo.pivot.position.set(MX + .27 * k, .17 * (t >= E.drop ? 1 - fall * fall : 1.4 * hugK) + .03 * Math.max(0, spring(t, E.freeze, 2, 9) - spring(t, E.freeze + .3, 2, 9)) + (frozen ? 0 : .012 * Math.abs(swing)), .06); milo.pivot.rotation.z = -.05 * hugK + (inside(E.hug, E.drop) ? .03 * Math.sin((t - E.hug) * 15) : 0);
      milo.mesh.scale.set(1 - br * .004 - .06 * hugK - land * .04, 1 + br * .007 + jolt * .02 + .05 * hugK - land * .06, 1);
    }
    // ---- Bob
    const hugging = inside(E.hug, E.drop); hugArms.pivot.visible = hugging && !desk;
    if (bob.pivot.visible) {
      const w = world, vb = loud('bob', t), stop = frozen ? 0 : 1, stuck = t >= E.stick && t < E.rip, slam = [E.stick, E.drop + .1].reduce((n, a) => n + (w > a ? Math.exp(-(w - a) * 10) * Math.sin((w - a) * 36) : 0), 0);
      let e: Expr = X({...EXPR.winning, look: [-15, 8], mouth: 'grin'}); if (hugging) e = X({...EXPR.victory, mouth: 'grin'}); else if (inside(E.pic, A.bob2 - .08)) e = X({...EXPR.winning, look: [12, 14], pup: 15, mouth: 'smirk', shine: 1}); else if (inside(A.bob2 - .08, E.cheer)) e = X({...EXPR.winning, look: [6, 10], mouth: 'grin'}); else if (inside(E.cheer, A.brain5)) e = X({...EXPR.victory, mouth: 'open'}); else if (t >= A.bob4 - .1) e = X({...EXPR.winning, eye: 1.16, look: [-12, 6], mouth: 'grin'});
      e = blink(talk('bob', t, stop ? eyes(e, dart(w, 41, 3)) : e), w, 43, [], !stop || speaking('bob', t) || t < .4 || inside(E.pic, A.bob2)); if (e.mouth === 'flat') e = {...e, mouth: 'grin'}; // he never stops smiling
      const arms = pick(BARM, BOB, w, [E.drop], 1.7, 13).map((a, n) => [a[0], [a[1][0] + noise(w * 1.2, 50 + n) * 4, a[1][1] + noise(w * 1.1, 52 + n) * 4 + (grip ? sy * .4 : 0)], [a[2][0] + (inside(E.cheer, A.brain5) && !n ? 14 * Math.sin(w * 17) : 0), a[2][1] + (grip ? sy * .73 : noise(w * 1.3, 54 + n) * 4)]]);
      const wide = (s: string) => g('scale(.8333 1)', s), slapped = t < E.stick ? seg(t, E.stick - .16, E.stick) : 1, torn = t >= E.rip ? t - E.rip : 0;
      let under = wide(bobBadge() + bobBuckle() + g('translate(98 318) scale(.62)', mug(0, 0, 'BOB', 7 + (stop ? swing * 9 : 0) + 5 * noise(w, 58))));
      if (stuck) under += wide(steveSticker(-20, 192, 5, .84 + .12 * Math.exp(-Math.max(0, w - E.stick) * 14)));
      let over = ''; if (t >= E.pic - .1 && t < E.tail) over += cup(100, 196 + noise(w, 59) * 3 - vb * 5, ['BIG', 'STEVE'], {s: .98});
      if (inside(E.stick - .3, E.stick)) over += steveSticker(lerp(-96, -20, slapped), lerp(250, 192, slapped), lerp(-16, 5, slapped), lerp(.8, .92, slapped)); if (torn > 0 && torn < .7) over += steveSticker(-20 - 330 * torn, 192 - 620 * torn + 900 * torn * torn, 5 - 420 * torn, .9);
      const nod = noise(w * .8, 44) * 2 + vb * 5 * hash(Math.floor(t * 2.4) + 9) + slam * 4 + (stop ? swing * 2.4 : 0) + (hugging ? -9 : 0) + (inside(E.lean, A.brain6) ? -9 * Math.max(0, spring(w, E.lean, 1.4, 9)) : 0) + (inside(E.pic, A.bob2) ? 6 : 0);
      await bob.draw(extra('bob', {expr: e, head: [noise(w * .7, 45) * 3 - (hugging ? 10 : 0), vb * 7 - slam * 8 + sy * .16, nod], arms, under, on: bobCap(), over} as never), res);
      if (hugging) await hugArms.draw(armsOf('bob', [arms[1], arms[1]] as never) as string, res);
      const lean = E.lean <= w && t < A.bob4 - .08 ? Math.max(0, spring(w, E.lean, 1.4, 9)) : 0, hop = inside(E.cheer, A.brain5) ? .05 * Math.abs(Math.sin((w - E.cheer) * 11)) : 0;
      bob.pivot.position.set(BX - .05 * lean, hop, 0); bob.pivot.rotation.z = .035 * lean + (hugging ? .03 * Math.sin((t - E.hug) * 15) : 0); hugArms.pivot.position.set(BX, 0, .1); hugArms.pivot.rotation.z = bob.pivot.rotation.z; for (const m of [bob.mesh, hugArms.mesh]) m.scale.set(1 + noise(w * .8, 46) * .004, 1 + noise(w * .8, 46) * .007 + slam * .02, 1);
    }
    // ---- Denise makes the coffee
    if (denise.pivot.visible) {
      const vd = loud('denise', t), w = world, writing = inside(E.write, E.pic), k = cl((t - E.write - .08) / .5), sc = writing ? 6 * Math.sin(t * 42) : 0;
      const d = blink(talk('denise', t, X({...EXPR.stare, lid: writing ? .5 : .4, look: writing ? [0, 14] : t < E.drop ? [0, 4] : [-6, 6]})), w, 31, [Z.denise1 + .1], speaking('denise', t) || frozen);
      const px = lerp(-22, 74, k), over = t < E.pic ? cup(0, 206, ['BIG', 'STEVE'], {show: writing ? k : 0}) + g(`translate(${n1(writing ? px : 104)} ${n1(writing ? 188 + sc : 160 - vd * 6)}) rotate(${writing ? 24 : 38}) scale(.8)`, penDraw(0, 0)) : '';
      await denise.draw(extra('denise', {expr: d, head: [noise(w * .6, 32) * 3, vd * 5 + (writing ? 8 : 0), 3 * noise(w * .7, 34) + (writing ? 5 : -4)], arms: t < E.pic ? [[[-98, 172], [-150, 250], [-62, 226]], [[98, 172], [160, 240], [writing ? px + 26 : 124, writing ? 168 + sc : 136]]] : 'hang', over} as never), desk ? 3.4 : 2);
    }
    // ---- light: a freeze is cold
    hemi.intensity = lerp(1.7, 1.5, cold01); sun.intensity = lerp(2.1, 1.25, cold01); hemi.color.set('#fff4e0').lerp(new THREE.Color('#8b9be8'), cold01); hemi.groundColor.set('#d9b79a').lerp(new THREE.Color('#7f78b8'), cold01);
    // ---- camera, held by a human
    const shake = [E.freeze, E.boxes + .46, E.hug + .1, E.drop + .16, E.stick, E.freeze2].reduce((n, a) => n + (t >= a ? Math.exp(-(t - a) * 10) * .018 : 0), 0), hand = .006 * q.d;
    cam.position.set(q.p[0] + Math.sin(q.yaw) * q.d + noise(t * 1.2, 91) * hand + shake * Math.sin(t * 90), q.p[1] + q.up + noise(t * 1.4, 92) * hand + shake * Math.cos(t * 80), q.p[2] + Math.cos(q.yaw) * q.d); cam.lookAt(q.p[0] + noise(t * .9, 93) * hand, q.p[1] + noise(t, 94) * hand, q.p[2]);
    cam.rotation.z += noise(t * .6, 95) * .006; view.lens?.(cam);
    renderer.render(scene, cam);
  };
}
