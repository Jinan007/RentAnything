// Episode 6: "Quick call?". Everything is a pure function of time, so every render is identical.
import * as THREE from 'three';
import {INK} from '../ep01/store';
import {buildBalloon, buildOffice, buildPhone, buildSlice, DESK} from './office';
import {miloFront, brainFront, extra, blend, EXPR, resetIds, funeralHat, partyHat, headset, movingBox, sorryCake, chairBack, tear} from '../characters/draw.js';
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
const U = .0024, SEAT = .33, SIT = .3, UP = .5, GX = 20, HX = 40, DX = 60; // Milo's chair, how high people sit and stand; GX = the other desks, HX = the party, DX = Denise's door
const OPEN = c(.0, 1.36, 0, 3.6, 0, .1), LAW = (x: number, y: number, z: number) => c(x + .47, y + 1.09, z, 1.46, -.1, .02), PIC = [HX, 1.3]; // PIC = where he stands at his own party (x, z)
const CAMS: [number, number, Cam][] = [
  [0, 0, OPEN], // the message and his face, from the very first frame
  [Z.milo1 - .3, Z.milo1 + .1, c(.12, 1.34, 0, 3.0, .02, .06)],
  cut(E.freeze, c(.2, 1.42, 0, 3.9, 0, .06)), cut(A.brain1 - .08, LAW(SEAT, SIT, 0)), cut(A.milo2 - .08, c(SEAT + .2, 1.38, 0, 2.3, -.03, .03)), cut(A.brain2 - .06, LAW(SEAT, SIT, 0)),
  cut(E.unfreeze, c(.12, 1.5, 0, 3.8, 0, .1)), cut(A.grandma1 - .1, c(GX, 1.38, 0, 3.3, 0, .06)), cut(A.milo3 - .1, c(SEAT, 1.36, 0, 2.9, 0, .06)),
  cut(E.party, c(HX, 1.42, 0, 4.2, 0, .08)), cut(E.chair, c(SEAT - .16, 1.38, 0, 2.8, 0, .06)), cut(A.gus2 - .1, c(HX - .02, 1.09, 0, 2.5, 0, .05)),
  cut(E.pic, c(HX, 1.04, PIC[1], 3.55, 0, .3)), cut(E.door, c(DX + .02, 1.12, -1.6, 3.0, 0, .05)), cut(E.freeze2, c(PIC[0] + .14, 1.06, PIC[1], 2.5, 0, .05)), cut(A.brain4 - .1, LAW(PIC[0], -.04, PIC[1])),
  cut(A.milo5 - .1, c(PIC[0] + .06, 1.1, PIC[1], 2.25, .02, .03)), cut(A.denise2 - .14, c(DX + .02, 1.08, -1.6, 2.7, 0, .05)), cut(E.pop, c(PIC[0] + .18, 1.18, PIC[1], 2.5, -.03, .03)),
  cut(E.sit, c(.04, 1.4, 0, 3.9, 0, .08)), cut(E.crack, c(DX + .12, 1.05, -1.6, 2.5, .05, .04)), cut(E.tail, OPEN),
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
  const main = buildOffice({name: [-.52, 2.86], chair: SEAT}), side = buildOffice({name: [0, 2.7], chair: 0}), party = buildOffice({name: [0, 2.72], desk: false}), boss = buildOffice({desk: false, door: 0, clock: [.9, 2.1]});
  scene.add(main.root, side.root, party.root, boss.root); side.root.position.x = GX; party.root.position.x = HX; boss.root.position.x = DX;
  const phone = buildPhone('Quick call?'), balloon = buildBalloon(), slice = buildSlice(); main.root.add(phone, balloon, slice);
  const milo = new CutOut(U, [0, 0, 0], .34), denise = new CutOut(U * .92, [0, 0, -1.612], .01), gus = new CutOut(U, [0, 0, 0], .36), grandma = new CutOut(U, [0, 0, 0], .34), teen = new CutOut(U, [0, 0, 0], .34), office = new CutOut(U, [0, 0, 0], .34), cake = new CutOut(U, [.0, DESK - .31, .5], .01);
  scene.add(milo.pivot, gus.pivot, grandma.pivot, teen.pivot, office.pivot); boss.root.add(denise.pivot); main.root.add(cake.pivot);
  // confetti: every piece has its own path, so any frame can be drawn on its own
  const bits = Array.from({length: 90}, (_, n) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.034, .055), new THREE.MeshBasicMaterial({color: ['#ffd23f', '#f28aa5', '#4fa6b8', '#cf3a2f', '#fffaf0'][n % 5], side: THREE.DoubleSide})); scene.add(m); return m; });
  const confetti = (from: number, t: number, x: number, z: number) => bits.forEach((m, n) => { const u = t - from; m.visible = u > 0 && u < 6; if (!m.visible) return; const r = (k: number) => hash(n * 7.3 + k), out = 1 - Math.exp(-u * 3.2); m.position.set(x + r(1) * 1.15 * out + .05 * Math.sin(u * 3 + n), 1.2 + (1.5 + .75 * r(2)) * out - (.34 + .12 * r(3)) * u * u * .5 - .16 * u, z + r(4) * .5 * out - .1); m.rotation.set(u * (4 + 3 * r(5)), u * (3 + 3 * r(6)), n); if (m.position.y < .01) m.visible = false; });
  const cam = new THREE.PerspectiveCamera(40, view.w / view.h, .05, 60);

  const L = (a: number[][], b: number[][], k: number) => a.map((p, i) => p.map((v, j) => Math.round(lerp(v, b[i][j], k) * 10) / 10));
  const R0 = [[98, 172], [150, 232], [136, 300]], L0 = [[-98, 172], [-150, 232], [-136, 300]];
  const POSE: Record<string, [number[][], number[][]]> = {hang: [L0, R0], table: [[[-98, 172], [-168, 222], [-104, 190]], [[98, 172], [168, 222], [104, 190]]], cover: [[[-98, 190], [-140, 236], [-88, 142]], [[98, 190], [140, 236], [88, 142]]], sweep: [[[-98, 172], [-200, 226], [-250, 190]], [[98, 172], [200, 226], [250, 190]]],
    box: [[[-98, 172], [-176, 250], [-128, 286]], [[98, 172], [176, 250], [128, 286]]], hug: [[[-98, 190], [-216, 262], [-262, 176]], [[98, 172], [40, 262], [-128, 208]]], low: [[[-98, 172], [-186, 280], [-140, 366]], [[98, 172], [186, 280], [140, 366]]], flop: [[[-98, 172], [-176, 226], [-206, 262]], [[98, 172], [176, 226], [206, 262]]]};
  const ARMS: [number, string][] = [[-9, 'table'], [E.freeze - .1, 'cover'], [A.brain1, 'table'], [E.unfreeze - .02, 'sweep'], [E.sweep + .34, 'box'], [E.chair, 'hug'], [E.pic - .1, 'low'], [E.sit, 'flop'], [E.crack + .1, 'table']];
  const FACES: [number, string | Expr][] = [[-9, {...EXPR.panic, look: [13, 0]} as unknown as Expr], [-.44, {...EXPR.proud, look: [-13, 2], lid: .3} as unknown as Expr], [Z.milo1 - .5, {...EXPR.confused, look: [-14, -2]} as unknown as Expr], [Z.milo1 + .02, {...EXPR.panic, pup: 8, look: [-14, 0]} as unknown as Expr], [E.freeze + .04, {...EXPR.panic, pup: 4} as Expr], [A.brain1 - .1, {...EXPR.panic, pup: 8, look: [16, 0]} as unknown as Expr], [A.milo2 - .08, {...EXPR.fake, look: [15, 0]} as unknown as Expr], [A.brain2, {...EXPR.panic, pup: 9, look: [16, 0]} as unknown as Expr],
    [E.unfreeze, {...EXPR.panic, pup: 8, look: [0, 12]} as unknown as Expr], [A.milo3 - .1, {...EXPR.confused, look: [-10, 0]} as unknown as Expr], [E.hat + .12, {...EXPR.confused, look: [0, -18], tuft: 80} as unknown as Expr], [E.chair, {...EXPR.dying, look: [-10, 4], tuft: 80} as unknown as Expr], [E.pic - .1, {...EXPR.fake, sweat: 2, lid: .12, look: [0, 0], tuft: 80} as unknown as Expr], [E.freeze2, {...EXPR.panic, pup: 11, look: [0, 0], tuft: 80} as unknown as Expr], [E.freeze2 + .16, {...EXPR.panic, pup: 4, tuft: 80} as Expr],
    [E.unfreeze2, {...EXPR.panic, pup: 9, look: [-6, 0], tuft: 80} as unknown as Expr], [E.pop, {...EXPR.winning, tuft: 80, look: [6, 0]} as unknown as Expr], [E.sit, {...EXPR.tired, mouth: 'smirk', lid: .7, tuft: 80} as unknown as Expr], [E.crack, {...EXPR.panic, look: [13, 0], tuft: 80} as unknown as Expr]];
  const face = (t: number): Expr => { let i = 0; while (i + 1 < FACES.length && t >= FACES[i + 1][0]) i++; return blend(i ? FACES[i - 1][1] : FACES[0][1], FACES[i][1], i ? cl((t - FACES[i][0]) / .1) : 1) as Expr; };

  return async (f: number) => {
    // The last part is the moment BEFORE frame 0: time runs up to zero, so the end joins the start exactly.
    const t = f / FPS >= E.tail ? f / FPS - timing.duration : f / FPS;
    const cold01 = STOPS.reduce((k, [a, b]) => Math.max(k, seg(t, a, a + .18) * (1 - seg(t, b, b + .12))), 0), q = camera(t), near = q.d, frozen = STOPS.some(([a, b]) => t >= a && t < b);
    const world = STOPS.reduce((w, [a, b]) => (t >= a && t < b ? a : w), t); // the clock for everything that stops in a freeze
    const place = t >= A.grandma1 - .1 && t < A.milo3 - .1 ? GX : t >= E.door && t < E.freeze2 || t >= A.denise2 - .14 && t < E.pop || t >= E.crack ? DX : t >= E.party && t < E.chair || t >= A.gus2 - .1 && t < E.sit ? HX : 0;
    main.root.visible = place === 0; side.root.visible = place === GX; party.root.visible = place === HX; boss.root.visible = place === DX; resetIds();
    const res = near < 1.6 ? 4 : near < 2.7 ? 3 : 2.4, crowd = t >= E.party && t < E.chair || t >= A.gus2 - .1 && t < E.pic, onStage = place === HX && !crowd, hatOn = t >= E.hat, packed = t >= E.sweep + .5, sitting = t >= E.sit;
    // ---- things on his desk, until they aren't
    const u0 = E.sweep + .1;
    const fly = (o: THREE.Object3D, x: number, y: number, z: number, n: number, s = 1) => { const k = ease((t - u0 - n * .05) / .34); o.position.set(lerp(x, SEAT, k), lerp(y, .98, k) + (o === phone ? 0 : .3) * Math.sin(Math.PI * k), lerp(z, .5, k)); o.scale.setScalar(s * (1 - .75 * k)); o.visible = k < .97; return k; };
    if (place === 0) {
      const ring = t < 0 ? [.1, .42].reduce((n, a) => n + (t - E.tail + timing.duration > a && t - E.tail + timing.duration < a + .24 ? 1 : 0), 0) : 0;
      fly(phone, -.37 + ring * .008 * Math.sin(t * 190), 1.34, .62, 0, 1); phone.rotation.set(-.04, .1, .035 + ring * .02 * Math.sin(t * 170) - 3 * ease((t - u0) / .34)); fly(main.things.children[0], -.98, DESK, .4, 1); fly(main.things.children[1], -.84, DESK, .2, 2);
      balloon.position.set(.62, 2.5 + .012 * Math.sin(world * 1.7), -.75); balloon.rotation.z = .1 + .04 * Math.sin(world * 1.3); fly(slice, SEAT, DESK, .55, 1); if (sitting) slice.visible = false; if (t >= E.sweep + .1) main.things.visible = !packed; else main.things.visible = true; main.chair.visible = !(t >= E.chair && t < E.pic);
      cake.pivot.visible = sitting; if (sitting) { await cake.draw(sorryCake(0, 452, 0, .74), 2.4); cake.pivot.position.set(-.33, DESK, .6); }
    }
    // ---- Milo
    milo.pivot.visible = place === 0 || onStage;
    if (milo.pivot.visible) {
      const vm = loud('milo', t), jolts = [Z.milo1 + .06, E.freeze, E.sweep + .1, E.hat + .14, E.pic, E.freeze2, E.pop + .1, E.sit + .16, E.crack], jolt = jolts.reduce((n, a) => n + (t > a ? Math.exp(-(t - a) * 9) * Math.sin((t - a) * 34) : 0), 0), carrying = onStage;
      let e = face(t); e = eyes(e, dart(t, 3, e.pup < 8 ? 3 : 4)); e = blink(talk('milo', t, e), t, 5, [E.pic + .8], speaking('milo', t) || t < A.milo1 + .2 || carrying && t < E.pic + .7 || frozen || t < 0);
      let i = 0; while (i + 1 < ARMS.length && t >= ARMS[i + 1][0]) i++;
      const pose = POSE[ARMS[i][1]], prev = POSE[ARMS[Math.max(0, i - 1)][1]], snap2 = [E.chair, E.pic - .1, E.sit].includes(ARMS[i][0]), ak = !i || snap2 ? 1 : spring(t, ARMS[i][0], 1.7, 13), load = carrying ? .3 : 1, sway = (n: number) => noise(t * 1.3, n) * 4 * load, shiver = carrying && !(t >= E.pop) ? Math.sin(t * 38) * 1.4 : 0;
      const arms = [L(prev[0], pose[0], ak), L(prev[1], pose[1], ak)].map((a, n) => [a[0], [a[1][0] + sway(n + 1), a[1][1] + sway(n + 3)], [a[2][0] + sway(n + 5), a[2][1] + sway(n + 7) - vm * 8 * load]]);
      const base = [[-9, -5], [Z.milo1 - .5, -8], [Z.milo1, 2], [E.freeze, 0], [A.brain1 - .1, 5], [A.milo2 - .1, -4], [A.brain2, 6], [E.unfreeze, 0], [A.milo3 - .1, -7], [E.hat + .12, 3], [E.chair, -13], [E.pic, -2], [E.freeze2, 0], [E.unfreeze2, -4], [E.pop, 5], [E.sit, 7], [E.crack, -2]];
      let b0 = base[0][1]; for (const [a, v] of base) if (t >= a) b0 = lerp(b0, v, Math.min(1.12, spring(t, a, 1.4, 9)));
      const tilt = b0 + noise(t * .9, 11) * 2 * load + jolt * 4 + vm * 4 * hash(Math.floor(t * 2.2)) * load, hx = noise(t * .7, 12) * 4 * load, hy = noise(t * 1.1, 13) * 3 - jolt * 10 + vm * 6;
      e = {...e, tuft: (e.tuft ?? 0) + (hatOn && t > 0 ? 0 : noise(t * 1.6, 14) * 6 - jolt * 24)} as Expr;
      // ---- Brain: undertaker, coward, winner
      const hide = t >= E.freeze2 && t < E.unfreeze2 + .1 ? .74 : 1, rise = t < 0 ? 0 : Math.max(0, spring(t, E.freeze + .2, 2.1, 10)) * hide; let brain: string | null = null;
      if (rise > .01) {
        let b = track(t, [[0, 'dying'], [A.brain1 - .1, 'dying'], [Z.brain1 + .1, 'certain'], [A.brain2 - .1, 'scheming'], [A.brain3 - .1, 'certain'], [E.unfreeze, 'certain'], [A.milo3, 'offended'], [E.hat, 'certain'], [E.chair, 'offended'], [E.pic, 'dying'], [E.freeze2, 'panic'], [E.unfreeze2, 'panic'], [E.pop, 'victory'], [Z.brain5, 'selling'], [E.sit, 'certain']]); b = {...b, sweat: 0} as Expr;
        const vb = loud('brain', t); b = blink(talk('brain', t, eyes(b, dart(t, 8, 4))), t, 9, [], speaking('brain', t) || t >= E.freeze2 && t < E.pop);
        const wag = noise(t * 5, 21) * 12 * (vb > .1 ? 1 : .2) - vb * 14, kOff = t < A.milo2 ? seg(t, A.brain1 - .26, A.brain1) : 1 - seg(t, A.milo2 + .5, A.milo2 + .75), won = t >= E.pop && t < E.sit, lecture = t >= A.brain3 - .1 && t < E.unfreeze || t >= A.brain2 - .06 && t < A.brain3;
        const right = won ? [[70, 168], [150, 176], [168, 60 + wag], -70] : kOff > .02 && t < A.brain2 ? L([[70, 168], [140, 232], [116, 250]], [[70, 168], [176, 160], [196, 20]], kOff).concat([[-70]] as never) : lecture ? [[70, 168], [128, 214], [176, 146 + wag], -62, true] : [[70, 168], [140, 232], [116, 250 + wag * .3], 90];
        const rr = right.length === 4 && Array.isArray(right[3]) ? [right[0], right[1], right[2], -70] : right, left = won ? [[-70, 168], [-150, 176], [-168, 60 - wag], 250] : [[-70, 168], [-138, 230], [-20, 196 + wag * .3], -10];
        brain = brainFront({expr: b, arms: [left, rr], head: noise(t * 1.4, 22) * 4 + vb * 8 * hash(Math.floor(t * 2.6) + 5) + (t < Z.brain1 ? 5 : 0), on: won || sitting ? '' : t >= E.freeze2 ? funeralHat(0) : funeralHat(kOff)} as never);
      }
      const drop = 1 - cl((t - E.hat) / .13), sq = t > E.hat + .13 ? Math.exp(-(t - E.hat - .13) * 9) * Math.cos((t - E.hat - .13) * 24) : 0;
      const hatSvg = hatOn && t > 0 ? `<g transform="translate(0 ${(-330 * drop).toFixed(1)})">${partyHat(14, sq)}</g>` : '', wob = shiver * .6 + jolt * 3, boxed = t >= E.sweep + .3 && t < E.chair;
      const front = boxed ? movingBox(0, 262 + 60 * (1 - spring(t, E.sweep + .3, 2, 10)), jolt * 4 + noise(t, 51) * 2) : carrying ? movingBox(0, 366, wob * .4, 1.04) + sorryCake(0, 306, wob, .74) : '';
      await milo.draw(miloFront({expr: e, arms, brain, rise, head: [hx, hy, tilt], front, over: t >= E.chair && t < E.pic ? chairBack(-206, 112, -6 + noise(t, 52) * 2) : '', on: hatSvg} as never), res);
      const up = spring(t, E.unfreeze, 1.6, 9); let [x, y, z] = [SEAT, SIT, 0];
      if (carrying) [x, y, z] = [PIC[0], 0, PIC[1]]; else if (sitting) y = lerp(UP + .25, SIT, Math.min(1.12, spring(t, E.sit, 1.6, 8))); else if (t >= E.chair) [x, y] = [SEAT + .06, SIT]; else if (t >= E.unfreeze) y = lerp(SIT, UP, up);
      const br = noise(t * .8, 16), hop = t >= E.pop && t < E.sit ? .07 * Math.abs(Math.sin((t - E.pop) * 8)) : 0; milo.pivot.position.set(x, y + hop, z); milo.mesh.scale.set(1 - br * .004, 1 + br * .007 + jolt * .03, 1); milo.pivot.children[1].visible = z > 1;
    }
    // ---- everybody else, very sad to lose somebody
    const people = [gus, grandma, teen, office]; people.forEach((o) => { o.pivot.visible = place === GX && o !== gus || place === HX; });
    if (place === GX) {
      const vg = loud('grandma', t), turn = spring(t, A.grandma1 - .02, 1.8, 10), stare = (s: number): Expr => ({...EXPR.stare, lid: lerp(.55, .06, cl(turn)), look: [lerp(s, 0, cl(turn)), lerp(12, 0, cl(turn))], brow: [-12 * cl(turn), -8 * cl(turn), 0], mouth: turn > .5 ? 'o' : 'flat'}) as unknown as Expr;
      await grandma.draw(extra('grandma', {expr: blink(talk('grandma', t, {...EXPR.sweet, look: [2, 0], mouth: 'sad'} as unknown as Expr), t, 17, [], speaking('grandma', t)), arms: [[[-98, 172], [-150, 226], [-40, 196]], [[98, 172], [150, 226], [40, 200]]], head: [noise(t, 70) * 3, vg * 5, 6 + noise(t * .7, 71) * 3]} as never), 3); grandma.pivot.position.set(GX, SIT, 0);
      await teen.draw(extra('teen', {expr: blink(stare(-14), t, 41), head: [lerp(-14, 0, turn), 0, lerp(-14, 4, turn)]} as never), 2.4); teen.pivot.position.set(GX - .5, .56, -.7);
      await office.draw(extra('office', {expr: blink(stare(14), t, 43), head: [lerp(14, 0, turn), 0, lerp(14, -4, turn)]} as never), 2.4); office.pivot.position.set(GX + .5, .56, -.7);
    }
    if (place === HX) {
      const w = world, vg = loud('gus', t), sob = crowd && t >= A.gus2 - .1 || t >= E.pic && t < E.pop, joy = t >= E.party && t < E.chair || t >= E.pop, cheer = (n: number) => joy ? .06 * Math.abs(Math.sin(w * 8 + n)) : 0, shudder = sob ? Math.sin(w * 26) * 3 : 0;
      const HANDS = (n: number) => { const o = 14 * Math.sin(w * 17 + n); return joy ? [[[-98, 172], [-160, 206], [-34 - o, 176]], [[98, 172], [160, 206], [34 + o, 176]]] : [L0, R0]; };
      const mood = (look: number[]): Expr => (joy ? {...EXPR.victory, look} : {...EXPR.dying, lid: .4, tuft: 0, look}) as unknown as Expr, wet = (n: number) => sob ? tear(-66 + n, 88 + 10 * (w * 1.6 % 1), .9) + tear(70 - n, 98 + 10 * ((w * 1.6 + .5) % 1), 1) : '';
      const raise = [[[-98, 172], [-210, 128], [-206, 0 - vg * 20]], [[98, 172], [210, 128], [206, 0 - vg * 20]]], gusFace = talk('gus', t, (t < E.chair ? {...EXPR.winning, look: [0, 0]} : sob ? {...EXPR.dying, lid: .3, look: [0, -4], brow: [-6, -26, 0], tuft: 0} : mood([0, 0])) as unknown as Expr);
      const back = onStage; await gus.draw(extra('bigguy', {expr: blink(gusFace, w, 31, [], speaking('gus', t) || frozen), arms: t < E.chair ? raise : sob ? [L0, [[98, 172], [150, 226], [30, 214]]] : HANDS(0), on: wet(0), head: [shudder, vg * 8 + shudder * .8, 4 + noise(w * .9, 34) * 3]} as never), near < 2.7 ? 3 : 2.4);
      gus.pivot.position.set(HX + (back ? -.52 : 0), .02 + cheer(0), back ? -.1 : 0);
      await grandma.draw(extra('grandma', {expr: blink(mood([back ? -8 : -14, 0]), w, 17), arms: HANDS(1), on: wet(4), head: [noise(w, 70) * 3, shudder * .5, -5]} as never), 2.4); grandma.pivot.position.set(HX + (back ? .5 : .56), cheer(1), -.35);
      await teen.draw(extra('teen', {expr: blink(mood([12, 0]), w, 41), arms: HANDS(2), on: wet(2), head: [noise(w, 72) * 3, 0, 4]} as never), 2.4); teen.pivot.position.set(HX + (back ? -.98 : -.62), .04 + cheer(2), -.6);
      await office.draw(extra('office', {expr: blink(mood([-6, 4]), w, 43), arms: HANDS(3), on: wet(6), head: [noise(w, 73) * 3, 0, -3]} as never), 2.4); office.pivot.position.set(HX + (back ? .98 : .1), back ? .06 : .34 + cheer(3), -.95);
    }
    confetti(t >= E.pop ? E.pop : E.party, world, place === HX ? HX : -99, onStage ? PIC[1] - .75 : t >= E.chair ? -.6 : 0);
    if (place === DX) { // ---- the boss and her door
      const vd = loud('denise', t), late = t >= E.crack, open = late ? 1.02 * Math.min(1.05, spring(t, E.crack, .9, 7)) : t >= E.slam ? 1.85 * (1 - cl((t - E.slam) / .1) ** 2) : t < E.freeze2 ? lerp(.9, 1.85, seg(t, E.door - .1, E.door + .3)) : 1.85;
      boss.door.rotation.y = -Math.max(0, open);
      let d: Expr = {...EXPR.stare, lid: .4, look: [0, 2]} as unknown as Expr; if (t >= A.denise2 - .14) d = {...EXPR.stare, lid: .36, mouth: t > Z.denise2 ? 'smirk' : 'flat', look: [0, 0]} as unknown as Expr; if (late) d = {...EXPR.stare, lid: .22, look: [4, 6], brow: [-4, 8, 16]} as unknown as Expr;
      d = blink(talk('denise', t, eyes(d, dart(t, 6, 3))), t, 31, [], speaking('denise', t));
      await denise.draw(extra('denise', {expr: d, arms: late ? [L0, R0] : [L0, [[98, 172], [186, 200], [172, 96]]], on: headset(), head: [noise(t * .6, 32) * 3, vd * 5, 3 * noise(t * .7, 34) + (late ? 9 : 3)]} as never), 3); denise.pivot.visible = open > .02; denise.pivot.position.x = late ? .1 : 0;
    }
    // ---- light: a freeze is cold
    hemi.intensity = lerp(1.7, 1.5, cold01); sun.intensity = lerp(2.1, 1.25, cold01); hemi.color.set('#fff4e0').lerp(new THREE.Color('#8b9be8'), cold01); hemi.groundColor.set('#d9b79a').lerp(new THREE.Color('#7f78b8'), cold01);
    sun.position.set(place - 3, 5, 6); sun.target.position.set(place, 0, 0); sun.target.updateMatrixWorld();
    // ---- camera, held by a human
    const shake = [E.freeze, E.sweep + .5, E.party, E.freeze2, E.slam + .1, E.pop, E.sit + .16].reduce((n, a) => n + (t >= a ? Math.exp(-(t - a) * 10) * .02 : 0), 0), hand = .006 * q.d;
    cam.position.set(q.p[0] + Math.sin(q.yaw) * q.d + noise(t * 1.2, 91) * hand + shake * Math.sin(t * 90), q.p[1] + q.up + noise(t * 1.4, 92) * hand + shake * Math.cos(t * 80), q.p[2] + Math.cos(q.yaw) * q.d); cam.lookAt(q.p[0] + noise(t * .9, 93) * hand, q.p[1] + noise(t, 94) * hand, q.p[2]);
    cam.rotation.z += noise(t * .6, 95) * .006; view.lens?.(cam);
    renderer.render(scene, cam);
  };
}
