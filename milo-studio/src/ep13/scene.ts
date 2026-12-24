// Episode 13: "When you walk into a room and forget why". Everything is a pure function of time, so every render is identical.
import * as THREE from 'three';
import {INK} from '../ep01/store';
import {buildFiles, buildFlood, GUS} from './flood';
import {miloFront, brainFront, extra, blend, EXPR, resetIds, sandwich, rubberRing, fileCabinet, knitting, shredder} from '../characters/draw.js';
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
const U = .0024, MX = .4, WX = .26, WZ = -1.42; // Milo in the kitchen; Milo in the water next to Gus
const OPEN = c(-.12, 1.16, 0, 4.75, 0, .07), LAW = c(MX + .47, .87, 0, 1.6, 0, .03), PAIR = c(-.24, 1.32, -1.5, 4.25, 0, .05);
const CAMS: [number, number, Cam][] = [
  [0, 0, OPEN], // one finger up, nothing behind the eyes, everything behind the back
  cut(A.gus1 - .08, c(-.72, 1.2, -1.7, 3.5, 0, .04)),
  cut(E.freeze, c(MX + .22, 1.12, 0, 3.2, 0, .04)), cut(A.brain1 - .08, c(MX + .4, .98, 0, 2.2, 0, .03)), cut(A.milo3 - .08, c(MX + .12, 1.05, 0, 2.7, 0, .03)), cut(A.brain2 - .06, LAW),
  cut(E.unfreeze, c(-.02, 1.1, 0, 4.4, 0, .06)), cut(E.back, PAIR), cut(A.milo5 - .1, c(WX - .06, 1.12, WZ, 2.6, 0, .03)),
  cut(E.pic, c(-.24, 1.32, -1.5, 4.3, 0, .05)), cut(E.spit - .02, c(GUS[0] + .1, 1.14, GUS[2], 2.7, 0, .03)), cut(A.milo6 - .1, c(WX - .06, 1.12, WZ, 2.6, 0, .03)),
  cut(E.run, c(-.06, 1.12, 0, 4.5, 0, .06)), [E.freeze2 + .15, A.milo7 - .15, c(MX + .1, 1.08, 0, 2.7, 0, .03)], cut(A.brain3 - .06, c(MX + .5, .9, 0, 1.75, 0, .03)), cut(E.tail, OPEN),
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
  const room = buildFlood(), files = buildFiles(); scene.add(room.root, files.g);
  const milo = new CutOut(U, [MX, 0, .1]), gus = new CutOut(U, GUS, .01), gran = new CutOut(U, [0, 0, -1.2], .01), old = [[-1.04, -1.3, -8, -1.3], [-.31, -1.22, 7, -.24], [-.67, -.96, -3, .72]].map(([x, z, r, x2]) => ({cut: new CutOut(U, [x, 0, z], .01), x, r, x2})), fly = new CutOut(U, [0, 0, -1], .01); scene.add(milo.pivot, gus.pivot, gran.pivot, fly.pivot, ...old.map((q) => q.cut.pivot));
  files.g.traverse((q) => { q.renderOrder = 6; }); fly.mesh.renderOrder = 7;
  const cam = new THREE.PerspectiveCamera(40, view.w / view.h, .05, 60); scene.add(cam);

  const L = (a: number[][], b: number[][], k: number) => a.map((p, i) => p.map((v, j) => Math.round(lerp(v, b[i][j], k) * 10) / 10));
  type Pose = [number[][], number[][]];
  const HL = [[-98, 172], [-150, 232], [-132, 300]], HR = [[98, 172], [150, 232], [132, 300]];
  const MARM: Record<string, Pose> = {hang: [HL, HR], idea: [[[-98, 172], [-196, 214], [-196, 96]], HR], ask: [[[-98, 172], [-186, 262], [-196, 206]], [[98, 172], [180, 270], [196, 214]]], carry: [[[-98, 172], [-172, 236], [-168, 150]], [[98, 172], [60, 268], [-70, 196]]], thumb: [[[-98, 172], [-206, 230], [-222, 118]], [[98, 172], [206, 230], [222, 118]]], run: [[[-98, 172], [-180, 236], [-120, 270]], [[98, 172], [180, 220], [170, 150]]]};
  const MARMS: [number, string][] = [[-9, 'idea'], [A.milo2 - .1, 'ask'], [A.brain1, 'hang'], [E.unfreeze, 'idea'], [E.dash, 'run'], [E.dash + .32, 'carry'], [E.pic - .12, 'thumb'], [A.milo6 - .1, 'idea'], [E.run, 'run'], [E.freeze2 - .1, 'idea'], [E.freeze2 + .5, 'hang'], [E.tail - .5, 'idea']];
  const pick = (list: [number, string][], set: Record<string, Pose>, t: number, snap: number[] = [], f = 1.7, d = 13): Pose => { let i = 0; while (i + 1 < list.length && t >= list[i + 1][0]) i++; const a = set[list[i][1]], b = set[list[Math.max(0, i - 1)][1]], k = !i || snap.includes(list[i][0]) ? 1 : spring(t, list[i][0], f, d); return [L(b[0], a[0], k), L(b[1], a[1], k)]; };
  const X = (e: object) => e as unknown as Expr;
  const blank = X({...EXPR.stare, lid: .1, look: [0, -3], pup: 9, mouth: 'flat', brow: [-10, -10, 0]});
  const FACES: [number, string | Expr][] = [[-9, blank], [A.milo1 - .06, X({...EXPR.confused, look: [6, -12]})], [Z.milo1 + .1, blank], [E.freeze + .05, X({...EXPR.panic, pup: 9, mouth: 'flat', sweat: 0})], [A.milo2 - .1, X({...EXPR.confused, look: [15, 0]})], [A.brain1, X({...EXPR.stare, lid: .1, look: [15, 0]})], [A.milo3 - .08, X({...EXPR.confused, look: [14, -4]})], [Z.brain2 - .15, X({...EXPR.winning, look: [12, 0]})],
    [E.unfreeze, X({...EXPR.winning, look: [0, -4]})], [E.dash, X({...EXPR.winning, look: [15, 0], mouth: 'grin'})], [E.dash + .3, X({...EXPR.winning, look: [-15, 0], mouth: 'grin'})], [E.back, X({...EXPR.proud, look: [-14, 0]})], [A.milo5 - .1, X({...EXPR.proud, lid: .2, look: [-14, 0]})], [E.pic, X({...EXPR.sweet, look: [0, 0], mouth: 'grin'})], [E.spit, X({...EXPR.panic, look: [-14, 0]})], [A.milo6 - .1, X({...EXPR.winning, look: [-8, 0]})], [E.run, X({...EXPR.certain, look: [12, 0], mouth: 'flat', tuft: 0})]];
  const face = (t: number): Expr => { let i = 0; while (i + 1 < FACES.length && t >= FACES[i + 1][0]) i++; return blend(i ? FACES[i - 1][1] : FACES[0][1], FACES[i][1], i ? cl((t - FACES[i][0]) / .1) : 1) as Expr; };

  /** How deep the living room is. It only goes up. */
  const depth = (w: number) => { const k: [number, number][] = [[0, .43], [E.freeze, .5], [E.dash, .53], [E.back, .64], [E.pic, .68], [E.pic + .7, .74], [E.run, .76], [99, .76]]; if (w < 0) return .43; let i = 0; while (w >= k[i + 1][0]) i++; return lerp(k[i][1], k[i + 1][1], (w - k[i][0]) / (k[i + 1][0] - k[i][0])); };
  const float = (y: number, level: number) => level - (452 - y) * U;
  return async (f: number) => {
    // The last part is the moment BEFORE frame 0: time runs up to zero, so the end joins the start exactly.
    const t = f / FPS >= E.tail ? f / FPS - timing.duration : f / FPS;
    const cold01 = STOPS.reduce((k, [a, b]) => Math.max(k, seg(t, a, a + .18) * (1 - seg(t, b, b + .12))), 0), q = camera(t), near = q.d, frozen = STOPS.some(([a, b]) => t >= a && t < b);
    const world = STOPS.reduce((w, [a, b]) => (t >= a && t < b ? a : w), t), w = world, inside = (a: number, b: number) => t >= a && t < b, res = near < 1.9 ? 3.4 : near < 2.8 ? 2.8 : 2.2, wet = inside(E.back, E.run), level = depth(w); resetIds();
    room.kitchen.visible = !wet; room.tick(w, level);
    files.g.visible = false; if (inside(E.freeze + .45, E.unfreeze)) files.at(t - E.freeze - .45, MX + .66, .98, 1.25);

    // ---- Milo
    const dash = inside(E.dash, E.back), run = inside(E.run, E.freeze2 + .05), step = dash || run ? Math.sin(t * 34) : 0; let x = MX, y = 0, z = .1;
    if (dash) { const a = t - E.dash; x = a < .3 ? lerp(MX, 1.75, seg(a, 0, .3) ** .8) : lerp(1.75, -1.0, cl((a - .32) / .66)); z = a < .3 ? .1 : lerp(.55, -.2, cl((a - .5) / .45)); y = Math.max(0, .42 * (1 - ((x + .27) / .55) ** 2)); if (a < .3) y = 0; }
    if (run) { const k = cl((t - E.run) / .66); x = lerp(-.85, MX, k); z = lerp(-.5, .1, cl(k * 1.6)) + .5 * Math.sin(Math.PI * k) * 0; y = Math.max(0, .42 * (1 - ((x + .27) / .4) ** 2)); }
    if (wet) { x = WX; z = WZ; y = .17 + .008 * Math.sin(w * 3); if (t < E.back + .25) x = lerp(WX + .5, WX, seg(t, E.back, E.back + .25)); }
    milo.pivot.position.set(x, y + .035 * Math.abs(step), z); milo.mesh.renderOrder = wet ? 0 : 5;
    const vm = loud('milo', t), jolt = [E.freeze, E.unfreeze, E.spit, E.freeze2 + .1].reduce((n, a) => n + (t > a ? Math.exp(-(t - a) * 9) * Math.sin((t - a) * 34) : 0), 0);
    let e = face(t); const gone = seg(t, E.freeze2 + .25, E.freeze2 + 1.05); if (t >= E.freeze2) e = blend(X({...EXPR.certain, look: [0, 0], mouth: 'flat', tuft: 0}), t > A.milo7 ? X({...blank, look: [t > A.brain3 - .1 && t < E.tail - .5 ? 12 : 4, 0]}) : blank, gone) as Expr;
    e = eyes(e, dart(t, 3, e.pup < 10 ? 1.5 : 3)); e = blink(talk('milo', t, e), t, 5, [E.freeze2 + 1.02, .62], speaking('milo', t) || (Math.abs(t) < .3) || inside(E.pic, E.pic + .8) || inside(E.run, E.freeze2 + 1) || dash); e = X({...e, tuft: (e.tuft ?? 0) * .5 + noise(t * 1.6, 14) * 7 - jolt * 20 - (dash || run ? 30 : 0) + 26 * gone * (t > 0 ? 1 : 0)});
    const base = [[-9, 7], [E.freeze, 0], [A.milo2 - .1, 7], [A.brain1, 4], [A.milo3 - .08, 8], [E.unfreeze, -4], [E.back, -6], [E.pic, 3], [E.spit, -6], [A.milo6 - .1, 0], [E.freeze2 + .4, 7]]; let b0 = base[0][1]; for (const [a, v] of base) if (t >= a) b0 = lerp(b0, v, Math.min(1.12, spring(t, a, 1.4, 9)));
    // ---- Brain, head of records
    const rise = t < 0 ? 1 - ease((t + timing.duration - E.tail) / .2) : t < E.dash ? Math.max(0, spring(t, E.freeze + .2, 2.1, 10)) * (1 - seg(t, E.dash - .1, E.dash)) : Math.max(0, spring(t, E.freeze2 + .55, 2.1, 10)); let brain: string | null = null;
    if (rise > .01) {
      const late = t < 0 || t > E.freeze2, vb = loud('brain', t), search = inside(E.freeze + .4, A.brain1 - .15); let b = track(t < 0 ? 99 : t, [[0, 'confused'], [E.freeze, 'confused'], [E.freeze + .4, 'panic'], [A.brain1 - .15, 'offended'], [A.milo3, 'scheming'], [A.brain2 - .1, 'certain'], [E.unfreeze, 'selling'], [E.freeze2, 'certain'], [A.brain3 - .1, 'proud']]);
      b = X({...b, sweat: search ? 1 : 0, ...(search ? {look: [14, 14] as [number, number]} : {}), ...(inside(A.brain1 - .15, A.milo3 - .1) ? {look: [13, 12] as [number, number]} : {})}); b = blink(talk('brain', t, eyes(b, dart(t, 8, 3))), t, 9, [], speaking('brain', t) || search || b.lid >= 1);
      const s = search ? Math.sin(t * 27) : 0, arms = late ? [[[-70, 168], [-138, 230], [-20, 206], -10], [[70, 168], [128, 214], [168, 152 - vb * 10], -30]] : search ? [[[-70, 168], [-60, 240], [84, 110 + 50 * Math.min(0, s)], -40], [[70, 168], [190, 220], [176, 100 - 60 * Math.max(0, s)], -90]] : [[[-70, 168], [-140, 220], [-190, 160 - vb * 14], 200], [[70, 168], [120, 226], [96, 118], -40]];
      const k = seg(t, A.brain3 - .15, Z.brain3 + .35), over = late ? shredder('WHY', k, t > 0 && k > .02 ? .2 + k + .001 * Math.floor(t * 30) : 0, k > 0 && k < 1 ? 1.5 * Math.sin(t * 60) : 0, .92) : fileCabinet(Math.max(0, spring(t, E.freeze + .38, 2, 9)), t > A.brain1 - .2 ? 1 : 0, .95);
      brain = brainFront({expr: b, arms, head: noise(t * 1.4, 22) * 4 + vb * 7 * hash(Math.floor(t * 2.6) + 5) + s * 5, over} as never) as string;
    }
    // ---- the snack
    const has = inside(E.dash + .3, E.pic - .1), shove = seg(t, E.pic - .18, E.pic), under = '', over = has ? sandwich(-150 - 30 * (wet ? 1 : 0), 142 - vm * 6, -8 + 3 * Math.sin(t * 5), .92) : '';
    const pts = pick(MARMS, MARM, t, [E.unfreeze], 1.5, 14).map((a, n) => a.map(([ax, ay], j) => [ax + (j ? noise(t * 1.1, 60 + n + j) * 3 : 0) + (run || (dash && !has) ? (j === 2 ? 40 * step * (n ? -1 : 1) : 0) : 0), ay - (inside(E.unfreeze, E.dash) && !n && j === 2 ? 22 * Math.sin(cl((t - E.unfreeze) / .3) * Math.PI) : 0)]));
    const up = t < A.milo2 - .1 || inside(E.unfreeze, E.dash) || inside(A.milo6 - .1, E.run) || inside(E.freeze2 - .05, E.freeze2 + .62) || t > E.tail - .42, thumbs = inside(E.pic - .06, E.spit), arms = pts.map((a, n) => up && !n ? [...a, 84] : thumbs ? [...a, 72, 25] : a);
    await milo.draw(miloFront({expr: e, arms, brain, rise, step: dash || run ? [26 * Math.max(0, step), 26 * Math.max(0, -step)] : [0, 0], head: [noise(t * .7, 12) * 4, noise(t * 1.1, 13) * 3 - jolt * 8 + vm * 6, b0 + noise(t * .9, 11) * 1.4 + jolt * 3 + vm * 3 * hash(Math.floor(t * 2.2)) + (dash || run ? 5 * step : 0)], under, over} as never) as string, res);
    const br = noise(t * .8, 16); milo.mesh.scale.set(1 - br * .004, 1 + br * .007 + jolt * .02, 1);

    // ---- Gus, load-bearing
    const vg = loud('gus', t), fed = inside(E.pic, E.spit), shake = 3 * Math.sin(w * 41); let g = X({...EXPR.panic, look: [14, 6], sweat: 0, pup: 11, mouth: 'grin'}); if (inside(E.back, E.pic)) g = X({...EXPR.stare, look: [15, 6], lid: .3, pup: 12}); else if (fed) g = X({...EXPR.stare, look: inside(A.grandma1 - .3, E.spit) ? [4 + 10 * Math.sin((t - A.grandma1) * 1.4), 8] : [0, 0], lid: .4, pup: 11}); else if (inside(E.spit, E.run)) g = X({...EXPR.panic, look: [12, 0], pup: 8, sweat: 0, mouth: 'open'});
    g = blink(talk('gus', t, g), w, 31, [E.pic + 1.1], speaking('gus', t) || frozen || Math.abs(t) < .3);
    const hands = [[[-98, 172], [-214, 30], [-92, -196 + shake]], [[98, 172], [214, 30], [92, -196 - shake]]];
    await gus.draw(extra('bigguy', {expr: g, head: [noise(w * .9, 32) * 3, vg * 7 + 4, noise(w * .7, 34) * 3 + (fed ? 0 : 3) + .8 * shake], arms: hands, over: fed || inside(E.pic - .1, E.pic) ? sandwich(lerp(300, 0, shove), lerp(150, 104, shove), lerp(-8, 0, shove), .7) : ''} as never), res);
    gus.pivot.position.y = .09 * seg(t, E.spit, E.spit + .15) * (t < E.run ? 1 : 0);
    // ---- three earlier attempts, still floating
    for (const [i, o] of old.entries()) { o.cut.pivot.visible = near < 6; await o.cut.draw(sandwich(0, 300, 0, .6) as string, 2); o.cut.pivot.position.set((wet ? o.x2 : o.x) + .03 * Math.sin(w * .9 + i * 2), float(318, level) + .014 * Math.sin(w * 2.6 + i * 1.9), o.cut.pos[2]); o.cut.mesh.rotation.z = 0; o.cut.pivot.rotation.z = (o.r + 4 * Math.sin(w * 1.9 + i)) * Math.PI / 180; }
    // ---- and the fourth
    const a = t - E.spit; fly.pivot.visible = a > 0 && a < .75; if (fly.pivot.visible) { await fly.draw(sandwich(0, 300, 0, .8, 1) as string, 2.4); fly.pivot.position.set(GUS[0] + 1.0 * a, .52 + 1.5 * a - 2.6 * a * a, GUS[2] + .2 + 1.6 * a); fly.pivot.scale.setScalar(1 + .3 * a); }
    // ---- Grandma, having a lovely time
    gran.pivot.visible = inside(E.pic + .8, E.run); if (gran.pivot.visible) {
      const u = (t - E.pic - .8) / (E.spit - E.pic - .8), vn = loud('grandma', t); gran.pivot.position.set(lerp(-1.55, .42, u ** .75), float(338, level) + .015 * Math.sin(w * 2.4), -1.1); gran.pivot.rotation.z = .035 * Math.sin(w * 2.1); let h = X({...EXPR.sweet, look: [4, 8], mouth: 'smirk'}); h = blink(talk('grandma', t, h), w, 37, [], speaking('grandma', t)); const kn = Math.sin(w * 11);
      await gran.draw(extra('grandma', {expr: h, head: [0, vn * 6, 3 * Math.sin(w * 1.7)], arms: [[[-98, 180], [-158, 254], [-76, 232 + kn * 8]], [[98, 180], [158, 254], [76, 232 - kn * 8]]], over: (rubberRing() as string) + knitting(kn)} as never), res);
    }
    // ---- light: a freeze is cold
    hemi.intensity = lerp(1.7, 1.5, cold01); sun.intensity = lerp(2.1, 1.25, cold01); hemi.color.set('#fff4e0').lerp(new THREE.Color('#8b9be8'), cold01); hemi.groundColor.set('#d9b79a').lerp(new THREE.Color('#7f78b8'), cold01);
    // ---- camera, held by a human
    const shake2 = ([[E.freeze, 1], [E.unfreeze, .5], [E.back, .6], [E.pic, .8], [E.spit, 1], [E.freeze2 + .1, .8]] as const).reduce((n, [k, v]) => n + (t >= k ? Math.exp(-(t - k) * 9) * .016 * v : 0), 0), shakeCam = shake2, hand = .006 * q.d;
    cam.position.set(q.p[0] + Math.sin(q.yaw) * q.d + noise(t * 1.2, 91) * hand + shakeCam * Math.sin(t * 90), q.p[1] + q.up + noise(t * 1.4, 92) * hand + shakeCam * Math.cos(t * 80), q.p[2] + Math.cos(q.yaw) * q.d); cam.lookAt(q.p[0] + noise(t * .9, 93) * hand, q.p[1] + noise(t, 94) * hand, q.p[2]);
    cam.rotation.z += noise(t * .6, 95) * .006; view.lens?.(cam);
    renderer.render(scene, cam);
  };
}
