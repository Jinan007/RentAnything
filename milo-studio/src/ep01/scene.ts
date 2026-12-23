// Episode 1: "Your card has been declined". Everything is a pure function of time, so every render is identical.
import * as THREE from 'three';
import {buildStore, INK} from './store';
import {miloFront, brainFront, extra, blend, EXPR, resetIds, libraryCard, candle} from '../characters/draw.js';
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

type Expr = (typeof EXPR)[keyof typeof EXPR] & {mouth: string; blink?: number; tuft?: number};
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
const MILO = c(.32, 1.0, 0, 2.45), BRAIN = c(.84, 1.04, 0, 1.3, -.1, 0), DENISE = c(-1.12, 1.2, 0, 2.5, .12, .06);
const CAMS: [number, number, Cam][] = [
  [0, 0, c(.26, .95, 0, 2.25, 0, .02)], // his face AND the bad news, from the very first frame
  [A.denise1 + .3, A.denise1 + .3, DENISE],
  [A.milo1 - .32, A.milo1 - .02, MILO],
  [E.queue - .1, E.queue + .26, c(.3, 1.02, -.6, 5.5, 0, .55)],
  [E.freeze + .06, E.freeze + .42, c(.62, 1.02, 0, 2.45, -.06, .06)],
  [A.brain1 - .04, A.brain1 - .04, c(.76, 1.03, 0, 1.75, -.1, .02)],
  [A.brain2 - .04, A.brain2 - .04, BRAIN],
  [A.milo3 - .05, A.milo3 - .05, c(.32, .98, 0, 2.15, .04, .02)],
  [A.brain3 - .04, A.brain3 - .04, BRAIN],
  [E.unfreeze, E.unfreeze, c(.36, 1.02, 0, 2.3, 0, .04)],
  [A.grandma1 - .16, A.grandma1 + .16, c(.72, .92, -1, 2.55, .1, .06)],
  [Z.grandma1 + .02, Z.grandma1 + .26, c(.32, .98, 0, 1.9, 0, .02)],
  [A.milo5 - .2, A.milo5 + .06, c(.12, .98, 0, 2.7, -.05, .05)],
  [A.denise2 - .06, A.denise2 - .06, c(-.25, .97, 0, 1.15, -.05, 0)],
  [A.denise2 + .62, A.denise2 + .62, c(-.62, 1.08, 0, 3.0, 0, .05)],
  [A.brain4 - .02, A.brain4 - .02, BRAIN],
  [A.denise3 - .06, A.denise3 - .06, DENISE],
  [E.belt - .04, E.belt + .22, c(.3, .76, .98, 1.55, 0, .3)],
  [E.belt + .22, E.belt + .66, c(1.62, .8, .98, 1.15, 0, .16)],
  [E.eggs - .1, E.eggs - .1, c(.7, .92, .5, 2.75, 0, .42)],
  [E.reach - .02, E.reach + .3, c(.74, .95, .4, 2.75, -.04, .12)],
  [E.freeze2 + .16, E.freeze2 + .16, c(.8, 1.04, 0, 1.45, -.1, 0)],
  [E.ding - .02, E.ding - .02, c(-.42, .84, 1.02, .86, .1, .22)],
  [A.brain6 - .16, A.brain6 - .16, c(.43, .98, 0, 2.95, -.02, .06)],
  [A.denise5 - .04, A.denise5 - .04, DENISE],
  [A.milo6 - .06, A.milo6 - .06, c(.32, .96, 0, 2.5, 0, .04)],
];
function camera(t: number): Cam {
  let q = CAMS[0][2];
  for (let i = 1; i < CAMS.length; i++) { const [a, b, n] = CAMS[i]; if (t < a) break; const k = a === b ? 1 : seg(t, a, b); q = {p: [0, 1, 2].map((j) => lerp(q.p[j], n.p[j], k)) as Cam['p'], d: lerp(q.d, n.d, k), yaw: lerp(q.yaw, n.yaw, k), up: lerp(q.up, n.up, k)}; }
  let i = CAMS.length - 1; while (i && t < CAMS[i][1]) i--; // never still: creep in while holding
  const nx = CAMS[i + 1], rel = nx && nx[0] < nx[1] ? 1 - seg(t, nx[0], nx[1]) : 1;
  return {...q, d: q.d * (1 - .07 * cl((t - CAMS[i][1]) / 1.6) * rel)};
}

export function createScene(canvas: HTMLCanvasElement, view: View = {w: W, h: H}) { // view = another frame shape and framing (the trailer)
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true}); renderer.setPixelRatio(1); renderer.setSize(view.w, view.h, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), bg = new THREE.Color('#f6cfa8'), cold = new THREE.Color('#26304f'); scene.background = bg.clone(); scene.fog = new THREE.Fog('#f6cfa8', 7, 16);
  const hemi = new THREE.HemisphereLight('#fff4e0', '#e9b79a', 1.7), sun = new THREE.DirectionalLight('#ffe9c4', 2.1); sun.position.set(3, 6, 5); sun.target.position.set(0, 0, -2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, {left: -5, right: 5, top: 5, bottom: -5, near: .5, far: 18}); scene.add(hemi, sun, sun.target);
  const store = buildStore(); scene.add(store.root);
  const U = .0024, milo = new CutOut(U, [.32, 0, 0]), denise = new CutOut(.00255, [-1.12, 0, .05]);
  const queue = ([['grandma', .0022, .34, -1.0, 1], ['bigguy', .0029, .3, -1.9, -1], ['office', .003, .34, -2.8, 1], ['teen', .0033, .3, -3.7, -1]] as const).map(([who, u, x, z, dir], i) => ({who, dir, at: 4.3 + i * .25, c: new CutOut(u, [x, 0, z])}));
  scene.add(milo.pivot, denise.pivot, ...queue.map((q) => q.c.pivot));
  const cam = new THREE.PerspectiveCamera(40, view.w / view.h, .05, 40);

  const L = (a: number[][], b: number[][], k: number) => a.map((p, i) => p.map((v, j) => Math.round(lerp(v, b[i][j], k) * 10) / 10));
  const POSE: Record<string, [number[][], number[][]]> = {
    hang: [[[-98, 172], [-150, 232], [-136, 300]], [[98, 172], [150, 232], [136, 300]]], shrug: [[[-98, 172], [-190, 250], [-206, 178]], [[98, 172], [172, 268], [232, 238]]],
    think: [[[-98, 172], [-150, 232], [-136, 300]], [[98, 172], [176, 262], [66, 176]]], card: [[[-98, 172], [-214, 256], [-240, 140]], [[98, 172], [150, 232], [136, 300]]],
    reach: [[[-98, 172], [-150, 232], [-136, 300]], [[98, 172], [196, 168], [256, 92]]], hug: [[[-98, 172], [-214, 262], [-112, 214]], [[98, 172], [110, 262], [-30, 246]]],
  };
  const ARMS: [number, string][] = [[0, 'hang'], [A.milo2 - .1, 'shrug'], [Z.milo2 + .1, 'hang'], [A.milo3 - .02, 'shrug'], [Z.milo3, 'hang'], [E.unfreeze - .06, 'think'], [A.grandma1 + .3, 'hang'], [A.milo5 - .18, 'card'], [A.denise3 - .1, 'hang'], [E.reach + .06, 'reach'], [E.freeze2 + .1, 'hang'], [E.ding, 'hug']];
  const FACES: [number, string][] = [[-9, 'fake'], [0, 'panic'], [A.milo1, 'fake'], [A.milo2, 'lying'], [Z.milo2 + .06, 'fake'], [E.queue + .5, 'panic'], [A.milo3 - .1, 'lying'], [E.unfreeze - .04, 'confused'], [A.grandma1 + .2, 'fake'], [Z.grandma1 - .1, 'dying'], [A.milo5 - .16, 'proud'], [Z.denise2 - .1, 'fake'], [Z.denise2 + .25, 'dying'], [E.eggs, 'tired'], [E.reach, 'tempted'], [E.ding, 'winning'], [A.denise6 + .4, 'panic']];
  const BRAIN_UP: [number, number][] = [[E.freeze + .28, E.unfreeze - .02], [A.brain4 - .12, Z.brain4 + .1], [E.freeze2 + .08, 99]];

  const home = store.reader.position.clone();
  return async (f: number) => {
    // The last half second is the moment BEFORE frame 0: time runs up to zero, so the end joins the start exactly.
    const t = f / FPS >= E.tail ? f / FPS - timing.duration : f / FPS, stop = STOPS.find(([a, b]) => t >= a && t < b), tw = stop ? stop[0] : t; // tw = time as the frozen world sees it
    const w = tw - STOPS.reduce((n, [a, b]) => n + Math.max(0, Math.min(tw, b) - a), 0);           // w = the world's own clock, no jump after a freeze
    const cold01 = STOPS.reduce((k, [a, b]) => Math.max(k, seg(t, a, a + .18) * (1 - seg(t, b, b + .12))), 0);
    resetIds();
    // ---- Milo
    const vm = loud('milo', t), jolts = [0, A.denise6 + .4, A.milo1 - .24, E.queue + .5, E.freeze2 - .02], jolt = jolts.reduce((n, a) => n + (t > a ? Math.exp(-(t - a) * 9) * Math.sin((t - a) * 34) : 0), 0);
    let e = track(t, FACES);
    e = eyes(e, dart(t, 3, e.pup < 8 ? 9 : 5));
    if (t > A.milo1 && t < E.queue && Math.floor(t * 14) % 6 === 0) e = {...e, lid: e.lid + .2}; // eye twitch
    if (t > A.brain1 - .1 && t < A.milo3 - .1) e = {...e, look: [15, 1]};
    if (t > E.eggs && t < E.reach) e = {...e, look: [6 + 8 * cl((t - E.eggs) / .8), 14]};
    e = blink(talk('milo', t, e), t, 5, [Z.grandma1 + .24], speaking('milo', t) || (t > -.6 && t < .8) || (t > A.denise6 && t < E.tail) || (t > E.queue + .4 && t < E.freeze + .5));
    let i = 0; while (i + 1 < ARMS.length && t >= ARMS[i + 1][0]) i++;
    const pose = POSE[ARMS[i][1]], prev = POSE[ARMS[Math.max(0, i - 1)][1]], ak = i ? spring(t, ARMS[i][0], 1.7, 13) : 1, sway = (n: number) => noise(t * 1.3, n) * 5;
    let arms = [L(prev[0], pose[0], ak), L(prev[1], pose[1], ak)];
    arms = arms.map((a, n) => [a[0], [a[1][0] + sway(n + 1), a[1][1] + sway(n + 3)], [a[2][0] + sway(n + 5) * 1.3 + (ARMS[i][1] === 'reach' ? 3 * Math.sin(t * 46) : 0), a[2][1] + sway(n + 7) * 1.3 - vm * 9]]);
    const base = [[0, -2], [A.milo2 - .1, 7], [E.queue, 0], [E.freeze + .3, 5], [A.milo3 - .1, -6], [E.unfreeze - .04, 11], [A.grandma1 + .2, -3], [Z.grandma1 - .05, -9], [A.milo5 - .16, 6], [Z.denise2, -4], [E.eggs, 3], [E.reach, 8], [E.ding, -5], [A.milo6 - .1, 4]];
    let b0 = base[0][1]; for (const [a, v] of base) if (t >= a) b0 = lerp(b0, v, Math.min(1.12, spring(t, a, 1.4, 9)));
    const tilt = b0 + noise(t * .9, 11) * 2.4 + jolt * 7 + vm * 4 * hash(Math.floor(t * 2.2)), hx = noise(t * .7, 12) * 5, hy = noise(t * 1.1, 13) * 3 - jolt * 16 + vm * 6;
    e = {...e, tuft: (e.tuft ?? 0) + noise(t * 1.6, 14) * 7 - jolt * 26} as Expr;
    const holdCard = t > A.milo5 - .12 && t < A.denise3 - .04, hug = t >= E.ding;
    // ---- Brain
    let rise = 0; for (const [a, b] of BRAIN_UP) if (t >= a && t < b + .15) rise = spring(t, a, 2.1, 10) * (1 - seg(t, b, b + .15));
    let brain: string | null = null;
    if (rise > .01) {
      let b = track(t, [[0, 'certain'], [A.brain1 - .04, 'selling'], [A.brain2 - .04, 'certain'], [A.brain3 - .04, 'whisper'], [A.brain3 + .4, 'scheming'], [A.brain4 - .1, 'offended'], [E.freeze2, 'scheming'], [A.brain5, 'whisper'], [E.ding, 'selling'], [A.brain6 + .1, 'victory'], [A.denise6 + .4, 'offended']]);
      const vb = loud('brain', t); b = blink(talk('brain', t, eyes(b, dart(t, 8, 4))), t, 9, [], speaking('brain', t));
      const wag = noise(t * 5, 21) * 12 * (vb > .1 ? 1 : .2) - vb * 14, open: number[][] = [[-70, 168], [-140, 220 + wag * .4], [-196, 168 + wag]], openR = [[70, 168], [140, 220 + wag * .4], [196, 168 + wag]];
      const point = [[[-70, 168], [-138, 236], [-92, 280], 40], [[70, 168], [128, 214], [176, 146 + wag], -62, true]], both = [[...open, 200], [...openR, -20]];
      brain = brainFront({expr: b, arms: (t > A.brain1 - .1 && t < A.milo3) || (t > A.brain5 - .1 && t < E.ding) ? point : (t > A.brain3 && t < E.unfreeze) || (t > A.brain4 - .1 && t < E.freeze2) || t > A.brain6 - .05 ? both : 'tie', head: noise(t * 1.4, 22) * 4 + vb * 8 * hash(Math.floor(t * 2.6) + 5)} as never);
    }
    const near = camera(t).d;
    await milo.draw(miloFront({expr: e, arms, brain, rise, head: [hx, hy, tilt], over: hug ? candle(-122 + hx * .6, 122 + hy * .6) : '', front: holdCard ? libraryCard(arms[0][2][0] + 4, arms[0][2][1] - 66, -8 + sway(9) * .5) : ''} as never), near < 1.6 ? 4 : near < 2.6 ? 3 : near < 3.5 ? 2.4 : 1.6);
    const br = noise(t * .8, 16); milo.mesh.scale.set(1 - br * .004, 1 + br * .007 + jolt * .05, 1);
    // ---- Denise: does not care
    const vd = loud('denise', tw), dn = [DENISE.p[0]];
    let d = track(tw, [[0, 'stare']]); d = blink(talk('denise', tw, {...d, lid: .4, look: [Math.abs(tw - A.denise1 - .4) < .5 ? 0 : 14, 3]}), w, 31, [], speaking('denise', tw));
    if (tw > Z.denise2 && tw < Z.denise2 + .7) d = {...d, lid: .55};
    await denise.draw(extra('denise', {expr: d, head: [noise(w * .6, 32) * 4 + dn[0] * 0, noise(w * .8, 33) * 2 + vd * 5, -2 + noise(w * .7, 34) * 2.5 + vd * 5 * hash(Math.floor(tw * 2))]} as never), Math.abs(camera(t).p[0] + 1.12) < .7 ? 2.4 : 1.2);
    // ---- the queue, leaning out one by one. Gone during Brain's close-ups, so nothing clutters behind him.
    const brainShot = [[A.brain1 - .04, A.milo3 - .05], [A.brain3 - .04, E.unfreeze], [A.brain4 - .02, A.denise3 - .06], [E.freeze2 + .16, E.ding - .02]].some(([a, b]) => t >= a && t < b);
    const wq = Math.floor(w * 15) / 15; // background people move on twos, like hand-drawn animation
    for (const [n, q] of queue.entries()) {
      const vis = t >= A.milo1 - .3 && !brainShot; q.c.pivot.visible = vis; if (!vis) continue; // nobody peeks into the opening shot
      const k = spring(tw, E.queue + .14 + n * .14, 1.9, 9), gran = n === 0;
      let x = track(tw, gran ? [[0, 'stare'], [E.unfreeze + .1, 'sweet']] : [[0, 'stare']]);
      if (!gran || tw < E.unfreeze) x = {...x, brow: [-4, gran ? 14 : -6, n % 2 ? 14 : 0]};
      const roll = tw > E.queue + .55 && tw < E.freeze + .01 && n !== 0; x = eyes({...x, look: roll ? [-q.dir * 5, -13] : [-q.dir * 12, 2]}, /* eye roll with the sigh */ dart(wq, 50 + n, 3)); x = blink(gran ? talk('grandma', tw, x) : x, wq, 60 + n, [], gran && speaking('grandma', tw));
      const vg = gran ? loud('grandma', tw) : 0;
      await q.c.draw(extra(q.who, {expr: x, head: [0, vg * 4, q.dir * 10 * k + noise(wq * .7, 70 + n) * 3 + vg * 5 * hash(Math.floor(tw * 2.2))]} as never), gran && t > E.unfreeze && t < A.milo5 ? 2.6 : 1.5);
      q.c.mesh.rotation.z = -q.dir * (.27 + noise(w * .5, 80 + n) * .02) * k; q.c.mesh.position.x = q.dir * [.3, .26, .92, 1.16][n] * k; q.c.mesh.position.y = -.75 * (1 - k) + [0, -.08, 0, 0][n] * k; // ducked out of sight until the lean
    }
    // ---- props
    store.screen(t < 0 ? 'bag' : t >= E.ding ? 'yes' : Math.floor(w * 5) % 2 === 0 ? 'on' : 'off'); const intro = t < A.denise1 + .3; store.reader.position.set((intro ? .25 : home.x) + (t >= 0 && t < .3 ? .01 * Math.sin(t * 150) : 0), intro ? .66 : home.y, intro ? 1.2 : home.z); // held up in front of him for the opening shot
    store.stalk.visible = !intro; if (t >= A.denise2 - .06 && t < A.denise2 + .62) store.reader.visible = store.stalk.visible = false; else store.reader.visible = true; // it would block the library card
    const fall = cl((w - E.queue - .55) / .9); store.apple.position.set(1.3 - fall * .28, fall ? .665 + .28 * Math.sin(fall * Math.PI) - fall * .75 : .665, 1.2 + fall * .18); store.apple.rotation.z = fall * 5; store.apple.visible = fall < 1;
    const x0 = {eggs: .1, bread: .86, milk: 1.24}; // put back: each one flies off to Denise's side
    for (const k of ['eggs', 'bread', 'milk'] as const) { const g = store[k], u = cl((t - E[k]) / .3); g.position.x = x0[k] - (2.2 + x0[k]) * u; g.position.y = .6 + Math.sin(u * Math.PI) * .5; g.rotation.z = u * 3; g.visible = u < 1; }
    const slide = seg(t, E.milk + .2, E.reach + .3), cx = lerp(1.62, 1.0, slide), shine = seg(t, E.belt + .4, E.belt + .7) * (1 - seg(t, E.eggs - .12, E.eggs - .1)) + .45 * seg(t, E.reach + .1, E.reach + .4) * (t < E.freeze2 ? 1 : 0);
    store.candle.position.x = cx; store.candle.visible = !hug; store.candle.scale.setScalar(1 + .04 * shine * Math.sin(t * 7)); store.rays.position.set(cx, .8, .78); store.rays.rotation.z = t * .5; store.rays.visible = !hug && shine > .01; (store.rays.material as THREE.MeshBasicMaterial).opacity = cl(shine); store.glow.position.set(cx, 1, 1.3); store.glow.intensity = hug ? 0 : cl(shine) * .45;
    // ---- the freeze: the world goes cold and dim, Milo and Brain stay lit
    hemi.intensity = lerp(1.7, .95, cold01); sun.intensity = lerp(2.1, .8, cold01); hemi.color.set('#fff4e0').lerp(new THREE.Color('#7f96e0'), cold01); (scene.background as THREE.Color).copy(bg).lerp(cold, cold01); (scene.fog as THREE.Fog).color.copy(scene.background as THREE.Color);
    const dim = new THREE.Color('#ffffff').lerp(new THREE.Color('#6474ad'), cold01); for (const o of [denise, ...queue.map((q) => q.c)]) o.mat.color.copy(dim);
    // ---- camera, held by a human
    const q = camera(t), shake = STOPS.reduce((n, [a]) => n + (t >= a ? Math.exp(-(t - a) * 10) * .02 : 0), 0), hand = .006 * q.d;
    cam.position.set(q.p[0] + Math.sin(q.yaw) * q.d + noise(t * 1.2, 91) * hand + shake * Math.sin(t * 90), q.p[1] + q.up + noise(t * 1.4, 92) * hand + shake * Math.cos(t * 80), q.p[2] + Math.cos(q.yaw) * q.d); cam.lookAt(q.p[0] + noise(t * .9, 93) * hand, q.p[1] + noise(t, 94) * hand, q.p[2]);
    cam.rotation.z += noise(t * .6, 95) * .006; view.lens?.(cam);
    for (const o of [milo, denise, ...queue.map((k) => k.c)]) o.pivot.rotation.y = Math.atan2(cam.position.x - o.pos[0], cam.position.z - o.pos[2]) * .8;
    renderer.render(scene, cam);
  };
}
