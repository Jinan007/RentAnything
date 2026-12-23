// Episode 2: "Just say hi back". Everything is a pure function of time, so every render is identical.
import * as THREE from 'three';
import {INK} from '../ep01/store';
import {buildStreet, BUS_FACE} from './street';
import {miloFront, brainFront, extra, blend, EXPR, resetIds} from '../characters/draw.js';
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

// ---- camera: [move starts, move lands (same time = cut), look-at, distance, yaw, height above the target]. bus = rides along with the bus
type Cam = {p: [number, number, number]; d: number; yaw: number; up: number; bus?: number};
const c = (x: number, y: number, z: number, d: number, yaw = 0, up = .05, bus = 0): Cam => ({p: [x, y, z], d, yaw, up, bus});
const cut = (t: number, q: Cam): [number, number, Cam] => [t, t, q];
const MX = .3, BRAIN = c(.8, 1.04, 0, 1.4, -.1, 0), HUG = c(1.72, 1.08, -.25, 3.3, 0, .05);
const CAMS: [number, number, Cam][] = [
  [0, 0, c(.06, 1.04, 0, 3.3, 0, .1)], // his face AND the person waving, from the very first frame
  [A.milo1 - .12, A.milo1 + .2, c(.27, 1.0, 0, 2.3, 0, .04)],
  cut(A.brain1 - .04, c(.72, 1.03, 0, 1.85, -.1, .02)), cut(A.brain2 - .04, BRAIN),
  cut(E.unfreeze, c(.12, 1.12, 0, 3.0, 0, .05)),
  [E.run + .02, E.run + .4, c(.14, 1.08, 0, 3.7, 0, .12)],
  cut(A.her2 - .06, HUG),
  cut(E.crow - .16, c(.14, 1.14, 0, 2.9, 0, .04)),
  cut(A.grandma1 - .1, c(-1.4, 1.24, -.45, 2.35, .06, .05)),
  cut(E.freeze2, c(.12, 1.12, 0, 2.7, 0, .04)),
  cut(A.brain3 - .04, c(.76, 1.04, 0, 1.7, -.1, .02)), cut(A.brain4 - .04, c(.82, 1.05, 0, 1.25, -.1, 0)),
  cut(E.unfreeze2, c(.08, 1.42, 0, 5.7, 0, .05)),
  cut(A.brain6 - .04, c(.22, 1.12, 0, 3.3, 0, .05)),
  cut(A.brain7 - .04, BRAIN),
  cut(E.point, c(.14, 1.22, 0, 3.1, 0, -.12)),
  cut(E.point + .5, HUG),
  cut(E.bus - .06, c(.2, 1.5, 0, 5.6, 0, .1)),
  [E.sign + .06, E.sign + .4, c(.32, 1.86, 0, 4.9, 0, .05)],
  cut(A.denise1 - .06, c(1.58, 1.56, -2.2, 2.5, .05, .02)),
  cut(A.milo4 - .14, c(.2, 1.04, 0, 2.5, 0, .03)),
  cut(E.board, c(-.93, 1.6, -2.15, 2.75, 0, .02, 1)),
  cut(A.brain8 - .04, c(-.66, 1.62, -2.15, 1.75, -.06, .02, 1)),
  cut(E.away, c(.5, 1.5, -1, 6.4, 0, .1)),
  cut(A.denise2 - .3, c(1.3, 1.55, -2.1, 3.0, .04, .02)),
  cut(E.out, c(.3, 1.0, 0, 2.7, 0, .05)),
  cut(A.brain9 - .06, c(.52, 1.02, 0, 2.2, -.04, .04)), cut(A.brain10 - .04, BRAIN),
];
const busX = (t: number) => t < E.bus ? -14 : t < E.stop ? -14 * (1 - cl((t - E.bus) / (E.stop - E.bus))) ** 2.2 : t < E.drive ? 0 : t < E.away ? 1.1 * (t - E.drive) ** 2 : t < E.back ? 1.1 * (E.away - E.drive) ** 2 + 26 * (t - E.away) ** 1.6
  : t < E.stop2 ? -14 * (1 - cl((t - E.back) / (E.stop2 - E.back))) ** 2.2 : t < E.leave ? 0 : 7 * (t - E.leave) ** 1.9;
function camera(t: number): Cam {
  let q = CAMS[0][2];
  for (let i = 1; i < CAMS.length; i++) { const [a, b, n] = CAMS[i]; if (t < a) break; const k = a === b ? 1 : seg(t, a, b); q = {p: [0, 1, 2].map((j) => lerp(q.p[j], n.p[j], k)) as Cam['p'], d: lerp(q.d, n.d, k), yaw: lerp(q.yaw, n.yaw, k), up: lerp(q.up, n.up, k), bus: n.bus}; }
  let i = CAMS.length - 1; while (i && t < CAMS[i][1]) i--; // never still: creep in while holding
  const nx = CAMS[i + 1], rel = nx && nx[0] < nx[1] ? 1 - seg(t, nx[0], nx[1]) : 1;
  return {...q, p: [q.p[0] + (q.bus ? busX(t) : 0), q.p[1], q.p[2]], d: q.d * (1 - .07 * cl((t - CAMS[i][1]) / 1.6) * rel)};
}

export function createScene(canvas: HTMLCanvasElement, view: View = {w: W, h: H}) { // view = another frame shape and framing (the trailer)
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true}); renderer.setPixelRatio(1); renderer.setSize(view.w, view.h, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), bg = new THREE.Color('#bfe3e0'), cold = new THREE.Color('#26304f'); scene.background = bg.clone(); scene.fog = new THREE.Fog('#bfe3e0', 11, 30);
  const hemi = new THREE.HemisphereLight('#fff4e0', '#e9b79a', 1.7), sun = new THREE.DirectionalLight('#ffe9c4', 2.1); sun.position.set(3, 7, 6); sun.target.position.set(0, 0, -3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, {left: -7, right: 7, top: 7, bottom: -7, near: .5, far: 24}); scene.add(hemi, sun, sun.target);
  const street = buildStreet(); scene.add(street.root);
  const U = .0024, milo = new CutOut(U, [MX, 0, 0]), denise = new CutOut(.00255, [1.6, .47, BUS_FACE - .45]), grandma = new CutOut(.0022, [-1.42, .2, -.47], .01), her = new CutOut(.0024, [-.92, 0, -4.9]), him = new CutOut(.0029, [2.02, 0, -.32]);
  denise.pivot.scale.setScalar(.85); const cast = [milo, denise, grandma, her, him]; scene.add(...cast.map((q) => q.pivot));
  const cam = new THREE.PerspectiveCamera(40, view.w / view.h, .05, 60);

  const L = (a: number[][], b: number[][], k: number) => a.map((p, i) => p.map((v, j) => Math.round(lerp(v, b[i][j], k) * 10) / 10));
  const R0 = [[98, 172], [150, 232], [136, 300]], L0 = [[-98, 172], [-150, 232], [-136, 300]], UP = [[-98, 172], [-222, 128], [-226, -40]];
  const POSE: Record<string, [number[][], number[][]]> = {
    hang: [L0, R0], wave: [UP, R0], stuck: [UP, R0], stretch: [[[-98, 172], [-226, 70], [-196, -120]], [[98, 172], [186, 236], [246, 262]]], bigger: [[[-98, 172], [-250, 60], [-170, -236]], [[98, 172], [186, 214], [250, 196]]],
    point: [[[-98, 172], [-206, 60], [-224, -190]], R0], shrug: [[[-98, 172], [-190, 250], [-206, 178]], [[98, 172], [172, 268], [232, 238]]],
  };
  const ARMS: [number, string][] = [[-9, 'shrug'], [-.3, 'hang'], [A.milo2 - .16, 'wave'], [E.hug, 'stuck'], [A.brain5 + .12, 'stretch'], [A.brain6 + .1, 'bigger'], [E.point - .06, 'point'], [E.board, 'hang'], [E.out + .1, 'shrug']];
  const FACES: [number, string][] = [[-9, 'winning'], [-.2, 'confused'], [E.freeze - .04, 'panic'], [A.milo2 - .2, 'fake'], [A.grandma1 + .5, 'dying'], [E.freeze2, 'panic'], [A.brain5, 'lying'], [A.brain6, 'fake'], [E.point - .1, 'proud'], [E.bus + .2, 'panic'], [E.stop + .2, 'fake'], [A.milo4 - .1, 'lying'], [E.board, 'dying'], [A.brain8 + .3, 'tired'], [E.out, 'winning']];
  const BRAIN_UP: [number, number][] = [[E.freeze + .28, E.unfreeze - .02], [A.brain3 - .2, E.point + .3], [A.brain8 - .16, E.away + 1], [A.brain9 - .18, 99]];
  const inBus = (t: number) => t >= E.board && t < E.out, HAPPY = {...EXPR.winning, tuft: 0} as Expr;

  return async (f: number) => {
    // The last half second is the moment BEFORE frame 0: time runs up to zero, so the end joins the start exactly.
    const t = f / FPS >= E.tail ? f / FPS - timing.duration : f / FPS, stop = STOPS.find(([a, b]) => t >= a && t < b), tw = stop ? stop[0] : t; // tw = time as the frozen world sees it
    const w = tw - STOPS.reduce((n, [a, b]) => n + Math.max(0, Math.min(tw, b) - a), 0);           // w = the world's own clock, no jump after a freeze
    const cold01 = STOPS.reduce((k, [a, b]) => Math.max(k, seg(t, a, a + .18) * (1 - seg(t, b, b + .12))), 0), q = camera(t), near = q.d, bx = busX(t);
    resetIds();
    // ---- Milo
    const riding = inBus(t), vm = loud('milo', t), jolts = [.02, A.her2 - .3, E.freeze2, E.stop, E.out + .16], jolt = jolts.reduce((n, a) => n + (t > a ? Math.exp(-(t - a) * 9) * Math.sin((t - a) * 34) : 0), 0);
    let e = track(t, FACES); const lookAt: [number, number, number, number][] = [[-.2, E.freeze, -15, -2], [E.freeze, E.unfreeze, 15, 1], [A.milo2 - .2, E.run + .2, -8, 0], [E.run + .2, E.hug, 14, 0], [E.hug, A.grandma1 + .4, 13, 0], [E.freeze2, A.milo3 + .35, -15, -12], [A.milo3 + .35, E.unfreeze2, 14, 2], [E.point, E.bus, -9, -14], [E.bus, E.stop + .3, 0, -2], [E.board, E.away, 0, 5]];
    for (const [a, b, x, y] of lookAt) if (t >= a && t < b) e = {...e, look: [x, y]};
    e = eyes(e, dart(t, 3, e.pup < 8 ? 7 : 4));
    if (t > E.hug && t < A.grandma1 && Math.floor(t * 14) % 6 === 0) e = {...e, lid: e.lid + .2}; // eye twitch
    e = blink(talk('milo', t, e), t, 5, [], speaking('milo', t) || t < .8 || (t > E.bus - .1 && t < E.stop + .7) || (t > E.freeze - .1 && t < E.freeze + .5) || (t > E.crow - .2 && t < A.grandma1));
    let i = 0; while (i + 1 < ARMS.length && t >= ARMS[i + 1][0]) i++;
    const pose = POSE[ARMS[i][1]], prev = POSE[ARMS[Math.max(0, i - 1)][1]], ak = i ? spring(t, ARMS[i][0], 1.7, 13) : 1, sway = (n: number) => noise(t * 1.3, n) * 5, name = ARMS[i][1];
    let arms = [L(prev[0], pose[0], ak), L(prev[1], pose[1], ak)];
    const swing = name === 'wave' ? 46 * Math.sin((t - A.milo2) * 17) : name === 'stuck' ? 5 * Math.sin(t * 40) * cl(1 - (t - E.hug) / .5) + (t > E.crow ? 2.5 * Math.sin(t * 46) : 0) : 0;
    arms = arms.map((a, n) => [a[0], [a[1][0] + sway(n + 1), a[1][1] + sway(n + 3)], [a[2][0] + sway(n + 5) * 1.3 + (n ? 0 : swing), a[2][1] + sway(n + 7) * 1.3 - (name === 'hang' ? vm * 9 : 0)]]);
    const base = [[-9, 4], [-.2, -4], [A.milo1 - .1, 5], [E.freeze + .3, 4], [A.milo2 - .16, 8], [E.hug, 3], [A.grandma1 + .4, -8], [E.freeze2, 2], [A.milo3, -6], [A.brain5 + .1, 11], [A.brain6 + .1, 17], [A.brain7 - .24, -5], [E.point - .06, -7], [E.stop, 0], [A.milo4 - .1, 7], [E.board, -9], [E.out, 5]];
    let b0 = base[0][1]; for (const [a, v] of base) if (t >= a) b0 = lerp(b0, v, Math.min(1.12, spring(t, a, 1.4, 9)));
    const tilt = b0 + noise(t * .9, 11) * 2.4 + jolt * 7 + vm * 4 * hash(Math.floor(t * 2.2)), hx = noise(t * .7, 12) * 5, hy = noise(t * 1.1, 13) * 3 - jolt * 16 + vm * 6;
    e = {...e, tuft: (e.tuft ?? 0) + noise(t * 1.6, 14) * 7 - jolt * 26} as Expr;
    // ---- Brain
    let rise = 0; for (const [a, b] of BRAIN_UP) if (t >= a && t < b + .15) rise = spring(t, a, 2.1, 10) * (1 - seg(t, b, b + .15));
    let brain: string | null = null;
    if (rise > .01) {
      let b = track(t, [[0, 'certain'], [A.brain1 - .1, 'certain'], [A.brain2 - .04, 'selling'], [A.brain3 - .2, 'whisper'], [A.brain4 - .04, 'scheming'], [A.brain5 - .05, 'selling'], [A.brain7 - .05, 'scheming'], [E.point, 'victory'], [A.brain8 - .1, 'certain'], [A.brain9 - .1, 'selling'], [Z.brain10 - .1, 'victory']]);
      const vb = loud('brain', t); b = blink(talk('brain', t, eyes(b, dart(t, 8, 4))), t, 9, [], speaking('brain', t));
      const wag = noise(t * 5, 21) * 12 * (vb > .1 ? 1 : .2) - vb * 14, openL = [[-70, 168], [-140, 220 + wag * .4], [-196, 168 + wag], 200], openR = [[70, 168], [140, 220 + wag * .4], [196, 168 + wag], -20];
      const point = [[[-70, 168], [-138, 236], [-92, 280], 40], [[70, 168], [128, 214], [176, 146 + wag], -62, true]];
      brain = brainFront({expr: b, arms: (t > A.brain2 - .06 && t < E.unfreeze) || (t > A.brain4 - .06 && t < E.unfreeze2) || (t > A.brain7 - .1 && t < E.bus) ? point : (t > A.brain1 && t < A.brain2) || (t > A.brain5 && t < A.brain7) || t > A.brain9 - .1 ? [openL, openR] : 'tie', head: noise(t * 1.4, 22) * 4 + vb * 8 * hash(Math.floor(t * 2.6) + 5)} as never);
    }
    milo.pivot.visible = !(t >= A.denise1 - .06 && t < A.milo4 - .14); // he would stand in front of Denise
    await milo.draw(miloFront({expr: e, arms, brain, rise, head: [hx, hy, tilt]} as never), near < 1.6 ? 4 : near < 2.6 ? 3 : near < 3.5 ? 2.4 : 1.6);
    const hop = t >= E.out && t < E.out + .2 ? .34 * (1 - ((t - E.out) / .16) ** 2) : 0, land = t > E.out + .16 ? Math.exp(-(t - E.out - .16) * 11) * Math.cos((t - E.out - .16) * 26) : 0;
    milo.pos = riding ? [-.97 + bx - .06, .66 + noise(t * 9, 17) * .012, BUS_FACE - .4] : [MX, Math.max(0, hop), 0]; milo.pivot.position.set(...milo.pos); milo.pivot.scale.setScalar(riding ? .85 : 1);
    const br = noise(t * .8, 16), up = name === 'bigger' || name === 'stretch' ? .03 * ak : 0; milo.mesh.scale.set(1 - br * .004 - up + land * .08, 1 + br * .007 + jolt * .05 + up * 1.6 - land * .11, 1);
    // ---- Denise drives the bus, and does not care
    const vd = loud('denise', t); let d: Expr = {...EXPR.stare, lid: .4, look: [-14, 3]} as Expr; d = blink(talk('denise', t, d), w, 31, [], speaking('denise', t));
    denise.pos[0] = 1.6 + bx; denise.pivot.position.x = denise.pos[0]; denise.pivot.visible = Math.abs(bx) < 9;
    if (denise.pivot.visible) await denise.draw(extra('denise', {expr: d, arms: [[[-98, 172], [-150, 232], [-60, 262]], [[98, 172], [170, 232], [120, 256]]], head: [noise(w * .6, 32) * 4, noise(w * .8, 33) * 2 + vd * 5, -4 + noise(w * .7, 34) * 2.5 + vd * 5 * hash(Math.floor(t * 2))]} as never), near < 3.2 ? 2.6 : 1.3);
    // ---- Grandma on the bench. She sees everything.
    const wq = Math.floor(w * 15) / 15, sky = t > E.point + .3 && t < E.bus + .1, vg = loud('grandma', tw), gTalk = tw > A.grandma1 - .2 && tw < E.unfreeze2; // background people move on twos, like hand-drawn animation
    let g: Expr = {...(gTalk ? EXPR.sweet : EXPR.stare), look: sky ? [6, -20] : [13, 0], ...(sky ? {lid: 0} : {})} as Expr; g = blink(talk('grandma', tw, eyes(g, dart(wq, 50, 3))), wq, 60, [], speaking('grandma', tw));
    grandma.pivot.visible = !(t >= E.board && t < E.away);
    await grandma.draw(extra('grandma', {expr: g, head: [0, vg * 4, 4 + noise(wq * .7, 70) * 3 + vg * 5 * hash(Math.floor(tw * 2.2))], arms: [[[-98, 172], [-140, 240], [-40, 292]], [[98, 172], [140, 240], [40, 296]]]} as never), t > A.grandma1 - .2 && t < E.freeze2 ? 2.8 : 1.5);
    // ---- the stranger: waves, runs, hugs somebody else
    const run = cl((tw - E.run) / (E.hug - E.run)), hugged = tw >= E.hug, gone = t >= E.away + .3, across = tw < E.run || gone, legs = across ? 0 : Math.sin(run * Math.PI * 5), vh = loud('her', tw), sq = hugged ? Math.exp(-(tw - E.hug) * 7) * Math.cos((tw - E.hug) * 22) : 0;
    const P = [[-.92, -4.9], [-1.0, 1.4], [1.33, -.22]], bez = (j: number) => across ? P[0][j] : (1 - run) ** 2 * P[0][j] + 2 * run * (1 - run) * P[1][j] + run * run * P[2][j];
    her.pos = [bez(0), across ? Math.abs(Math.sin(wq * 9)) * .07 : hugged ? 0 : Math.abs(legs) * .12, bez(1)]; her.pivot.position.set(...her.pos); her.mesh.rotation.z = across ? 0 : hugged ? -.05 - .06 * sq : -.16 * Math.sin(run * Math.PI) + legs * .05;
    const wv = Math.sin(wq * 15) * 44, stares = hugged && tw > E.unfreeze2 - .05;
    let h: Expr = gone ? HAPPY : stares ? {...EXPR.stare, look: sky ? [-4, -20] : [-13, 0], ...(sky ? {lid: 0, mouth: 'o'} : {})} as Expr : hugged ? {...EXPR.victory, mouth: 'smirk', tuft: 0} as Expr : HAPPY; h = blink(talk('her', tw, h), wq, 61, [], !stares || speaking('her', tw));
    her.pivot.visible = !(t >= E.bus - .06 && t < E.leave) && !((t >= E.freeze && t < E.unfreeze && near < 2) || (t > A.brain3 - .05 && t < E.unfreeze2) || (t > A.brain7 - .05 && t < E.point)); him.pivot.visible = her.pivot.visible && !gone;
    if (her.pivot.visible) await her.draw(extra('office', {expr: h, head: [0, vh * 5, across ? 6 * Math.sin(wq * 7.5) : hugged ? 7 + sq * 6 : 0], arms: across ? [[[-98, 172], [-210, 110], [-214 + wv, -40]], [[98, 172], [210, 110], [214 + wv, -40]]] : hugged ? [[[-98, 172], [-20, 268], [186, 226]], [[98, 172], [170, 196], [222, 176]]] : [[[-98, 172], [-200, 150], [-262, 110 + legs * 30]], [[98, 172], [200, 150], [262, 110 - legs * 30]]]} as never), hugged && near < 3 ? 2.6 : run > 0 && run < 1 ? 2.2 : 1.2);
    let m: Expr = stares ? {...EXPR.stare, look: sky ? [-4, -20] : [-13, 0], ...(sky ? {lid: 0} : {})} as Expr : hugged ? {...EXPR.victory, mouth: 'smirk'} as Expr : {...EXPR.sweet, look: [-14, 0]} as Expr; m = blink(m, wq, 62, [], !stares);
    if (him.pivot.visible) await him.draw(extra('bigguy', {expr: m, head: [0, 0, hugged ? -6 - sq * 5 : -3], arms: hugged ? [[[-98, 172], [-170, 206], [-214, 170]], [[98, 172], [20, 272], [-160, 246]]] : [[[-98, 172], [-200, 170], [-250, 120]], [[98, 172], [200, 170], [250, 120]]]} as never), near < 3 ? 2.4 : 1.3);
    him.mesh.rotation.z = -.04 * sq; him.mesh.position.x = .03 * sq;
    // ---- the bus
    const busy = (t >= E.bus && t < E.stop + .3) || (t >= E.back && t < E.stop2 + .3), rock = busy ? Math.exp(-Math.max(0, t - (t < E.away ? E.stop : E.stop2)) * 9) : 0; street.bus.visible = t >= E.bus; street.bus.position.x = bx; street.bus.position.y = .012 * noise(t * 12, 41); street.bus.rotation.z = -.02 * rock * Math.sin(t * 26);
    for (const o of street.wheels) o.rotation.z = -bx / .4; street.door(seg(t, E.door, E.door + .25) * (1 - seg(t, E.board, E.board + .25)) + seg(t, A.denise2 - .34, A.denise2 - .1) * (1 - seg(t, E.leave - .25, E.leave)));
    for (const [n, o] of street.passing.entries()) { o.visible = t >= E.drive && t < E.away + .4; o.position.x = 3 - ((n * 1.7 + (t - E.drive) * 4.2) % 8.5); } // the street sliding past, as light
    const night = new THREE.Color('#fff6e6').lerp(new THREE.Color('#5d6fae'), cold01); for (const [n, o] of street.clouds.entries()) { o.m.color.copy(night); o.g.position.x = o.x + .25 * noise(w * .12, 97 + n) ; }
    // ---- the freeze: the world goes cold and dim, Milo and Brain stay lit
    hemi.intensity = lerp(1.7, .95, cold01); sun.intensity = lerp(2.1, .8, cold01); hemi.color.set('#fff4e0').lerp(new THREE.Color('#7f96e0'), cold01); (scene.background as THREE.Color).copy(bg).lerp(cold, cold01); (scene.fog as THREE.Fog).color.copy(scene.background as THREE.Color);
    const dim = new THREE.Color('#ffffff').lerp(new THREE.Color('#6474ad'), cold01); for (const o of [denise, grandma, her, him]) o.mat.color.copy(dim);
    // ---- camera, held by a human
    const shake = [...STOPS.map(([a]) => a), E.stop, E.stop2].reduce((n, a) => n + (t >= a ? Math.exp(-(t - a) * 10) * .02 : 0), 0), hand = .006 * q.d;
    cam.position.set(q.p[0] + Math.sin(q.yaw) * q.d + noise(t * 1.2, 91) * hand + shake * Math.sin(t * 90), q.p[1] + q.up + noise(t * 1.4, 92) * hand + shake * Math.cos(t * 80), q.p[2] + Math.cos(q.yaw) * q.d); cam.lookAt(q.p[0] + noise(t * .9, 93) * hand, q.p[1] + noise(t, 94) * hand, q.p[2]);
    cam.rotation.z += noise(t * .6, 95) * .006; view.lens?.(cam);
    for (const o of cast) o.pivot.rotation.y = Math.atan2(cam.position.x - o.pos[0], cam.position.z - o.pos[2]) * .8;
    renderer.render(scene, cam);
  };
}
