// Episode 14: "When you say 'new year, new me'". Everything is a pure function of time, so every render is identical.
import * as THREE from 'three';
import {INK} from '../ep01/store';
import {buildConfetti, buildParty, STOOL} from './party';
import {miloFront, brainFront, extra, blend, EXPR, resetIds, partyHat, tear, donut, resolution, yearGlasses, sugar, cobweb, lastBox, zzz} from '../characters/draw.js';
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
const U = .0024, MX = .46, DX = -.56, GX = -.04, GZ = -.62, SY = STOOL[1], SZ = STOOL[2]; // Denise, Gus behind, Milo; and Milo again, up on the stool
const OPEN = c(-.03, 1.14, 0, 4.95, 0, .08), DEN = c(DX + .04, 1.06, 0, 2.7, 0, .03);
const CAMS: [number, number, Cam][] = [
  [0, 0, OPEN], // a promise in one hand, a donut in the other
  cut(A.denise1 - .08, DEN), cut(E.freeze, c(MX + .16, 1.1, 0, 3.0, 0, .04)), cut(A.brain1 - .08, c(MX + .34, 1.0, 0, 2.2, 0, .03)), cut(A.milo3 - .08, c(MX + .12, 1.05, 0, 2.6, 0, .03)), cut(A.brain2 - .06, c(MX + .5, .9, 0, 1.6, 0, .03)),
  cut(E.unfreeze, c(.05, 1.4, SZ, 4.8, 0, .04)), cut(A.gus1 - .1, c(GX - .1, 1.16, GZ, 3.1, 0, .04)),
  cut(E.jump, c(.03, 1.36, SZ, 5.3, 0, .04)), cut(A.denise2 - .1, c(DX + .02, .98, 0, 2.7, 0, .03)), cut(A.milo5 - .1, c(STOOL[0] - .06, SY + .94, SZ, 3.0, 0, .03)),
  cut(E.freeze2, c(STOOL[0] + .12, SY + .86, SZ, 2.8, 0, .03)), cut(A.brain3 - .06, c(STOOL[0] + .5, SY + .9, SZ, 1.6, 0, .03)), cut(E.unfreeze2, c(STOOL[0] - .02, SY + .86, SZ, 2.8, 0, .03)),
  cut(E.release - .1, c(.02, 1.4, SZ, 4.8, 0, .03)), cut(E.slip, c(MX + .16, 1.06, 0, 2.9, 0, .03)), cut(E.tail, OPEN),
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
  const room = buildParty(), confetti = buildConfetti(); scene.add(room.root, confetti.g);
  const milo = new CutOut(U, [MX, 0, .1]), gus = new CutOut(U, [GX, 0, GZ], .46), den = new CutOut(U, [DX, 0, .06]); scene.add(milo.pivot, gus.pivot, den.pivot);
  gus.mesh.renderOrder = 2; milo.mesh.renderOrder = den.mesh.renderOrder = 5;
  const cam = new THREE.PerspectiveCamera(40, view.w / view.h, .05, 60); scene.add(cam);

  const L = (a: number[][], b: number[][], k: number) => a.map((p, i) => p.map((v, j) => Math.round(lerp(v, b[i][j], k) * 10) / 10));
  type Pose = [number[][], number[][]];
  const HL = [[-98, 172], [-150, 232], [-132, 300]], HR = [[98, 172], [150, 232], [132, 300]], LIST = [[-98, 172], [-150, 306], [-212, 284]], DON = [[98, 172], [196, 252], [112, 262]], CLK = [[-98, 172], [-200, 40], [-216, -160]];
  const MARM: Record<string, Pose> = {vow: [LIST, DON], both: [[[-98, 172], [-170, 262], [-150, 214]], DON], climb: [[[-98, 172], [-190, 160], [-190, 40]], [[98, 172], [176, 220], [120, 132]]], push: [CLK, [[98, 172], [186, 240], [128, 176]]], hold: [CLK, [[98, 172], [180, 290], [118, 262]]], eat: [CLK, [[98, 172], [180, 216], [70, 128]]], free: [HL, HR], wait: [LIST, HR]};
  const MARMS: [number, string][] = [[-9, 'vow'], [E.freeze + .2, 'both'], [E.unfreeze, 'climb'], [E.unfreeze + .32, 'push'], [E.jump, 'hold'], [E.eat, 'eat'], [E.release, 'free'], [E.slip, 'wait'], [E.slip + .3, 'vow']];
  const pick = (list: [number, string][], set: Record<string, Pose>, t: number, snap: number[] = [], f = 1.7, d = 13): Pose => { let i = 0; while (i + 1 < list.length && t >= list[i + 1][0]) i++; const a = set[list[i][1]], b = set[list[Math.max(0, i - 1)][1]], k = !i || snap.includes(list[i][0]) ? 1 : spring(t, list[i][0], f, d); return [L(b[0], a[0], k), L(b[1], a[1], k)]; };
  const X = (e: object) => e as unknown as Expr;
  const vow = X({...EXPR.winning, look: [0, -3], mouth: 'grin'});
  const FACES: [number, string | Expr][] = [[-9, vow], [E.freeze + .05, X({...EXPR.panic, pup: 8, mouth: 'flat', sweat: 1})], [A.milo2 - .1, X({...EXPR.confused, look: [14, 4]})], [A.brain1, X({...EXPR.stare, lid: .12, look: [15, 0]})], [A.milo3 - .08, X({...EXPR.confused, look: [15, 0]})], [A.brain2, X({...EXPR.stare, lid: 0, look: [-6, -16], pup: 11})],
    [E.unfreeze, X({...EXPR.certain, look: [-12, -14], tuft: 0})], [A.milo4 - .08, X({...EXPR.winning, look: [-4, 4]})], [E.jump, X({...EXPR.stare, lid: .3, look: [0, 0], pup: 9, mouth: 'fake', sweat: 1})], [A.milo5 - .1, X({...EXPR.proud, look: [-13, 6], lid: .42})], [E.freeze2, X({...EXPR.sweet, look: [12, 17], mouth: 'flat'})], [A.milo6 - .06, X({...EXPR.sweet, look: [13, 12]})], [Z.milo6, X({...EXPR.sweet, look: [14, 2]})], [E.unfreeze2, X({...EXPR.proud, look: [0, 0], lid: .16, shine: 1})], [E.eat, X({...EXPR.victory, mouth: 'open', tuft: 0})], [E.release, X({...EXPR.sweet, look: [-10, -8], mouth: 'grin'})], [E.slip, X({...EXPR.winning, look: [-12, 2], mouth: 'smirk'})], [E.slip + .42, X({...EXPR.winning, look: [14, 10], mouth: 'o'})], [E.slip + .7, vow]];
  const face = (t: number): Expr => { let i = 0; while (i + 1 < FACES.length && t >= FACES[i + 1][0]) i++; return blend(i ? FACES[i - 1][1] : FACES[0][1], FACES[i][1], i ? cl((t - FACES[i][0]) / .1) : 1) as Expr; };

  return async (f: number) => {
    // The last part is the moment BEFORE frame 0: time runs up to zero, so the end joins the start exactly.
    const t = f / FPS >= E.tail ? f / FPS - timing.duration : f / FPS;
    const cold01 = STOPS.reduce((k, [a, b]) => Math.max(k, seg(t, a, a + .18) * (1 - seg(t, b, b + .12))), 0), q = camera(t), near = q.d, frozen = STOPS.some(([a, b]) => t >= a && t < b);
    const w = STOPS.reduce((x, [a, b]) => (t >= a && t < b ? a : x), t), inside = (a: number, b: number) => t >= a && t < b, res = near < 1.9 ? 3.4 : near < 2.8 ? 2.8 : 2.2, late = inside(E.jump, E.slip), high = inside(E.unfreeze, E.slip); resetIds();
    const PUSH = .34, min = high ? (t < E.unfreeze + .5 ? 0 : t < E.release ? PUSH * seg(t, E.unfreeze + .5, E.unfreeze + .82) + .012 * Math.sin(w * 37) : PUSH * (1 - Math.min(1.12, spring(t, E.release, 1.6, 9)))) : 0;
    room.set(w, min, late); room.stool.visible = high; confetti.g.visible = false; if (t < E.jump) confetti.at(w); else if (t >= E.release + .1) confetti.at(t - E.release - .1); if (t > E.tail) confetti.at(t);

    // ---- Milo
    const hop = high ? Math.min(1, (t - E.unfreeze) / .3) : 0; milo.pivot.position.set(high ? lerp(MX, STOOL[0], hop) : MX, high ? SY * ease(hop) + .22 * Math.sin(Math.PI * hop) : 0, high ? lerp(.1, SZ, hop) : .1);
    const vm = loud('milo', t), jolt = [E.freeze, E.unfreeze + .3, E.unfreeze + .8, E.freeze2, E.release, E.slip + .3].reduce((n, a) => n + (t > a ? Math.exp(-(t - a) * 9) * Math.sin((t - a) * 34) : 0), 0), chew = inside(E.eat + .1, E.release) ? Math.sin(t * 40) : 0;
    let e = face(t); e = eyes(e, dart(t, 3, 2.5)); e = blink(talk('milo', t, e), t, 5, [E.jump + .8], speaking('milo', t) || Math.abs(t) < .4 || inside(E.jump, E.jump + .7) || e.lid >= 1); if (inside(E.eat + .1, E.release)) e = X({...e, mouth: chew > 0 ? 'flat' : 'o'}); e = X({...e, tuft: (e.tuft ?? 0) * .5 + noise(t * 1.6, 14) * 7 - jolt * 20 + (late ? 26 : 0)});
    const base = [[-9, -4], [E.freeze, 0], [A.milo2 - .1, 7], [A.milo3 - .08, 8], [A.brain2 + .1, -5], [E.unfreeze, -9], [A.milo4 - .1, 3], [E.jump, -5], [A.milo5 - .1, -6], [E.freeze2, 7], [A.brain3 - .1, -4], [E.unfreeze2, 0], [E.eat, 5], [E.release, -4], [E.slip + .4, 6], [E.slip + .7, -4]]; let b0 = base[0][1]; for (const [a, v] of base) if (t >= a) b0 = lerp(b0, v, Math.min(1.12, spring(t, a, 1.4, 9)));
    // ---- Brain, dressed for midnight
    const rise = t < 0 ? 1 - ease((t + timing.duration - E.tail) / .2) : t < E.unfreeze + .1 ? Math.max(0, spring(t, E.freeze + .2, 2.1, 10)) * (1 - seg(t, E.unfreeze - .02, E.unfreeze + .1)) : t < E.release ? Math.max(0, spring(t, E.freeze2 + .15, 2.1, 10)) * (1 - seg(t, E.release - .15, E.release)) : Math.max(0, spring(t, E.slip, 2.4, 11)); let brain: string | null = null;
    const give = seg(t, E.slip + .12, E.slip + .32);
    if (rise > .01) {
      let b = track(t < 0 ? 99 : t, [[0, 'certain'], [E.freeze, 'certain'], [A.brain1 - .1, 'certain'], [A.milo3 - .1, 'proud'], [A.brain2 - .1, 'scheming'], [E.freeze2, 'sweet'], [A.brain3 - .1, 'dying'], [E.unfreeze2, 'proud'], [E.slip, 'selling']]); const up = seg(t, Z.brain2 - .1, Z.brain2 + .2) * (t < E.unfreeze + .2 ? 1 : 0);
      b = X({...b, sweat: 0, tuft: 0, look: up > 0 ? [lerp(b.look[0], -10, up), lerp(b.look[1], -17, up)] : b.look}); b = blink(talk('brain', t, eyes(b, dart(t, 8, 3))), t, 9, [], speaking('brain', t) || up > 0 || b.lid >= 1);
      const vb = loud('brain', t), weep = inside(A.brain3 - .2, E.unfreeze2 + .1), arms = give > 0 || t < 0 ? [[[-70, 168], [-138, 230], [-20, 206], -10], [[70, 168], [140, 214], [176, 160], -40]] : weep ? [[[-70, 168], [-138, 230], [-20, 206], -10], [[70, 168], [150, 176], [138, 84 + 6 * Math.sin(t * 9)], -120]] : [[[-70, 168], [-138, 230], [-20, 206], -10], [[70, 168], [128, 214], [176, 146 - vb * 12], -62, inside(A.brain1 - .1, A.milo3) || up > 0]];
      brain = brainFront({expr: b, arms, head: noise(t * 1.4, 22) * 4 + vb * 7 * hash(Math.floor(t * 2.6) + 5) - 8 * up + (weep ? 6 : 0), on: (yearGlasses() as string) + (weep ? tear(62, 78 + 44 * (((t - A.brain3 + .2) * 1.1) % 1), .9) : '')} as never) as string;
    }
    // ---- what he promised, and what he is holding
    const pts = pick(MARMS, MARM, t, [E.unfreeze + .32, E.eat], 1.5, 14).map((a, n) => a.map(([x, y], j) => [x + (j ? noise(w * 1.1, 60 + n + j) * 2 : 0), y + (j ? chew * 3 : 0) - (j === 2 && n && inside(E.unfreeze, E.jump) ? 0 : 0)])), lh = pts[0][2], rh = pts[1][2];
    const hasList = t < E.unfreeze || t >= E.slip, boxed = inside(E.jump, E.eat + .02), given = t < 0 || t >= E.slip + .32; let under = hasList ? resolution(lh[0] - 50, lh[1] - 74 - vm * 6, -6, .82) as string : '', over = '';
    if (t < E.jump) over = donut(rh[0] + 14, rh[1] - 44, 12, .92, 1) as string; else if (given) over = donut(rh[0] + 14, rh[1] - 44, 12, .92, 1) as string; else if (inside(E.slip + .12, E.slip + .32)) over = donut(lerp(196, rh[0] + 14, give), lerp(120, rh[1] - 44, give), 12, lerp(.5, .92, give), 1) as string;
    if (boxed) under += lastBox(20, 238, -3 + 1.5 * Math.sin(w * 2), .92, 1); else if (inside(E.eat, E.eat + .3)) over = donut(rh[0] - 16, rh[1] - 24, 12, .8, t > E.eat + .14 ? 1 : 0) as string;
    await milo.draw(miloFront({expr: e, arms: pts, brain, rise, head: [noise(t * .7, 12) * 4, noise(t * 1.1, 13) * 3 - jolt * 8 + vm * 6 + chew * 3, b0 + noise(t * .9, 11) * 1.4 + jolt * 3 + vm * 3 * hash(Math.floor(t * 2.2))], under, over, on: sugar(80)} as never) as string, res);
    const br = noise(t * .8, 16); milo.mesh.scale.set(1 - br * .004, 1 + br * .007 + jolt * .02, 1);

    // ---- Gus: awake for the good part
    const vg = loud('gus', t), asleep = inside(E.jump, E.release + .12), wake = t >= E.release + .12 && t < E.tail ? Math.max(0, spring(t, E.release + .12, 2.2, 8)) : 0, party = t < 0 || inside(0, E.freeze) || inside(A.gus1 - .1, E.jump) || wake > 0; let g = X({...EXPR.winning, look: [6, 0], mouth: 'grin'}); if (inside(E.unfreeze, A.gus1 - .1)) g = X({...EXPR.sweet, look: [12, -8], mouth: 'smirk'}); if (asleep) g = X({...EXPR.stare, lid: 0, blink: 1, brow: [0, -6, 0], mouth: Math.sin(w * 4.2) > 0 ? 'o' : 'flat'});
    g = asleep ? g : blink(talk('gus', t, g), w, 31, [], speaking('gus', t) || frozen || Math.abs(t) < .4); const cheer = party ? 1 : 0, pump = cheer * 14 * Math.sin(w * 9);
    await gus.draw(extra('bigguy', {expr: g, head: asleep ? [10, 14 + 5 * Math.sin(w * 2.1), 15 + 2 * Math.sin(w * 2.1)] : [noise(w * .6, 32) * 3, vg * 6 - 10 * Math.sin(Math.min(1, wake) * Math.PI), noise(w * .7, 34) * 3 + pump * .25], arms: party ? [[[-98, 172], [-206, 90], [-186, -40 + pump]], [[98, 172], [206, 90], [186, -40 - pump]]] : [HL, HR], on: partyHat(asleep ? 30 : 10), over: asleep ? zzz((w * .55) % 1) : ''} as never), res);
    gus.pivot.position.y = party ? .03 * Math.abs(Math.sin(w * 9)) : 0;
    // ---- Denise, who has been counting
    const vd = loud('denise', t); let d = X({...EXPR.stare, look: [15, 2], lid: .3}); if (late) d = X({...EXPR.stare, look: near < 3 ? [10, -10] : [0, 0], lid: .52, brow: [4, 6, 0]}); else if (high) d = X({...EXPR.stare, look: [15, -14], lid: .22}); if (t >= E.release + .15) d = X({...EXPR.stare, look: [0, 0], lid: .5}); d = blink(talk('denise', t, d), w, 37, [E.jump + 1.1], speaking('denise', t) || frozen || Math.abs(t) < .4);
    const cross = [[[-98, 180], [-168, 262], [-30, 246]], [[98, 180], [168, 262], [30, 262]]], ask = [[[-98, 172], [-150, 232], [-132, 300]], [[98, 180], [180, 246], [186, 160 - vd * 10]]];
    den.pivot.visible = !inside(A.gus1 - .1, E.jump);
    await den.draw(extra('denise', {expr: d, head: [noise(w * .6, 38) * 2, vd * 6 + (late ? 6 : 0), noise(w * .7, 39) * 2 + (late ? -4 : 3)], arms: inside(A.denise1 - .1, E.freeze + 3) ? ask : cross, on: partyHat(late ? -24 : 12), over: late ? cobweb(-84, 128, .95) : ''} as never), res);
    // ---- light: a freeze is cold
    hemi.intensity = lerp(1.7, 1.5, cold01); sun.intensity = lerp(2.1, 1.25, cold01); hemi.color.set('#fff4e0').lerp(new THREE.Color('#8b9be8'), cold01); hemi.groundColor.set('#d9b79a').lerp(new THREE.Color('#7f78b8'), cold01);
    if (late) { hemi.intensity *= 1.25; sun.color.set('#fff0c2'); } else sun.color.set('#fff1dc');
    // ---- camera, held by a human
    const shake = ([[0, .8], [E.freeze, 1], [E.unfreeze + .3, .7], [E.unfreeze + .82, .7], [E.freeze2, .8], [E.release + .05, 1]] as const).reduce((n, [a, k]) => n + (t >= a && a > 0 ? Math.exp(-(t - a) * 9) * .016 * k : 0), 0), hand = .006 * q.d;
    cam.position.set(q.p[0] + Math.sin(q.yaw) * q.d + noise(t * 1.2, 91) * hand + shake * Math.sin(t * 90), q.p[1] + q.up + noise(t * 1.4, 92) * hand + shake * Math.cos(t * 80), q.p[2] + Math.cos(q.yaw) * q.d); cam.lookAt(q.p[0] + noise(t * .9, 93) * hand, q.p[1] + noise(t, 94) * hand, q.p[2]);
    cam.rotation.z += noise(t * .6, 95) * .006; view.lens?.(cam);
    renderer.render(scene, cam);
  };
}
