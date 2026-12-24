// Episode 10: MEH CUTS, a barber shop with two chairs. Origin = the floor under Milo's chair.
import * as THREE from 'three';
import {INK, paint, solid, toon} from '../ep01/store';
import {board, rounded, sign} from '../ep03/bedroom';

const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d), WALL = -1.2;
export const SEAT = .16; // how high the chairs hold people
export const PHOTOS: [number, number][] = [[-.33, 2.1], [-.05, 2.12], [.23, 2.1], [.51, 2.12], [.79, 2.1], [.53, 1.77], [.81, 1.78], [.53, 1.43], [.81, 1.44]];
export const CALENDAR: [number, number] = [1.95, 1.98], CARD: [number, number] = [-1.0, 2.52];
const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN', 'MON'];

function barberChair(x: number) {
  const g = new THREE.Group(), red = toon('#cf3a2f'), steel = toon('#d8d4e6'); g.position.set(x, 0, -.26);
  g.add(solid(rounded(.72, .82, .12, .14), red, [0, .86, -.06], [-.05, 0, 0], .014), solid(rounded(.4, .2, .07, .12), red, [0, 1.4, -.09], [0, 0, 0], .012), solid(box(.05, .2, .05), steel, [0, 1.26, -.1], [0, 0, 0], .008));
  g.add(solid(rounded(.76, .14, .06, .5), red, [0, .42, -.08], [0, 0, 0], .012), solid(new THREE.CylinderGeometry(.07, .07, .36, 20), steel, [0, .2, .05], [0, 0, 0], .01), solid(new THREE.CylinderGeometry(.3, .33, .05, 32), steel, [0, .025, .05], [0, 0, 0], .01));
  for (const q of [-1, 1]) g.add(solid(rounded(.1, .08, .03, .46), toon('#f4ead6'), [q * .45, .72, -.06], [0, 0, 0], .01), solid(box(.04, .26, .05), steel, [q * .45, .55, -.08], [0, 0, 0], .008));
  return g;
}

export function buildShop() {
  const root = new THREE.Group(), add = (...o: THREE.Object3D[]) => root.add(...o), wood = toon('#8a5138');
  const paper = paint(512, 512, (g) => { g.fillStyle = '#f7dfb8'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#f2d4a6'; for (let i = 0; i < 4; i++) g.fillRect(i * 128, 0, 64, 512); }); paper.wrapS = THREE.RepeatWrapping; paper.repeat.set(5, 1);
  const tiles = paint(256, 256, (g) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#5b7fb5'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); }); tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(14, 12);
  add(solid(box(9, 5, .1), toon('#ffffff', paper), [0, 2, WALL - .06], [0, 0, 0], 0), solid(box(9, 1.0, .06), toon('#b8514a'), [0, .5, WALL + .02], [0, 0, 0], .012), solid(box(9, .07, .1), toon('#fffaf0'), [0, 1.02, WALL + .04], [0, 0, 0], .01));
  const floor = solid(box(9, .1, 7), toon('#ffffff', tiles), [0, -.05, 1.6], [0, 0, 0], 0); add(floor);
  const name = board(1.24, .3, '#3a2a35', sign(1240, 300, '#2f8f88', '#ffe2a0', [['MEH CUTS', 205]])); name.position.set(-.1, 2.52, WALL + .05); add(name);
  const pole = new THREE.Group(); pole.position.set(-1.34, 1.52, WALL + .16); const stripes = paint(256, 256, (g) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 256, 256); g.lineWidth = 34; for (let i = -4; i < 8; i++) { g.strokeStyle = i % 2 ? '#cf3a2f' : '#5b7fb5'; g.beginPath(); g.moveTo(-20, i * 64 + 128); g.lineTo(276, i * 64 - 20); g.stroke(); } }); stripes.wrapS = stripes.wrapT = THREE.RepeatWrapping;
  pole.add(solid(new THREE.CylinderGeometry(.075, .075, .6, 28), toon('#ffffff', stripes), [0, 0, 0], [0, 0, 0], .012)); for (const q of [-1, 1]) pole.add(solid(new THREE.SphereGeometry(.095, 24, 16), toon('#cf3a2f'), [0, q * .34, 0], [0, 0, 0], .012)); add(pole);
  add(barberChair(0), barberChair(1.42));
  // photos: the drawings go in later, all of the same customer
  const photos = PHOTOS.map(([x, y], i) => { const canvas = document.createElement('canvas'); canvas.width = 240; canvas.height = 280; const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; const m = board(.24, .28, '#6d4a3c', tex); m.position.set(x, y, WALL + .04); m.rotation.z = [.03, -.04, .02, -.02, .05, -.03, .02, .04, -.02][i]; add(m); return {canvas, tex, m}; });
  // the calendar: one page per day
  const pages = DAYS.map((d, i) => paint(400, 440, (g) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 400, 440); g.fillStyle = '#cf3a2f'; g.fillRect(0, 0, 400, 120); g.strokeStyle = INK; g.lineWidth = 14; g.strokeRect(0, 0, 400, 440); g.textAlign = 'center'; g.fillStyle = '#fffaf0'; g.font = '84px "Archivo Black", Arial'; g.fillText(d, 200, 92); g.fillStyle = INK; g.font = '210px "Archivo Black", Arial'; g.fillText(String(i + 6), 200, 350); }));
  const cal = board(.42, .46, '#8a5138', pages[0]); cal.position.set(CALENDAR[0], CALENDAR[1], WALL + .05); add(cal);
  const page = new THREE.Mesh(new THREE.PlaneGeometry(.42, .46), new THREE.MeshBasicMaterial({map: pages[0]})); page.position.set(CALENDAR[0], CALENDAR[1] + .23, WALL + .09); page.geometry.translate(0, -.23, 0); add(page);
  const face = (() => { let f: THREE.MeshToonMaterial | null = null; cal.traverse((o) => { const m = (o as THREE.Mesh).material; if (Array.isArray(m)) f = m[4] as THREE.MeshToonMaterial; }); return f as THREE.MeshToonMaterial | null; })();
  const flip = (k: number) => { const n = Math.min(6, Math.floor(k * 7)), u = k * 7 - n; if (face) face.map = pages[k >= 1 ? 7 : k <= 0 ? 0 : n + 1]; page.visible = k > 0 && k < 1; (page.material as THREE.MeshBasicMaterial).map = pages[n]; page.rotation.x = -u * 2.7; };
  for (const x of [-.5, .95]) { const cone = solid(new THREE.ConeGeometry(.2, .2, 28, 1, true), toon('#2f8f88'), [x, 3.02, -.5], [0, 0, 0], .012), b = new THREE.Mesh(new THREE.SphereGeometry(.06, 14, 12), new THREE.MeshBasicMaterial({color: '#fff3b0'})); cone.traverse((q) => { q.castShadow = false; }); b.position.set(x, 2.93, -.5); add(cone, b); }
  return {root, photos, stripes, flip};
}
/** Hair in the air. Two haircuts, two bursts. */
export function buildHair() {
  const g = new THREE.Group(), r = (n: number) => { const x = Math.sin(n * 73.3 + 1.9) * 43758.5; return x - Math.floor(x); }, s = new THREE.Shape(); s.moveTo(-.05, .01); s.quadraticCurveTo(0, -.035, .055, -.015); s.quadraticCurveTo(.02, .005, .04, .03); s.quadraticCurveTo(-.01, .005, -.05, .01);
  const geo = new THREE.ShapeGeometry(s), bits = Array.from({length: 34}, (_, i) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({color: i % 4 ? '#4a2c33' : '#6b434a', side: THREE.DoubleSide})); g.add(m); return {m, a: r(i), b: r(i + 50), c: r(i + 100)}; });
  return {g, at(u: number, x: number, y: number, few = false) { g.visible = u > 0; if (g.visible) bits.forEach(({m, a, b, c}, i) => { const v = u - a * .55; m.visible = v > 0 && v < 1.3 && !(few && i % 3); const vx = (b - .5) * 2.6, vy = 1.1 + 1.5 * c, py = y + vy * v - 2.7 * v * v; m.visible &&= py > .02; m.position.set(x + (b - .5) * .4 + vx * v * .8, py, -.3 - .3 * c); m.scale.setScalar(1.1 + .8 * a); m.rotation.set(0, 0, i + v * (6 * b - 3) * 2); }); }};
}
