// The engine every new episode shares: flat characters in a 3D room, faces and arms on a timeline, freezes, camera. Everything is a pure function of time.
import * as THREE from 'three';
import {INK} from '../ep01/store';
import {miloFront, brainFront, extra, blend, EXPR, resetIds} from '../characters/draw.js';

export const FPS = 30, W = 1080, H = 1920, U = .0024;
export const cl = (x: number) => Math.min(1, Math.max(0, x)), lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** Fast start, soft landing. */
export const ease = (x: number) => { x = cl(x); const s = x ** .85; return s * s * s * (s * (s * 6 - 15) + 10); };
export const seg = (t: number, a: number, b: number) => ease((t - a) / (b - a));
export const spring = (t: number, a: number, f = 3.2, d = 7) => t < a ? 0 : 1 - Math.exp(-(t - a) * d) * Math.cos((t - a) * f * Math.PI * 2);
export const inside = (t: number, a: number, b: number) => t >= a && t < b;
export const hash = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
export const noise = (t: number, seed: number) => { const i = Math.floor(t), k = t - i, u = k * k * (3 - 2 * k); return lerp(hash(i + seed * 57), hash(i + 1 + seed * 57), u); };
const dart = (t: number, seed: number, size = 6): [number, number] => { const r = t * 1.5 + seed * .37, i = Math.floor(r), k = cl((r - i) / .1); return [lerp(hash(i - 1 + seed), hash(i + seed), k) * size, lerp(hash(i + 40 + seed), hash(i + 41 + seed), k) * size * .4]; };

export type Expr = {lid: number; eye: number; look: number[]; pup: number; brow: number[]; mouth: string; tuft?: number; sweat?: number; shine?: number; blink?: number; drool?: number};
/** An expression by name, with changes. */
export const X = (name: keyof typeof EXPR, more: Partial<Expr> = {}): Expr => ({...(EXPR[name] as unknown as Expr), ...more});
export type Pose = number[][][];
export type Keys<T> = [number, T][];

// ---- people
export class CutOut {
  canvas = document.createElement('canvas'); tex = new THREE.CanvasTexture(this.canvas); mesh: THREE.Mesh; pivot = new THREE.Group(); mat: THREE.MeshBasicMaterial; blob: THREE.Mesh; last = '';
  static X = 470; static Y0 = -400; static Y1 = 470;
  constructor(scene: THREE.Object3D, public pos: [number, number, number], order = 5, blob = .42) {
    this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8; this.tex.generateMipmaps = true; this.tex.minFilter = THREE.LinearMipmapLinearFilter;
    const w = CutOut.X * 2 * U, h = (CutOut.Y1 - CutOut.Y0) * U, g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2 - (CutOut.Y1 - 452) * U, 0);
    this.mat = new THREE.MeshBasicMaterial({map: this.tex, transparent: true, alphaTest: .02, depthWrite: true}); this.mesh = new THREE.Mesh(g, this.mat); this.mesh.renderOrder = order; this.pivot.add(this.mesh); this.pivot.position.set(...pos);
    this.blob = new THREE.Mesh(new THREE.CircleGeometry(blob, 28), new THREE.MeshBasicMaterial({color: INK, transparent: true, opacity: .22, depthWrite: false})); this.blob.rotation.x = -Math.PI / 2; this.blob.scale.y = .45; this.blob.position.y = .006; this.pivot.add(this.blob); scene.add(this.pivot);
  }
  async draw(svg: string, res: number) {
    const key = res + svg; if (key === this.last) return; this.last = key;
    const w = Math.round(CutOut.X * 2 * res), h = Math.round((CutOut.Y1 - CutOut.Y0) * res);
    if (this.canvas.width !== w) { this.canvas.width = w; this.canvas.height = h; this.tex.dispose(); }
    const g = this.canvas.getContext('2d')!, img = await raster(svg, [-CutOut.X, CutOut.Y0, CutOut.X * 2, CutOut.Y1 - CutOut.Y0], w, h); g.clearRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h); this.tex.needsUpdate = true;
  }
}
/** Any drawing as a picture, for photos and screens. */
export async function raster(svg: string, box: number[], w: number, h: number) {
  const img = new Image(w, h); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${box.join(' ')}">${svg}</svg>`); await img.decode(); return img;
}

// ---- camera
export type Cam = {p: [number, number, number]; d: number; yaw: number; up: number};
export type Shot = [number, number, Cam]; // move starts, move lands (same time = cut)
export const c = (x: number, y: number, z: number, d: number, yaw = 0, up = .05): Cam => ({p: [x, y, z], d, yaw, up});
export const cut = (t: number, q: Cam): Shot => [t, t, q];

type Line = {id: string; who: string; start: number; end: number; amp: number[]; mouth: string[]; words: {t: string; s: number}[]};
export type Timing<E> = {duration: number; events: E; lines: Line[]};
export type Brainy = {in: number; out: number; faces: Keys<Expr>; arms?: Keys<unknown[]>; on?: string; over?: string; coat?: string; tilt?: number};
export type MiloLook = {faces: Keys<Expr>; tilts: Keys<number>; poses: Keys<string>; set: Record<string, Pose>; snap?: number[]; jolts?: number[]; brains?: Brainy[]; dress?: (hands: number[][]) => {tuck?: boolean; under?: string; over?: string; on?: string; front?: string; back?: string}; bob?: number; crouch?: number; step?: [number, number]; babble?: boolean; wide?: number};
export type Look = {expr: Expr; arms?: Pose; head?: number[]; on?: string; under?: string; over?: string; step?: [number, number]; babble?: boolean; hold?: boolean};

export const HL = [[-98, 172], [-150, 232], [-132, 300]], HR = [[98, 172], [150, 232], [132, 300]];
export const CROSS: Pose = [[[-98, 180], [-168, 262], [-30, 246]], [[98, 180], [168, 262], [30, 262]]];
const BTIE = [[-70, 168], [-138, 230], [-20, 206], -10];
/** Brain's arms. */
export const B = {
  point: [BTIE, [[70, 168], [128, 214], [176, 146], -62, true]], tie: [BTIE, [[70, 168], [140, 232], [116, 296], 90]], open: [[[-70, 168], [-140, 220], [-196, 168], 200], [[70, 168], [140, 220], [196, 168], -20]],
  up: [[[-70, 168], [-170, 150], [-176, 40], 250], [[70, 168], [170, 150], [176, 40], -70]], chin: [BTIE, [[70, 168], [150, 200], [62, 150], -140]],
};

export function director<E extends Record<string, number>>(timing: Timing<E>, STOPS: number[][]) {
  const A = Object.fromEntries(timing.lines.map((l) => [l.id, l.start])), Z = Object.fromEntries(timing.lines.map((l) => [l.id, l.end])), E = timing.events;
  const loud = (who: string, t: number) => { let v = 0; for (const l of timing.lines) if (l.who === who) for (const [d, w] of [[-.07, .25], [0, .5], [.07, .25]]) v += (l.amp[Math.floor((t + d - l.start) * FPS)] ?? 0) * w; return v; };
  const speaking = (who: string, t: number) => timing.lines.some((l) => l.who === who && t > l.start - .1 && t < l.end + .15);
  const talk = (who: string, t: number, e: Expr, babble = false): Expr => {
    if (babble) return {...e, mouth: ['talkA', 'o', 'talkE', 'flat', 'talkA', 'talkE'][Math.floor(t * 11) % 6]};
    for (const l of timing.lines) if (l.who === who && t >= l.start && t < l.end) return {...e, mouth: l.mouth[Math.min(l.mouth.length - 1, Math.floor((t - l.start) * FPS))], brow: [e.brow[0] - 7 * loud(who, t), e.brow[1], e.brow[2]]}; return e;
  };
  const blink = (e: Expr, t: number, seed: number, hold: boolean): Expr => { if (hold || e.lid >= 1) return e; const n = Math.floor(t / 2.3), b = n * 2.3 + 1.1 + .9 * hash(n + seed); return t >= b && t < b + .1 ? {...e, blink: 1} : e; };
  const eyes = (e: Expr, d: [number, number]): Expr => ({...e, look: [e.look[0] + d[0], e.look[1] + d[1]]});
  const at = <T,>(list: Keys<T>, t: number) => { let i = 0; while (i + 1 < list.length && t >= list[i + 1][0]) i++; return i; };
  const face = (list: Keys<Expr>, t: number): Expr => { const i = at(list, t); return blend(list[Math.max(0, i - 1)][1] as never, list[i][1] as never, i ? cl((t - list[i][0]) / .1) : 1) as unknown as Expr; };
  const L = (a: number[][], b: number[][], k: number) => a.map((p, i) => p.map((v, j) => Math.round(lerp(v, b[i]?.[j] ?? v, k) * 10) / 10));
  const pose = (list: Keys<string>, set: Record<string, Pose>, t: number, snap: number[] = []): Pose => { const i = at(list, t), a = set[list[i][1]], b = set[list[Math.max(0, i - 1)][1]], k = !i || snap.includes(list[i][0]) ? 1 : spring(t, list[i][0], 1.7, 13); return [L(b[0], a[0], k), L(b[1], a[1], k)]; };
  const tilt = (list: Keys<number>, t: number) => { let v = list[0][1]; for (const [a, x] of list) if (t >= a) v = lerp(v, x, Math.min(1.12, spring(t, a, 1.4, 9))); return v; };
  /** Time as the frozen world sees it. */
  const world = (t: number) => STOPS.reduce((x, [a, b]) => (t >= a && t < b ? a : x), t);
  const cold = (t: number) => STOPS.reduce((k, [a, b]) => Math.max(k, seg(t, a, a + .18) * (1 - seg(t, b, b + .12))), 0);
  const jolt = (t: number, list: number[]) => list.reduce((n, a) => n + (t > a ? Math.exp(-(t - a) * 9) * Math.sin((t - a) * 34) : 0), 0);

  async function milo(who: CutOut, t: number, res: number, o: MiloLook) {
    const w = world(t), vm = loud('milo', t), j = jolt(t, o.jolts ?? []); let e = face(o.faces, t);
    e = blink(talk('milo', t, eyes(e, dart(t, 3, 2.5)), o.babble), t, 5, speaking('milo', t) || Math.abs(t) < .4); e = {...e, tuft: (e.tuft ?? 0) * .6 + noise(t * 1.6, 14) * 7 - j * 20};
    const b = o.brains?.find((q) => t >= q.in && t < q.out + .12); let brain: string | null = null, rise = 0;
    if (b) { rise = Math.max(0, spring(t, b.in, 2.2, 11)) * (1 - seg(t, b.out - .02, b.out + .1));
      if (rise > .01) { const vb = loud('brain', t); let q = face(b.faces, t); q = blink(talk('brain', t, eyes({...q, tuft: 0, sweat: 0}, dart(t, 8, 3))), t, 9, speaking('brain', t)); const arms = b.arms ? b.arms[at(b.arms, t)][1] : B.point;
        brain = brainFront({expr: q, arms, head: (b.tilt ?? 0) + noise(t * 1.4, 22) * 4 + vb * 7 * hash(Math.floor(t * 2.6) + 5), on: b.on ?? '', over: b.over ?? '', coat: b.coat ?? ''} as never) as string; } }
    const pts = pose(o.poses, o.set, t, o.snap).map((a, n) => a.map(([x, y, ...r], k) => [x + (k ? noise(w * 1.1, 60 + n + k) * 2 : 0), y + (k ? noise(w * 1.2, 70 + n + k) * 2 : 0), ...r])), d = o.dress?.([pts[0][2], pts[1][2]]) ?? {};
    await who.draw(miloFront({expr: e, arms: pts, brain, rise, crouch: o.crouch ?? 0, step: o.step ?? [0, 0], head: [noise(t * .7, 12) * 4, noise(t * 1.1, 13) * 3 - j * 8 + vm * 6 + (o.bob ?? 0), tilt(o.tilts, t) + noise(t * .9, 11) * 1.4 + j * 3 + vm * 3 * hash(Math.floor(t * 2.2))], under: d.under ?? '', over: d.over ?? '', on: d.on ?? '', front: d.front ?? '', back: d.back ?? '', tuck: !!d.tuck} as never) as string, res);
    const br = noise(t * .8, 16); who.mesh.scale.set(1 - br * .004, 1 + br * .007 + j * .02, 1);
  }
  async function person(who: CutOut, name: string, voice: string, t: number, res: number, seed: number, o: Look) {
    const w = world(t), v = loud(voice, t), frozen = w !== t, e = blink(talk(voice, t, o.expr, o.babble), w, seed, speaking(voice, t) || frozen || !!o.hold || Math.abs(t) < .4), h = o.head ?? [0, 0, 0];
    await who.draw(extra(name, {expr: e, head: [h[0] + noise(w * .6, seed + 1) * 3, h[1] + v * 6 + noise(w * .8, seed + 2) * 2, h[2] + noise(w * .7, seed + 3) * 2.4 + v * 3 * hash(Math.floor(t * 2.3) + seed)], arms: (o.arms ?? [HL, HR]).map((a, n) => a.map(([x, y], k) => [Math.round((x + (k ? noise(w * 1.1, seed + 9 + n + k) * 2 : 0)) * 10) / 10, Math.round((y + (k ? noise(w * 1.2, seed + 19 + n + k) * 2 : 0)) * 10) / 10])), on: o.on ?? '', under: o.under ?? '', over: o.over ?? '', step: o.step ?? [0, 0]} as never) as string, res);
    const br = noise(w * .8, seed); who.mesh.scale.set(1 - br * .004, 1 + br * .006, 1);
  }
  /** The last part is the moment BEFORE frame 0, so the end joins the start exactly. */
  const clock = (f: number) => (f / FPS >= E.tail ? f / FPS - timing.duration : f / FPS);
  return {A, Z, E, loud, world, cold, face, pose, tilt, jolt, milo, person, clock};
}

export function stage(canvas: HTMLCanvasElement, o: {w?: number; h?: number; bg: string; sky?: string; ground?: string; sun?: string; hemi?: number; power?: number}) {
  const w = o.w ?? W, h = o.h ?? H, renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true}); renderer.setPixelRatio(1); renderer.setSize(w, h, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(o.bg);
  const base = {sky: o.sky ?? '#fff4e0', ground: o.ground ?? '#d9b79a', hemi: o.hemi ?? 1.7, power: o.power ?? 2.1}, hemi = new THREE.HemisphereLight(base.sky, base.ground, base.hemi), sun = new THREE.DirectionalLight(o.sun ?? '#fff1dc', base.power); sun.position.set(-3, 5, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, {left: -3.4, right: 3.4, top: 4, bottom: -3, near: .5, far: 16}); scene.add(hemi, sun, sun.target); const cam = new THREE.PerspectiveCamera(40, w / h, .05, 60); scene.add(cam);
  return {renderer, scene, cam, hemi, sun, base,
    shot(shots: Shot[], t: number): Cam {
      let q = shots[0][2]; for (let i = 1; i < shots.length; i++) { const [a, b, n] = shots[i]; if (t < a) break; const k = a === b ? 1 : seg(t, a, b); q = {p: [0, 1, 2].map((j) => lerp(q.p[j], n.p[j], k)) as Cam['p'], d: lerp(q.d, n.d, k), yaw: lerp(q.yaw, n.yaw, k), up: lerp(q.up, n.up, k)}; }
      let i = shots.length - 1; while (i && t < shots[i][1]) i--; const nx = shots[i + 1], rel = nx && nx[0] < nx[1] ? 1 - seg(t, nx[0], nx[1]) : 1; return {...q, d: q.d * (1 - .08 * cl((t - shots[i][1]) / 1.8) * rel)}; // never still: creep in while holding
    },
    render(t: number, q: Cam, cold: number, shakes: number[][] = [], dim = 0) {
      hemi.intensity = lerp(base.hemi, 1.5, cold) * (1 - dim); sun.intensity = lerp(base.power, 1.25, cold) * (1 - dim); hemi.color.set(base.sky).lerp(new THREE.Color('#8b9be8'), Math.max(cold, dim)); hemi.groundColor.set(base.ground).lerp(new THREE.Color('#7f78b8'), Math.max(cold, dim));
      const shake = shakes.reduce((n, [a, k]) => n + (t >= a && a > 0 ? Math.exp(-(t - a) * 9) * .016 * k : 0), 0), hand = .006 * q.d;
      cam.position.set(q.p[0] + Math.sin(q.yaw) * q.d + noise(t * 1.2, 91) * hand + shake * Math.sin(t * 90), q.p[1] + q.up + noise(t * 1.4, 92) * hand + shake * Math.cos(t * 80), q.p[2] + Math.cos(q.yaw) * q.d); cam.lookAt(q.p[0] + noise(t * .9, 93) * hand, q.p[1] + noise(t, 94) * hand, q.p[2]); cam.rotation.z += noise(t * .6, 95) * .006;
      renderer.render(scene, cam);
    }};
}
/** The usual framings, by where somebody stands. */
export const near = (x: number, d = 2.5, y = 1.08, z = 0): Cam => c(x + .06, y, z, d, 0, .03), pair = (x: number, d = 2.9, y = 1.1, z = 0): Cam => c(x + .2, y, z, d, 0, .04), hood = (x: number, y = 1, z = 0): Cam => c(x + .45, y, z, 1.9, 0, .03);
/** Paper people do not feel the lamps, so night is painted on them. */
const NIGHT = new THREE.Color('#5a5fa6'), DAY = new THREE.Color('#ffffff');
export const night = (k: number, ...who: CutOut[]) => who.forEach((p) => p.mat.color.copy(DAY).lerp(NIGHT, k));
export const sharp = (d: number) => (d < 1.9 ? 3.4 : d < 2.8 ? 2.8 : 2.2);
export {resetIds};
