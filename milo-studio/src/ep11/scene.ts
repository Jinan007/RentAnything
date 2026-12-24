// Episode 11: "When you push a door that says PULL". Everything is a pure function of time, so every render is identical.
import * as THREE from 'three';
import {INK} from '../ep01/store';
import {buildEntrance, SIGN} from './entrance';
import {miloFront, miloFlat, brainFront, extra, blend, EXPR, resetIds, cheekOnGlass, tinyFlag, hairCloud, mug} from '../characters/draw.js';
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
const U = .0024, MX = -.08, GLASS = -.13, DX = -.98, DU = .00225, FLAT = 1.35; // Milo behind the door, Denise beside it, and where he ends up
const OPEN = c(-.4, 1.32, 0, 4.95, 0, .05), WIDE = c(-.33, 1.32, 0, 4.5, 0, .05), LAW = c(MX + .49, .84, -.1, 1.55, 0, .03), DEN = c(DX + .08, 1.0, .2, 2.7, 0, .05), FACE = c(MX, .99, 0, 2.4, 0, .03);
const CAMS: [number, number, Cam][] = [
  [0, 0, OPEN], // a face on the glass, and the word above it
  [A.denise1 - .3, A.denise1 + .1, c(-.36, 1.26, 0, 4.15, 0, .04)],
  cut(E.freeze, c(MX + .12, 1.3, 0, 3.0, 0, .04)), cut(A.brain1 - .08, c(MX + .16, 1.12, 0, 2.35, 0, .03)), cut(A.brain2 - .06, LAW),
  cut(E.unfreeze, c(MX, 1.14, 0, 3.0, 0, .04)), cut(A.denise2 - .12, DEN), cut(A.milo5 - .14, FACE), cut(E.crack - .06, c(-.1, 1.2, .5, 4.4, 0, .16)),
  cut(E.perch - .2, c(MX + .06, .62, FLAT, 2.75, 0, .3)), cut(A.brain3 - .06, c(.27, .5, FLAT, 2.4, 0, .2)), cut(E.enter + .02, c(MX, 1.28, .9, 4.3, 0, .12)),
  cut(E.new, WIDE), cut(E.freeze2, c(MX + .1, 1.42, 0, 3.0, 0, -.1)), cut(A.brain4 - .06, LAW), cut(E.unfreeze2, c(-.1, 1.3, 0, 3.3, 0, .04)), cut(A.denise4 - .12, c(-.33, 1.32, 0, 4.2, 0, .04)), cut(E.tail, OPEN),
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
  const shop = buildEntrance(); scene.add(shop.root);
  const milo = new CutOut(U, [MX, 0, GLASS], .4), flat = new CutOut(U, [MX, .09, FLAT], .01), denise = new CutOut(DU, [DX, 0, .3], .36), gran = new CutOut(U, [MX, 0, 0], .36), dust = new CutOut(U * 2.1, [MX, -.2, FLAT + .4], .01); scene.add(milo.pivot, flat.pivot, denise.pivot, gran.pivot, dust.pivot);
  const cam = new THREE.PerspectiveCamera(40, view.w / view.h, .05, 60); scene.add(cam);

  const L = (a: number[][], b: number[][], k: number) => a.map((p, i) => p.map((v, j) => Math.round(lerp(v, b[i][j], k) * 10) / 10));
  type Pose = [number[][], number[][]];
  const CUP = [[-98, 172], [-172, 262], [-104, 236]], RIGHT = [[98, 172], [150, 232], [132, 300]];
  const DARM: Record<string, Pose> = {rest: [CUP, RIGHT], tap: [CUP, [[98, 172], [250, 40], [230, -318]]], sip: [[[-98, 172], [-190, 230], [-62, 146]], RIGHT]};
  const DARMS: [number, string][] = [[-9, 'rest'], [A.denise1 - .4, 'tap'], [E.unfreeze, 'rest'], [Z.denise2 + .02, 'sip'], [E.crack, 'rest'], [E.new, 'tap'], [E.freeze2 + .01, 'tap'], [E.unfreeze2 + .2, 'rest'], [A.denise4 - .1, 'tap'], [E.flip + .45, 'rest']];
  const MARM: Record<string, Pose> = {hang: [[[-98, 172], [-150, 232], [-136, 300]], RIGHT], push: [[[-98, 172], [-236, 214], [-196, 92]], [[98, 172], [240, 224], [200, 112]]], low: [[[-98, 172], [-236, 214], [-196, 92]], [[98, 172], [206, 296], [178, 238]]], grab: [[[-98, 172], [-206, 246], [-252, 62]], [[98, 172], [-10, 300], [-244, 134]]], back: [[[-98, 172], [-206, 250], [-150, 170]], [[98, 172], [206, 250], [150, 170]]]};
  const MARMS: [number, string][] = [[-9, 'back'], [-.14, 'push'], [E.freeze + .1, 'hang'], [E.unfreeze - .1, 'low'], [E.new, 'hang'], [E.unfreeze2, 'grab'], [E.flip + .3, 'back']];
  const pick = (list: [number, string][], set: Record<string, Pose>, t: number, snap: number[] = [], f = 1.7, d = 13): Pose => { let i = 0; while (i + 1 < list.length && t >= list[i + 1][0]) i++; const a = set[list[i][1]], b = set[list[Math.max(0, i - 1)][1]], k = !i || snap.includes(list[i][0]) ? 1 : spring(t, list[i][0], f, d); return [L(b[0], a[0], k), L(b[1], a[1], k)]; };
  const X = (e: object) => e as unknown as Expr;
  const FACES: [number, string | Expr][] = [[-9, X({...EXPR.certain, look: [0, -4], lid: .2, mouth: 'flat', tuft: -10})], [-.1, X({...EXPR.fake, mouth: 'wobble', look: [-13, 0], sweat: 1})], [Z.milo1 + .02, X({...EXPR.panic, eye: 1.1, pup: 8, look: [-13, -2], sweat: 1})], [A.denise1 + .2, X({...EXPR.panic, pup: 7, look: [-6, -18], sweat: 1})], [E.freeze + .02, X({...EXPR.panic, pup: 4})], [A.milo2 - .1, X({...EXPR.panic, pup: 9, look: [15, 0], sweat: 0, mouth: 'flat'})], [A.brain1, X({...EXPR.confused, look: [15, 0]})],
    [E.unfreeze, X({...EXPR.fake, look: [-14, 0], sweat: 2})], [A.milo5 - .14, X({...EXPR.fake, look: [-15, 0], pup: 8, sweat: 2})], [E.crack, X({...EXPR.panic, pup: 4})], [E.land, X({...EXPR.stare, look: [0, 0], lid: .3, pup: 11})], [A.brain3 - .06, X({...EXPR.stare, look: [14, -6], lid: .34, pup: 11})], [E.enter, X({...EXPR.stare, look: [0, -16], lid: .2, pup: 10})], [E.stand, X({...EXPR.dying, mouth: 'sad', look: [0, 6]})],
    [E.new, X({...EXPR.stare, look: [-14, -8], lid: .28})], [E.slap, X({...EXPR.panic, pup: 8, look: [0, -18], sweat: 0, mouth: 'flat'})], [A.milo6 - .12, X({...EXPR.confused, look: [4, -18], pup: 12})], [Z.milo6 + .05, X({...EXPR.confused, look: [15, 0], pup: 12})], [E.unfreeze2, X({...EXPR.certain, look: [-14, 0], lid: .34, mouth: 'smirk'})], [Z.milo7 + .02, X({...EXPR.panic, eye: 1.05, lid: .1, pup: 8, look: [-10, 4], sweat: 2, mouth: 'fake'})], [E.flip + .24, X({...EXPR.confused, look: [4, -18], pup: 12})]];
  const face = (t: number): Expr => { let i = 0; while (i + 1 < FACES.length && t >= FACES[i + 1][0]) i++; return blend(i ? FACES[i - 1][1] : FACES[0][1], FACES[i][1], i ? cl((t - FACES[i][0]) / .1) : 1) as Expr; };

  const tf = (a: string, s: string) => `<g transform="${a}">${s}</g>`;
  return async (f: number) => {
    // The last part is the moment BEFORE frame 0: time runs up to zero, so the end joins the start exactly.
    const t = f / FPS >= E.tail ? f / FPS - timing.duration : f / FPS;
    const cold01 = STOPS.reduce((k, [a, b]) => Math.max(k, seg(t, a, a + .18) * (1 - seg(t, b, b + .12))), 0), q = camera(t), near = q.d, frozen = STOPS.some(([a, b]) => t >= a && t < b);
    const world = STOPS.reduce((w, [a, b]) => (t >= a && t < b ? a : w), t), inside = (a: number, b: number) => t >= a && t < b, res = near < 1.7 ? 3.4 : near < 2.8 ? 2.8 : 2.2; resetIds();
    const down = inside(E.crack, E.new) ? cl((t - E.crack) / (E.land - E.crack)) ** 2.4 : 0, floored = inside(E.land, E.new), upside = !floored;
    // ---- the door and its sign
    shop.hinge.rotation.x = down * Math.PI / 2 * (1 - (floored ? .05 * Math.abs(Math.sin((t - E.land) * 16)) * Math.exp(-(t - E.land) * 6) : 0)); shop.hinge.position.y = .05 * down; shop.crack(inside(E.crack, E.new));
    const pushing = t < E.freeze && t > -.1 || inside(E.unfreeze, E.crack), pulling = inside(Z.milo7, E.flip + .1), strain = pushing || pulling ? 1 : 0, jig = strain ? Math.sin(t * 61) * .0035 * (inside(A.milo5, E.crack) ? 2.4 : 1) : 0; if (upside && !down) shop.hinge.position.set(jig, 0, pulling ? -.012 - jig : jig); else shop.hinge.position.set(0, .05 * down, 0);
    const pl = shop.plate, flip = seg(t, E.flip, E.flip + .24), fixed = t >= E.slap ? 'PUSH' : 'PULL'; shop.words(fixed, 'PULL'); pl.visible = !inside(E.new, E.slap); pl.rotation.set(0, 0, 0); pl.scale.setScalar(1);
    if (inside(E.crack, E.new)) { const y0 = SIGN[1], a = down * Math.PI / 2, u = cl((t - E.land) / (E.perch - E.land)), top = .09 + (452 - 138) * U + .17, w = t - E.perch, off = seg(t, E.enter, E.enter + .3); // up it goes, and down on his head
      if (t < E.land) { pl.position.set(SIGN[0], Math.cos(a) * y0 + .06, Math.sin(a) * y0 + .06); pl.rotation.x = a; }
      else { pl.position.set(lerp(SIGN[0], MX, u) - off * 1.3, lerp(.1, top, u) + 4.6 * u * (1 - u) * .5 - off * off * .8, lerp(y0, FLAT + .03, u)); pl.rotation.set((1 - u) * (Math.PI / 2 - Math.PI * 2), 0, (w > 0 ? .16 * Math.sin(w * 13) * Math.exp(-w * 4) + .05 : u * .05) + off * 1.6); pl.scale.setScalar(lerp(1, .86, u)); } }
    else { const slam = t >= E.slap ? Math.exp(-(t - E.slap) * 16) : 0, tap = inside(A.denise1 - .16, A.denise1 + .3) ? .05 * Math.sin((t - A.denise1) * 48) * Math.exp(-Math.max(0, t - A.denise1) * 8) : 0; pl.position.set(SIGN[0] + shop.hinge.position.x, SIGN[1], .075 + .3 * Math.sin(Math.PI * flip)); pl.rotation.set(0, flip * Math.PI, tap + .02 * strain * Math.sin(t * 37)); pl.scale.setScalar(1 + .3 * slam); }

    // ---- Brain
    const rise = t < E.freeze ? 0 : Math.max(0, spring(t, E.freeze + .2, 2.1, 10)) * (1 - seg(t, E.flip + .1, E.flip + .5)) * (t < 0 ? 0 : 1), flagged = inside(E.flag, E.new); let brain: string | null = null;
    if (rise > .01) {
      let b = track(t, [[0, 'scheming'], [A.brain1 - .08, 'certain'], [A.milo3, 'scheming'], [A.brain2 - .1, 'certain'], [E.unfreeze, 'selling'], [A.denise2, 'scheming'], [E.crack, 'panic'], [E.perch - .2, 'certain'], [A.brain3 - .1, 'selling'], [E.enter, 'proud'], [E.new, 'stare'], [E.slap, 'offended'], [A.brain4 - .1, 'whisper'], [E.unfreeze2, 'certain'], [E.flip, 'offended']]);
      b = {...b, sweat: 0, ...(inside(E.freeze2, A.brain4 - .1) ? {look: [-10, -18]} : inside(A.brain1 - .08, A.milo3) ? {look: [-15, 0]} : inside(E.perch - .2, A.brain3 - .1) ? {look: [0, 0]} : {})} as Expr;
      const vb = loud('brain', t), wag = noise(t * 5, 21) * 12 * (vb > .1 ? 1 : .2) - vb * 14; b = blink(talk('brain', t, eyes(b, dart(t, 8, 3))), t, 9, [], speaking('brain', t) || inside(E.crack, A.brain3) || b.lid >= 1);
      const plant = flagged ? 60 * Math.exp(-(t - E.flag) * 14) : 0, right = flagged ? [[70, 168], [150, 236], [166, 190 - plant], -80] : inside(A.brain1 - .1, A.milo3) ? [[70, 168], [140, 220], [196, 158 + wag], -20] : [[70, 168], [128, 214], [176, 146 + wag], -62, inside(A.brain2 - .1, E.unfreeze) || inside(A.brain4 - .1, E.unfreeze2)];
      const left = inside(A.brain1 - .1, A.milo3) ? [[-70, 168], [-140, 130], [-190, 100 - wag], 200, true] : [[-70, 168], [-138, 230], [-20, 206], -10];
      brain = brainFront({expr: b, arms: [left, right], head: noise(t * 1.4, 22) * 4 + vb * 8 * hash(Math.floor(t * 2.6) + 5) - (flagged ? 7 : 0), over: flagged ? tinyFlag(166, 168 - plant, Math.sin(t * 7)) : ''} as never) as string;
    }
    // ---- Milo
    const vm = loud('milo', t), jolt = [-.1, E.freeze, E.land, E.perch, E.stand, E.freeze2, E.unfreeze2].reduce((n, a) => n + (t > a ? Math.exp(-(t - a) * 9) * Math.sin((t - a) * 34) : 0), 0);
    let e = face(t); e = eyes(e, dart(t, 3, e.pup < 8 ? 2 : 3)); e = blink(talk('milo', t, e), t, 5, [E.perch + .3, Z.grandma1 + .1], speaking('milo', t) || Math.abs(t) < .5 || frozen || inside(E.crack, A.brain3)); e = {...e, tuft: (e.tuft ?? 0) * .5 + noise(t * 1.6, 14) * 8 - jolt * 24} as Expr;
    milo.pivot.visible = upside; flat.pivot.visible = floored;
    if (upside) {
      const press = (t < E.freeze ? cl((t + .13) / .06) * (1 - .0) : 1 - seg(t, E.freeze, E.freeze + .1)) * (t < E.unfreeze ? 1 : 0) + (t >= E.unfreeze - .08 && t < E.new ? seg(t, E.unfreeze - .08, E.unfreeze + .06) : 0), pull = seg(t, E.unfreeze2, E.unfreeze2 + .2) * (1 - seg(t, E.flip + .2, E.flip + .4)), heave = strain * Math.sin(t * 7.5);
      if (press > .3 && !pulling) e = X({...e, right: {lid: Math.max(e.lid, .52)}});
      const base = [[-9, -6], [-.12, 11], [E.freeze + .02, 0], [A.milo2 - .1, 6], [E.unfreeze, 9], [A.milo5 - .14, 12], [E.new, -3], [E.slap + .05, 3], [A.milo6 - .12, -5], [Z.milo6, 6], [E.unfreeze2, -6], [Z.milo7, 9], [E.flip + .24, -4]]; let b0 = base[0][1]; for (const [a, v] of base) if (t >= a) b0 = lerp(b0, v, Math.min(1.12, spring(t, a, 1.4, 9)));
      const slide = press > .5 && pushing ? [Math.max(0, Math.sin(t * 9)) * 26, Math.max(0, -Math.sin(t * 9)) * 26] : [0, 0], hx = noise(t * .7, 12) * 4 + 12 * press + 3 * heave, hy = noise(t * 1.1, 13) * 3 - jolt * 8 + vm * 5 + press * (8 + 4 * heave);
      await milo.draw(miloFront({expr: e, arms: pick(MARMS, MARM, t, [E.new], 1.5, 15), brain, rise, head: [hx, hy, b0 + noise(t * .9, 11) * 1.4 + jolt * 3 + vm * 2 * hash(Math.floor(t * 2.2))], step: slide, on: cheekOnGlass(press, .5 + .5 * Math.sin(t * 5))} as never), res);
      const run = t < 0 ? 1 - cl((t + .27) / .16) ** 2 : 0, away = t < 0 ? .42 * run : .16 * (1 - press) + .12 * pull, br = noise(t * .8, 16);
      milo.pivot.position.set(MX + jig * 1.5, .03 * Math.max(0, jolt) + .012 * heave * press, GLASS - (down ? 0 : away)); milo.pivot.rotation.set(down * Math.PI / 2 * .94, 0, -.13 * pull * (1 + .3 * heave) + .025 * press * heave); milo.mesh.scale.set((1 - br * .004) * (1 + .045 * press + .06 * Math.max(0, jolt) * press), 1 + br * .007 + jolt * .02 - .02 * press, 1);
      if (down) milo.pivot.position.y = .09 * down;
    } else {
      const on = inside(E.stand, E.leave + .1) ? 1 : 0, puff = t - E.land;
      await flat.draw(miloFlat({expr: X({...e, look: [e.look[0], e.look[1]]}), brain, rise: 1, head: [0, noise(t, 13) * 2 - 12 * jolt + (on ? 14 : 0), 2 + noise(t * .9, 11) * 1.4 + (inside(A.brain3 - .06, E.enter) ? 5 : 0)], legs: Math.max(0, (1 - seg(t, E.enter - .05, E.enter + .1)) * (1 + .12 * Math.sin(puff * 9) * Math.exp(-puff * 2)))} as never), res);
      const sq = .1 * (spring(t, E.stand, 2.2, 8) - spring(t, E.leave, 2.2, 8)); flat.mesh.scale.set(1 + sq * .6 + .05 * jolt, 1 - sq, 1);
    }
    const dk = (t - E.land + .03) / .85; dust.pivot.visible = dk > 0 && dk < .8; if (dust.pivot.visible) { await dust.draw(tf('translate(0 430) scale(1.15 .4)', hairCloud(dk, '#f4ead6', '#d9cfc4') as string), 1.4); dust.mat.opacity = 1; }

    // ---- Denise has a coffee
    denise.pivot.visible = !floored && !(near < 1.7);
    if (denise.pivot.visible) {
      const w = world, vd = loud('denise', t), arms = pick(DARMS, DARM, w, [E.new], 1.5, 13).map((a, n) => [a[0], [a[1][0] + noise(w * 1.1, 50 + n) * 3, a[1][1] + noise(w, 52 + n) * 3], [a[2][0] + noise(w * 1.2, 54 + n) * 2, a[2][1] + noise(w * 1.3, 56 + n) * 2]]), tapping = inside(A.denise1 - .2, A.denise1 + .12) ? 16 * Math.abs(Math.sin((t - A.denise1 + .16) * 24)) : 0; arms[1][2][0] -= tapping;
      const up = t >= E.new && t < E.unfreeze2 || inside(A.denise4 - .1, E.flip + .4), e2 = blink(talk('denise', t, X({...EXPR.stare, lid: .42, look: up ? [13, -8] : [15, 0]})), w, 31, [Z.denise1 + .06, Z.denise2 + .3, Z.denise4 + .3], speaking('denise', t) || frozen || Math.abs(t) < .3);
      await denise.draw(extra('denise', {expr: e2, head: [noise(w * .6, 32) * 3, vd * 5, 3 * noise(w * .7, 34) + 3], arms, over: mug(arms[0][2][0] + 6, arms[0][2][1] - 34, 'MEH', -3, .92)} as never), res);
    }
    // ---- Grandma came to buy milk
    gran.pivot.visible = inside(E.enter, E.new);
    if (gran.pivot.visible) {
      const vg = loud('grandma', t), go = seg(t, E.enter - .1, E.stand), climb = spring(t, E.stand - .22, 1.3, 12), off = seg(t, E.leave, E.new + .15), walk = go < .97 || off > .03 ? 1 : 0, s = Math.sin(t * 15) * walk;
      const e3 = blink(talk('grandma', t, X({...EXPR.sweet, look: t < Z.grandma1 ? [0, 20] : [10, 0]})), t, 37, [], speaking('grandma', t));
      await gran.draw(extra('grandma', {expr: e3, head: [noise(t * .6, 38) * 3, vg * 6, noise(t * .7, 39) * 3 + 3 * s], arms: [[[-98, 180], [-158, 250], [-96, 280 - vg * 6]], [[98, 180], [158, 250], [96, 280 - vg * 6]]], step: [Math.max(0, s) * 26, Math.max(0, -s) * 26]} as never), 2.4);
      gran.pivot.position.set(MX + .02 + .95 * off, .74 * climb * (1 - off * .95), lerp(-1.3, FLAT + (climb > .5 ? .03 : -.06), go) + .3 * off); gran.mesh.position.y = .02 * Math.abs(s);
    }
    // ---- light: a freeze is cold
    hemi.intensity = lerp(1.7, 1.5, cold01); sun.intensity = lerp(2.1, 1.25, cold01); hemi.color.set('#fff4e0').lerp(new THREE.Color('#8b9be8'), cold01); hemi.groundColor.set('#d9b79a').lerp(new THREE.Color('#7f78b8'), cold01);
    // ---- camera, held by a human
    const shake = ([[-.1, .7], [E.freeze, 1], [E.crack, 1], [E.land, 3], [E.perch, .6], [E.stand, .6], [E.slap, .8], [E.freeze2, 1], [E.flip + .22, .4]] as const).reduce((n, [a, k]) => n + (t >= a ? Math.exp(-(t - a) * 9) * .016 * k : 0), 0), hand = .006 * q.d;
    cam.position.set(q.p[0] + Math.sin(q.yaw) * q.d + noise(t * 1.2, 91) * hand + shake * Math.sin(t * 90), q.p[1] + q.up + noise(t * 1.4, 92) * hand + shake * Math.cos(t * 80), q.p[2] + Math.cos(q.yaw) * q.d); cam.lookAt(q.p[0] + noise(t * .9, 93) * hand, q.p[1] + noise(t, 94) * hand, q.p[2]);
    cam.rotation.z += noise(t * .6, 95) * .006; view.lens?.(cam);
    renderer.render(scene, cam);
  };
}
