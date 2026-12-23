// Episode 3: "5 more minutes". Everything is a pure function of time, so every render is identical.
import * as THREE from 'three';
import {INK} from '../ep01/store';
import {BED, buildBedroom, PHONE, TOP} from './bedroom';
import {miloFront, brainFront, extra, blend, EXPR, resetIds, briefcase, penDraw, hush, signingArm, judgeWig} from '../characters/draw.js';
import timing from './timing.json';
import type {View} from '../trailer/view';

export const FPS = 30, W = 1080, H = 1920, E = timing.events;
const A = Object.fromEntries(timing.lines.map((l) => [l.id, l.start])), Z = Object.fromEntries(timing.lines.map((l) => [l.id, l.end]));
/** The world stops during these; Milo and Brain don't. */
export const STOPS = [[E.freeze, E.unfreeze]];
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

/** The phone screen: day, time, and Denise, who is the alarm. */
class Screen {
  canvas = document.createElement('canvas'); tex = new THREE.CanvasTexture(this.canvas); last = '';
  constructor() { this.canvas.width = 600; this.canvas.height = 1230; this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8; }
  async draw(mode: 'ring' | 'judge' | 'snooze', svg: string, label = '') {
    const key = mode + label + svg; if (key === this.last) return; this.last = key;
    const img = new Image(600, 800); if (svg) { img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="-216 -330 432 576">${svg}</svg>`); await img.decode(); }
    const g = this.canvas.getContext('2d')!, t = (s: string, y: number, z: number, c: string) => { g.font = `${z}px "Archivo Black", Arial`; g.fillStyle = c; g.textAlign = 'center'; g.fillText(s, 300, y); };
    if (mode === 'snooze') { g.fillStyle = '#241f33'; g.fillRect(0, 0, 600, 1230); t('zzz', 420, 120, '#6b6488'); t(label, 660, 210, '#8f87b0'); }
    else { g.fillStyle = mode === 'judge' ? '#d9c3e0' : '#fbe3c4'; g.fillRect(0, 0, 600, 1230); if (svg) g.drawImage(img, 0, 330, 600, 800); g.fillStyle = '#cf3a2f'; g.fillRect(0, 1090, 600, 140); t('NO SNOOZE', 1184, 76, '#fffaf0'); t('SATURDAY', 124, 74, '#cf3a2f'); t('7:00', 306, 206, INK); }
    this.tex.needsUpdate = true;
  }
}

// ---- camera: [move starts, move lands (same time = cut), look-at, distance, yaw, height above the target]
type Cam = {p: [number, number, number]; d: number; yaw: number; up: number};
const c = (x: number, y: number, z: number, d: number, yaw = 0, up = .05): Cam => ({p: [x, y, z], d, yaw, up});
const cut = (t: number, q: Cam): [number, number, Cam] => [t, t, q];
const WIDE = c(.02, 1.0, 0, 3.48, 0, .08), CALL = c(PHONE[0] + .02, .9, .3, 2.05, .1, .04), LAW = c(.83, 1.05, 0, 1.4, -.14, .02), DUO = c(.53, 1.06, 0, 2.45, -.05, .04);
const CAMS: [number, number, Cam][] = [
  [0, 0, WIDE], // his face AND the alarm, from the very first frame
  [A.milo1 - .12, A.milo1 + .2, c(.2, 1.06, 0, 2.2, .04, .03)],
  cut(A.denise2 - .06, CALL),
  cut(E.freeze, c(.06, 1.2, 0, 3.65, 0, .02)),
  cut(A.brain1 - .04, LAW), cut(A.brain2 - .04, DUO),
  cut(A.denise3 - .06, c(PHONE[0] + .02, .92, .3, 1.95, .1, .04)),
  cut(A.brain3 - .04, c(.85, 1.02, 0, 1.25, -.14, 0)),
  cut(A.denise4 - .3, c(.05, 1.12, 0, 3.5, .03, .05)),
  cut(E.relief, c(.25, 1.08, 0, 2.0, 0, .02)),
  cut(A.brain4 - .06, c(.84, 1.05, 0, 1.3, -.14, 0)),
  cut(Z.brain4 + .02, DUO), [A.brain5 - .12, A.brain5 + .14, c(.33, 1.04, 0, 1.75, -.04, .02)],
  cut(A.denise5 - .1, c(-.28, .92, .3, 2.15, .12, .06)),
  cut(E.gavel + .14, c(.24, .82, 0, 3.7, 0, .12)),
  cut(E.read, c(.26, 1.2, 0, 1.75, 0, .02)),
  cut(A.milo3 - .3, c(.32, .73, .2, 3.3, 0, .04)),
  cut(A.brain6 - .05, c(.83, 1.1, 0, 1.45, -.14, .02)),
  cut(E.sign - .04, c(.25, -.53, 1.09, 1.8, 0, .06)),
  cut(E.unfreeze, c(.44, 1.1, 0, 2.5, -.04, .06)),
  cut(E.bed, c(.25, 1.05, 0, 2.3, 0, .03)),
  cut(E.dark, c(PHONE[0] + .02, .94, .3, 1.9, .08, .03)),
];
function camera(t: number): Cam {
  let q = CAMS[0][2];
  for (let i = 1; i < CAMS.length; i++) { const [a, b, n] = CAMS[i]; if (t < a) break; const k = a === b ? 1 : seg(t, a, b); q = {p: [0, 1, 2].map((j) => lerp(q.p[j], n.p[j], k)) as Cam['p'], d: lerp(q.d, n.d, k), yaw: lerp(q.yaw, n.yaw, k), up: lerp(q.up, n.up, k)}; }
  let i = CAMS.length - 1; while (i && t < CAMS[i][1]) i--; // never still: creep in while holding
  const nx = CAMS[i + 1], rel = nx && nx[0] < nx[1] ? 1 - seg(t, nx[0], nx[1]) : 1;
  return {...q, d: q.d * (1 - .08 * cl((t - CAMS[i][1]) / 1.6) * rel)};
}

export function createScene(canvas: HTMLCanvasElement, view: View = {w: W, h: H}) { // view = another frame shape and framing (the trailer)
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true}); renderer.setPixelRatio(1); renderer.setSize(view.w, view.h, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#f6cfa8');
  const hemi = new THREE.HemisphereLight('#fff4e0', '#e9b79a', 1.7), sun = new THREE.DirectionalLight('#ffe9c4', 2.1); sun.position.set(-3, 5, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, {left: -3, right: 3, top: 3, bottom: -3, near: .5, far: 16}); scene.add(hemi, sun);
  const room = buildBedroom(); scene.add(room.root); room.bed.position.set(BED, TOP, .1);
  const U = .0024, MX = .29, milo = new CutOut(U, [MX, 0, 0], .01), pen = new CutOut(.0021, [0, 0, 1.02], .01), screen = new Screen(); scene.add(milo.pivot, pen.pivot); room.glass.map = screen.tex; pen.mat.depthTest = false; pen.mesh.renderOrder = 5;
  const cam = new THREE.PerspectiveCamera(40, view.w / view.h, .05, 60);

  const L = (a: number[][], b: number[][], k: number) => a.map((p, i) => p.map((v, j) => Math.round(lerp(v, b[i][j], k) * 10) / 10));
  const R0 = [[98, 172], [150, 232], [136, 300]], L0 = [[-98, 172], [-150, 232], [-136, 300]], LC = [[-98, 190], [-140, 236], [-88, 142]], RC = [[98, 190], [140, 236], [88, 142]];
  const POSE: Record<string, [number[][], number[][]]> = {hang: [L0, R0], reach: [[[-98, 172], [-214, 196], [-262, 96]], R0], clutch: [LC, RC]};
  const ARMS: [number, string][] = [[-9, 'hang'], [A.milo1 - .16, 'reach'], [E.freeze, 'hang'], [E.scroll + .1, 'clutch'], [E.sign - .04, 'hang'], [E.bed, 'clutch']];
  const ASLEEP = {...EXPR.tired, mouth: 'flat', left: {blink: 1}, right: {blink: 1}} as unknown as Expr, ONE_EYE = {...EXPR.tired, lid: .5, look: [-16, 6], left: {}, right: {blink: 1}} as unknown as Expr;
  const BLISS = {...EXPR.victory, lid: 1, mouth: 'smirk', brow: [-10, -12, 0], tuft: 0} as Expr;
  const FACES: [number, string | Expr][] = [[-9, ASLEEP], [E.freeze + .02, 'confused'], [A.brain1 - .1, {...EXPR.tired, lid: .6} as Expr], [A.brain2 - .1, ASLEEP], [A.denise3, {...EXPR.tired, look: [-14, 4]} as Expr], [A.denise4 - .1, {...EXPR.sweet, look: [-15, 0]} as Expr], [E.relief, 'winning'], [Z.brain4 - .04, 'stare'], [A.milo2 - .08, 'lying'], [A.brain5 - .02, 'panic'], [E.scroll, 'confused'], [E.read + .02, {...EXPR.stare, look: [0, 18], lid: .12} as Expr], [E.read + .52, 'panic'], [A.brain6, {...EXPR.panic, look: [15, 0]} as Expr], [E.sign, 'dying'], [E.unfreeze, 'fake'], [E.bed, BLISS]];
  const face = (t: number): Expr => { if (t >= A.milo1 - .1 && t < E.freeze) return ONE_EYE; let i = 0; while (i + 1 < FACES.length && t >= FACES[i + 1][0]) i++; return blend(i ? FACES[i - 1][1] : FACES[0][1], FACES[i][1], i ? cl((t - FACES[i][0]) / .12) : 1) as Expr; };
  const BRAIN_UP: [number, number][] = [[E.court + .14, E.bed - .02]];

  return async (f: number) => {
    // The last half second is the moment BEFORE frame 0: time runs up to zero, so the end joins the start exactly.
    const t = f / FPS >= E.tail ? f / FPS - timing.duration : f / FPS;
    const cold01 = STOPS.reduce((k, [a, b]) => Math.max(k, seg(t, a, a + .18) * (1 - seg(t, b, b + .12))), 0), q = camera(t), near = q.d;
    resetIds();
    // ---- Milo, mostly asleep
    const vm = loud('milo', t), jolts = [.02, E.freeze, E.slam, E.gavel, E.scroll + .1, E.unfreeze], jolt = jolts.reduce((n, a) => n + (t > a ? Math.exp(-(t - a) * 9) * Math.sin((t - a) * 34) : 0), 0);
    const sleepy = t < E.freeze || t >= E.bed || (t > A.brain2 - .1 && t < A.denise3), shock = t > A.brain5 && t < E.bed;
    let e = face(t); if (e !== ONE_EYE && !(e as never as {left?: object}).left) e = eyes(e, dart(t, 3, e.pup < 8 ? 6 : 3));
    e = talk('milo', t, e); if (!sleepy && !shock) e = blink(e, t, 5, [], speaking('milo', t));
    const drool = t < A.milo1 ? .55 + .2 * Math.sin(t * 2.2) : t > A.brain2 - .1 && t < A.denise3 ? .2 + .9 * cl((t - A.brain2) / 1.3) : 0; if (drool) e = {...e, drool, mouth: t < A.milo1 - .1 ? 'o' : e.mouth} as Expr;
    let i = 0; while (i + 1 < ARMS.length && t >= ARMS[i + 1][0]) i++;
    const pose = POSE[ARMS[i][1]], prev = POSE[ARMS[Math.max(0, i - 1)][1]], ak = i ? spring(t, ARMS[i][0], 1.7, 13) : 1, sway = (n: number) => noise(t * 1.3, n) * 4;
    const arms = [L(prev[0], pose[0], ak), L(prev[1], pose[1], ak)].map((a, n) => [a[0], [a[1][0] + sway(n + 1), a[1][1] + sway(n + 3)], [a[2][0] + sway(n + 5), a[2][1] + sway(n + 7) - vm * 8]]);
    const base = [[-9, -17], [A.milo1 - .1, -11], [E.freeze, 4], [A.brain1, -3], [A.brain2 - .1, -15], [A.denise3, -6], [A.denise4 - .1, -9], [E.relief, 5], [Z.brain4, -2], [A.milo2, 4], [A.brain5, -4], [E.scroll, 3], [E.read, 0], [A.milo3 - .3, -3], [A.brain6, 5], [E.unfreeze, -6], [E.bed, -13]];
    let b0 = base[0][1]; for (const [a, v] of base) if (t >= a) b0 = lerp(b0, v, Math.min(1.12, spring(t, a, 1.4, 9)));
    const tilt = b0 + noise(t * .9, 11) * 2 + jolt * 6 + vm * 4 * hash(Math.floor(t * 2.2)), hx = noise(t * .7, 12) * 4 + (t < E.freeze || t >= E.bed ? -8 : 0), hy = noise(t * 1.1, 13) * 3 - jolt * 13 + vm * 6 + (sleepy ? 7 * Math.sin(t * 2.6) * (t < 0 || t > A.milo1 ? 1 : .6) : 0);
    e = {...e, tuft: (e.tuft ?? 0) + noise(t * 1.6, 14) * 6 - jolt * 26} as Expr;
    // ---- Brain, his lawyer
    let rise = 0; for (const [a, b] of BRAIN_UP) if (t >= a && t < b + .15) rise = spring(t, a, 2.1, 10) * (1 - seg(t, b, b + .15));
    let brain: string | null = null;
    if (rise > .01) {
      let b = track(t, [[0, 'certain'], [A.brain1 - .1, 'certain'], [A.brain2 - .05, 'selling'], [A.denise3, 'offended'], [A.brain3 - .08, 'offended'], [Z.brain3 + .1, 'certain'], [A.denise4 + .2, 'scheming'], [A.brain4 - .1, 'selling'], [A.milo2 + .1, 'offended'], [A.brain5 - .05, 'whisper'], [A.denise5, 'certain'], [E.scroll, 'selling'], [A.brain6 - .1, 'scheming'], [E.unfreeze - .05, 'victory']]);
      const vb = loud('brain', t); b = blink(talk('brain', t, eyes(b, dart(t, 8, 4))), t, 9, [], speaking('brain', t) || t > E.unfreeze - .1);
      const wag = noise(t * 5, 21) * 12 * (vb > .1 ? 1 : .2) - vb * 14, at = (a: number, z: number) => t > a && t < z;
      const slam = at(A.brain3 - .2, A.denise4 - .3) ? (t < E.slam ? -70 * seg(t, A.brain3 - .2, A.brain3 + .1) * (1 - cl((t - E.slam + .09) / .09)) : 14 * Math.exp(-(t - E.slam) * 14) * Math.cos((t - E.slam) * 40)) : 0;
      const penUp = at(E.pen - .1, E.sign), three = at(A.brain4 - .1, A.milo2), win = t > E.unfreeze - .1, tie = at(E.court, A.brain1 + .5);
      const left = tie ? [[-70, 168], [-138, 230], [-20, 196 + wag * .3], -10] : at(A.brain2 - .06, A.denise3) ? [[-70, 168], [-140, 196], [-206, 150 + wag], 190, true] : win ? [[-70, 168], [-150, 110], [-150, 10 + wag], -90] : [[-70, 168], [-138, 236], [-92, 280], 40];
      const right = win ? [[70, 168], [150, 110], [150, 10 - wag], -90] : penUp ? [[70, 168], [138, 200], [128, 120], -70] : three ? [[70, 168], [168, 206], [204, 96 + wag], -80, true] : [[70, 168], [140, 214 + slam * .4], [150, 236 + slam], 90];
      const bag = !win && !penUp && !three ? briefcase(152, 306 + slam, slam * .12) : '';
      brain = brainFront({expr: b, arms: [left, right], head: noise(t * 1.4, 22) * 4 + vb * 8 * hash(Math.floor(t * 2.6) + 5)} as never) + bag + (penUp ? penDraw(134, 150, 18, 1.15) : '');
    }
    const hushed = seg(t, A.brain5 - .1, A.brain5 + .1) * (1 - seg(t, A.denise5 - .12, A.denise5 - .1));
    await milo.draw(miloFront({expr: e, arms, brain, rise, head: [hx, hy, tilt], over: hushed > .02 ? hush(hushed, hx + 8, hy + 100) : ''} as never), near < 1.7 ? 4 : near < 2.6 ? 3 : 2.4);
    const sit = .11 * spring(t, E.scroll, 1.6, 9) * (1 - spring(t, E.bed, 1.2, 9)) + .05 * spring(t, E.court, 1.6, 9) * (1 - seg(t, E.scroll, E.scroll + .1)), br = noise(t * .8, 16); milo.pos[1] = sit; milo.pivot.position.set(MX, sit, 0); milo.mesh.scale.set(1 - br * .004, 1 + br * .007 + jolt * .04, 1);
    const cosy = .015 * spring(t, E.bed + .05, 1.4, 9) + .09 * seg(t, Z.milo4 - .1, Z.milo4 + .2); room.bed.position.y = TOP + cosy + .012 * Math.sin(t * 2.6); room.sheet.position.y = -.02 + .01 * noise(t, 18);
    // ---- Denise is the alarm
    const judge = t >= E.court && t < E.unfreeze, vd = loud('denise', t); let d: Expr = {...EXPR.stare, lid: judge ? .34 : .42, look: judge && t > A.brain1 ? [11, 2] : [0, 2]} as Expr; if (t > A.denise3 - .1 && t < A.brain3 || t > A.denise4 - .1 && t < Z.denise4) d = {...d, look: [0, 2]}; if (t > A.brain4 && t < A.denise5) d = {...d, lid: .1, brow: [-12, 0, 18]}; d = blink(talk('denise', t, d), t, 31, [], speaking('denise', t) || t < .8);
    const dark = t >= E.bed && t < E.saturday, left = cl((t - E.bed) / (E.saturday - E.bed - .1)), secs = t < E.dark ? 180 - 178 * left ** 3 : t < E.dark + .36 ? 1 : 0;
    await screen.draw(dark ? 'snooze' : judge ? 'judge' : 'ring', dark ? '' : extra('denise', {expr: d, head: [noise(t * .6, 32) * 4, noise(t * .8, 33) * 2 + vd * 5, -3 + noise(t * .7, 34) * 2.5 + vd * 5 * hash(Math.floor(t * 2))]} as never) + (judge ? judgeWig(noise(t * .6, 32) * 4, -258) : ''), `${Math.floor(secs / 60)}:${String(Math.floor(secs % 60)).padStart(2, '0')}`);
    const buzz = (t < 0 || (t >= Z.denise1 - .02 && t < Z.denise1 + .45) || (t >= E.saturday && t < E.tail)) ? 1 : t < Z.denise1 ? .45 : 0, thump = t > E.gavel ? Math.exp(-(t - E.gavel) * 12) * Math.sin((t - E.gavel) * 50) : 0;
    room.phone.position.set(PHONE[0] + buzz * .008 * Math.sin(t * 131), PHONE[1] + buzz * .005 * Math.sin(t * 97) + vd * .008 + thump * .02 + (judge ? .03 * spring(t, E.court, 2, 9) : 0), PHONE[2]); room.phone.rotation.z = .025 + buzz * .022 * Math.sin(t * 113); room.phone.rotation.x = -.05;
    room.waves.forEach((m, n) => { m.visible = buzz > 0; m.scale.setScalar(1 + .14 * Math.sin(t * 30 - (n % 2) * 1.6)); });
    // ---- the courtroom drops in, then leaves
    const lift = spring(t, E.court, 1.5, 8) * (1 - seg(t, E.unfreeze, E.unfreeze + .3)); room.court.visible = t >= E.court && t < E.unfreeze + .3;
    room.banner.visible = near > 2.8; room.poster.visible = !judge; room.banner.position.set(.12, 3.2 - 1.06 * lift, -.32); room.banner.rotation.z = .05 * Math.exp(-(t - E.court) * 3) * Math.sin((t - E.court) * 14) - .015; room.bench.position.set(-.55, -1.3 + 1.3 * lift, .3);
    room.jury.forEach((j, n) => { const up = spring(t, E.court + .2 + n * .07, 2.2, 9) * (1 - seg(t, E.unfreeze, E.unfreeze + .25)), sees = t > A.denise3 - .1 && t < A.brain3 || t > A.denise4 - .1 && t < Z.denise4 || t > A.denise5 - .1 && t < E.scroll, gasp = t > E.gavel && t < A.brain6 + .5, tw = Math.floor(t * 15) / 15;
      j.g.position.set(j.x, 1.36 + .36 * up + .02 * Math.sin(tw * 5 + n * 1.7) + (t > E.unfreeze ? .06 * Math.abs(Math.sin(tw * 11 + n)) : 0), -.6); j.g.rotation.z = .1 * noise(tw * .9, 50 + n); j.pupils.forEach((p, z) => { p.position.x = (z ? 1 : -1) * .033 + (gasp ? 0 : sees ? -.012 : .012 * (j.x > .75 ? -1 : 1)); p.position.y = gasp ? .088 : .1; }); j.mouth.scale.set(gasp ? 1.1 : 1, gasp ? 1.4 : .3, 1); });
    for (const o of room.beams) (o.material as THREE.MeshBasicMaterial).opacity = .2 * cl(lift);
    const up = seg(t, A.denise5 - .1, E.gavel - .1), hit = cl((t - E.gavel + .09) / .09); room.gavel.rotation.z = t < E.gavel ? -.95 * up * (1 - hit) : -.1 * Math.abs(Math.sin((t - E.gavel) * 26)) * Math.exp(-(t - E.gavel) * 12); room.gavelBox.forEach((o) => { o.visible = t > A.denise5 - .12 && t < E.unfreeze; });
    // ---- the contract, and the hand that signs it
    const out = seg(t, E.scroll, E.scroll + .62), sign = cl((t - E.sign - .04) / (E.signed - E.sign - .12)); room.unroll(t < E.bed ? out : 0); room.write(t < E.sign ? 0 : sign);
    pen.pivot.visible = t >= E.sign - .04 && t < E.unfreeze; if (pen.pivot.visible) { await pen.draw(signingArm(), 3); const px = .32 - .431 + (.2 + .66 * sign) * .862, py = -.57 + .05 * Math.sin(sign * 34); pen.pivot.position.set(px + .02, py - (452 - 78) * .0021, 1.13); }
    room.bits.forEach((m, n) => { const u = t - E.unfreeze - .02 - (n % 5) * .02; m.visible = u > 0 && t < E.bed; const s = n % 2 ? 1 : -1; m.position.set(BED - .1 + s * (.75 - u * (.5 + .5 * hash(n))), 1.0 + u * (2.1 + .9 * hash(n + 9)) - 2.2 * u * u, .32 + .12 * hash(n + 30)); m.rotation.set(u * 9 + n, u * 7 + n * 2, n); });
    // ---- the freeze: the room goes cold, the courtroom has its own warm lamps
    hemi.intensity = lerp(1.7, 1.5, cold01); sun.intensity = lerp(2.1, 1.25, cold01); hemi.color.set('#fff4e0').lerp(new THREE.Color('#8b9be8'), cold01); hemi.groundColor.set('#e9b79a').lerp(new THREE.Color('#7f78b8'), cold01);
    // ---- camera, held by a human
    const shake = [E.freeze, E.slam, E.gavel].reduce((n, a) => n + (t >= a ? Math.exp(-(t - a) * 10) * .022 : 0), 0), hand = .006 * q.d;
    cam.position.set(q.p[0] + Math.sin(q.yaw) * q.d + noise(t * 1.2, 91) * hand + shake * Math.sin(t * 90), q.p[1] + q.up + noise(t * 1.4, 92) * hand + shake * Math.cos(t * 80), q.p[2] + Math.cos(q.yaw) * q.d); cam.lookAt(q.p[0] + noise(t * .9, 93) * hand, q.p[1] + noise(t, 94) * hand, q.p[2]);
    cam.rotation.z += noise(t * .6, 95) * .006; view.lens?.(cam);
    for (const o of [milo]) o.pivot.rotation.y = Math.atan2(cam.position.x - o.pos[0], cam.position.z - o.pos[2]) * .8;
    renderer.render(scene, cam);
  };
}
