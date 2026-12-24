// Episode 12: "When they got you a gift and you got them nothing". Everything is a pure function of time, so every render is identical.
import * as THREE from 'three';
import {INK} from '../ep01/store';
import {buildPaper, buildRoom, CHAIR} from './livingroom';
import {miloFront, brainFront, extra, blend, EXPR, resetIds, hairCloud, hugeGift, lampGift, lamp, toaster, santaHat, lapBlanket, knitting, breadSlice} from '../characters/draw.js';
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
const U = .0024, MX = .53, GX = -.72; // Gus on the left, Milo on the right, Grandma's chair behind them
const OPEN = c(-.1, 1.12, 0, 4.9, 0, .06), LAW = c(MX + .5, .87, 0, 1.55, 0, .03), GRAN = c(CHAIR[0], 1.08, CHAIR[2], 2.6, 0, .04), DUO = c(-.1, 1.08, 0, 4.7, 0, .05);
const CAMS: [number, number, Cam][] = [
  [0, 0, OPEN], // a huge present, and two empty hands
  [A.milo1 - .1, A.milo1 + .3, c(MX - .06, 1.06, 0, 2.7, 0, .03)],
  cut(E.freeze, c(MX + .16, 1.14, 0, 3.0, 0, .04)), cut(A.brain1 - .08, c(MX + .26, 1.02, 0, 2.3, 0, .03)), cut(A.milo3 - .08, c(MX + .14, 1.06, 0, 2.7, 0, .03)), cut(A.brain2 - .06, LAW),
  cut(E.wrap, c(MX - .3, 1.24, 0, 4.0, 0, .05)), cut(E.give, c(MX - .3, 1.02, 0, 3.1, 0, .04)), cut(E.take, c(GX + .26, 1.1, 0, 3.0, 0, .04)), cut(A.milo5 - .1, c(MX, 1.04, 0, 2.3, 0, .03)),
  cut(E.open, c(-.1, 1.12, 0, 4.8, 0, .06)), cut(A.grandma1 - .08, GRAN), cut(E.grab, c(GX + .26, 1.1, 0, 3.1, 0, .04)), cut(E.open2 - .06, c(MX - .02, .8, 0, 2.8, 0, .04)), cut(A.grandma2 - .08, GRAN),
  cut(E.freeze2, DUO), cut(A.milo7 - .1, c(MX + .14, .9, 0, 2.7, 0, .03)), cut(A.brain3 - .06, LAW), cut(E.unfreeze2, DUO), cut(E.hand, c(CHAIR[0], .95, CHAIR[2], 2.75, 0, .04)), cut(E.pick, c(GX + .28, 1.12, 0, 3.2, 0, .04)), cut(E.tail, OPEN),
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
  const room = buildRoom(), paper = buildPaper(); scene.add(room.root, paper.g);
  const milo = new CutOut(U, [MX, 0, .1]), gus = new CutOut(U, [GX, 0, .06], .46), gran = new CutOut(U, CHAIR, .01), floor = new CutOut(U, [.16, 0, .3], .3); scene.add(milo.pivot, gus.pivot, gran.pivot, floor.pivot);
  for (const q of [milo, gus, floor]) q.mesh.renderOrder = 5; paper.g.traverse((q) => { q.renderOrder = 6; });
  const cam = new THREE.PerspectiveCamera(40, view.w / view.h, .05, 60); scene.add(cam);

  const L = (a: number[][], b: number[][], k: number) => a.map((p, i) => p.map((v, j) => Math.round(lerp(v, b[i][j], k) * 10) / 10));
  type Pose = [number[][], number[][]];
  const HL = [[-98, 172], [-150, 232], [-132, 300]], HR = [[98, 172], [150, 232], [132, 300]];
  const MARM: Record<string, Pose> = {hang: [HL, HR], empty: [[[-98, 172], [-186, 262], [-196, 206]], [[98, 172], [180, 270], [196, 214]]], self: [[[-98, 172], [-176, 262], [-52, 232]], HR], wrap: [[[-98, 172], [-200, 220], [-120, 230]], [[98, 172], [200, 220], [120, 230]]], give: [[[-98, 172], [-150, 270], [-228, 232]], [[98, 172], [30, 316], [-186, 252]]], gave: [[[-98, 172], [-190, 240], [-210, 200]], HR], toast: [[[-98, 172], [-180, 262], [-104, 268]], [[98, 172], [180, 262], [104, 268]]], offer: [[[-98, 172], [-150, 290], [-262, 262]], [[98, 172], [30, 320], [-128, 278]]]};
  const MARMS: [number, string][] = [[-9, 'hang'], [A.milo1 - .1, 'self'], [Z.milo1 - .05, 'empty'], [A.milo2 + .4, 'hang'], [E.wrap, 'wrap'], [E.give, 'give'], [E.take, 'gave'], [A.milo5 + .1, 'hang'], [E.open2, 'toast'], [E.unfreeze2, 'offer'], [E.hand, 'hang']];
  const GARM: Record<string, Pose> = {box: [[[-98, 172], [-90, 330], [62, 282]], [[98, 172], [196, 126], [256, 156]]], hang: [HL, HR], hold: [[[-98, 172], [-60, 320], [146, 246]], [[98, 172], [212, 288], [196, 222]]], love: [[[-98, 172], [-60, 310], [118, 216]], [[98, 172], [216, 270], [178, 196]]]};
  const GARMS: [number, string][] = [[-9, 'box'], [E.wrap, 'hang'], [E.take, 'hold'], [E.grab, 'love'], [Z.gus3, 'hold'], [E.hand, 'hang'], [E.pick, 'box']];
  const pick = (list: [number, string][], set: Record<string, Pose>, t: number, snap: number[] = [], f = 1.7, d = 13): Pose => { let i = 0; while (i + 1 < list.length && t >= list[i + 1][0]) i++; const a = set[list[i][1]], b = set[list[Math.max(0, i - 1)][1]], k = !i || snap.includes(list[i][0]) ? 1 : spring(t, list[i][0], f, d); return [L(b[0], a[0], k), L(b[1], a[1], k)]; };
  const X = (e: object) => e as unknown as Expr;
  const FACES: [number, string | Expr][] = [[-9, X({...EXPR.sweet, look: [-15, 4], mouth: 'smirk'})], [A.milo1 - .1, X({...EXPR.winning, look: [-15, 4], mouth: 'smirk'})], [Z.milo1 - .1, X({...EXPR.fake, look: [-12, 12], sweat: 0})], [E.freeze + .02, X({...EXPR.panic, pup: 4})], [A.milo2 - .1, X({...EXPR.panic, pup: 9, look: [15, 0], sweat: 1, mouth: 'flat'})], [A.brain1, X({...EXPR.confused, look: [15, 0]})], [A.milo3 - .08, X({...EXPR.panic, pup: 10, look: [15, 0], sweat: 0, mouth: 'flat'})],
    [E.wrap, X({...EXPR.panic, pup: 7, look: [0, 14], sweat: 2})], [E.give, X({...EXPR.fake, look: [-15, 0], sweat: 2})], [E.take, X({...EXPR.fake, look: [-15, 2], sweat: 1})], [A.milo5 - .1, X({...EXPR.fake, look: [-14, 0], pup: 7, sweat: 2, mouth: 'flat'})], [Z.milo5 + .02, X({...EXPR.fake, look: [-15, 4], sweat: 2})], [E.open + .5, X({...EXPR.stare, look: [0, 0], lid: .16, pup: 9, mouth: 'fake', sweat: 1})],
    [E.grab, X({...EXPR.confused, look: [-15, 0]})], [E.open2, X({...EXPR.sweet, look: [0, 18]})], [E.open2 + .2, X({...EXPR.confused, look: [0, 18]})], [E.freeze2, X({...EXPR.stare, look: [-15, 0], lid: .24, pup: 10})], [A.milo7 - .1, X({...EXPR.confused, look: [15, 0], lid: .16, mouth: 'flat'})], [E.unfreeze2, X({...EXPR.fake, look: [-15, 0], sweat: 1})], [E.pick, X({...EXPR.sweet, look: [-15, 4]})]];
  const face = (t: number): Expr => { let i = 0; while (i + 1 < FACES.length && t >= FACES[i + 1][0]) i++; return blend(i ? FACES[i - 1][1] : FACES[0][1], FACES[i][1], i ? cl((t - FACES[i][0]) / .1) : 1) as Expr; };

  const tf = (a: string, s: string) => `<g transform="${a}">${s}</g>`;
  return async (f: number) => {
    // The last part is the moment BEFORE frame 0: time runs up to zero, so the end joins the start exactly.
    const t = f / FPS >= E.tail ? f / FPS - timing.duration : f / FPS;
    const cold01 = STOPS.reduce((k, [a, b]) => Math.max(k, seg(t, a, a + .18) * (1 - seg(t, b, b + .12))), 0), q = camera(t), near = q.d, back = q.p[2] < -.5, frozen = STOPS.some(([a, b]) => t >= a && t < b);
    const world = STOPS.reduce((w, [a, b]) => (t >= a && t < b ? a : w), t), inside = (a: number, b: number) => t >= a && t < b, res = near < 1.7 ? 3.6 : near < 2.7 ? 2.8 : 2.2; resetIds();
    room.tick(t, world); room.lampOn.visible = t < E.wrap + .36; room.cord.visible = inside(E.open, E.hand) && !back; const night = seg(t, E.open + .22, E.open + .34) * (1 - seg(t, E.hand - .02, E.hand)); room.dark.visible = night > 0; (room.dark.material as THREE.MeshBasicMaterial).opacity = night * (back ? .8 : 1); const cosy = seg(t, E.glow, E.glow + .5) * (t < E.pick ? 1 : 0); room.warm.visible = cosy > 0; (room.warm.material as THREE.MeshBasicMaterial).opacity = cosy * (.88 + .06 * Math.sin(t * 5));
    paper.g.visible = false; if (inside(E.wrap + .1, E.give)) paper.at((t - E.wrap - .1) * 1.1, MX, 1.0, 1.5); if (inside(E.open, E.open + 1.9)) paper.at(t - E.open, GX + .46, .95, .3); if (inside(E.open2, E.open2 + .5)) paper.at(t - E.open2, MX, .5, .3); if (back) paper.g.visible = false;

    // ---- Milo
    milo.pivot.visible = !back;
    if (!back) {
      const vm = loud('milo', t), jolt = [E.freeze, E.open + .24, E.open2, E.freeze2, E.unfreeze2].reduce((n, a) => n + (t > a ? Math.exp(-(t - a) * 9) * Math.sin((t - a) * 34) : 0), 0), busy = inside(E.wrap, E.give) ? 1 : 0;
      let e = face(t); e = eyes(e, dart(t, 3, e.pup < 8 ? 2 : 3)); e = blink(talk('milo', t, e), t, 5, [E.open + 1.2, E.freeze2 + .5], speaking('milo', t) || Math.abs(t) < .5 || frozen || inside(E.open, E.open + 1.1)); e = X({...e, tuft: (e.tuft ?? 0) * .5 + noise(t * 1.6, 14) * 8 - jolt * 24});
      const base = [[-9, -4], [A.milo1 - .1, 4], [E.freeze, 0], [A.milo2 - .1, 7], [A.brain1, 5], [E.wrap, 0], [E.give, -7], [E.take, -4], [A.milo5 - .1, 2], [E.open, -3], [E.open2, 0], [E.freeze2, -7], [A.milo7 - .1, 7], [E.unfreeze2, -6], [E.pick, -4]]; let b0 = base[0][1]; for (const [a, v] of base) if (t >= a) b0 = lerp(b0, v, Math.min(1.12, spring(t, a, 1.4, 9)));
      // Brain, dressed for the season
      const rise = t < 0 ? 0 : Math.max(0, spring(t, E.freeze + .2, 2.1, 10)) * (1 - seg(t, E.pick - .06, E.pick)); let brain: string | null = null;
      if (rise > .01) {
        let b = track(t, [[0, 'scheming'], [E.freeze, 'offended'], [A.brain1 - .1, 'certain'], [A.milo3, 'scheming'], [A.brain2 - .1, 'scheming'], [E.wrap, 'selling'], [E.take, 'certain'], [E.open, 'proud'], [E.open2, 'confused'], [E.freeze2, 'certain'], [A.milo7, 'confused'], [A.brain3 - .1, 'proud'], [E.unfreeze2, 'selling']]); b = {...b, sweat: 0, ...(inside(E.freeze2, A.milo7) ? {look: [-15, 0]} : {})} as Expr;
        const vb = loud('brain', t), wag = noise(t * 5, 21) * 12 * (vb > .1 ? 1 : .2) - vb * 14, rub = inside(A.brain2 - .1, E.give), heart = inside(A.brain3 - .1, E.unfreeze2); b = blink(talk('brain', t, eyes(b, dart(t, 8, 3))), t, 9, [], speaking('brain', t) || inside(E.open, A.grandma1) || b.lid >= 1);
        const r = 9 * Math.sin(t * 22), arms = rub ? [[[-70, 168], [-138, 240], [-24, 214 + r], -20], [[70, 168], [138, 240], [24, 214 - r], 200]] : heart ? [[[-70, 168], [-138, 230], [-20, 206], -10], [[70, 168], [134, 236], [26, 190], 200]] : [[[-70, 168], [-138, 230], [-20, 206], -10], [[70, 168], [128, 214], [176, 146 + wag], -62, inside(A.brain1 - .1, A.milo3)]];
        brain = brainFront({expr: b, arms, head: noise(t * 1.4, 22) * 4 + vb * 8 * hash(Math.floor(t * 2.6) + 5) + (heart ? 7 * Math.sin(cl((t - A.brain3 + .1) / .5) * Math.PI) : 0), on: santaHat()} as never) as string;
      }
      const giving = inside(E.give, E.take), held = inside(E.open2 + .06, E.unfreeze2), offer = inside(E.unfreeze2, E.hand), sh = giving ? 2 * Math.sin(t * 40) : 0;
      const under = giving ? lampGift(-212 + sh, 142, -7, 1, .9 + .1 * Math.sin(t * 30)) : held ? toaster(0, 236 - 10 * jolt, 2 * Math.sin(t * 3), .92, 30 * Math.max(0, spring(t, E.open2 + .3, 2, 7))) : offer ? toaster(-206, 218, -4, .84, 26) : '';
      const arms = pick(MARMS, MARM, t, [E.give, E.open2], 1.5, 14).map((a, n) => a.map(([x, y], j) => [x + (busy && j ? 46 * Math.sin(t * 31 + n * 2 + j) : noise(t * 1.1, 60 + n + j) * 3 * (j ? 1 : 0)), y + (busy && j ? 40 * Math.cos(t * 27 + n * 3) : 0)]));
      const cloud = busy ? tf('translate(-30 330) scale(1.45)', (hairCloud(.1 + .62 * cl((t - E.wrap) / 1.02), '#3f9a6c', '#cf3a2f') as string)) : '';
      await milo.draw((miloFront({expr: e, arms, brain, rise, head: [noise(t * .7, 12) * 4 + busy * 6 * Math.sin(t * 25), noise(t * 1.1, 13) * 3 - jolt * 8 + vm * 6, b0 + noise(t * .9, 11) * 1.4 + jolt * 3 + vm * 3 * hash(Math.floor(t * 2.2))], under} as never) as string) + cloud, res);
      const br = noise(t * .8, 16); milo.pivot.position.y = .04 * Math.max(0, jolt); milo.mesh.scale.set(1 - br * .004, 1 + br * .007 + jolt * .02, 1);
    }
    // ---- the big present waits on the rug
    floor.pivot.visible = !back && inside(E.wrap, E.open2); if (floor.pivot.visible) await floor.draw(hugeGift(0, 350, 0, .82) as string, 2);

    // ---- Gus
    gus.pivot.visible = !back && near > 1.7;
    if (gus.pivot.visible) {
      const w = world, vg = loud('gus', t), swing = t < 0 ? 1 - ease((t + timing.duration - E.tail) / .24) : t >= E.pick ? 0 : 0, up = t >= E.pick ? 1 - ease((t - E.pick) / .24) : 0, open = t >= E.open, guilt = inside(E.freeze2 - .06, E.hand);
      let e = X({...EXPR.sweet, lid: 0, look: [14, 0], mouth: 'grin'}); if (inside(E.wrap, E.give)) e = X({...EXPR.sweet, look: [4, -16], mouth: 'smirk'}); else if (inside(E.take, E.open)) e = X({...EXPR.confused, look: [16, 2]}); else if (inside(E.open, E.grab)) e = X({...EXPR.winning, look: [14, 0], mouth: 'grin'}); else if (inside(E.grab, E.open2)) e = X({...EXPR.sweet, look: [15, 0], mouth: 'grin'}); else if (guilt) e = X({...EXPR.fake, look: t < E.unfreeze2 ? [-14, -8] : [10, 0], sweat: 2});
      e = blink(talk('gus', t, e), w, 31, [Z.gus2 + .1], speaking('gus', t) || Math.abs(t) < .5 || frozen); const love = inside(E.grab, Z.gus3) ? 1 : 0, boxed = t < E.wrap || t >= E.pick, lamped = inside(E.take, E.hand), sway = 4 * Math.sin(w * 3) * (boxed ? 1 : 0), drop = 230 * (swing * .4 + up);
      const under = boxed ? hugeGift(186, 196 + drop + sway - vg * 8, -4 + sway * .4, 1) : lamped ? (open ? lamp(200 - 26 * love, 132 - vg * 6 * love, 5 - 9 * love, 1, 1) : lampGift(200, 140, 6 + 2 * Math.sin(t * 9), 1, .9)) : '';
      const arms = pick(GARMS, GARM, w, [E.take, E.pick], 1.5, 13).map((a, n) => a.map(([x, y], j) => [x + (j ? noise(w * 1.1, 70 + n + j) * 2 : 0), y + (j && boxed ? (j === 2 ? 1 : .5) * (drop + sway) : 0) - (j === 2 ? vg * 6 : 0)]));
      await gus.draw(extra('bigguy', {expr: e, head: [noise(w * .6, 32) * 3 + 10 * love, vg * 6, noise(w * .7, 34) * 3 + (guilt ? -5 : 4) + 7 * love], arms, under} as never), res);
      gus.pivot.position.y = .03 * Math.abs(Math.sin(t * 7)) * (inside(E.open + .3, E.open + .8) || love ? 1 : 0); gus.mesh.scale.set(1, 1 + .006 * noise(w * .8, 36), 1);
    }
    // ---- Grandma, who has everything. Had.
    const w = world, vn = loud('grandma', t), got = inside(E.hand, E.tail) && t > 0, knit = Math.sin(w * 11) * (night > 0 && !speaking('grandma', t) ? .35 : 1), toast = inside(E.freeze2 - 9, E.hand) && t >= A.grandma2 - .1, hug = got ? Math.max(0, spring(t, E.glow, 1.6, 9)) : 0;
    let e = X({...EXPR.sweet, look: [0, 18], mouth: 'smirk'}); if (inside(E.open + .3, A.grandma2 - .1)) e = X({...EXPR.sweet, look: [0, 0], pup: 15, mouth: 'smirk'}); else if (toast) e = X({...EXPR.confused, look: t < E.unfreeze2 ? [12, -2] : [0, 0], tuft: 0, mouth: 'flat'}); else if (got) e = X({...(t > Z.grandma3 ? EXPR.victory : EXPR.winning), look: [0, 6], mouth: 'smirk'});
    e = blink(talk('grandma', t, e), w, 37, [E.open + .9], speaking('grandma', t) || frozen);
    const arms = got ? [[[-98, 180], [-196, 262], [-96, 268 - 8 * hug]], [[98, 180], [196, 262], [92, 268 - 8 * hug]]] : toast ? [[[-98, 180], [-158, 262], [-70, 274]], [[98, 180], [192, 236], [166, 150 - vn * 8]]] : [[[-98, 180], [-158, 254], [-76, 232 + knit * 8]], [[98, 180], [158, 254], [76, 232 - knit * 8]]];
    await gran.draw(extra('grandma', {expr: e, head: [noise(w * .6, 38) * 3, vn * 6 + (got ? 4 : 0), noise(w * .7, 39) * 3 + (got ? 5 * Math.sin(t * 2.4) : 0)], arms, under: lapBlanket(), over: got ? lamp(-142, 188, -9, .86, 1) + toaster(112, 214, 7, .72, 24) : toast ? breadSlice(172, 108 - vn * 8, 10, .8) : knitting(knit)} as never), back ? 2.8 : 1.6);
    gran.mesh.scale.set(1 + .02 * hug, 1, 1);
    // ---- light: a freeze is cold
    hemi.intensity = lerp(1.7, 1.5, cold01); sun.intensity = lerp(2.1, 1.25, cold01); hemi.color.set('#fff4e0').lerp(new THREE.Color('#8b9be8'), cold01); hemi.groundColor.set('#d9b79a').lerp(new THREE.Color('#7f78b8'), cold01);
    hemi.color.lerp(new THREE.Color('#ffd9a0'), cosy * .5); sun.intensity *= 1 - .12 * cosy;
    // ---- camera, held by a human
    const shake = ([[E.freeze, 1], [E.wrap + .1, .6], [E.open, .7], [E.open + .24, 1], [E.open2, .5], [E.freeze2, 1]] as const).reduce((n, [a, k]) => n + (t >= a ? Math.exp(-(t - a) * 9) * .016 * k : 0), 0), hand = .006 * q.d;
    cam.position.set(q.p[0] + Math.sin(q.yaw) * q.d + noise(t * 1.2, 91) * hand + shake * Math.sin(t * 90), q.p[1] + q.up + noise(t * 1.4, 92) * hand + shake * Math.cos(t * 80), q.p[2] + Math.cos(q.yaw) * q.d); cam.lookAt(q.p[0] + noise(t * .9, 93) * hand, q.p[1] + noise(t, 94) * hand, q.p[2]);
    cam.rotation.z += noise(t * .6, 95) * .006; view.lens?.(cam);
    renderer.render(scene, cam);
  };
}
