// Episode 5: "You too". Everything is a pure function of time, so every render is identical.
import * as THREE from 'three';
import {INK} from '../ep01/store';
import {buildBistro5, buildDinner, buildPhoto, TABLE} from './bistro';
import {miloFront, brainFront, extra, blend, EXPR, resetIds, apron, plates, napkin, camera as cameraProp, noodles, fork, pyjamas, sleepMask, tear, raisedArm} from '../characters/draw.js';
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
const U = .0024, SEAT = .22, D0 = -.5, SIT = .3, UP = .5, GX = 20, HX = 40; // Milo's chair, Denise's spot, how high people sit and stand; GX = the other tables, HX = Gus's table
const OPEN = c(-.07, 1.36, 0, 3.6, 0, .1), LAW = (x: number, y: number, z: number) => c(x + .47, y + 1.05, z, 1.42, -.1, .02), W1 = [.78, 1.45], PIC = [.16, 1.6]; // W1, PIC = where the new waiter stands (x, z)
const CAMS: [number, number, Cam][] = [
  [0, 0, OPEN], // her, him and the plate, from the very first frame
  [A.milo1 - .12, A.milo1 + .2, c(.2, 1.36, 0, 2.3, .03, .04)],
  cut(E.freeze, c(.17, 1.4, 0, 3.6, 0, .05)), cut(A.milo2 - .08, c(.4, 1.36, 0, 2.25, -.03, .03)), cut(A.brain1 - .06, LAW(SEAT, SIT, 0)),
  cut(A.milo3 - .14, c(.02, 1.45, 0, 3.6, 0, .08)), cut(A.denise2 - .16, c(SEAT, 1.42, 0, 2.7, 0, .12)), [E.slurp - .06, E.slurp + .2, c(SEAT, 1.3, 0, 2.15, 0, .14)],
  cut(A.brain2 - .1, LAW(W1[0], 0, W1[1])), cut(E.apron - .02, c(W1[0] - .06, .73, W1[1], 2.75, 0, .2)), cut(A.brain3 - .06, LAW(W1[0], 0, W1[1])),
  cut(A.grandma1 - .08, c(GX, 1.36, 0, 2.7, 0, .06)), [E.hands - .04, E.hands + .26, c(GX, 1.3, 0, 4.1, 0, .1)],
  cut(E.pic, c(.1, .98, PIC[1], 3.75, 0, .66)), cut(A.brain4 - .1, c(PIC[0] + .34, 1.08, PIC[1], 1.85, -.05, .03)), cut(E.proof, c(.2, 1.86, 0, 3.35, 0, .02)),
  cut(E.gus, c(HX - .03, 1.4, 0, 3.6, 0, .08)), cut(A.milo6 - .1, c(HX + .08, 1.42, 0, 3.05, .02, .06)), cut(A.gus2 - .08, c(HX - .46, 1.4, 0, 2.2, 0, .06)), cut(E.freeze2 + .4, c(HX + .09, 1.42, 0, 4.5, 0, .06)),
  cut(A.denise3 - .1, c(-.07, 1.42, 0, 3.4, 0, .1)), cut(E.tail, OPEN),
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
  Object.assign(sun.shadow.camera, {left: -3, right: 3, top: 5, bottom: -3, near: .5, far: 16}); scene.add(hemi, sun);
  const main = buildBistro5({name: [-.56, 2.95], chairs: [SEAT], glasses: [.86, -.98]}), side = buildBistro5({name: [0, 2.72], chairs: [0]}), late = buildBistro5({name: [-.05, 2.72], chairs: [-.46], glasses: [-.98]}); scene.add(main.root, side.root, late.root); side.root.position.x = GX; late.root.position.x = HX;
  const photo = buildPhoto(); photo.g.position.set(.47, 2.62, -1.66); photo.g.rotation.z = -.03; main.root.add(photo.g);
  const spag = buildDinner('spaghetti'), burger = buildDinner('burger'); main.root.add(spag.g); late.root.add(burger.g);
  const milo = new CutOut(U, [0, 0, 0], .34), denise = new CutOut(U, [0, 0, 0], .01), gus = new CutOut(U, [0, 0, 0], .01), grandma = new CutOut(U, [0, 0, 0], .01), teen = new CutOut(U, [0, 0, 0], .01), office = new CutOut(U, [0, 0, 0], .01);
  scene.add(milo.pivot, denise.pivot); late.root.add(gus.pivot); side.root.add(grandma.pivot, teen.pivot, office.pivot);
  const arms5 = [['#5f7fb0', '#42527a', '#e8b08a', -.52, 1.25], ['#c98b4f', '#9a6636', '#8f5a44', .5, 1.35], ['#2f8f88', '#1f6b69', '#f0c3a4', -.2, 1.6], ['#f4b6c4', '#d98ea3', '#b9785a', .2, 1.7]].map(([col, dark, skin, x, z]) => { const m = new CutOut(.0021, [x as number, 0, z as number], .01); side.root.add(m.pivot); return {m, svg: raisedArm(col, dark, skin) as string, x: x as number, z: z as number}; });
  const cam = new THREE.PerspectiveCamera(40, view.w / view.h, .05, 60); let ready = false;

  const L = (a: number[][], b: number[][], k: number) => a.map((p, i) => p.map((v, j) => Math.round(lerp(v, b[i][j], k) * 10) / 10));
  const R0 = [[98, 172], [150, 232], [136, 300]], L0 = [[-98, 172], [-150, 232], [-136, 300]];
  const POSE: Record<string, [number[][], number[][]]> = {hang: [L0, R0], table: [[[-98, 172], [-168, 222], [-104, 190]], [[98, 172], [168, 222], [104, 190]]], offer: [[[-98, 172], [-180, 226], [-226, 196]], [[98, 172], [160, 226], [96, 210]]], cover: [[[-98, 190], [-140, 236], [-88, 142]], [[98, 190], [140, 236], [88, 142]]],
    ask: [[[-98, 172], [-176, 262], [-196, 214]], [[98, 172], [176, 262], [196, 214]]], carry: [[[-98, 172], [-168, 268], [-222, 232]], [[98, 172], [168, 268], [222, 232]]], bring: [[[-98, 172], [-150, 256], [-206, 252]], R0], put: [[[-98, 172], [-176, 246], [-258, 262]], R0]};
  const ARMS: [number, string][] = [[-9, 'table'], [E.freeze - .24, 'cover'], [A.brain1, 'table'], [A.milo3 - .12, 'offer'], [A.denise2 - .18, 'hang'], [E.apron + .16, 'ask'], [A.brain3, 'hang'], [E.pic - .1, 'carry'], [E.gus - .02, 'bring'], [E.serve - .2, 'put'], [E.serve + .34, 'hang'], [E.unfreeze2, 'ask'], [Z.denise3 + .16, 'table']];
  const FACES: [number, string | Expr][] = [[-9, {...EXPR.fake, mouth: 'smirk', look: [-10, 8]} as unknown as Expr], [A.milo1 - .14, {...EXPR.winning, look: [-13, -3], pup: 13} as unknown as Expr], [Z.milo1 + .02, {...EXPR.fake, look: [-13, -2]} as unknown as Expr], [Z.milo1 + .2, {...EXPR.panic, pup: 7, look: [-6, 0]} as unknown as Expr], [E.freeze + .04, {...EXPR.panic, pup: 4} as Expr], [A.milo2 - .1, {...EXPR.panic, pup: 8, look: [-15, 0]} as unknown as Expr], [A.brain1 - .1, {...EXPR.confused, look: [16, 0]} as unknown as Expr], [A.milo3 - .14, {...EXPR.fake, look: [-15, 0]} as unknown as Expr],
    [A.brain2 - .1, {...EXPR.confused, look: [16, 0]} as unknown as Expr], [E.apron + .1, {...EXPR.panic, pup: 9, look: [0, 16]} as unknown as Expr], [A.milo4 - .08, {...EXPR.confused, look: [16, -2], tuft: 10} as unknown as Expr], [A.brain3 + .3, 'panic'], [E.pic - .1, {...EXPR.panic, pup: 7, tuft: 80, sweat: 2} as Expr], [A.brain4 - .1, {...EXPR.panic, pup: 7, tuft: 80, look: [14, 0]} as unknown as Expr], [E.flash, {...EXPR.panic, pup: 3, tuft: 80, sweat: 2} as Expr], [E.proof, {...EXPR.dying, look: [0, 2], lid: .5, mouth: 'flat', tuft: 80} as unknown as Expr],
    [E.gus, {...EXPR.tired, look: [-15, 2]} as unknown as Expr], [A.milo6 - .1, {...EXPR.fake, lid: .42, look: [-15, 4]} as unknown as Expr], [A.gus2 - .1, {...EXPR.tired, look: [-15, 0]} as unknown as Expr], [Z.gus2 + .1, {...EXPR.stare, look: [-14, 0]} as unknown as Expr], [E.freeze2 + .3, {...EXPR.proud, look: [0, 0]} as unknown as Expr], [E.unfreeze2 - .02, {...EXPR.panic, look: [-15, 0]} as unknown as Expr], [Z.denise3 + .24, {...EXPR.tired, look: [0, 4]} as unknown as Expr]];
  const face = (t: number): Expr => { let i = 0; while (i + 1 < FACES.length && t >= FACES[i + 1][0]) i++; return blend(i ? FACES[i - 1][1] : FACES[0][1], FACES[i][1], i ? cl((t - FACES[i][0]) / .1) : 1) as Expr; };

  return async (f: number) => {
    // The last part is the moment BEFORE frame 0: time runs up to zero, so the end joins the start exactly.
    const t = f / FPS >= E.tail ? f / FPS - timing.duration : f / FPS;
    if (!ready) { resetIds(); await photo.draw(miloFront({expr: {...EXPR.panic, pup: 6, mouth: 'wobble', sweat: 0}, head: [0, 0, 3], under: apron(), on: tear(-62, 92, .9) + tear(66, 96, 1.1)} as never)); ready = true; }
    const cold01 = STOPS.reduce((k, [a, b]) => Math.max(k, seg(t, a, a + .18) * (1 - seg(t, b, b + .12))), 0), q = camera(t), near = q.d, frozen = STOPS.some(([a, b]) => t >= a && t < b);
    const world = STOPS.reduce((w, [a, b]) => (t >= a && t < b ? a : w), t); // the clock for everything that stops in a freeze
    const place = t >= A.grandma1 - .08 && t < E.pic ? GX : t >= E.gus && t < A.denise3 - .1 ? HX : 0; main.root.visible = place === 0; side.root.visible = place === GX; late.root.visible = place === HX;
    resetIds();
    const waiter = t >= E.apron, carrying = t >= E.pic && t < E.gus, back = t >= A.denise3 - .1, yank = A.denise3 + .36, res = near < 1.6 ? 4 : near < 2.6 ? 3 : 2.4;
    // ---- Milo: customer, then waiter, then customer again
    milo.pivot.visible = place !== GX;
    if (milo.pivot.visible) {
      const vm = loud('milo', t), jolts = [.05, Z.milo1 + .14, E.freeze, E.apron + .12, E.flash, E.serve + .08, yank, Z.denise3 + .24], jolt = jolts.reduce((n, a) => n + (t > a ? Math.exp(-(t - a) * 9) * Math.sin((t - a) * 34) : 0), 0);
      let e = face(t); e = eyes(e, dart(t, 3, e.pup < 8 ? 4 : 5)); if (t > E.freeze2 + .3 && t < E.unfreeze2) e = {...e, look: [0, 0]} as Expr; // he has waited all evening for this
      e = blink(talk('milo', t, e), t, 5, [E.pic + 1.1, E.freeze2 + .62], speaking('milo', t) || t < A.milo1 || carrying && t < E.pic + 1 || frozen || t > E.unfreeze2 - .1);
      let i = 0; while (i + 1 < ARMS.length && t >= ARMS[i + 1][0]) i++;
      const pose = POSE[ARMS[i][1]], prev = POSE[ARMS[Math.max(0, i - 1)][1]], ak = i ? spring(t, ARMS[i][0], 1.7, 13) : 1, load = carrying ? .5 : 1, sway = (n: number) => noise(t * 1.3, n) * 4 * load, teeter = carrying ? Math.sin(t * 7.5) * 5 + noise(t * 3, 41) * 5 : 0;
      const arms = [L(prev[0], pose[0], ak), L(prev[1], pose[1], ak)].map((a, n) => [a[0], [a[1][0] + sway(n + 1), a[1][1] + sway(n + 3)], [a[2][0] + sway(n + 5), a[2][1] + sway(n + 7) - vm * 8 * load + (n ? teeter : -teeter)]]);
      const base = [[-9, -4], [A.milo1 - .1, 6], [Z.milo1 + .14, -2], [E.freeze, 0], [A.milo2 - .1, -6], [A.brain1, 5], [A.milo3 - .14, -7], [A.brain2 - .1, 5], [E.apron, 0], [A.milo4 - .1, 7], [A.brain3, 3], [E.pic, 0], [A.brain4 - .1, 4], [E.flash, -3], [E.proof, 2], [E.gus, -6], [A.gus2, -4], [E.freeze2 + .3, 3], [E.unfreeze2, -5], [Z.denise3 + .2, 3]];
      let b0 = base[0][1]; for (const [a, v] of base) if (t >= a) b0 = lerp(b0, v, Math.min(1.12, spring(t, a, 1.4, 9)));
      const tilt = b0 + (noise(t * .9, 11) * 2 + jolt * 5 + vm * 4 * hash(Math.floor(t * 2.2))) * (carrying ? .5 : 1), hx = noise(t * .7, 12) * 4, hy = noise(t * 1.1, 13) * 3 - jolt * 11 + vm * 6;
      e = {...e, tuft: (e.tuft ?? 0) + (carrying ? 0 : noise(t * 1.6, 14) * 6 - jolt * 24)} as Expr;
      // ---- Brain, his head of staff
      const rise = Math.max(0, spring(t, E.freeze + .2, 2.1, 10)) * (back ? 1 - seg(t, Z.denise3 + .1, Z.denise3 + .4) : 1); let brain: string | null = null;
      if (rise > .01) {
        let b = track(t, [[0, 'certain'], [A.milo2, 'offended'], [A.brain1 - .1, 'scheming'], [A.milo3 - .1, 'selling'], [A.brain2 - .1, 'whisper'], [E.apron, 'selling'], [A.milo4, 'offended'], [A.brain3 - .1, 'certain'], [E.pic, 'selling'], [A.brain4 - .1, 'victory'], [E.flash + .1, 'selling'], [E.proof, 'certain'], [E.gus, 'offended'], [A.gus2, 'scheming'], [E.freeze2 + .3, 'certain'], [E.unfreeze2, 'offended']]);
        if (t > E.freeze2 + .3 && t < E.unfreeze2) b = {...b, look: [0, 0]} as Expr;
        const vb = loud('brain', t); b = blink(talk('brain', t, eyes(b, dart(t, 8, 4))), t, 9, [], speaking('brain', t));
        const wag = noise(t * 5, 21) * 12 * (vb > .1 ? 1 : .2) - vb * 14, at = (a: number, z: number) => t > a && t < z, shoot = at(A.brain4 - .1, E.proof), dine = t < A.brain2 - .1;
        const left = shoot ? [[-70, 168], [-140, 190], [44, 120 + wag * .2], 0] : at(A.brain1 - .1, A.milo3) || at(A.brain2, E.apron) ? [[-70, 168], [-150, 170], [-186, 110 + wag], 200] : [[-70, 168], [-138, 230], [-20, 196 + wag * .3], -10];
        const right = shoot ? [[70, 168], [166, 190], [184, 104 + wag * .2], -90] : at(A.brain3 - .1, A.grandma1) || at(E.freeze2 + .3, E.unfreeze2) ? [[70, 168], [128, 214], [176, 146 + wag], -62, true] : [[70, 168], [140, 232], [116, 250 + wag * .3], 90];
        const fl = t > E.flash ? Math.exp(-(t - E.flash) * 12) : 0;
        brain = brainFront({expr: b, arms: [left, right], head: (shoot ? -7 : 0) + noise(t * 1.4, 22) * 4 + vb * 8 * hash(Math.floor(t * 2.6) + 5), on: (dine ? napkin() : '') + (shoot ? cameraProp(122, 92 + wag * .2, fl > .03 ? fl : 0) : '')} as never);
      }
      // ---- what he wears and carries
      const u = t - E.apron, worn = waiter && t < yank, land = u < .12 ? 1 - ease(u / .12) : 0, smack = u > .12 ? Math.exp(-(u - .12) * 9) * Math.cos((u - .12) * 26) : 0;
      const lean = teeter * .1, hands = arms.map((a) => a[2]), stacks = carrying ? plates(hands[0][0] + 4, hands[0][1] - 34, 6, -lean, 'burger') + plates(hands[1][0] - 4, hands[1][1] - 34, 4, -lean, 'pasta') : t >= E.gus && t < E.serve && place === HX ? plates(hands[0][0], hands[0][1] - 32, 1, 0, 'burger', 88) : '';
      await milo.draw(miloFront({expr: e, arms, brain, rise, head: [hx, hy, tilt], under: worn ? apron(-460 * land, smack) : '', front: stacks, on: carrying ? plates(0, -172, 2, lean, 'cake', 92) : ''} as never), res);
      let x = SEAT, y = SIT, z = 0; const up = spring(t, A.milo3 - .22, 1.6, 9);
      if (place === HX) [x, y, z] = [HX + .36, UP, .06]; else if (back) y = lerp(UP, SIT, Math.min(1.1, spring(t, Z.denise3 + .14, 1.5, 9)));
      else if (t >= E.proof) [x, y, z] = [-.13, .45, 0]; else if (t >= E.pic) [x, y, z] = [PIC[0], 0, PIC[1]]; else if (t >= A.brain2 - .1) [x, y, z] = [W1[0], 0, W1[1]]; else if (t >= A.denise2 - .16) [x, y, z] = [1.0, UP, -.3]; else if (t >= A.milo3 - .22) [x, y] = [lerp(SEAT, .45, up), lerp(SIT, UP, up)];
      const br = noise(t * .8, 16); milo.pivot.position.set(x, y + (carrying ? .006 * Math.abs(Math.sin(t * 7.5)) : 0), z); milo.mesh.scale.set(1 - br * .004, 1 + br * .007 + jolt * .035, 1); milo.pivot.children[1].visible = z > 1;
      milo.pivot.rotation.y = 0;
    }
    // ---- Denise: waitress, then guest, then waitress
    const seated = t >= A.denise2 - .16 && !back; denise.pivot.visible = place === 0 && !(t >= E.proof && t < E.gus);
    if (denise.pivot.visible) {
      const vd = loud('denise', t), w = world, slurp = cl((t - E.slurp) / .64), eating = seated && t > E.slurp - .1, chew = eating && t > E.slurp + .7;
      const py = 452 - (TABLE + .1 - SIT) / U; let arms: number[][][] = [L0, R0], over = '', on = '';
      let d: Expr = {...EXPR.stare, lid: .4, look: [13, 6], mouth: 'flat'} as unknown as Expr;
      if (t > Z.milo1 - .1 && t < E.unfreeze) d = {...EXPR.stare, lid: .3, look: [15, 0], brow: [-2, 0, 18]} as unknown as Expr; else if (t >= E.unfreeze && !seated) d = {...EXPR.stare, lid: t > Z.milo3 ? .1 : .34, look: [15, 6]} as unknown as Expr;
      if (seated) d = {...EXPR.stare, lid: .5, look: [0, 8], mouth: 'smirk'} as unknown as Expr;
      if (eating && slurp < 1) d = {...d, lid: .3, mouth: 'o', look: [0, 14]} as unknown as Expr; else if (chew) d = {...EXPR.victory, mouth: Math.sin(t * 9) > 0 ? 'flat' : 'smirk'} as unknown as Expr;
      if (back) d = {...EXPR.stare, lid: .44, look: [15, 4]} as unknown as Expr;
      d = blink(talk('denise', t, eyes(d, dart(w, 6, 3))), w, 31, [], speaking('denise', t) || frozen);
      if (seated) { // his fork, his spaghetti
        const lift = eating ? .5 + .5 * Math.sin(t * 5 - 1) : 0, hx = lerp(118, 70, lift * (chew ? 1 : .2)), hy = lerp(190, 150, lift * (chew ? 1 : .2)); arms = [[[-98, 172], [-160, 226], [-96, 204]], [[98, 172], [176, 214], [hx, hy]]];
        over = fork(hx, hy - 6, -28); on = eating && slurp < .86 ? noodles(lerp(py + 60, 112, ease(slurp * .96)), Math.sin(t * 31) * (.3 + slurp)) : '';
      } else if (back) { // she wants it back
        const k = seg(t, A.denise3 - .02, yank - .04), pulled = Math.max(0, spring(t, yank, 1.6, 8)); const hx = lerp(136, 238, k) - 86 * pulled, hy = lerp(300, 236, k) - 56 * pulled; arms = [L0, [[98, 172], [lerp(150, 176, k), 226], [hx, hy]]];
        if (t >= yank) over = `<g transform="translate(${hx.toFixed(1)} ${(hy - 60).toFixed(1)}) rotate(${(18 * Math.exp(-(t - yank) * 4) * Math.cos((t - yank) * 14)).toFixed(2)}) scale(.62) translate(0 -112)">${apron()}</g>`;
      } else if (t < 1.2) { // serving
        const k = cl((t + .7) / .75), gone = seg(t, .3, .7), hx = lerp(lerp(120, 236, ease(k)), 136, gone), hy = lerp(lerp(150, 262, ease(k)), 300, gone); arms = [L0, [[98, 172], [lerp(190, 150, gone), lerp(210, 232, gone)], [hx, hy]]];
      }
      const drop = spring(t, A.denise2 - .14, 1.8, 9); await denise.draw(extra('denise', {expr: d, arms, over, on, head: [noise(w * .6, 32) * 3 + (eating ? 4 * Math.sin(t * 9) * (chew ? 1 : 0) : 0), vd * 5 + (eating && slurp < 1 ? 10 : 0) + (chew ? 5 * Math.abs(Math.sin(t * 9)) : 0), 3 * noise(w * .7, 34) + (seated ? -2 : 5)]} as never), seated && !carrying ? 3 : 2.4);
      denise.pivot.position.set(seated ? SEAT - (carrying ? .72 : 0) : D0, seated ? (carrying ? SIT + .06 : lerp(UP, SIT, Math.min(1.15, drop))) : .46, seated ? 0 : t < E.freeze || back ? .06 : -.1);
      const k = t < .06 ? cl((t + .62) / .67) : 1, g = ease(k), sx = carrying ? SEAT - .72 : SEAT; spag.g.visible = !back; spag.g.position.set(lerp(-.62, sx, g), TABLE + .012 + .17 * Math.sin(Math.PI * Math.min(1, g * .5 + .5)) + .03 * Math.exp(-Math.max(0, t - .05) * 12) * (t > .05 ? Math.abs(Math.sin((t - .05) * 40)) : 0), carrying ? .55 : lerp(.4, .66, g)); spag.g.rotation.z = .1 * (1 - g); spag.g.rotation.x = 0;
      const left = t < E.slurp ? 1 : 1 - .35 * slurp; spag.food.scale.set(left, left, left);
    } else spag.g.visible = false;
    main.chairs[0].position.x = carrying ? SEAT - .72 : SEAT; photo.g.visible = true;
    if (place === GX) { // ---- everybody noticed the apron
      const vg = loud('grandma', t), up = (a: number) => Math.min(1.12, spring(t, a, 1.8, 10)), arm = (k: number, side: number) => L(side > 0 ? R0 : L0, [[98 * side, 172], [206 * side, 110], [196 * side, -90]], k);
      const g = blink(talk('grandma', t, {...EXPR.sweet, look: [0, 2]} as unknown as Expr), t, 17, [], speaking('grandma', t));
      await grandma.draw(extra('grandma', {expr: g, arms: [L0, arm(up(A.grandma1 - .1), 1)], head: [noise(t, 70) * 3, vg * 5, 4 + noise(t * .7, 71) * 3]} as never), 3); grandma.pivot.position.set(-.04, SIT, 0);
      const look = (s: number): Expr => ({...EXPR.stare, lid: t > E.hands - .05 ? .06 : .5, look: [s, 4], brow: t > E.hands - .05 ? [-14, -8, 0] : [0, 0, 0], mouth: t > E.hands - .05 ? 'smirk' : 'flat'}) as unknown as Expr;
      await teen.draw(extra('teen', {expr: blink(look(5), t, 41), arms: [arm(up(E.hands), -1), R0], head: [noise(t, 72) * 3, 0, -4]} as never), 2.4); teen.pivot.position.set(-.47, .46, -.8);
      await office.draw(extra('office', {expr: blink(look(-5), t, 43), arms: [L0, arm(up(E.hands + .18), 1)], head: [noise(t, 73) * 3, 0, 4]} as never), 2.4); office.pivot.position.set(.45, .46, -.8);
      for (const [n, a] of arms5.entries()) { const k = up(E.hands + .1 + n * .09); await a.m.draw(a.svg, 1.6); a.m.pivot.position.set(a.x, -1.1 + (n < 2 ? 1.36 : 1.2) * k, a.z); a.m.pivot.rotation.z = .05 * Math.sin(t * 9 + n * 2); a.m.pivot.visible = k > .02; }
    }
    if (place === HX) { // ---- Gus, on time for him
      const vg = loud('gus', t), hit = t > Z.gus2 + .1, sit = Math.min(1.12, spring(t, E.gus + .02, 1.7, 9));
      let g: Expr = {...EXPR.fake, look: [13, 0], sweat: 1} as unknown as Expr; if (t > A.milo6 - .1) g = {...EXPR.winning, look: [6, 12], shine: 1} as unknown as Expr; if (t > A.gus2 - .1) g = {...EXPR.winning, look: [12, -2]} as unknown as Expr;
      if (hit) g = blend({...EXPR.winning, mouth: 'fake'}, {...EXPR.panic, pup: 4, mouth: 'flat', sweat: 0}, cl((world - Z.gus2 - .1) / .12)) as Expr;
      g = blink(talk('gus', t, g), world, 31, [], speaking('gus', t) || hit);
      await gus.draw(extra('bigguy', {expr: g, under: pyjamas(), on: sleepMask(), arms: [[[-98, 172], [-156, 222], [-92, 196]], [[98, 172], [156, 222], [92, 196]]], head: [noise(world, 32) * 4, vg * 6 + 12 * Math.exp(-(t - E.gus) * 7), -3 + noise(world * .9, 34) * 3]} as never), near < 2.6 ? 3 : 2.4);
      gus.pivot.position.set(-.46, lerp(UP + .1, SIT, sit), 0); burger.g.visible = t >= E.serve; burger.g.position.set(-.4, TABLE + .012 + .16 * (1 - cl((t - E.serve) / .07)), .62);
    }
    // ---- light: a freeze is cold
    hemi.intensity = lerp(1.7, 1.5, cold01); sun.intensity = lerp(2.1, 1.25, cold01); hemi.color.set('#fff4e0').lerp(new THREE.Color('#8b9be8'), cold01); hemi.groundColor.set('#e9b79a').lerp(new THREE.Color('#7f78b8'), cold01);
    sun.position.set(place - 3, 5, 6); sun.target.position.set(place, 0, 0); sun.target.updateMatrixWorld();
    // ---- camera, held by a human
    const shake = [E.freeze, E.freeze2, E.apron + .12, E.pic, E.flash].reduce((n, a) => n + (t >= a ? Math.exp(-(t - a) * 10) * .02 : 0), 0), hand = .006 * q.d;
    cam.position.set(q.p[0] + Math.sin(q.yaw) * q.d + noise(t * 1.2, 91) * hand + shake * Math.sin(t * 90), q.p[1] + q.up + noise(t * 1.4, 92) * hand + shake * Math.cos(t * 80), q.p[2] + Math.cos(q.yaw) * q.d); cam.lookAt(q.p[0] + noise(t * .9, 93) * hand, q.p[1] + noise(t, 94) * hand, q.p[2]);
    cam.rotation.z += noise(t * .6, 95) * .006; view.lens?.(cam);
    renderer.render(scene, cam);
  };
}
