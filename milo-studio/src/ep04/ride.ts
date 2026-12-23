// Episode 4: what turns a bed into a car, Gus's bedroom, and the restaurant where nobody comes. Milo's bedroom itself is ../ep03/bedroom.
import * as THREE from 'three';
import {INK, paint, solid, toon} from '../ep01/store';
import {BED, board, FLOOR, puffy, rounded, sign, TOP} from '../ep03/bedroom';

const FONT = '"Archivo Black", Arial', CARD = '#c99a62';
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const flat = (color: string) => new THREE.MeshBasicMaterial({color});
/** A shape cut from cardboard, with a picture on the front. */
const cutout = (w: number, h: number, map: THREE.Texture) => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map, transparent: true, alphaTest: .4})); g.add(m); return g; };

const treeMap = () => paint(512, 640, (g) => { // badly painted, and labelled so nobody can doubt it
  g.lineJoin = 'round'; const blob = () => { g.beginPath(); for (const [x, y, r] of [[256, 150, 120], [150, 240, 104], [362, 240, 104], [256, 290, 130]]) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); } };
  g.fillStyle = INK; g.fillRect(202, 330, 108, 310); g.strokeStyle = INK; g.lineWidth = 44; blob(); g.stroke(); g.fillStyle = CARD; g.fillRect(216, 340, 80, 300); g.strokeStyle = CARD; g.lineWidth = 22; blob(); g.stroke(); g.fillStyle = '#4f9a5d'; blob(); g.fill();
  g.strokeStyle = '#6fb877'; g.lineWidth = 12; for (const [x, y] of [[170, 130], [300, 110], [110, 250], [370, 330]]) { g.beginPath(); g.arc(x, y, 34, 3.4, 5.6); g.stroke(); }
  g.fillStyle = '#fffaf0'; g.font = `124px ${FONT}`; g.textAlign = 'center'; g.strokeStyle = INK; g.lineWidth = 22; g.strokeText('TREE', 256, 280); g.fillText('TREE', 256, 280);
});
function roadMap() {
  const W = 3072, H = 512; return paint(W, H, (g) => {
    g.fillStyle = CARD; g.fillRect(0, 0, W, H); g.fillStyle = '#9fd6dc'; g.fillRect(16, 16, W - 32, 300); g.fillStyle = '#86bd8b'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(150 + i * 350, 330, 230, 70 + (i * 37) % 50, 0, Math.PI, 0); g.fill(); }
    g.fillStyle = '#5c566b'; g.fillRect(16, 326, W - 32, 128); g.fillStyle = '#ffe08a'; for (let x = 60; x < W - 100; x += 210) g.fillRect(x, 378, 120, 22);
    g.fillStyle = '#fffaf0'; for (let i = 0; i < 6; i++) { const x = 260 + i * 520, y = 96 + (i % 2) * 40; for (const [a, b, r] of [[0, 0, 44], [54, -16, 54], [112, 4, 40]]) { g.beginPath(); g.arc(x + a, y + b, r, 0, 7); g.fill(); } }
    g.strokeStyle = 'rgba(43,26,42,.16)'; g.lineWidth = 3; for (let x = 0; x < W; x += 26) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } // the corrugation
    g.fillStyle = 'rgba(43,26,42,.75)'; g.font = `40px ${FONT}`; for (let i = 0; i < 4; i++) g.fillText('THIS SIDE UP', 80 + i * 800, 500);
  });
}
/** The bed-car: painted road, tree, headlights, number plate, rope, airbag. */
export function buildCar(room: {root: THREE.Group; bed: THREE.Group}) {
  const car = new THREE.Group(); room.root.add(car);
  const road = solid(box(6, 1, .03), [0, 1, 2, 3].map((): THREE.Material => toon(CARD)).concat([new THREE.MeshBasicMaterial({map: roadMap()}), toon(CARD)]), [0, 0, 0], [0, 0, 0], .014); car.add(road);
  const tree = cutout(.62, .775, treeMap()); car.add(tree);
  const rope = solid(new THREE.CylinderGeometry(.009, .009, 1, 8), toon('#f4ead6'), [0, 0, 0], [0, 0, 0], .005); car.add(rope);
  const front = new THREE.Group(); room.bed.add(front); // rides on the blanket
  const plate = board(.62, .2, '#c99a62', sign(930, 300, '#ffd76a', INK, [['NOT A BED', 148]])); plate.position.set(-.04, -.25, .33); plate.rotation.x = .3; plate.rotation.z = -.03; front.add(plate);
  const lamps = [-1, 1].map((q) => { const l = new THREE.Group(); l.position.set(-.04 + q * .41, -.22, .3); l.rotation.x = .3; l.add(solid(new THREE.CylinderGeometry(.085, .06, .16, 22), toon('#cf3a2f'), [0, 0, 0], [Math.PI / 2, 0, 0], .01)); const d = new THREE.Mesh(new THREE.CircleGeometry(.07, 24), flat('#fff3b0')); d.position.z = .095; l.add(d); front.add(l); return d; });
  return {car, road, tree, rope, front, lamps};
}

/** Gus's bedroom: the same lie, a few streets away. Origin = Gus's feet. */
export function buildGusRoom() {
  const root = new THREE.Group(), add = (...o: THREE.Object3D[]) => root.add(...o);
  const wall = paint(512, 512, (g) => { g.fillStyle = '#9cc4b4'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#8fb8a8'; for (let i = 0; i < 4; i++) g.fillRect(i * 128, 0, 60, 512); }); wall.wrapS = THREE.RepeatWrapping; wall.repeat.set(4, 1);
  add(solid(box(7, 5, .1), toon('#ffffff', wall), [0, 1.6, -.95], [0, 0, 0], 0), solid(box(7, .1, 5), toon('#a87658'), [0, FLOOR - .05, 1.4], [0, 0, 0], 0));
  add(solid(rounded(1.8, 1.5, .1, .12), toon('#5a6d9a'), [0, .9, -.72], [0, 0, 0], .018), solid(puffy(1.5, .74, .34, () => .03), toon('#fffaf0'), [0, 1.12, -.5], [-.08, 0, -.02], .012));
  const poster = board(.66, .42, '#d8604c', sign(960, 610, '#d8604c', '#fffaf0', [['NAP', 210], ['CHAMPION', 134]])); poster.position.set(.5, 2.2, -.84); poster.rotation.z = .05; add(poster);
  const bed = new THREE.Group(); bed.position.set(0, TOP, .1); bed.rotation.x = -.3; add(bed);
  const plaid = paint(512, 512, (g) => { g.fillStyle = '#d98a5a'; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(122,47,44,.4)'; g.fillRect(i * 128, 0, 56, 512); g.fillRect(0, i * 128, 512, 56); g.fillStyle = 'rgba(255,250,240,.55)'; g.fillRect(i * 128 + 88, 0, 8, 512); g.fillRect(0, i * 128 + 88, 512, 8); } });
  bed.add(solid(puffy(1.8, 2.6, .28, (u, v) => .1 * Math.exp(-(u ** 2) * 4) * (1 - v * .4)), toon('#ffffff', plaid), [0, -1.31, 0], [0, 0, 0], .012)); const sheet = solid(new THREE.CapsuleGeometry(.085, 1.6, 8, 20), toon('#fffaf0'), [0, -.02, .1], [0, 0, Math.PI / 2], .012); bed.add(sheet);
  const tree = cutout(.62, .775, treeMap()); add(tree); // the very same tree
  return {root, tree, bed};
}

/** MEH BISTRO: a table for two, set for nobody. Origin = Denise's feet. */
export function buildBistro() {
  const root = new THREE.Group(), add = (...o: THREE.Object3D[]) => root.add(...o);
  const wall = paint(64, 512, (g) => { g.fillStyle = '#e7a083'; g.fillRect(0, 0, 64, 512); }), wood = toon('#8a5138');
  add(solid(box(8, 5, .1), toon('#ffffff', wall), [0, 2, -1.3], [0, 0, 0], 0), solid(box(8, 1.1, .06), toon('#2f8f88'), [0, .55, -1.22], [0, 0, 0], .012), solid(box(8, .07, .1), toon('#f4ead6'), [0, 1.12, -1.2], [0, 0, 0], .01), solid(box(8, .1, 6), toon('#c98f6e'), [0, -.05, 1.6], [0, 0, 0], 0));
  const name = board(1.15, .34, '#7a2f2c', sign(1150, 340, '#7a2f2c', '#ffe2a0', [['MEH BISTRO', 158]])); name.position.set(0, 2.42, -1.2); add(name);
  add(solid(new THREE.CylinderGeometry(.62, .62, .05, 40), toon('#fffaf0'), [0, .84, .62], [0, 0, 0], .014), solid(new THREE.CylinderGeometry(.6, .66, .34, 40, 1, true), toon('#f1e2c4'), [0, .68, .62], [0, 0, 0], .012), solid(new THREE.CylinderGeometry(.06, .06, .8, 14), wood, [0, .4, .62]));
  for (const q of [-1, 1]) { const ch = new THREE.Group(); ch.position.set(q * .66, .06, -.05); ch.rotation.y = -q * .35; ch.add(solid(box(.46, .06, .44), wood, [0, .5, 0]), solid(rounded(.46, .62, .14, .05), toon('#cf3a2f'), [0, .92, -.2], [0, 0, 0], .012)); for (const [x, z] of [[-.19, -.18], [.19, -.18], [-.19, .18], [.19, .18]]) ch.add(solid(box(.05, .5, .05), wood, [x, .25, z], [0, 0, 0], .008)); add(ch);
    const menu = board(.24, .32, '#2f8f88', sign(480, 640, '#2f8f88', '#fffaf0', [['MENU', 128]])); menu.position.set(q * .39, .885, .86); menu.rotation.set(-1.12, 0, q * .16); add(menu); }
  const card = board(.4, .2, '#f4ead6', sign(800, 400, '#fffaf0', INK, [['RESERVED', 124], ['GUS + MILO', 112]])); card.position.set(0, .975, .95); card.rotation.x = -.16; add(card);
  const candle = new THREE.Group(); candle.position.set(-.45, .87, .5); add(candle); candle.add(solid(new THREE.CylinderGeometry(.034, .038, .26, 16), toon('#fffaf0'), [0, .13, 0], [0, 0, 0], .008));
  const flame = new THREE.Group(); flame.position.y = .3; candle.add(flame); const f1 = new THREE.Mesh(new THREE.SphereGeometry(.034, 14, 12), flat('#ff9a2e')); f1.scale.y = 1.8; const f2 = new THREE.Mesh(new THREE.SphereGeometry(.018, 12, 10), flat('#fff3b0')); f2.scale.y = 1.7; f2.position.set(0, -.012, .025); flame.add(f1, f2);
  const smoke = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.SphereGeometry(.03, 12, 10), new THREE.MeshBasicMaterial({color: '#fffaf0', transparent: true, opacity: .7})); candle.add(m); return m; });
  return {root, flame, smoke};
}
