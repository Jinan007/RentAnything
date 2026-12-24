// Episode 9: Meh Bistro in the morning, when it sells coffee. Origin = the floor in front of the counter, where people stand and get introduced.
import * as THREE from 'three';
import {INK, paint, solid, toon} from '../ep01/store';
import {board, rounded, sign} from '../ep03/bedroom';

export const COUNTER = .96;
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

export function buildCafe() {
  const root = new THREE.Group(), add = (...o: THREE.Object3D[]) => root.add(...o), wood = toon('#8a5138');
  const paper = paint(512, 512, (g) => { g.fillStyle = '#f1b98f'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#edae81'; for (let i = 0; i < 4; i++) g.fillRect(i * 128, 0, 64, 512); }); paper.wrapS = THREE.RepeatWrapping; paper.repeat.set(5, 1);
  add(solid(box(9, 5, .1), toon('#ffffff', paper), [0, 2, -2.15], [0, 0, 0], 0), solid(box(9, 1.1, .06), toon('#2f8f88'), [0, .55, -2.07], [0, 0, 0], .012), solid(box(9, .07, .1), toon('#f4ead6'), [0, 1.12, -2.05], [0, 0, 0], .01), solid(box(9, .1, 8), toon('#c98f6e'), [0, -.05, 1.6], [0, 0, 0], 0));
  const menu = board(1.5, .74, '#3a2a35', paint(1500, 740, (g) => { g.fillStyle = '#4a3541'; g.fillRect(0, 0, 1500, 740); g.strokeStyle = '#8a5138'; g.lineWidth = 44; g.strokeRect(0, 0, 1500, 740); g.textAlign = 'center'; g.font = '150px "Archivo Black", Arial'; g.fillStyle = '#ffe2a0'; g.fillText('MEH BISTRO', 750, 205); g.font = '98px "Archivo Black", Arial'; g.fillStyle = '#fffaf0'; g.textAlign = 'left'; ['COFFEE', 'MORE COFFEE', 'DECAF'].forEach((q, i) => { g.fillText(q, 120, 370 + i * 128); }); g.textAlign = 'right'; g.fillStyle = '#7fd0c2'; ['3', '6', 'why?'].forEach((q, i) => { g.fillText(q, 1380, 370 + i * 128); }); }));
  menu.position.set(.05, 2.34, -2.05); add(menu);
  // the counter
  const front = paint(512, 256, (g) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? 'rgba(207,58,47,0)' : 'rgba(207,58,47,.26)'; g.fillRect(i * 64, j * 64, 64, 64); } }); front.wrapS = THREE.RepeatWrapping; front.repeat.set(4, 1);
  add(solid(box(4.4, COUNTER - .06, .5), toon('#2f8f88'), [0, (COUNTER - .06) / 2, -.92], [0, 0, 0], .012), solid(box(4.42, .2, .52), toon('#ffffff', front), [0, COUNTER - .18, -.92], [0, 0, 0], .01), solid(box(4.5, .06, .6), wood, [0, COUNTER - .03, -.92], [0, 0, 0], .014));
  // coffee machine, paper cups, one lonely muffin
  const m = new THREE.Group(); m.position.set(1.12, COUNTER, -.98); m.add(solid(rounded(.62, .46, .07, .3), toon('#cf3a2f'), [0, .27, -.1], [0, 0, 0], .014), solid(box(.5, .12, .1), toon('#d8d4e6'), [0, .3, .26], [0, 0, 0], .01), solid(box(.56, .04, .34), toon('#5b5468'), [0, .03, .12], [0, 0, 0], .01));
  for (const x of [-.14, .14]) m.add(solid(new THREE.CylinderGeometry(.045, .035, .06, 18), toon('#5b5468'), [x, .2, .28], [0, 0, 0], .008), solid(new THREE.CylinderGeometry(.016, .016, .12, 10), wood, [x, .21, .36], [Math.PI / 2, 0, 0], .008)); add(m);
  for (let i = 0; i < 6; i++) add(solid(new THREE.CylinderGeometry(.062, .05, .12, 22), toon(i % 2 ? '#fffaf0' : '#f4ead6'), [.68, COUNTER + .06 + i * .045, -.98], [Math.PI, 0, 0], .008));
  const cake = new THREE.Group(); cake.position.set(-.86, COUNTER, -.95); cake.add(solid(new THREE.CylinderGeometry(.2, .15, .03, 30), toon('#fffaf0'), [0, .015, 0], [0, 0, 0], .01), solid(new THREE.CylinderGeometry(.075, .055, .09, 20), toon('#5b7fb5'), [0, .075, 0], [0, 0, 0], .009), solid(new THREE.SphereGeometry(.088, 22, 14), toon('#a86a44'), [0, .135, 0], [0, 0, 0], .009)); add(cake);
  for (const x of [-1.2, 0, 1.2]) { const lamp = [solid(new THREE.CylinderGeometry(.008, .008, 1.4, 6), toon(INK), [x, 3.72, -.7], [0, 0, 0], 0), solid(new THREE.ConeGeometry(.2, .2, 28, 1, true), toon('#cf3a2f'), [x, 3.0, -.7], [0, 0, 0], .012)]; lamp.forEach((o) => o.traverse((q) => { q.castShadow = false; })); const b = new THREE.Mesh(new THREE.SphereGeometry(.06, 14, 12), new THREE.MeshBasicMaterial({color: '#fff3b0'})); b.position.set(x, 2.91, -.7); add(...lamp, b); }
  return root;
}

/** Everything he keeps instead of names. Pieces drop in one after the other; at = where each one rests, seen from Brain. */
export function buildArchive() {
  const g = new THREE.Group(), item = (w: number, h: number, x: number, y: number, lines: [string, number][], c = '#d9a865') => { const b = board(w, h, '#b07e44', sign(Math.round(w * 1000), Math.round(h * 1000), c, INK, lines)); b.position.set(x, y, 0); g.add(b); return {b, x, y}; };
  return {g, items: [item(.4, .3, .4, -.2, [['YOU TOO', 74]]), item(.4, .3, -.02, -.2, [['VROOM', 80]]), item(.4, .28, .4, .1, [['THE WAVE', 60]], '#e6bd80'), item(.4, .28, -.02, .1, [['DECLINED', 60]], '#e6bd80'), item(.84, .3, .19, .4, [['EMBARRASSING', 84], ['2014', 116]])]};
}
/** Paper falling for a man with a new name. */
export function buildConfetti() {
  const g = new THREE.Group(), cols = ['#cf3a2f', '#2f8f88', '#5b7fb5', '#f4b6c4', '#fffaf0'], r = (n: number) => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); };
  const bits = Array.from({length: 46}, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.075, .045), new THREE.MeshBasicMaterial({color: cols[i % 5], side: THREE.DoubleSide})); g.add(m); return {m, side: i % 2 ? 1 : -1, a: r(i), b: r(i + 60), c: r(i + 120)}; });
  return {g, at(u: number) { g.visible = u > 0 && u < 3; if (g.visible) for (const {m, side, a, b, c} of bits) { const v = 1 - Math.exp(-u * 3.2); m.position.set(side * (1.15 - v * (.3 + 1.5 * a)), .9 + v * (.7 + 1.1 * b) - .42 * u * u * (.5 + c), .35 - .7 * c); m.rotation.set(u * (4 + 5 * a), u * (3 + 4 * b), u * 3 * c); } }};
}
