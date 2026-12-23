// Episode 8: the investigation. The big phone, the evidence board, two front doors, and Gus's bedroom gets a board too.
import * as THREE from 'three';
import {INK, paint, solid, toon} from '../ep01/store';
import {board, rounded, sign} from '../ep03/bedroom';

const FONT = '"Archivo Black", Arial', RED = '#e23b2e', box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export type P2 = [number, number];

/** The chat with Gus. `state` says how much has happened. */
export class Chat {
  canvas = document.createElement('canvas'); tex = new THREE.CanvasTexture(this.canvas); last = '';
  constructor(public name: string) { this.canvas.width = 600; this.canvas.height = 1230; this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8; }
  draw(state: 'typing' | 'sent' | 'seen' | 'flood' | 'reply', pop = 1) {
    pop = Math.round(pop * 12) / 12; const key = state + pop; if (key === this.last) return; this.last = key;
    const g = this.canvas.getContext('2d')!, t = (q: string, x: number, y: number, z: number, c: string, a: CanvasTextAlign = 'center') => { g.font = `${z}px ${FONT}`; g.fillStyle = c; g.textAlign = a; g.fillText(q, x, y); };
    const bubble = (x: number, y: number, w: number, h: number, c: string, k = 1) => { g.save(); g.translate(x + w / 2, y + h / 2); g.scale(k, k); g.fillStyle = INK; g.beginPath(); g.roundRect(-w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 74); g.fill(); g.fillStyle = c; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 64); g.fill(); g.restore(); };
    g.fillStyle = '#e9eef6'; g.fillRect(0, 0, 600, 1230);
    if (state === 'flood' || state === 'reply') for (let i = 0; i < 4; i++) { g.fillStyle = '#7fbfae'; g.beginPath(); g.roundRect(150, 236 + i * 92, 420, 76, 34); g.fill(); t('haha no worries', 360, 288 + i * 92, 44, '#fffaf0'); }
    if (state === 'reply') { bubble(36, 660, 420, 250, '#fffaf0', pop); if (pop > .5) t('Hey.', 246, 832, 152, INK); if (pop > .9) t('now', 110, 1000, 58, '#6b6480'); }
    else if (state !== 'flood') { if (state !== 'typing') { bubble(136, 470, 426, 260, '#2f8f88', pop); if (pop > .5) t('Hey.', 350, 648, 156, '#fffaf0'); } if (state === 'seen') { t('Seen', 562, 846, 98, '#cf3a2f', 'right'); t('2:14 PM', 562, 940, 84, '#cf3a2f', 'right'); } else if (state === 'sent' && pop > .9) t('Sent', 562, 836, 76, '#8f87a0', 'right'); }
    if (state === 'typing') { g.fillStyle = INK; g.fillRect(0, 1000, 600, 230); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(24, 1030, 552, 176, 70); g.fill(); t('Hey.', 70, 1160, 120, INK, 'left'); g.fillStyle = '#2f8f88'; g.beginPath(); g.arc(494, 1118, 62, 0, 7); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.moveTo(472, 1086); g.lineTo(528, 1118); g.lineTo(472, 1150); g.fill(); }
    g.fillStyle = '#d8604c'; g.fillRect(0, 0, 600, 190); t(this.name, 300, 142, 128, '#fffaf0'); this.tex.needsUpdate = true;
  }
}

/** A snapshot of a suspect. */
export function buildSnap(name: string, bg: string, w = .4) {
  const canvas = document.createElement('canvas'); canvas.width = 480; canvas.height = 580; const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const g = board(w, w * 1.21, '#e6dccb', tex);
  return {g, async draw(svg: string) {
    const img = new Image(420, 420); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420" viewBox="-222 -232 444 444">${svg}</svg>`); await img.decode();
    const c = canvas.getContext('2d')!; c.fillStyle = '#fffaf0'; c.fillRect(0, 0, 480, 580); c.fillStyle = INK; c.fillRect(24, 24, 432, 432); c.fillStyle = bg; c.fillRect(30, 30, 420, 420); c.drawImage(img, 30, 30, 420, 420);
    c.fillStyle = INK; c.textAlign = 'center'; c.font = `${name.length > 6 ? 84 : 98}px ${FONT}`; c.fillText(name, 240, 546); tex.needsUpdate = true;
  }};
}
const paperCard = (w: number, h: number, lines: [string, number][], fg = INK, bg = '#fff6d8') => board(w, h, '#e6dccb', sign(Math.round(w * 1000), Math.round(h * 1000), bg, fg, lines));

/** One piece of string between two pins, hanging a little. `grow(k)` pulls it out from the first pin. */
export function buildString(a: P2, b: P2, z: number, sag = .05, r = .0085) {
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a, z), new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag * 2, z + .01), new THREE.Vector3(...b, z)), geo = new THREE.TubeGeometry(curve, 28, r, 8), n = geo.index!.count, m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({color: RED})), o = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, r + .006, 8), new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide})), g = new THREE.Group(); g.add(m, o);
  return {g, grow(k: number) { g.visible = k > .01; const c = Math.floor(n * Math.min(1, k) / 48) * 48; geo.setDrawRange(0, c); o.geometry.setDrawRange(0, c); }};
}
export const pin = (x: number, y: number, z: number, c = '#ffd23f') => solid(new THREE.SphereGeometry(.024, 14, 12), toon(c), [x, y, z], [0, 0, 0], .008);

/** What is left from last time: some pins, and a loose end nobody took down. */
export function buildLeftovers() {
  const g = new THREE.Group(), z = -.84, pts = [[-.12, 2.02], [-.15, 1.9], [-.06, 1.8], [-.13, 1.7], [-.2, 1.62], [-.13, 1.56]].map(([x, y]) => new THREE.Vector3(x, y, z)), curve = new THREE.CatmullRomCurve3(pts);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, .0095, 8), new THREE.MeshBasicMaterial({color: RED})), new THREE.Mesh(new THREE.TubeGeometry(curve, 40, .016, 8), new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide})), pin(-.12, 2.03, z), pin(-.23, 1.86, z, '#4fa6b8'), pin(.0, 1.7, z), buildString([-.23, 1.86], [-.12, 2.03], z, .02).g); return g;
}

/** The evidence board. Places are measured from its middle. Everything on it can arrive on its own. */
export function buildCase(kind: 'milo' | 'gus') {
  const root = new THREE.Group(), z = .06, cork = paint(512, 400, (g) => { g.fillStyle = '#c99a62'; g.fillRect(0, 0, 512, 400); let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? 'rgba(122,72,48,.28)' : 'rgba(255,226,170,.3)'; g.fillRect(r() * 512, r() * 400, 3 + r() * 4, 3 + r() * 3); } });
  root.add(solid(box(2.5, 1.86, .06), toon('#8a5138'), [0, 0, 0], [0, 0, 0], .016), solid(box(2.36, 1.72, .07), toon('#ffffff', cork), [0, 0, 0], [0, 0, 0], .008));
  const snaps: Record<string, ReturnType<typeof buildSnap>> = kind === 'milo'
    ? {bigguy: buildSnap('GUS', '#9cc4b4', .46), denise: buildSnap('DENISE', '#f0c98f', .37), teen: buildSnap('KID', '#e9b0a0', .37), grandma: buildSnap('GRANDMA', '#a9cbd0', .42)}
    : {milo: buildSnap('MILO', '#f3c3a2', .5), denise: buildSnap('DENISE', '#f0c98f', .37), grandma: buildSnap('GRANDMA', '#a9cbd0', .37)};
  const cards: [THREE.Object3D, P2, number][] = kind === 'milo'
    ? [[paperCard(1.36, .36, [['WHAT DID HE MEAN', 116], ['BY NOTHING?', 160]], '#cf3a2f'), [0, .66], -.02], [snaps.bigguy.g, [.0, .1], .03], [snaps.denise.g, [-.62, .2], -.07], [snaps.teen.g, [.62, .2], .06], [paperCard(.4, .3, [['Hey.', 150]]), [-.62, -.32], .06], [snaps.grandma.g, [.66, -.35], -.04]]
    : [[paperCard(1.2, .32, [['WHY “HEY”?', 158]], '#cf3a2f'), [0, .66], .02], [snaps.milo.g, [0, .12], -.03], [snaps.denise.g, [-.6, .2], .06], [snaps.grandma.g, [.6, .16], -.06]];
  const items = cards.map(([g, p, rot]) => { g.position.set(...p, z); g.rotation.z = rot; root.add(g); return {g, p, rot}; });
  const pins = items.slice(1).map(({p}) => { const q = pin(p[0], p[1] + .2, z + .05); root.add(q); return q; });
  const at = (i: number): P2 => [items[i].p[0], items[i].p[1] + .2], links = kind === 'milo' ? [[1, 2], [1, 3], [1, 4], [1, 5], [2, 4], [3, 5]] : [[1, 2], [1, 3], [2, 3]];
  const strings = links.map(([a, b], n) => { const s = buildString(at(a), at(b), z - .008, n % 2 ? .03 : .06); root.add(s.g); return s; });
  // the red circle round a face
  const target = kind === 'milo' ? [.66, -.305] : [0, .165], R = kind === 'milo' ? .19 : .22, pts = Array.from({length: 60}, (_, i) => { const a = 1.9 - i / 59 * 7.1, q = R * (1 + .05 * Math.sin(i * .3) + i * .0012); return new THREE.Vector3(target[0] + q * 1.06 * Math.cos(a), target[1] + q * Math.sin(a), z + .03); });
  const ring = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, .013, 8), new THREE.MeshBasicMaterial({color: '#cf1f16'})), total = ring.geometry.index!.count; root.add(ring);
  return {root, items, pins, strings, snaps, circle(k: number) { ring.visible = k > 0; ring.geometry.setDrawRange(0, Math.floor(total * Math.min(1, k) / 48) * 48); }};
}

/** A front door from the inside of the hall. Origin = the floor in the middle of the doorway. */
export function buildDoor(name: string, a: string, b: string, colour: string) {
  const root = new THREE.Group(), add = (...o: THREE.Object3D[]) => root.add(...o), paper = paint(512, 512, (g) => { g.fillStyle = a; g.fillRect(0, 0, 512, 512); g.fillStyle = b; for (let i = 0; i < 4; i++) g.fillRect(i * 128, 0, 62, 512); }); paper.wrapS = THREE.RepeatWrapping; paper.repeat.set(5, 1);
  const out = paint(300, 800, (g) => { const q = g.createLinearGradient(0, 0, 0, 800); q.addColorStop(0, '#9fd6dc'); q.addColorStop(.7, '#ffe3b0'); g.fillStyle = q; g.fillRect(0, 0, 300, 800); g.fillStyle = '#7fb58a'; g.beginPath(); g.ellipse(60, 640, 220, 120, 0, 0, 7); g.ellipse(290, 660, 180, 100, 0, 0, 7); g.fill(); });
  add(solid(box(8, 5, .1), toon('#ffffff', paper), [0, 2, -1.75], [0, 0, 0], 0), solid(box(8, .16, .06), toon('#f4ead6'), [0, .08, -1.67], [0, 0, 0], .01), solid(box(8, .1, 7), toon('#c98f6e'), [0, -.05, 1.6], [0, 0, 0], 0));
  add(solid(box(1.02, 2.5, .05), toon('#f4ead6'), [0, 1.22, -1.68], [0, 0, 0], .014), solid(box(.88, 2.36, .03), new THREE.MeshBasicMaterial({map: out}), [0, 1.16, -1.645], [0, 0, 0], .008));
  const plate = board(.27, .18, '#8a5138', sign(405, 270, '#fffaf0', INK, [[name, 118]])); plate.position.set(.67, 1.72, -1.66); add(plate);
  const door = new THREE.Group(); door.position.set(-.43, 0, -1.6); door.add(solid(box(.86, 2.34, .06), toon(colour), [.43, 1.17, 0], [0, 0, 0], .014), solid(new THREE.SphereGeometry(.04, 16, 12), toon('#ffd23f'), [.76, 1.1, .07], [0, 0, 0], .008)); add(door);
  return {root, door};
}

/** "haha no worries", as a thing that can land on the screen. */
export function buildNoWorries() {
  const map = paint(900, 230, (g) => { g.fillStyle = INK; g.beginPath(); g.roundRect(4, 4, 892, 222, 100); g.fill(); g.fillStyle = '#2f8f88'; g.beginPath(); g.roundRect(20, 20, 860, 190, 86); g.fill(); g.fillStyle = '#fffaf0'; g.font = `92px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('haha no worries', 450, 120); });
  return () => new THREE.Mesh(new THREE.PlaneGeometry(.9, .23), new THREE.MeshBasicMaterial({map, transparent: true, depthTest: false}));
}
export {rounded};
