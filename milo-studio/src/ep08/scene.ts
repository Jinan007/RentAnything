// Episode 8: "When they saw your message and didn't reply". Everything is a pure function of time, so every render is identical.
import * as THREE from 'three';
import {INK} from '../ep01/store';
import {BED, buildBedroom, PHONE, TOP} from '../ep03/bedroom';
import {buildGusRoom} from '../ep04/ride';
import {buildCase, buildDoor, buildLeftovers, buildNoWorries, Chat} from './case';
import {miloFront, brainFront, extra, blend, EXPR, resetIds, withColours, TAN, detectiveCoat, detectiveHat, magnifier, marker, courierCap, stringBox, tangleBody, tangleHead, pyjamas, sleepMask} from '../characters/draw.js';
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
const U = .0024, MX = .29, LIE = -.02, KNEEL = .34, LEAN = .13, GX = 20, DX = 40, EX = 60; // how high Milo is: in bed, up at his board, over his phone; GX = Gus's bedroom, DX = Milo's front door, EX = Gus's
const OPEN = c(.0, .99, 0, 3.4, 0, .08), LAW = (y: number) => c(MX + .52, y + 1.07, 0, 1.46, -.12, .02), DOOR = (x: number) => c(x + .2, .9, -1.6, 3.2, 0, .05);
const CAMS: [number, number, Cam][] = [
  [0, 0, OPEN], // his face, "Hey.", "Seen", and the string on the wall
  [A.milo1 + .34, A.milo1 + .74, c(.2, 1.06, 0, 2.4, .03, .04)],
  cut(E.freeze, c(.1, 1.14, 0, 3.4, 0, .04)), cut(A.brain1 - .1, LAW(LIE)), cut(A.milo2 - .08, c(MX + .16, 1.05, 0, 2.05, -.03, .02)), cut(A.brain2 - .06, LAW(LIE)),
  cut(A.milo3 - .12, c(PHONE[0] + .03, .93, .3, 1.98, .08, .03)), cut(A.brain3 - .08, LAW(LIE)),
  cut(A.milo4 - .1, c(.02, 1.02, 0, 3.0, 0, .05)), cut(E.door, DOOR(DX)),
  cut(E.wall, c(.24, 1.72, 0, 4.5, 0, .1)), cut(A.milo5 - .12, c(.5, 1.46, 0, 2.35, 0, .02)), cut(A.brain5 - .08, c(.77, 1.5, 0, 1.95, -.03, .02)),
  cut(E.pic, c(.24, 1.72, 0, 4.6, 0, .1)), cut(E.ping, c(-.01, 1.12, 0, 3.4, 0, .05)), cut(E.freeze2, c(.17, 1.18, 0, 3.95, 0, .03)),
  cut(A.brain6 - .1, LAW(LEAN)), cut(A.milo7 - .1, c(MX + .16, 1.2, 0, 2.05, -.03, .02)), cut(A.brain7 - .08, LAW(LEAN)), cut(E.unfreeze2, c(-.01, 1.06, 0, 3.4, 0, .06)),
  cut(E.gus, c(GX - .09, 1.33, 0, 3.95, 0, .06)), cut(E.door2, DOOR(EX)), cut(E.tail, OPEN),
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
  const room = buildBedroom(), den = buildGusRoom(), side = buildBedroom(), door1 = buildDoor('MILO', '#f3c3a2', '#efb896', '#2f8f88'), door2 = buildDoor('GUS', '#9cc4b4', '#8fb8a8', '#5a6d9a');
  scene.add(room.root, den.root, door1.root, door2.root); den.root.position.x = GX; door1.root.position.x = DX; door2.root.position.x = EX;
  for (const r of [room, side]) { r.unroll(0); r.court.visible = false; r.bits.forEach((m) => { m.visible = false; }); r.waves.forEach((m) => { m.visible = false; }); }
  den.root.add(side.table, side.phone); den.tree.visible = false; side.table.position.x = -.62; side.phone.position.set(-.56, PHONE[1], PHONE[2]); side.phone.rotation.set(-.05, .1, .03);
  const chat = new Chat('GUS'), chat2 = new Chat('MILO'); room.glass.map = chat.tex; side.glass.map = chat2.tex; chat2.draw('seen');
  const left = buildLeftovers(), board = buildCase('milo'), board2 = buildCase('gus'); room.root.add(left, board.root); den.root.add(board2.root); board2.root.position.set(.03, 2.1, -.78); board2.circle(1); const window = room.root.children[2];
  const milo = new CutOut(U, [MX, 0, 0], .01), gus = new CutOut(.0026, [.16, .16, 0], .01), denise = new CutOut(U * .92, [0, 0, -1.612], .01); room.root.add(milo.pivot); den.root.add(gus.pivot); scene.add(denise.pivot);
  const cam = new THREE.PerspectiveCamera(40, view.w / view.h, .05, 60); scene.add(cam);
  const make = buildNoWorries(), flood = Array.from({length: 14}, (_, n) => { const m = make(); m.renderOrder = 30 + n; cam.add(m); return m; }), FLOOD = flood.map((_, k) => E.flood + 1.0 * (k / 13) ** .72); // the same times as the pops in ep08_audio.py
  const SLOT = [5, 9, 2, 11, 7, 0, 12, 4, 10, 1, 6, 13, 3, 8]; // where each one lands, top to bottom

  const L = (a: number[][], b: number[][], k: number) => a.map((p, i) => p.map((v, j) => Math.round(lerp(v, b[i][j], k) * 10) / 10));
  const POSE: Record<string, [number[][], number[][]]> = {
    worry: [[[-98, 180], [-146, 226], [-72, 150]], [[98, 180], [146, 226], [72, 150]]], cover: [[[-98, 190], [-150, 220], [-104, 118]], [[98, 190], [150, 220], [104, 118]]], tiny: [[[-98, 172], [-180, 214], [-84, 158]], [[98, 172], [180, 214], [84, 158]]],
    type: [[[-98, 172], [-176, 236], [-196, 128]], [[98, 180], [146, 226], [72, 156]]], tied: [[[-98, 172], [-176, 226], [-90, 196]], [[98, 172], [176, 226], [90, 200]]], slam: [[[-98, 172], [-200, 200], [-214, 218]], [[98, 172], [160, 226], [96, 176]]], point: [[[-98, 172], [-176, 226], [-90, 196]], [[98, 172], [168, 150], [150, 40]]]};
  const ARMS: [number, string][] = [[-9, 'type'], [-.5, 'worry'], [E.freeze - .04, 'cover'], [A.milo2 - .08, 'tiny'], [A.brain2, 'worry'], [A.milo4 - .1, 'type'], [E.wall, 'worry'], [A.milo5 - .12, 'point'], [A.brain5, 'tied'], [E.ping, 'tied'], [E.ping + .16, 'worry'], [E.freeze2, 'cover'], [A.milo7 - .1, 'tiny'], [E.unfreeze2, 'type'], [E.flip + .1, 'slam']];
  const X = (e: object) => e as unknown as Expr;
  const FACES: [number, string | Expr][] = [[-9, X({...EXPR.confused, look: [-15, 4]})], [-.5, X({...EXPR.winning, look: [-15, 2], mouth: 'smirk'})], [.02, X({...EXPR.fake, look: [-15, 2], mouth: 'smirk'})], [A.milo1 - .04, X({...EXPR.panic, pup: 9, look: [-15, 2]})], [Z.milo1, X({...EXPR.panic, pup: 8, look: [-15, 2], mouth: 'sad'})], [E.freeze + .04, X({...EXPR.panic, pup: 4})], [A.brain1 - .1, X({...EXPR.panic, pup: 8, look: [16, 0]})],
    [A.milo2 - .08, X({...EXPR.fake, look: [15, 0]})], [A.brain2, X({...EXPR.lying, look: [16, 0]})], [A.brain3, X({...EXPR.panic, pup: 7, look: [16, 0]})], [A.milo4 - .1, X({...EXPR.proud, look: [-14, 2], lid: .16})], [E.flood + .34, X({...EXPR.panic, pup: 7, look: [-14, 0]})],
    [E.wall, X({...EXPR.panic, pup: 9, look: [0, -14]})], [A.milo5 - .12, X({...EXPR.confused, look: [14, -14]})], [A.brain5, X({...EXPR.panic, pup: 9, look: [14, -12]})], [E.pic, X({...EXPR.dying, lid: .3, look: [0, 0], mouth: 'flat', tuft: 70})], [E.ping + .1, X({...EXPR.panic, pup: 9, look: [-15, 4]})], [A.milo6 - .06, X({...EXPR.winning, look: [-14, 3]})], [E.freeze2, X({...EXPR.panic, pup: 9, look: [-15, 4]})],
    [A.milo7 - .1, X({...EXPR.panic, pup: 9, look: [15, 0]})], [A.brain7, X({...EXPR.lying, look: [16, 0]})], [E.unfreeze2, X({...EXPR.fake, look: [-14, 6]})], [E.flip + .2, X({...EXPR.lying, look: [14, -8], mouth: 'o'})]];
  const face = (t: number): Expr => { let i = 0; while (i + 1 < FACES.length && t >= FACES[i + 1][0]) i++; return blend(i ? FACES[i - 1][1] : FACES[0][1], FACES[i][1], i ? cl((t - FACES[i][0]) / .1) : 1) as Expr; };

  let ready = false;
  return async (f: number) => {
    // The last part is the moment BEFORE frame 0: time runs up to zero, so the end joins the start exactly.
    const t = f / FPS >= E.tail ? f / FPS - timing.duration : f / FPS;
    const cold01 = STOPS.reduce((k, [a, b]) => Math.max(k, seg(t, a, a + .18) * (1 - seg(t, b, b + .12))), 0), q = camera(t), near = q.d, frozen = STOPS.some(([a, b]) => t >= a && t < b);
    const world = STOPS.reduce((w, [a, b]) => (t >= a && t < b ? a : w), t); // the clock for everything that stops in a freeze
    const place = t >= E.door && t < E.wall ? DX : t >= E.gus && t < E.door2 ? GX : t >= E.door2 ? EX : 0, res = near < 1.6 ? 4 : near < 2.7 ? 3 : 2.4;
    room.root.visible = place === 0; den.root.visible = place === GX; door1.root.visible = place === DX; door2.root.visible = place === EX; denise.pivot.visible = place === DX || place === EX;
    if (!ready) { ready = true; resetIds(); const F = (e: object) => X(e); // the snapshots, once
      await board.snaps.bigguy.draw(extra('bigguy', {expr: F({...EXPR.stare, lid: .12, mouth: 'smirk'}), head: [0, 0, -4]} as never)); await board.snaps.denise.draw(extra('denise', {expr: F({...EXPR.stare, lid: .4})} as never)); await board.snaps.teen.draw(extra('teen', {expr: F({...EXPR.lying, sweat: 0})} as never)); await board.snaps.grandma.draw(extra('grandma', {expr: F({...EXPR.sweet, look: [0, 0]}), head: [0, 0, 5]} as never));
      await board2.snaps.milo.draw(miloFront({expr: F({...EXPR.fake, look: [0, 0]}), head: [0, 0, 4]} as never)); await board2.snaps.denise.draw(extra('denise', {expr: F({...EXPR.stare, lid: .4})} as never)); await board2.snaps.grandma.draw(extra('grandma', {expr: F({...EXPR.sweet, look: [0, 0]}), head: [0, 0, 5]} as never)); }
    resetIds();
    flood.forEach((m, n) => { const u = t - FLOOD[n]; m.visible = place === 0 && u >= 0 && t < E.door; if (!m.visible) return; m.position.set(.02 + .034 * hash(n * 3.1), .315 - SLOT[n] * .0485, -1); m.rotation.z = .09 * hash(n * 5.7); m.scale.setScalar(.37 * Math.max(.05, Math.min(1.15, spring(u + .02, 0, 3, 16)))); });
    if (place === 0) {
      // ---- the phone
      const gone = seg(t, E.flip + .04, E.flip + .17), slap = t > E.flip + .17 ? Math.exp(-(t - E.flip - .17) * 12) * Math.sin((t - E.flip) * 50) : 0, buzz = t >= E.ping && t < E.ping + .3 ? 1 : 0, th = gone * 1.53 + slap * .04;
      if (t < -.57) chat.draw('typing'); else if (t < -.07) chat.draw('sent', cl((t + .57) / .1)); else if (t < E.flood) chat.draw('seen'); else if (t < E.ping) chat.draw('flood'); else chat.draw('reply', cl((t - E.ping) / .12));
      room.phone.position.set(PHONE[0] + buzz * .008 * Math.sin(t * 131), .6 + .44 * Math.cos(th) + .03 * gone, PHONE[2] - .16 * gone + .44 * Math.sin(th)); room.phone.rotation.set(-.05 * (1 - gone) + th, 0, .025 + buzz * .02 * Math.sin(t * 113)); room.waves.forEach((m, n) => { m.visible = buzz > 0; m.scale.setScalar(1 + .14 * Math.sin(t * 30 - (n % 2) * 1.6)); });
      // ---- the board: it lands, then the faces, then the string
      const on = t >= E.wall, fall = cl((t - E.wall) / .16), jar = t > E.wall + .16 ? .05 * Math.exp(-(t - E.wall - .16) * 9) * Math.abs(Math.sin((t - E.wall - .16) * 17)) : 0; board.root.visible = on; left.visible = room.poster.visible = window.visible = !on; board.root.position.set(.2, 2.5 + 2 * (1 - fall * fall) + jar, -.78);
      if (on) {
        board.items.forEach(({g, p, rot}, n) => { const a = E.wall + .3 + n * .1, k = ease((t - a) / .13); g.visible = t > a - .02; g.position.set(lerp(.6, p[0], k), lerp(-1.1, p[1], k), lerp(.9, .06, k)); g.rotation.z = rot + (1 - k) * 2.4 * (n % 2 ? 1 : -1); g.scale.setScalar(1 + .1 * Math.exp(-Math.max(0, t - a - .13) * 14) * (k >= 1 ? 1 : 0)); });
        board.pins.forEach((m, n) => { m.visible = t > E.wall + .3 + (n + 1) * .1 + .13; }); board.strings.forEach((s, n) => s.grow(seg(t, E.wall + .6 + n * .11, E.wall + .8 + n * .11))); board.circle(cl((t - E.circle) / .42));
      }
      // ---- Milo
      const vm = loud('milo', t), jolts = [.04, E.freeze, E.flood, E.wall + .16, E.ping, E.freeze2, E.flip + .16], jolt = jolts.reduce((n, a) => n + (t > a ? Math.exp(-(t - a) * 9) * Math.sin((t - a) * 34) : 0), 0), still = t >= E.pic && t < E.ping ? .25 : 1;
      let e = face(t); e = eyes(e, dart(t, 3, e.pup < 8 ? 3 : 4)); e = blink(talk('milo', t, e), t, 5, [E.pic + .5, E.pic + .72], speaking('milo', t) || t < A.milo1 + .2 || frozen || t >= E.pic && t < A.milo6);
      let i = 0; while (i + 1 < ARMS.length && t >= ARMS[i + 1][0]) i++;
      const pose = POSE[ARMS[i][1]], prev = POSE[ARMS[Math.max(0, i - 1)][1]], ak = !i || [E.wall, E.ping].includes(ARMS[i][0]) ? 1 : spring(t, ARMS[i][0], 1.7, 13), sway = (n: number) => noise(t * 1.3, n) * 4 * still, tick = ARMS[i][1] === 'type' ? 12 * Math.max(0, Math.sin(t * 40)) : 0;
      const arms = [L(prev[0], pose[0], ak), L(prev[1], pose[1], ak)].map((a, n) => [a[0], [a[1][0] + sway(n + 1), a[1][1] + sway(n + 3)], [a[2][0] + sway(n + 5), a[2][1] + sway(n + 7) - vm * 8 - (n ? 0 : tick)]]);
      const base = [[-9, -6], [-.5, -3], [.02, -4], [Z.milo1, -7], [E.freeze, 0], [A.brain1 - .1, 5], [A.milo2 - .1, -4], [A.brain2, 6], [A.milo4 - .1, -7], [E.flood + .4, 3], [E.wall, 0], [A.milo5 - .12, 6], [E.pic, -3], [E.ping, -8], [A.milo6, -4], [E.freeze2, -9], [A.milo7 - .1, 6], [E.unfreeze2, -6], [E.flip + .2, 7]];
      let b0 = base[0][1]; for (const [a, v] of base) if (t >= a) b0 = lerp(b0, v, Math.min(1.12, spring(t, a, 1.4, 9)));
      const tilt = b0 + noise(t * .9, 11) * 2 * still + jolt * 4 + vm * 4 * hash(Math.floor(t * 2.2)), hx = noise(t * .7, 12) * 4 * still - (t >= E.freeze2 && t < A.brain6 ? 16 * spring(t, E.freeze2, 1.6, 9) : 0), hy = noise(t * 1.1, 13) * 3 * still - jolt * 10 + vm * 6;
      e = {...e, tuft: (e.tuft ?? 0) + noise(t * 1.6, 14) * 6 * still - jolt * 24} as Expr;
      // ---- Brain: the detective
      const rise = t < 0 ? 0 : Math.max(0, spring(t, E.freeze + .2, 2.1, 10)); let brain: string | null = null;
      if (rise > .01) {
        const lens = t < Z.brain3 + .1 || t >= E.freeze2 && t < A.brain7 - .08, look = lens && (t < Z.brain1 + .1 || t >= E.freeze2 && t < Z.brain6 + .1) ? 1 : 0, circling = t >= A.brain5 - .08 && t < E.pic + .02;
        let b = track(t, [[0, 'scheming'], [A.brain1 - .1, 'certain'], [A.milo2, 'offended'], [A.brain2 - .1, 'scheming'], [A.brain3 - .1, 'panic'], [Z.brain3 + .3, 'dying'], [A.milo4, 'offended'], [E.wall, 'certain'], [A.milo5, 'certain'], [A.brain5 - .1, 'scheming'], [E.pic, 'certain'], [E.ping + .1, 'panic'], [A.milo6, 'whisper'], [E.freeze2, 'scheming'], [A.brain6 - .1, 'scheming'], [A.brain7 - .1, 'certain'], [E.unfreeze2, 'whisper']]); b = {...b, sweat: 0, ...(look ? {look: [0, 2], lid: .1, right: {eye: 1.5, pup: 24, lid: .06, look: [-4, 2]}} : {}), ...(circling ? {look: [6, -18], lid: .2} : {})} as Expr; if (t >= E.pic && t < E.ping) b = {...b, look: [0, 0]} as Expr;
        const vb = loud('brain', t); b = blink(talk('brain', t, look ? b : eyes(b, dart(t, 8, 4))), t, 9, [], speaking('brain', t) || look > 0 || t >= E.pic && t < E.ping);
        const wag = noise(t * 5, 21) * 12 * (vb > .1 ? 1 : .2) - vb * 14, [lx, ly, lr] = look ? [56 + noise(t, 23) * 4, 28 + noise(t, 24) * 3, -16] : [172, 40 + wag * .5, 12], hold = (r: number) => [-Math.sin(r * Math.PI / 180) * 122, Math.cos(r * Math.PI / 180) * 122], [gx, gy] = hold(lr);
        const drop = Math.max(0, t - Z.brain3 - .1), shock = t >= A.brain3 - .08 && t < A.milo4 - .1, boast = t >= E.wall && t < A.milo5 || t >= E.pic && t < E.ping, draw = circling ? cl((t - E.circle) / .42) : 0, ca = 1.9 - draw * 7.1;
        const right = circling ? [[70, 168], [176, 110], [132 + 26 * Math.cos(ca), -96 - 26 * Math.sin(ca)], -90] : lens ? [[70, 168], [lx + 90, 214], [lx + gx, ly + gy], -80] : shock ? [[70, 168], [168, 196], [190, 96], -70] : boast ? [[70, 168], [160, 190], [196, 90 + wag], -60] : [[70, 168], [128, 214], [176, 146 + wag], -62, t >= A.brain7 - .08];
        const leftArm = shock ? [[-70, 168], [-168, 196], [-190, 96], 250] : boast ? [[-70, 168], [-160, 190], [-196, 90 - wag], 240] : [[-70, 168], [-138, 230], [-20, 206 + wag * .3], -10];
        brain = withColours(TAN, () => brainFront({expr: b, arms: [leftArm, right], coat: detectiveCoat(), head: noise(t * 1.4, 22) * 4 + vb * 8 * hash(Math.floor(t * 2.6) + 5) + (look ? 5 : 0), on: detectiveHat(), over: lens ? magnifier(lx, ly, lr) : drop > 0 && drop < .6 ? magnifier(172 + 60 * drop, 40 - 120 * drop + 1700 * drop * drop, 12 + 240 * drop) : circling ? marker(right[2] ? (right[2] as number[])[0] : 0, (right[2] as number[])[1] - 20, 8) : ''} as never)) as string;
      }
      const tied = t >= A.milo5 - .12 && t < E.gus;
      await milo.draw(miloFront({expr: e, arms, brain, rise, head: [hx, hy, tilt], front: tied ? tangleBody() : '', on: tied ? tangleHead() : ''} as never), res);
      const y = t < E.wall ? LIE : t < E.ping ? KNEEL : t < E.gus ? LEAN : LIE, br = noise(t * .8, 16); milo.pivot.position.set(MX, y + .05 * Math.max(0, spring(t, E.freeze, 2, 9) - spring(t, E.freeze + .3, 2, 9)), 0); milo.mesh.scale.set(1 - br * .004, 1 + br * .007 + jolt * .03, 1); room.cushion.visible = y < .1;
    }
    if (place === GX) { // ---- the twist: he has one too
      const u = t - E.gus, vg = loud('gus', t), g = blink(talk('gus', t, eyes(X({...EXPR.panic, pup: 9, look: [-16, 2], sweat: 1}), dart(t, 6, 3))), t, 31, [], true);
      await gus.draw(extra('bigguy', {expr: g, head: [noise(t, 32) * 4 - 6, vg * 6 + 10 * Math.exp(-u * 8), -6 + noise(t * .9, 34) * 3], arms: [[[-98, 190], [-150, 226], [-96, 136 - vg * 8]], [[98, 190], [150, 226], [96, 136 - vg * 8]]], under: pyjamas(), on: sleepMask()} as never), 2.6); gus.mesh.scale.set(1, 1 - .05 * Math.exp(-u * 9) * Math.cos(u * 30), 1);
    }
    if (place === DX || place === EX) { // ---- she delivers. That's all she does.
      const second = place === EX, from = second ? E.door2 : E.door, d1 = second ? door2 : door1, vd = loud('denise', t); d1.door.rotation.y = -1.85 * Math.min(1.04, Math.max(0, spring(t, from + .02, .9, 9)));
      const d = blink(talk('denise', t, X({...EXPR.stare, lid: second ? .56 : .42, look: [0, 2]})), t, 31, [(second ? Z.denise2 : Z.denise1) + .14], speaking('denise', t));
      await denise.draw(extra('denise', {expr: d, head: [noise(t * .6, 32) * 3, vd * 5, 3 * noise(t * .7, 34) + (second ? -5 : 3)], arms: [[[-98, 172], [-150, 244], [-96, 244]], [[98, 172], [150, 244], [96, 244]]], on: courierCap(), over: `<g transform="translate(0 ${(236 - vd * 5).toFixed(1)}) scale(.72)">${stringBox(0, 0, noise(t, 36) * 1.5)}</g>`} as never), 3); denise.pivot.position.x = place;
    }
    // ---- light: a freeze is cold
    hemi.intensity = lerp(1.7, 1.5, cold01); sun.intensity = lerp(2.1, 1.25, cold01); hemi.color.set('#fff4e0').lerp(new THREE.Color('#8b9be8'), cold01); hemi.groundColor.set('#d9b79a').lerp(new THREE.Color('#7f78b8'), cold01);
    sun.position.set(place - 3, 5, 6); sun.target.position.set(place, 0, 0); sun.target.updateMatrixWorld();
    // ---- camera, held by a human
    const shake = [E.freeze, E.flood, E.wall + .16, E.freeze2, E.flip + .16].reduce((n, a) => n + (t >= a ? Math.exp(-(t - a) * 10) * .02 : 0), 0), hand = .006 * q.d;
    cam.position.set(q.p[0] + Math.sin(q.yaw) * q.d + noise(t * 1.2, 91) * hand + shake * Math.sin(t * 90), q.p[1] + q.up + noise(t * 1.4, 92) * hand + shake * Math.cos(t * 80), q.p[2] + Math.cos(q.yaw) * q.d); cam.lookAt(q.p[0] + noise(t * .9, 93) * hand, q.p[1] + noise(t, 94) * hand, q.p[2]);
    cam.rotation.z += noise(t * .6, 95) * .006; view.lens?.(cam);
    renderer.render(scene, cam);
  };
}
