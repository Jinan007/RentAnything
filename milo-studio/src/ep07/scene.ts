// Episode 7: "When you say bye and then walk the same way". Everything is a pure function of time, so every render is identical.
import * as THREE from 'three';
import {INK, toon} from '../ep01/store';
import {buildStreet, house} from '../ep02/street';
import {miloFront, brainFront, extra, blend, EXPR, resetIds, leaf, bush, twig, pot, looseShoe, bird, vest, broom, courierCap} from '../characters/draw.js';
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

// ---- where things are. They walk towards us and stop at z = SZ; the pot shuffles left, to the bench
const U = .0024, SZ = 1.3, MX = -.5, GX = .76, PX = -1.2, BX = -2.02, SPEED = .9, STEP = 1.15 / .42; // STEP = steps a second, the same number as in ep07_audio.py
type Cam = {p: [number, number, number]; d: number; yaw: number; up: number};
const c = (x: number, y: number, d: number, yaw = 0, up = .05, z = SZ): Cam => ({p: [x, y, z], d, yaw, up});
const cut = (t: number, q: Cam): [number, number, Cam] => [t, t, q];
const OPEN = c(.11, .88, 4.35), LAW = (x: number, y = 0) => c(x + .5, 1.05 + y, 1.5, -.1, .02);
const CAMS: [number, number, Cam][] = [
  [0, 0, OPEN], [A.milo1 - .1, A.milo1 + .22, c(-.12, .9, 3.5)],
  cut(E.freeze, c(.1, .88, 4.3)), cut(A.brain2 - .08, LAW(MX)), cut(A.milo2 - .08, c(MX + .1, 1.02, 2.15, .02)), cut(A.brain3 - .08, LAW(MX)),
  cut(E.unfreeze, c(.1, .74, 4.2)), cut(A.milo3 - .1, c(MX + .16, .78, 2.1)), cut(A.brain4 - .08, LAW(MX, -.26)),
  cut(E.plant, c(.05, .72, 4.6)), [A.milo4 - .1, A.milo4 + .5, c(-.62, .68, 4.1)],
  cut(E.sweep, c(-1.54, .64, 4.2)), cut(A.brain5 - .08, LAW(PX)), cut(E.shoes, c(PX + .1, .6, 4.1)),
  cut(E.pic, c(PX + .1, .86, 3.7)), cut(E.sit, c(-1.64, .7, 4.35)),
  cut(E.freeze2, c(-1.64, .74, 4.3)), cut(A.milo5 - .08, c(PX + .06, 1.02, 2.2)), cut(A.brain6 - .08, LAW(PX)),
  cut(E.unfreeze2, c(-1.5, .84, 4.6)), cut(E.hug, c(-1.42, .84, 3.8)), cut(E.tail, OPEN),
];
function camera(t: number): Cam {
  let q = CAMS[0][2];
  for (let i = 1; i < CAMS.length; i++) { const [a, b, n] = CAMS[i]; if (t < a) break; const k = a === b ? 1 : seg(t, a, b); q = {p: [0, 1, 2].map((j) => lerp(q.p[j], n.p[j], k)) as Cam['p'], d: lerp(q.d, n.d, k), yaw: lerp(q.yaw, n.yaw, k), up: lerp(q.up, n.up, k)}; }
  let i = CAMS.length - 1; while (i && t < CAMS[i][1]) i--; // never still: creep in while holding
  const nx = CAMS[i + 1], rel = nx && nx[0] < nx[1] ? 1 - seg(t, nx[0], nx[1]) : 1;
  return {...q, p: [q.p[0], q.p[1], q.p[2] + Math.min(0, t - E.freeze) * SPEED], d: q.d * (1 - .07 * cl((t - CAMS[i][1]) / 1.8) * rel)};
}

export function createScene(canvas: HTMLCanvasElement, view: View = {w: W, h: H}) { // view = another frame shape and framing (the trailer)
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true}); renderer.setPixelRatio(1); renderer.setSize(view.w, view.h, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), bg = new THREE.Color('#bfe3e0'), cold = new THREE.Color('#26304f'); scene.background = bg.clone(); scene.fog = new THREE.Fog('#bfe3e0', 13, 32);
  const hemi = new THREE.HemisphereLight('#fff4e0', '#e9b79a', 1.7), sun = new THREE.DirectionalLight('#ffe9c4', 2.1); sun.position.set(3, 7, 6); sun.target.position.set(0, 0, -3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, {left: -7, right: 7, top: 7, bottom: -7, near: .5, far: 24}); scene.add(hemi, sun, sun.target);
  const street = buildStreet(); scene.add(street.root); street.bus.visible = false;
  for (const o of street.root.children) if (Math.abs(o.position.x + 1.42) < .01) { o.position.x = BX; o.position.z += SZ - .02; } else if (Math.abs(o.position.x + 2.02) < .01) o.position.x = -2.95; // the bench comes forward
  street.root.add(house(-5.95, '#f0dca8', '#5a6d9a', '#d8604c', 2.6));
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(22, 5), toon('#ecd0b0')); floor.rotation.x = -Math.PI / 2; floor.position.set(0, -.002, 6.2); floor.receiveShadow = true; scene.add(floor);
  const at = (x: number, y = 0, z = SZ): [number, number, number] => [x, y, z];
  const milo = new CutOut(U, at(MX)), gus = new CutOut(.0026, at(GX)), denise = new CutOut(U, at(PX - .76)), clue = new CutOut(U * .8, at(.3, 0, -1.43), .3), empty = new CutOut(U, at(PX - .1, 0, SZ + .12), .34), birdy = new CutOut(U, at(PX), .01), shoes = [0, 1].map(() => new CutOut(U, at(PX), .01)), oneLeaf = new CutOut(U, at(0), .01);
  const cast = [milo, gus, denise, clue, empty, birdy, ...shoes]; scene.add(...cast.map((q) => q.pivot));
  const leaves = Array.from({length: 26}, () => { const m = oneLeaf.mesh.clone(); scene.add(m); return m; });
  const cam = new THREE.PerspectiveCamera(40, view.w / view.h, .05, 60);

  const L = (a: number[][], b: number[][], k: number) => a.map((p, i) => p.map((v, j) => Math.round(lerp(v, b[i][j], k) * 10) / 10));
  const R0 = [[98, 172], [150, 232], [136, 300]], L0 = [[-98, 172], [-150, 232], [-136, 300]];
  const POSE: Record<string, [number[][], number[][]]> = {
    hang: [L0, R0], half: [[[-98, 172], [-196, 176], [-206, 62]], R0], worry: [[[-98, 180], [-146, 226], [-72, 150]], [[98, 180], [146, 226], [72, 150]]], tie: [[[-98, 180], [-120, 260], [20, 318]], [[98, 180], [150, 260], [76, 312]]],
    plant: [[[-98, 172], [-190, 190], [-196, 84]], [[98, 172], [160, 200], [150, 120]]], burst: [[[-98, 172], [-196, 210], [-206, 120]], [[98, 172], [220, 110], [236, -60]]], squash: [[[-98, 172], [-170, 190], [-216, 150]], [[98, 172], [170, 230], [206, 196]]], wave: [L0, [[98, 172], [214, 128], [222, -20]]]};
  const ARMS: [number, string][] = [[-9, 'half'], [E.freeze - .02, 'worry'], [E.unfreeze, 'tie'], [E.plant, 'plant'], [E.burst, 'burst'], [E.hug, 'squash'], [E.wave, 'wave'], [E.tail + 9, 'half']];
  const X = (e: object) => e as unknown as Expr;
  const FACES: [number, Expr][] = [[-9, X({...EXPR.fake, look: [0, 0]})], [E.freeze, X({...EXPR.panic, pup: 8, look: [15, 0]})], [A.milo2 - .08, X({...EXPR.panic, pup: 9, look: [15, 0]})], [E.unfreeze, X({...EXPR.fake, look: [12, -6]})], [A.milo3 - .08, X({...EXPR.panic, pup: 9, look: [15, -8]})], [A.brain4, X({...EXPR.confused, look: [15, -2]})],
    [E.plant, X({...EXPR.fake, look: [0, 0], mouth: 'flat'})], [A.milo4 - .1, X({...EXPR.proud, look: [14, 0]})], [E.sweep + .1, X({...EXPR.fake, look: [-14, 4], mouth: 'flat'})], [A.denise1 + .3, X({...EXPR.panic, pup: 8, look: [-14, 6]})], [A.brain5 - .1, X({...EXPR.panic, pup: 9, look: [15, 0]})], [E.shoes, X({...EXPR.fake, look: [0, 12], mouth: 'flat'})],
    [E.pic, X({...EXPR.stare, look: [0, 0], lid: .22, sweat: 1})], [E.bird + .3, X({...EXPR.stare, look: [3, -20], lid: .1, sweat: 1})], [E.sit + .3, X({...EXPR.panic, pup: 9, look: [-15, 0], mouth: 'flat'})], [Z.gus2 - .1, X({...EXPR.sweet, look: [-14, 0], mouth: 'sad'})], [E.freeze2, X({...EXPR.sweet, look: [-14, 0], mouth: 'sad'})], [A.brain6 - .1, X({...EXPR.sweet, look: [15, 0], mouth: 'sad'})],
    [E.burst, X({...EXPR.winning, look: [-12, 0]})], [E.hug, X({...EXPR.panic, pup: 11, look: [-8, -4], mouth: 'fake', sweat: 0})], [E.wave, X({...EXPR.winning, look: [-10, 0]})]];
  const face = (t: number): Expr => { let i = 0; while (i + 1 < FACES.length && t >= FACES[i + 1][0]) i++; return blend(i ? FACES[i - 1][1] : FACES[0][1], FACES[i][1], i ? cl((t - FACES[i][0]) / .1) : 1) as Expr; };
  const BRAIN_UP: [number, number][] = [[-9, E.unfreeze - .02], [A.milo3 - .24, E.plant - .1], [A.brain5 - .26, E.pic - .12], [E.freeze2 + .1, E.burst + .02], [E.hug + .1, 99]];

  let ready = false;
  return async (f: number) => {
    // The last part is the moment BEFORE frame 0: time runs up to zero, so the end joins the start exactly.
    const t = f / FPS >= E.tail ? f / FPS - timing.duration : f / FPS, stop = STOPS.find(([a, b]) => t >= a && t < b), tw = stop ? stop[0] : t; // tw = time as the frozen world sees it
    const w = tw - STOPS.reduce((n, [a, b]) => n + Math.max(0, Math.min(tw, b) - a), 0);
    const cold01 = STOPS.reduce((k, [a, b]) => Math.max(k, seg(t, a, a + .18) * (1 - seg(t, b, b + .12))), 0), q = camera(t), near = q.d, res = near < 1.7 ? 4 : near < 2.7 ? 3 : 2.4;
    if (!ready) { ready = true; resetIds(); await oneLeaf.draw(leaf(0, 440, 0, .6), 2); await clue.draw(`<g transform="translate(0 176) scale(.7)">${bush(0, .8)}</g>${pot(0, 20)}${looseShoe(-236, 432, 0, 1)}${looseShoe(-168, 448, 0, 1)}`, 2.4); await empty.draw(pot(1, 20), 2.4); for (const s of shoes) await s.draw(looseShoe(0, 424), 2.4); }
    resetIds();
    // ---- they walk, in perfect step
    const walkZ = SZ + Math.min(0, t - E.freeze) * SPEED, s = (Math.min(t, E.freeze) - E.freeze) * STEP + .5, up = Math.sin(Math.PI * s), settle = 1 - cl((t - E.freeze) / .14), gusDown = t < E.unfreeze ? 1 : 1 - cl((t - E.unfreeze) / .14), foot = (k: number): [number, number] => [Math.round(Math.max(0, up) * 46 * k), Math.round(Math.max(0, -up) * 46 * k)], bob = Math.abs(up) * .035, lean = up * 3.2;
    // ---- Milo
    const vm = loud('milo', t), jolts = [E.freeze, E.unfreeze + .1, E.plant + .1, E.shoes, E.bird + .02, E.freeze2, E.hug + .2], jolt = jolts.reduce((n, a) => n + (t > a ? Math.exp(-(t - a) * 9) * Math.sin((t - a) * 34) : 0), 0), calm = t >= E.pic && t < E.sit ? .15 : 1;
    let e = face(t); e = eyes(e, dart(t, 3, (t < E.freeze ? 2 : e.pup < 9 ? 3 : 4) * calm)); e = blink(talk('milo', t, e), t, 5, [E.pic + .5], speaking('milo', t) || t < .8 || !!stop || t >= E.pic && t < E.sit);
    let i = 0; while (i + 1 < ARMS.length && t >= ARMS[i + 1][0]) i++;
    const pose = POSE[ARMS[i][1]], prev = POSE[ARMS[Math.max(0, i - 1)][1]], name = ARMS[i][1], ak = !i || name === 'plant' ? 1 : spring(t, ARMS[i][0], 1.7, 13), sway = (n: number) => noise(t * 1.3, n) * 4 * calm;
    const wag = name === 'wave' ? 40 * Math.sin((t - E.wave) * 20) : name === 'half' ? 8 * Math.sin(t * 9) : 0, lace = name === 'tie' ? 12 * Math.sin(t * 24) : 0;
    const arms = [L(prev[0], pose[0], ak), L(prev[1], pose[1], ak)].map((a, n) => [a[0], [a[1][0] + sway(n + 1), a[1][1] + sway(n + 3)], [a[2][0] + sway(n + 5) + (n ? -lace + (name === 'wave' ? wag : 0) : lace + (name === 'half' ? wag : 0)), a[2][1] + sway(n + 7) - vm * 8]]);
    const base = [[-9, 0], [E.freeze, -5], [A.milo2 - .1, 5], [A.brain3, 6], [E.unfreeze, 9], [A.milo3 - .1, 6], [E.plant, 0], [A.milo4 - .1, 5], [E.sweep, -4], [A.brain5 - .1, 5], [E.pic, 0], [E.sit + .3, -5], [A.milo5 - .1, -6], [A.brain6, 5], [E.burst, -4], [E.hug, -9], [E.wave, 6]];
    let b0 = base[0][1]; for (const [a, v] of base) if (t >= a) b0 = lerp(b0, v, Math.min(1.12, spring(t, a, 1.4, 9)));
    const tilt = b0 + noise(t * .9, 11) * 2 * calm + jolt * 4 + vm * 4 * hash(Math.floor(t * 2.2)) + (t < E.freeze ? lean : 0), hx = noise(t * .7, 12) * 4 * calm, hy = noise(t * 1.1, 13) * 3 * calm - jolt * 10 + vm * 6;
    e = {...e, tuft: (e.tuft ?? 0) + noise(t * 1.6, 14) * 6 * calm - jolt * 24} as Expr;
    // ---- Brain
    let rise = 0; for (const [a, b] of BRAIN_UP) if (t >= a && t < b + .15) rise = (a < 0 ? 1 : Math.max(0, spring(t, a, 2.1, 10))) * (1 - seg(t, b, b + .15));
    let brain: string | null = null;
    if (rise > .01) {
      let b = track(t, [[-9, 'scheming'], [Z.brain1, 'scheming'], [A.brain2 - .1, 'certain'], [A.milo2, 'offended'], [A.brain3 - .1, 'selling'], [A.milo3 - .3, 'offended'], [A.brain4 - .1, 'scheming'], [A.brain5 - .3, 'certain'], [E.freeze2, 'offended'], [A.brain6 - .1, 'certain'], [E.hug, 'offended']]);
      if (t < E.freeze) b = {...b, lid: .2, look: [17, 0]} as Expr; if (t >= A.brain5 - .1 && t < E.pic) b = {...b, look: [-8, 18]} as Expr; if (t > E.hug && t < E.tail) b = {...b, look: [-14, 0]} as Expr;
      const vb = loud('brain', t); b = blink(talk('brain', t, eyes(b, dart(t, 8, 3))), t, 9, [], speaking('brain', t) || t < 1);
      const g = noise(t * 5, 21) * 12 * (vb > .1 ? 1 : .2) - vb * 14, tieL = [[-70, 168], [-138, 230], [-20, 200], -10], openL = [[-70, 168], [-140, 220 + g * .4], [-196, 168 + g], 200], openR = [[70, 168], [140, 220 + g * .4], [196, 168 + g], -20];
      const at_ = t < E.freeze ? [tieL, [[70, 168], [150, 190], [206, 128 + g], -12, true]] : t < A.milo2 ? [openL, openR] : t < Z.brain3 ? [tieL, [[70, 168], [128, 214], [176, 146 + g], -62, true]] : t < E.plant ? [openL, openR] : t < E.pic ? [[[-70, 168], [-150, 210], [-190, 250 + g], 120, true], [[70, 168], [140, 232], [116, 296], 90]] : 'tie';
      brain = brainFront({expr: b, arms: at_, head: noise(t * 1.4, 22) * 4 + vb * 8 * hash(Math.floor(t * 2.6) + 5)} as never);
    }
    const potted = t >= E.plant && t < E.burst, grow = potted ? Math.min(1.12, spring(t, E.plant, 2.4, 11)) : 0, shuf = cl((t - E.plant - .3) / Math.max(.4, E.sweep - .05 - E.plant - .3)), hop = potted && shuf > 0 && shuf < 1 ? Math.abs(Math.sin((t - E.plant - .3) / .26 * Math.PI)) : 0, socks = t >= E.shoes && t < E.tail, crouch = t >= E.unfreeze && t < E.plant ? 78 * Math.min(1.08, spring(t, E.unfreeze, 1.6, 10)) : 0;
    const signUp = t >= E.pic ? 1 : 0, wob = noise(t * 2.2, 40) * 3 * calm + hop * 5 + jolt * 8, front = potted ? (name === 'plant' ? twig(-196 + sway(5), 84 + sway(7) - vm * 8, -12 + wob) + (rise > .05 ? '' : twig(150 + sway(6), 120 + sway(8) - vm * 8, 12 - wob)) : '') + pot(signUp, lerp(-330, -14, grow)) : '';
    const hairLeaf = t < E.plant || t >= E.burst ? leaf(-62, -140, -38 + noise(t * 2, 41) * 6, .5, 1) : leaf(-62, -140, -38, .5, 1);
    await milo.draw(miloFront({expr: e, arms, brain, rise, head: [hx, hy, tilt], back: potted ? bush(wob, Math.max(.1, grow)) : '', front, on: hairLeaf, socks, crouch: Math.round(crouch), step: t < E.plant ? foot(settle) : potted && shuf < 1 ? [Math.round(hop * 14), Math.round((1 - hop) * 10 * (shuf > 0 ? 1 : 0))] : [0, 0]} as never), res);
    const jump = t >= E.burst && t < E.burst + .3 ? .5 * Math.sin(Math.PI * (t - E.burst) / .3) : 0, br = noise(t * .8, 16);
    milo.pos = [t < E.plant ? MX : t < E.burst ? lerp(MX, PX, shuf) : lerp(PX, PX + .05, cl((t - E.burst) / .3)), t < E.freeze ? bob : hop * .04 + jump, walkZ + (t >= E.burst ? .1 : 0)]; milo.pivot.position.set(...milo.pos); milo.mesh.rotation.z = t < E.freeze ? -lean * .006 : hop * .05 * (Math.floor((t - E.plant - .3) / .26) % 2 ? 1 : -1); milo.mesh.scale.set(1 - br * .004 * calm - jolt * .02, 1 + br * .007 * calm + jolt * .04, 1);
    // ---- Gus, the kindest man alive
    const vg = loud('gus', tw), sat = tw >= E.sit && tw < E.burst + .06, hugged = t >= E.hug, sd = sat ? Math.exp(-Math.max(0, tw - E.sit - .5) * 9) : 0, squeeze = hugged ? Math.exp(-(t - E.hug) * 6) * Math.cos((t - E.hug) * 20) : 0;
    let g: Expr = tw <= E.freeze ? X({...EXPR.fake, sweat: 0, look: [0, 0], tuft: 0}) : tw < E.plant ? X({...EXPR.sweet, look: [-14, 8]}) : tw < E.sit ? X({...EXPR.confused, look: [tw < E.plant + .5 ? -14 : 14 * Math.sin((tw - E.plant) * 3.4), -2]}) : sat ? X({...EXPR.sweet, look: [tw > A.gus2 - .2 ? 13 : 0, tw > A.gus2 - .2 ? 2 : 12], lid: .3, mouth: 'sad', shine: 1}) : t < E.hug ? X({...EXPR.panic, pup: 12, look: [14, 0], mouth: 'o', sweat: 0}) : X({...EXPR.victory, mouth: 'open'});
    if (t >= E.wave) g = X({...EXPR.winning, look: [10, 0]});
    g = blink(talk('gus', tw, g), w, 31, [], speaking('gus', tw) || t < .8 || hugged);
    const n2 = (k: number) => noise(w * 1.2, k) * 4, gw = 8 * Math.sin(Math.min(t, E.freeze) * 9), garms = tw <= E.freeze ? [L0, [[98, 172], [196, 176], [206, 62 - gw]]] : tw < E.plant ? [[[-98, 172], [-150, 236], [-40, 290 + n2(50)]], [[98, 172], [150, 236], [40, 294 + n2(51)]]] : tw < E.sit ? [L0, [[98, 180], [170, 200], [120, 90 + n2(52)]]] : sat ? [[[-98, 172], [-140, 240], [-40, 300]], [[98, 172], [140, 240], [40, 304]]] : t < E.hug ? [[[-98, 172], [-200, 190], [-220, 80]], [[98, 172], [200, 190], [220, 80]]] : t < E.wave ? [[[-98, 172], [-20, 290], [176, 258]], [[98, 172], [180, 226], [236, 196]]] : [[[-98, 172], [-204, 130], [-212 + 38 * Math.sin((t - E.wave) * 20), -10]], R0];
    gus.pivot.visible = !(t >= E.sweep && t < E.sit) && near >= 1.7;
    if (gus.pivot.visible) await gus.draw(extra('bigguy', {expr: g, head: [n2(53) * .8 + (sat ? 6 : 0), vg * 6 + sd * 10 + (sat ? 8 : 0), (tw <= E.freeze ? -Math.sin(Math.PI * ((Math.min(tw, E.freeze) - E.freeze) * STEP + .5)) * 3 : sat ? 7 : hugged ? 7 + squeeze * 5 : tw < E.plant ? -6 : 0) + n2(54) * .5 + vg * 4 * hash(Math.floor(tw * 2.2))], arms: garms, step: foot(gusDown)} as never), near < 2.7 ? 2.8 : 2.4);
    gus.pos = sat ? [BX - .13, .17, SZ - .12] : t >= E.burst ? [lerp(BX - .13, hugged && t < E.wave ? PX - .62 : PX - .78, cl((t - E.burst - .06) / .3)), 0, SZ + (hugged && t < E.wave ? .34 : 0)] : [GX, t < E.freeze ? bob : .035 * gusDown, walkZ]; gus.pivot.position.set(...gus.pos); gus.mesh.rotation.z = t < E.freeze ? -lean * .006 : hugged ? -.05 * squeeze : 0; gus.mesh.scale.set(1, 1 - sd * .05, 1);
    // ---- Denise cleans the street. She has seen worse
    denise.pivot.visible = t >= E.sweep && t < E.pic;
    if (denise.pivot.visible) { const vd = loud('denise', t), sw = Math.sin((t - E.sweep) / .34 * Math.PI), bx = 160 + 24 * sw, d = blink(talk('denise', t, X({...EXPR.stare, lid: .44, look: [13, t < A.denise1 ? 14 : 2]})), t, 31, [Z.denise1 + .1], speaking('denise', t));
      await denise.draw(extra('denise', {expr: d, under: vest(), on: courierCap(), arms: [[[-98, 172], [-120, 262], [bx - 66, 266]], [[98, 172], [160, 200], [bx - 96, 190]]], head: [noise(t * .6, 32) * 4, vd * 5, 4 + noise(t * .7, 34) * 2.5 + vd * 4], over: broom(bx, 376, -22 + sw * 4)} as never), 2.6); denise.pos = [PX - .82 - .7 * (1 - cl((t - E.sweep) / .22)) - 2.4 * cl((t - E.shoes) / .5) ** 2, 0, SZ + .14]; denise.pivot.position.set(...denise.pos); }
    // ---- shoes, bird, pots, leaves
    shoes.forEach((o, n) => { const u = t - E.shoes - .02 - .1 * n, k = cl(u / (.48 + .03 * n)); o.pivot.visible = u >= 0 && t < E.tail; o.pos = [PX + (n ? .14 : -.14) + (n ? .54 : .62) * k, k * (1 - k) * 1.6, SZ + .3 + .1 * n]; o.pivot.position.set(...o.pos); o.mesh.rotation.z = (n ? -1 : 1) * (1 - k) * 7; });
    const bu = cl((tw - E.bird + .34) / .34), away = t >= E.burst ? cl((t - E.burst) / .5) : 0; birdy.pivot.visible = tw >= E.bird - .34 && away < 1; if (birdy.pivot.visible) { const peck = tw > E.bird + .15 && tw < E.bird + .45 ? Math.max(0, Math.sin((tw - E.bird) * 46)) : 0; await birdy.draw(bird(0, 400, bu < 1 || away > 0 ? .5 + .5 * Math.sin(t * 50) : 0, -1), 3); birdy.pos = [PX + .03 + 1.0 * (1 - bu) ** 1.4 + 1.6 * away, 1.485 + .7 * (1 - bu) + 1.2 * away + .015 * peck, SZ + .03]; birdy.pivot.position.set(...birdy.pos); birdy.mesh.rotation.z = -.12 * peck; }
    clue.pivot.visible = t < E.plant; empty.pivot.visible = t >= E.burst; const tip = cl((t - E.burst) / .35); empty.pos = [PX + .02 + .74 * tip, .5 * tip * (1 - tip), SZ + .3]; empty.pivot.position.set(...empty.pos); empty.mesh.rotation.z = -.16 * Math.sin(tip * Math.PI);
    leaves.forEach((m, n) => { const big = n >= 8, a = big ? E.burst : E.plant, u = t - a; m.visible = u >= 0 && u < 1.7 && t < E.tail; if (!m.visible) return; const ang = hash(n * 7.3) * 1.5, v = (1.1 + .9 * Math.abs(hash(n * 3.9))) * (big ? 1.25 : .8), y = .9 + Math.cos(ang) * v * 1.9 * u - 2.6 * u * u; m.position.set((big ? PX : MX) + Math.sin(ang) * v * u, Math.max(.02, y), SZ - .3 + .15 * hash(n * 5.1)); m.rotation.z = hash(n) * 4 + (y > .02 ? u : .5) * 6 * hash(n * 2.3); m.scale.setScalar(big ? .8 : .55); });
    // ---- the freeze: the world goes cold and dim, Milo and Brain stay lit
    const night = new THREE.Color('#fff6e6').lerp(new THREE.Color('#5d6fae'), cold01); for (const [n, o] of street.clouds.entries()) { o.m.color.copy(night); o.g.position.x = o.x + .25 * noise(w * .12, 97 + n); }
    hemi.intensity = lerp(1.7, .95, cold01); sun.intensity = lerp(2.1, .8, cold01); hemi.color.set('#fff4e0').lerp(new THREE.Color('#7f96e0'), cold01); (scene.background as THREE.Color).copy(bg).lerp(cold, cold01); (scene.fog as THREE.Fog).color.copy(scene.background as THREE.Color);
    const dim = new THREE.Color('#ffffff').lerp(new THREE.Color('#6474ad'), cold01); for (const o of [gus, denise, clue, birdy, ...shoes, oneLeaf]) o.mat.color.copy(dim);
    // ---- camera, held by a human
    const shake = [E.freeze, E.plant + .1, E.freeze2, E.hug + .1].reduce((n, a) => n + (t >= a ? Math.exp(-(t - a) * 10) * .02 : 0), 0), hand = .006 * q.d;
    cam.position.set(q.p[0] + Math.sin(q.yaw) * q.d + noise(t * 1.2, 91) * hand + shake * Math.sin(t * 90), q.p[1] + q.up + noise(t * 1.4, 92) * hand + shake * Math.cos(t * 80), q.p[2] + Math.cos(q.yaw) * q.d); cam.lookAt(q.p[0] + noise(t * .9, 93) * hand, q.p[1] + noise(t, 94) * hand, q.p[2]);
    cam.rotation.z += noise(t * .6, 95) * .006; view.lens?.(cam);
    for (const o of cast) o.pivot.rotation.y = Math.atan2(cam.position.x - o.pos[0], cam.position.z - o.pos[2]) * .8;
    renderer.render(scene, cam);
  };
}
