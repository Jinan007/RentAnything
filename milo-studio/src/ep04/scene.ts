// Episode 4: "I'm on my way". Everything is a pure function of time, so every render is identical.
import * as THREE from 'three';
import {INK} from '../ep01/store';
import {BED, buildBedroom, PHONE, TOP} from '../ep03/bedroom';
import {buildBistro, buildCar, buildGusRoom} from './ride';
import {miloFront, brainFront, extra, blend, EXPR, resetIds, GLOVE, sunglasses, plateWheel, panWheel, tieBelt, reachHorn} from '../characters/draw.js';
import timing from './timing.json';
import type {View} from '../trailer/view';

export const FPS = 30, W = 1080, H = 1920, E = timing.events;
const A = Object.fromEntries(timing.lines.map((l) => [l.id, l.start])), Z = Object.fromEntries(timing.lines.map((l) => [l.id, l.end]));
/** The world stops during these; Milo and Brain don't. */
export const STOPS = [[E.freeze, E.unfreeze], [E.freeze2, E.drive]];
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

/** Milo's phone: Gus's contact photo while they only talk, then Gus himself once the cameras are on. */
class Screen {
  canvas = document.createElement('canvas'); tex = new THREE.CanvasTexture(this.canvas); last = '';
  constructor() { this.canvas.width = 600; this.canvas.height = 1230; this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8; }
  async draw(mode: 'call' | 'video', svg: string, level = 0) {
    level = Math.round(level * 12) / 12; const key = mode + level + svg; if (key === this.last) return; this.last = key;
    const img = new Image(600, 800); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="-222 -230 444 592">${svg}</svg>`); await img.decode();
    const g = this.canvas.getContext('2d')!, t = (q: string, y: number, z: number, c: string) => { g.font = `${z}px "Archivo Black", Arial`; g.fillStyle = c; g.textAlign = 'center'; g.fillText(q, 300, y); };
    const disc = (x: number, y: number, r: number, c: string) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
    if (mode === 'call') {
      g.fillStyle = '#d6ebe4'; g.fillRect(0, 0, 600, 1230); t('GUS', 190, 190, INK); disc(300, 560, 236 + level * 34, 'rgba(47,143,136,.28)'); disc(300, 560, 226, INK);
      g.save(); g.beginPath(); g.arc(300, 560, 214, 0, 7); g.clip(); g.fillStyle = '#ffd98f'; g.fillRect(0, 300, 600, 520); g.drawImage(img, 24, 268, 552, 736); g.restore();
      g.fillStyle = '#cf3a2f'; g.fillRect(0, 850, 600, 250); t('14', 976, 136, '#fffaf0'); t('MISSED CALLS', 1058, 66, '#fffaf0'); disc(300, 1166, 44, '#2f8f88');
    } else { // look closely: he has a headboard and a pillow behind him too
      g.fillStyle = '#9cc4b4'; g.fillRect(0, 0, 600, 1230); g.fillStyle = INK; g.fillRect(0, 412, 600, 830); g.fillStyle = '#5a6d9a'; g.fillRect(0, 424, 600, 820); g.fillStyle = INK; g.beginPath(); g.ellipse(300, 860, 392, 300, 0, 0, 7); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(300, 862, 380, 288, 0, 0, 7); g.fill();
      g.drawImage(img, -60, 270, 720, 960); g.fillStyle = 'rgba(43,26,42,.8)'; g.fillRect(0, 0, 600, 130); t('GUS', 100, 92, '#fffaf0'); disc(500, 66, 22, '#ff5a4a');
    }
    this.tex.needsUpdate = true;
  }
}

// ---- camera: [move starts, move lands (same time = cut), look-at, distance, yaw, height above the target]
type Cam = {p: [number, number, number]; d: number; yaw: number; up: number};
const c = (x: number, y: number, z: number, d: number, yaw = 0, up = .05): Cam => ({p: [x, y, z], d, yaw, up});
const cut = (t: number, q: Cam): [number, number, Cam] => [t, t, q];
const CALL = c(PHONE[0] + .03, .9, .3, 1.98, .08, .03), LAW = c(.83, 1.05, 0, 1.4, -.14, .02), CAR = c(.35, 1.27, 0, 3.72, 0, .02), GX = 20, BX = 40;
const CAMS: [number, number, Cam][] = [
  [0, 0, c(.0, .99, 0, 3.4, 0, .08)], // his face AND 14 missed calls, from the very first frame
  [A.milo1 - .1, A.milo1 + .22, c(.2, 1.06, 0, 2.2, .04, .03)],
  cut(E.freeze, c(.03, 1.14, 0, 3.5, 0, .02)), cut(A.milo2 - .1, c(.4, 1.06, 0, 1.95, -.03, .02)),
  cut(A.brain1 - .06, LAW), cut(A.gus2 - .12, CALL),
  cut(A.brain2 - .12, c(.62, 1.05, 0, 1.75, -.1, .02)), cut(A.milo3 - .22, c(.27, 1.06, 0, 2.0, .02, .02)),
  cut(A.gus3 - .08, CALL), cut(E.freeze2, c(.29, 1.12, 0, 1.4, 0, 0)), cut(A.brain3 - .2, c(.82, 1.08, 0, 1.25, -.12, .02)),
  cut(E.drive, CAR), cut(A.gus4 - .06, c(PHONE[0] + .03, .92, .3, 1.84, .08, .02)),
  cut(A.milo4 - .22, c(.36, 1.36, 0, 2.75, 0, .02)), cut(E.tree - .06, CAR),
  cut(A.gus5 - .06, CALL), cut(A.brain4 - .08, c(.5, 1.34, 0, 2.3, -.06, .03)),
  cut(A.milo5 - .14, c(.27, 1.38, 0, 2.05, .03, .02)), cut(E.twist, c(GX, 1.3, 0, 3.5, 0, .04)), cut(E.bistro, c(BX, 1.19, 0, 3.75, 0, .2)),
  [E.blow - .2, E.blow + .16, c(BX - .06, 1.2, 0, 3.1, 0, .16)],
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
  Object.assign(sun.shadow.camera, {left: -3, right: 3, top: 3, bottom: -3, near: .5, far: 16}); scene.add(hemi, sun);
  const room = buildBedroom(), car = buildCar(room), den = buildGusRoom(), bistro = buildBistro(); scene.add(room.root, den.root, bistro.root); den.root.position.x = GX; bistro.root.position.x = BX; room.unroll(0); room.court.visible = false; room.bits.forEach((m) => { m.visible = false; });
  const U = .0024, MX = .29, milo = new CutOut(U, [MX, 0, 0], .01), gus = new CutOut(.0026, [0, 0, 0], .01), denise = new CutOut(U, [0, 0, -.25], .3), screen = new Screen(); room.root.add(milo.pivot); den.root.add(gus.pivot); bistro.root.add(denise.pivot); room.glass.map = screen.tex;
  const cam = new THREE.PerspectiveCamera(40, view.w / view.h, .05, 60); scene.add(cam);
  // the small picture of Gus while the camera is on Milo
  const pip = new THREE.Group(); pip.position.set(-.128, .222, -1); cam.add(pip); [[.094, .186, INK], [.086, .178, '']].forEach(([w, h, col], n) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w as number, h as number), new THREE.MeshBasicMaterial(n ? {map: screen.tex, depthTest: false, fog: false, transparent: true} : {color: col as string, depthTest: false, fog: false, transparent: true})); m.renderOrder = 20 + n; pip.add(m); });

  const L = (a: number[][], b: number[][], k: number) => a.map((p, i) => p.map((v, j) => Math.round(lerp(v, b[i][j], k) * 10) / 10));
  const R0 = [[98, 172], [150, 232], [136, 300]], L0 = [[-98, 172], [-150, 232], [-136, 300]];
  const POSE: Record<string, [number[][], number[][]]> = {hang: [L0, R0], cover: [[[-98, 190], [-140, 236], [-88, 142]], [[98, 190], [140, 236], [88, 142]]], tiny: [[[-98, 172], [-190, 214], [-84, 150]], [[98, 172], [190, 214], [84, 150]]]};
  const ARMS: [number, string][] = [[-9, 'cover'], [A.milo1 - .06, 'hang'], [A.milo3 - .24, 'tiny'], [Z.milo3 + .1, 'hang']];
  const WIDE_EYED = {...EXPR.panic, pup: 9, look: [-15, 2], mouth: 'flat', sweat: 1} as unknown as Expr, SIDE = {...EXPR.lying, look: [-16, 2]} as unknown as Expr;
  const FACES: [number, string | Expr][] = [[-9, WIDE_EYED], [A.milo1 - .12, 'fake'], [E.freeze + .02, 'panic'], [A.milo2 - .1, {...EXPR.panic, pup: 9, look: [13, 3]} as Expr], [A.brain1, {...EXPR.confused, look: [16, 0]} as Expr], [E.unfreeze, 'fake'], [A.brain2 - .1, {...EXPR.tempted, look: [16, 2], shine: 0} as unknown as Expr], [A.milo3 - .22, SIDE], [Z.milo3 + .05, 'fake'], [E.freeze2, {...EXPR.panic, pup: 4} as Expr], [A.brain3 - .1, {...EXPR.panic, look: [14, 0]} as Expr], [E.drive, 'fake'], [A.milo4 - .3, 'panic'], [A.milo4 - .06, {...EXPR.stare, lid: .22} as Expr], [E.tree - .05, {...EXPR.fake, look: [-6, 0]} as unknown as Expr], [E.tree2 + .1, {...EXPR.panic, look: [0, 0], mouth: 'fake', pup: 8} as Expr], [A.brain4 - .1, 'winning'], [A.milo5 - .2, {...EXPR.confused, look: [-14, 0]} as unknown as Expr]];
  const face = (t: number): Expr => { let i = 0; while (i + 1 < FACES.length && t >= FACES[i + 1][0]) i++; return blend(i ? FACES[i - 1][1] : FACES[0][1], FACES[i][1], i ? cl((t - FACES[i][0]) / .12) : 1) as Expr; };
  const pull = (t: number) => { const u = (t - E.drive) / .42, n = Math.floor(u); return t < E.drive ? 0 : (n + ease((u - n) / .7)) * .16; }; // the road moves in tugs

  return async (f: number) => {
    // The last part is the moment BEFORE frame 0: time runs up to zero, so the end joins the start exactly.
    const t = f / FPS >= E.tail ? f / FPS - timing.duration : f / FPS;
    const cold01 = STOPS.reduce((k, [a, b]) => Math.max(k, seg(t, a, a + .18) * (1 - seg(t, b, b + .12))), 0), q = camera(t), near = q.d, frozen = STOPS.some(([a, b]) => t >= a && t < b);
    const world = STOPS.reduce((w, [a, b]) => (t >= a && t < b ? a : w), t); // the clock for everything that stops in a freeze
    const place = t < E.twist ? 0 : t < E.bistro ? GX : BX, driving = t >= E.drive; room.root.visible = place === 0; den.root.visible = place === GX; bistro.root.visible = place === BX;
    resetIds();
    const bump = driving ? (near < 3 ? .003 : .007) * Math.sin(t * 37) + (near < 3 ? .006 : .012) * Math.max(0, Math.sin(t * 6.1)) ** 6 : 0, steer = 11 * Math.sin(t * 3.1) + 5 * noise(t * 2, 71), honk = t >= E.honk ? Math.max(0, Math.sin((t - E.honk) * 15)) * (t < E.honk + .42 ? 1 : 0) : 0;
    if (place === 0) {
      // ---- Milo
      const vm = loud('milo', t), jolts = [.02, E.freeze, E.freeze2, E.drive, E.puff, E.honk, E.honk + .2], jolt = jolts.reduce((n, a) => n + (t > a ? Math.exp(-(t - a) * 9) * Math.sin((t - a) * 34) : 0), 0);
      let e = face(t); e = eyes(e, dart(t, 3, e.pup < 8 ? 5 : 3)); if (t > E.tree && t < A.gus5 - .1) e = {...e, look: [0, 0]} as Expr; // he will NOT look at the tree
      e = blink(talk('milo', t, e), t, 5, [E.tree2 + .75], speaking('milo', t) || t < A.milo1 || (frozen && t < A.brain1) || t > E.freeze2 && t < E.drive + .6);
      let i = 0; while (i + 1 < ARMS.length && t >= ARMS[i + 1][0]) i++;
      const pose = POSE[ARMS[i][1]], prev = POSE[ARMS[Math.max(0, i - 1)][1]], ak = i ? spring(t, ARMS[i][0], 1.7, 13) : 1, sway = (n: number) => noise(t * 1.3, n) * 4, wheel = t > A.milo3 - .1 && t < Z.milo3 ? 12 * Math.sin(t * 9) : 0;
      let arms = [L(prev[0], pose[0], ak), L(prev[1], pose[1], ak)].map((a, n) => [a[0], [a[1][0] + sway(n + 1), a[1][1] + sway(n + 3)], [a[2][0] + sway(n + 5), a[2][1] + sway(n + 7) - vm * 8 + (n ? wheel : -wheel)]]);
      const px = 0, py = 250, grip = (a: number) => { const r = (a + steer) * Math.PI / 180; return [px + 104 * Math.cos(r), py + 104 * Math.sin(r)]; };
      if (driving) arms = [[[-98, 172], [-206, 250], grip(200)], [[98, 172], [206, 250], grip(-20)]];
      const base = [[-9, -4], [A.milo1 - .1, 5], [E.freeze, -3], [A.milo2 - .1, 7], [A.brain1, 4], [E.unfreeze, -5], [A.brain2, 6], [A.milo3 - .22, -6], [A.gus3, 3], [E.freeze2, 0], [A.brain3, 5], [E.drive, -3], [A.milo4 - .3, 4], [A.milo4, 0], [E.tree, -2], [A.brain4, 6], [A.milo5 - .2, -7]];
      let b0 = base[0][1]; for (const [a, v] of base) if (t >= a) b0 = lerp(b0, v, Math.min(1.12, spring(t, a, 1.4, 9)));
      const calm = t > E.tree && t < A.gus5 ? .3 : 1, tilt = b0 + noise(t * .9, 11) * 2 * calm + jolt * 5 + vm * 4 * hash(Math.floor(t * 2.2)), hx = noise(t * .7, 12) * 4, hy = noise(t * 1.1, 13) * 3 - jolt * 11 + vm * 6;
      e = {...e, tuft: (e.tuft ?? 0) + noise(t * 1.6, 14) * 6 - jolt * 24 + (driving ? bump * 500 : 0)} as Expr;
      // ---- Brain, his driving instructor
      const rise = Math.max(0, spring(t, E.freeze + .2, 2.1, 10)); let brain: string | null = null;
      if (rise > .01) {
        let b = track(t, [[0, 'certain'], [A.brain1 - .1, 'scheming'], [A.gus2, 'offended'], [A.brain2 - .15, 'whisper'], [A.milo3 - .1, 'selling'], [A.gus3, 'offended'], [E.freeze2 + .2, 'scheming'], [A.brain3 - .05, 'certain'], [E.drive, 'selling'], [A.gus4, 'certain'], [E.tree, 'certain'], [A.brain4 - .1, 'victory'], [A.milo5 + .3, 'offended']]);
        const vb = loud('brain', t); b = blink(talk('brain', t, eyes(b, dart(t, 8, 4))), t, 9, [], speaking('brain', t));
        const wag = noise(t * 5, 21) * 12 * (vb > .1 ? 1 : .2) - vb * 14, at = (a: number, z: number) => t > a && t < z, tug = 34 * Math.sin((t - E.drive) / .42 * Math.PI);
        const snap = at(A.brain1 - .24, A.brain1 + .1) ? 16 * Math.sin(t * 50) : 0, win = at(A.brain4 - .1, E.honk - .06);
        const left = win ? [[-70, 168], [-150, 110], [-150, 10 + wag], -90] : driving && t < A.brain4 ? [[-70, 168], [-120, 90], [-60 + tug * .2, 20 - 130 - tug], -90] : at(A.brain2 - .2, A.milo3 - .1) ? [[-70, 168], [-150, 170], [-186, 110 + wag], 200] : [[-70, 168], [-138, 230], [-20 - snap, 196 + wag * .3], -10];
        const right = win ? [[70, 168], [150, 110], [150, 10 - wag], -90] : driving && t < A.brain4 ? [[70, 168], [190, 120], [196, -40 + tug], -90] : at(A.brain1, A.gus2 - .1) || at(A.brain3 - .1, E.drive) ? [[70, 168], [128, 214], [176, 146 + wag], -62, true] : [[70, 168], [140, 232], [116, 250 + wag * .3], 90];
        const shades = t < E.shades ? 0 : 1, drop = t < E.shades ? 0 : -170 * (1 - cl((t - E.shades) / .12)) - 14 * Math.exp(-(t - E.shades - .12) * 9) * (t > E.shades + .12 ? Math.abs(Math.sin((t - E.shades - .12) * 22)) : 0);
        brain = brainFront({expr: b, arms: [left, right], head: noise(t * 1.4, 22) * 4 + vb * 8 * hash(Math.floor(t * 2.6) + 5), gloves: GLOVE, on: shades ? sunglasses(drop) : ''} as never);
      }
      const press = Math.max(honk, 0), reach = seg(t, E.honk - .16, E.honk - .02) * (1 - seg(t, E.honk + .44, E.honk + .6));
      await milo.draw(miloFront({expr: e, arms, brain, rise, head: [hx, hy, tilt], under: driving ? tieBelt() + plateWheel(px, py, steer, press) : '', over: reach > .02 ? reachHorn(reach, px + 16, py - 6 + press * 8) : ''} as never), near < 1.7 ? 4 : near < 2.6 ? 3 : 2.4);
      const sit = -.03 + .07 * spring(t, A.milo1 - .1, 1.6, 9) + .15 * spring(t, A.milo3 - .26, 1.6, 9) * (1 - seg(t, A.gus3, A.gus3 + .3)) + .34 * spring(t, E.drive - .02, 1.6, 9), br = noise(t * .8, 16); milo.pos[1] = sit; milo.pivot.position.set(MX, sit + bump, 0); milo.mesh.scale.set(1 - br * .004, 1 + br * .007 + jolt * .035, 1);
      room.bed.position.y = TOP + bump + .07 * (1 - seg(t, A.milo1 - .1, A.milo1 + .15)); room.sheet.position.y = -.02 + .01 * noise(world, 18);
      const puff = .34 * spring(t, E.puff, 2.2, 6) * (t < A.brain4 ? 1 : .6); room.pillow.scale.set(1 + puff, 1 + puff, 1 + puff * .5); room.pillow.position.y = 1.08 + (driving ? .26 : 0) + bump; room.cushion.visible = !driving;
      // ---- Gus, on the phone
      const video = driving, vg = loud('gus', world), squint = t > A.gus4 - .3 && t < Z.gus4 + .15, pass = (a: number) => cl((t - a) / .8), sees = t > E.tree && t < A.gus5 - .1;
      let g: Expr = video ? {...EXPR.stare, lid: squint ? .5 : .2, brow: squint ? [6, 10, 12] : [-4, 0, 0]} as Expr : {...EXPR.stare, lid: .12, mouth: 'smirk', look: [0, 0]} as Expr; // the photo never moves
      if (video) { if (sees) g = {...g, lid: .1, brow: [-12, 0, 14 * pass(E.tree2)], look: [t < E.tree2 ? lerp(-17, 17, pass(E.tree)) : lerp(-17, 17, pass(E.tree2)), -6]} as Expr; if (t > A.gus5 - .1) g = {...EXPR.stare, lid: .2, mouth: 'smirk'} as Expr; g = blink(talk('gus', t, g), t, 31, [], speaking('gus', t) || sees); }
      await screen.draw(video ? 'video' : 'call', extra('bigguy', {expr: g, head: video ? [noise(t * .6, 32) * 4, noise(t * .8, 33) * 3 + vg * 5, -3 + (squint ? 7 : 0) + noise(t * .7, 34) * 2.5] : [0, 0, -4]} as never), vg);
      const buzz = t < 0 || t > 1.02 * A.gus1 && t < A.milo1 ? (t < 0 ? 1 : .35) : 0; room.phone.visible = !(t >= E.drive && t < A.gus4 - .06 || t >= A.milo4 - .22 && t < A.gus5 - .06); // then the phone is what we look through
      room.phone.position.set(PHONE[0] + buzz * .008 * Math.sin(t * 131), PHONE[1] + buzz * .005 * Math.sin(t * 97) + vg * .008, PHONE[2]); room.phone.rotation.set(-.05, 0, .025 + buzz * .022 * Math.sin(t * 113)); room.waves.forEach((m, n) => { m.visible = buzz > 0; m.scale.setScalar(1 + .14 * Math.sin(t * 30 - (n % 2) * 1.6)); });
      pip.visible = driving && !room.phone.visible; const wideShot = near > 3; pip.position.set(wideShot ? -.158 : -.142, wideShot ? .01 : .222, -1); pip.scale.setScalar(wideShot ? .92 : 1);
      // ---- the bed is a car now
      car.car.visible = car.front.visible = driving; room.poster.visible = !driving; if (driving) {
        const on = spring(t, E.drive - .1, 1.7, 9), x = -1.2 + pull(t); car.road.position.set(x, 2.2 + .5 * (1 - on) + .008 * Math.sin(t * 15), -.6); car.road.rotation.z = -.012 + .006 * Math.sin(t * 15);
        const u = t < E.tree2 ? (t - E.tree) / .85 : (t - E.tree2) / .85; car.tree.visible = t > E.tree && u < 1.05; const s = Math.floor(u * 9) / 9 + (u * 9 % 1) * .06; car.tree.position.set(lerp(-.85, 1.5, s), 2.17 + .03 * Math.abs(Math.sin(u * 14)), -.4); car.tree.rotation.z = .09 * Math.sin(u * 20);
        const hx0 = MX + (214 - 22 * .36) * U, hy0 = sit + bump + (452 - 6 + 110 * .36) * U; car.rope.position.set(hx0, hy0 + .2, -.02); car.rope.scale.set(1, .5, 1); car.rope.visible = t < A.brain4 - .1;
        car.lamps.forEach((m) => { (m.material as THREE.MeshBasicMaterial).color.set(honk > .3 ? '#ffffff' : '#fff3b0'); });
      }
    }
    if (place === GX) { // ---- the twist: he is in bed too
      const u = t - E.twist, vg = loud('gus', t), st = 12 * Math.sin(t * 3.4), grip = (a: number) => { const r = (a + st) * Math.PI / 180; return [100 * Math.cos(r), 250 + 100 * Math.sin(r)]; }, b2 = .01 * Math.sin(t * 37);
      let g = blink(talk('gus', t, eyes({...EXPR.fake, look: [0, 0]} as unknown as Expr, dart(t, 6, 4))), t, 31, [Z.gus6 + .2], speaking('gus', t));
      await gus.draw(extra('bigguy', {expr: g, head: [noise(t, 32) * 4, vg * 6 + 10 * Math.exp(-u * 8), 5 + noise(t * .9, 34) * 3], arms: [[[-98, 172], [-190, 270], grip(205)], [[98, 172], [190, 250], grip(-25)]], under: panWheel(0, 250, st)} as never), 2.6);
      gus.pos[1] = .32; gus.pivot.position.set(0, .32 + b2, 0); gus.mesh.scale.set(1, 1 - .05 * Math.exp(-u * 9) * Math.cos(u * 30), 1); den.bed.position.y = TOP + b2; const k = u / 1.3; den.tree.position.set(lerp(-.95, .75, k), 2.06 + .03 * Math.abs(Math.sin(u * 13)), -.4); den.tree.rotation.z = .09 * Math.sin(u * 17);
    }
    if (place === BX) { // ---- and Denise is waiting for both of them
      const vd = loud('denise', t), sigh = Math.sin(Math.PI * cl((t - A.denise1) / .7)), lean = seg(t, E.blow - .24, E.blow - .02), out = t > E.blow + .05;
      let d: Expr = {...EXPR.stare, lid: .42, look: [t < A.denise1 + .5 ? 15 : t < A.denise1 + 1 ? -15 : 0, 3], mouth: 'flat'} as unknown as Expr; if (t < A.denise1 + .72) d = {...d, lid: .5 + .3 * sigh, mouth: sigh > .3 ? 'o' : 'flat'} as Expr; else d = talk('denise', t, d); if (lean > .3) d = {...d, look: [-16, 12], mouth: t < E.blow + .26 ? 'o' : 'flat'} as unknown as Expr;
      d = blink(d, t, 31, [], speaking('denise', t)); await denise.draw(extra('denise', {expr: d, head: [noise(t * .6, 32) * 3 - 34 * lean, 6 * sigh + vd * 5 + 18 * lean, 3 * noise(t * .7, 34) - 11 * lean]} as never), 3);
      denise.pivot.position.set(0, .3 - .012 * sigh, -.25); bistro.flame.visible = !out; const lick = t > E.blow ? 2.2 : 1; bistro.flame.scale.set(1 + .1 * Math.sin(t * 23), 1 + .14 * Math.sin(t * 17), 1); bistro.flame.rotation.x = t > E.blow ? .9 : .08 * lick * Math.sin(t * 13);
      bistro.smoke.forEach((m, n) => { const u = t - E.blow - .05 - n * .09; m.visible = u > 0; m.position.set(.03 * Math.sin(u * 7 + n), .3 + u * .55, 0); m.scale.setScalar(.6 + u * 1.6); (m.material as THREE.MeshBasicMaterial).opacity = .75 * cl(1 - u / .8); });
    }
    if (place !== 0) pip.visible = false;
    // ---- light: a freeze is cold; the restaurant dims when the candle goes
    const dim = place === BX && t > E.blow + .05 ? .72 : 1; hemi.intensity = lerp(1.7, 1.5, cold01) * dim; sun.intensity = lerp(2.1, 1.25, cold01) * dim; hemi.color.set('#fff4e0').lerp(new THREE.Color('#8b9be8'), cold01); hemi.groundColor.set('#e9b79a').lerp(new THREE.Color('#7f78b8'), cold01);
    sun.position.set(place - 3, 5, 6); sun.target.position.set(place, 0, 0); sun.target.updateMatrixWorld();
    // ---- camera, held by a human
    const shake = [E.freeze, E.freeze2, E.drive, E.puff, E.honk].reduce((n, a) => n + (t >= a ? Math.exp(-(t - a) * 10) * .02 : 0), 0), hand = .006 * q.d;
    cam.position.set(q.p[0] + Math.sin(q.yaw) * q.d + noise(t * 1.2, 91) * hand + shake * Math.sin(t * 90), q.p[1] + q.up + noise(t * 1.4, 92) * hand + shake * Math.cos(t * 80), q.p[2] + Math.cos(q.yaw) * q.d); cam.lookAt(q.p[0] + noise(t * .9, 93) * hand, q.p[1] + noise(t, 94) * hand, q.p[2]);
    cam.rotation.z += noise(t * .6, 95) * .006; view.lens?.(cam);
    milo.pivot.rotation.y = Math.atan2(cam.position.x - MX, cam.position.z) * .8;
    renderer.render(scene, cam);
  };
}
