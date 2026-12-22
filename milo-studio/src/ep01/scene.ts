// Episode 1, first 10 seconds. Everything is a pure function of time, so every render is identical.
import * as THREE from 'three';
import {buildStore, INK} from './store';
import {miloFront, brainFront, extra, blend, EXPR, resetIds} from '../characters/draw.js';
import timing from './timing.json';

export const FPS = 30, W = 1080, H = 1920, FREEZE = timing.freeze;
const cl = (x: number) => Math.min(1, Math.max(0, x));
/** Fast start, soft landing: speed peaks early in the move. */
const ease = (x: number) => { x = cl(x); const s = x ** .85; return s * s * s * (s * (s * 6 - 15) + 10); };
const seg = (t: number, a: number, b: number) => ease((t - a) / (b - a));
const spring = (t: number, a: number, f = 3.2, d = 7) => t < a ? 0 : 1 - Math.exp(-(t - a) * d) * Math.cos((t - a) * f * Math.PI * 2);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

type Expr = (typeof EXPR)[keyof typeof EXPR] & {mouth: string; blink?: number};
const track = (t: number, keys: [number, string][], fade = .13): Expr => { let i = 0; while (i + 1 < keys.length && t >= keys[i + 1][0]) i++; return blend(i ? keys[i - 1][1] : keys[0][1], keys[i][1], i ? cl((t - keys[i][0]) / fade) : 1) as Expr; };
/** Mouth from the voice's loudness. */
function talk(who: string, t: number, e: Expr): Expr {
  for (const l of timing.lines) if (l.who === who && t >= l.start && t < l.end) { const a = l.amp[Math.min(l.amp.length - 1, Math.floor((t - l.start) * FPS))]; return {...e, mouth: a > .55 ? 'talkA' : a > .22 ? 'talkE' : a > .1 ? 'o' : 'flat'}; }
  return e;
}
const blink = (e: Expr, t: number, at: number[]): Expr => at.some((b) => t >= b && t < b + .1) ? {...e, blink: 1} : e;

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

// ---- camera: [time the move starts, time it lands, look-at, distance, yaw, height above the target]
type Cam = {p: [number, number, number]; d: number; yaw: number; up: number};
const CAMS: [number, number, Cam][] = [
  [0, 0, {p: [-.42, .84, 1.02], d: .86, yaw: .1, up: .22}],
  [.5, .92, {p: [-1.12, 1.2, 0], d: 2.5, yaw: .12, up: .06}],
  [1.68, 2.1, {p: [.32, 1.0, 0], d: 2.45, yaw: 0, up: .05}],
  [3.98, 4.45, {p: [.3, 1.02, -.6], d: 5.5, yaw: 0, up: .55}],
  [5.72, 6.2, {p: [.58, 1.02, 0], d: 2.95, yaw: -.06, up: .08}],
  [7.86, 8.06, {p: [.32, .98, 0], d: 2.15, yaw: .04, up: .02}],
  [8.3, 8.52, {p: [.84, 1.04, 0], d: 1.3, yaw: -.1, up: 0}],
  [9.42, 9.66, {p: [.4, 1.0, 0], d: 2.3, yaw: 0, up: .04}],
];
function camera(t: number): Cam {
  let c = CAMS[0][2];
  for (let i = 1; i < CAMS.length; i++) { const [a, b, n] = CAMS[i]; if (t < a) break; const k = seg(t, a, b); c = {p: [0, 1, 2].map((j) => lerp(c.p[j], n.p[j], k)) as Cam['p'], d: lerp(c.d, n.d, k), yaw: lerp(c.yaw, n.yaw, k), up: lerp(c.up, n.up, k)}; }
  let i = CAMS.length - 1; while (t < CAMS[i][1]) i--; // never still: creep in while holding
  return {...c, d: c.d * (1 - .055 * cl((t - CAMS[i][1]) / 2) * (i + 1 < CAMS.length ? 1 - seg(t, CAMS[i + 1][0], CAMS[i + 1][1]) : 1))};
}

export function createScene(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true}); renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene(), bg = new THREE.Color('#f6cfa8'), cold = new THREE.Color('#26304f'); scene.background = bg.clone(); scene.fog = new THREE.Fog('#f6cfa8', 7, 16);
  const hemi = new THREE.HemisphereLight('#fff4e0', '#e9b79a', 1.7), sun = new THREE.DirectionalLight('#ffe9c4', 2.1); sun.position.set(3, 6, 5); sun.target.position.set(0, 0, -2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, {left: -5, right: 5, top: 5, bottom: -5, near: .5, far: 18}); scene.add(hemi, sun, sun.target);
  const store = buildStore(); scene.add(store.root);
  const U = .0024, milo = new CutOut(U, [.32, 0, 0]), denise = new CutOut(.00255, [-1.12, 0, .05]);
  const queue = ([['grandma', .0022, .34, -1.0, 1], ['bigguy', .0029, .3, -1.9, -1], ['office', .003, .34, -2.8, 1], ['teen', .0033, .3, -3.7, -1]] as const).map(([who, u, x, z, dir], i) => ({who, dir, at: 4.3 + i * .25, c: new CutOut(u, [x, 0, z])}));
  scene.add(milo.pivot, denise.pivot, ...queue.map((q) => q.c.pivot));
  const cam = new THREE.PerspectiveCamera(40, W / H, .05, 40);

  return async (f: number) => {
    const t = f / FPS, frozen = t >= FREEZE, w = Math.min(t, FREEZE), cold01 = seg(t, FREEZE, FREEZE + .22); // w = time in the world, which stops at the freeze
    resetIds();
    // Milo
    let e = track(t, [[0, 'tired'], [1.78, 'panic'], [2.1, 'fake'], [2.72, 'lying'], [3.95, 'fake'], [4.55, 'panic'], [6.3, 'panic'], [7.9, 'lying'], [9.5, 'confused']]);
    if (t > 2.0 && t < 4 && Math.floor(t * 14) % 5 === 0) e = {...e, lid: e.lid + .22}; // eye twitch
    e = blink(talk('milo', t, e), t, [1.2, 5.2, 7.62]);
    if (t >= 6.3 && t < 7.8) e = {...e, look: [14, 0]};
    const jolt = t > 1.78 ? Math.exp(-(t - 1.78) * 9) * Math.sin((t - 1.78) * 38) : 0, breath = Math.sin(t * 3.1), shrug = seg(t, 2.86, 3.05) * (1 - seg(t, 3.95, 4.2)), h2 = seg(t, 7.9, 8.05) * (1 - seg(t, 8.6, 8.8)), think = spring(t, 9.5);
    const L = (a: number[][], b: number[][], k: number) => a.map((p, i) => p.map((v, j) => Math.round((lerp(v, b[i][j], k)) * 10) / 10));
    const hangL = [[-98, 172], [-150, 232], [-136, 300]], hangR = [[98, 172], [150, 232], [136, 300]], upL = [[-98, 172], [-190, 250], [-206, 178]], upR = [[98, 172], [172, 268], [232, 238]], chin = [[98, 172], [176, 262], [66, 176]], up = Math.max(shrug, h2 * .6);
    const rise = t < 6.02 ? 0 : spring(t, 6.02, 2.1, 9);
    let brain: string | null = null;
    if (t >= 5.98) {
      let b = track(t, [[0, 'certain'], [6.32, 'selling'], [7.16, 'certain'], [8.45, 'whisper'], [8.8, 'scheming'], [9.45, 'victory']]);
      b = blink(talk('brain', t, b), t, [7.95]);
      const point = [[[-70, 168], [-138, 236], [-92, 280], 40], [[70, 168], [128, 214], [176, 146 + 10 * Math.sin(t * 16) * (t > 6.35 && t < 7.8 ? 1 : 0)], -62, true]];
      brain = brainFront({expr: b, arms: t > 6.3 && t < 7.85 ? point : t > 8.5 && t < 9.45 ? 'open' : 'tie', head: 5 * Math.sin(t * 9) * (t > 6.35 && t < 7.85 ? 1 : .25)} as never);
    }
    const tilt = -3 + jolt * 7 + shrug * 9 + 1.2 * Math.sin(t * 2.3) + think * 11 - (t > 6.1 ? 5 * seg(t, 6.1, 6.3) * (1 - seg(t, 7.8, 8)) : 0);
    await milo.draw(miloFront({expr: e, arms: [L(hangL, upL, up), think > 0 ? L(hangR, chin, cl(think)) : L(hangR, upR, up)], brain, rise, head: [0, breath * 1.5 - jolt * 16, tilt]} as never), t < .5 ? 1 : t < 1.7 || (t > 4.4 && t < 5.8) ? 1.6 : t < 5.8 ? 2.6 : 4);
    milo.mesh.scale.set(1 - breath * .004, 1 + breath * .006 + jolt * .05, 1);
    // Denise: does not care
    let d = blink(talk('denise', w, track(w, [[0, 'stare']])), w, [1.5, 3.2]); d = {...d, lid: Math.max(d.lid, .4), look: [w > 1.4 ? 14 : 0, 3]};
    await denise.draw(extra('denise', {expr: d, head: [0, Math.sin(w * 2) * 1.5, w < 1.33 ? -4 + 3 * Math.sin(w * 8) : -2]} as never), t < 2 ? 2.4 : 1.2);
    // the queue, leaning out one by one
    for (const [i, q] of queue.entries()) {
      q.c.pivot.visible = t >= 1.7; // nobody peeks into the opening shot
      const k = spring(w, q.at, 1.9, 8), s = blink(track(w, [[0, 'stare']]), w, [5.3 + i * .07]);
      await q.c.draw(extra(q.who, {expr: {...s, look: [-q.dir * 12, 2], brow: [-4, i === 0 ? 14 : -6, i % 2 ? 14 : 0]}, head: [0, 0, q.dir * 10 * k]} as never), t < 3.9 ? .8 : 1.5);
      q.c.mesh.rotation.z = -q.dir * .27 * k; q.c.mesh.position.x = q.dir * [.3, .26, .92, 1.16][i] * k; q.c.mesh.position.y = -.75 * (1 - k) + [0, -.08, 0, 0][i] * k; // ducked out of sight until the lean
    }
    // props
    store.blink(Math.floor(w * 5) % 2 === 0); store.reader.position.x = -.42 + (t < .25 ? .006 * Math.sin(t * 150) : 0);
    const fall = cl((w - 5.2) / .8); store.apple.position.set(1.3 - fall * .28, w < 5.2 ? .665 : .665 + .28 * Math.sin(fall * Math.PI) - fall * .1, 1.2 + fall * .18); store.apple.rotation.z = fall * 5;
    // the freeze: the world goes cold and dim, Milo and Brain stay lit
    hemi.intensity = lerp(1.7, .5, cold01); sun.intensity = lerp(2.1, .35, cold01); hemi.color.set('#fff4e0').lerp(new THREE.Color('#7f96e0'), cold01); (scene.background as THREE.Color).copy(bg).lerp(cold, cold01); (scene.fog as THREE.Fog).color.copy(scene.background as THREE.Color);
    const dim = new THREE.Color('#ffffff').lerp(new THREE.Color('#3a4675'), cold01); for (const c of [denise, ...queue.map((q) => q.c)]) c.mat.color.copy(dim);
    // camera
    const c = camera(t), shake = Math.exp(-Math.max(0, t - FREEZE) * 10) * (frozen ? .02 : 0);
    cam.position.set(c.p[0] + Math.sin(c.yaw) * c.d + Math.sin(t * 1.1) * .012 + shake * Math.sin(t * 90), c.p[1] + c.up + Math.sin(t * 1.7) * .008 + shake * Math.cos(t * 80), c.p[2] + Math.cos(c.yaw) * c.d); cam.lookAt(...c.p);
    cam.rotation.z += t > 9.42 ? .05 * seg(t, 9.42, 9.7) : 0;
    for (const o of [milo, denise, ...queue.map((q) => q.c)]) o.pivot.rotation.y = Math.atan2(cam.position.x - o.pos[0], cam.position.z - o.pos[2]) * .8;
    renderer.render(scene, cam);
  };
}
