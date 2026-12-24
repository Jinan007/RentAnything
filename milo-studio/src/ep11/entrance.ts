// Episode 11: the front door of MEH MART, seen from inside. The door stands at z = 0; the street is behind it.
import * as THREE from 'three';
import {INK, paint, solid, toon} from '../ep01/store';
import {board, rounded, sign} from '../ep03/bedroom';

const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const HALF = .72, TALL = 2.3, SIGN: [number, number] = [-.04, 1.88];

const glassMap = (cracked: boolean) => paint(700, 1150, (g) => {
  g.fillStyle = 'rgba(190,232,240,.07)'; g.fillRect(0, 0, 700, 1150); g.fillStyle = 'rgba(255,255,255,.2)';
  for (const [x, w] of [[40, 60], [130, 24]]) { g.beginPath(); g.moveTo(x, 1130); g.lineTo(x + w, 1130); g.lineTo(x + w + 190, 760); g.lineTo(x + 190, 760); g.fill(); }
  if (!cracked) return; g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineCap = 'round';
  for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + .2 * Math.sin(i * 7), r = 240 + 210 * Math.abs(Math.sin(i * 3.7)); g.lineWidth = i % 3 ? 6 : 10; g.beginPath(); g.moveTo(330, 480); for (let k = 1; k < 5; k++) g.lineTo(330 + Math.cos(a + .16 * Math.sin(i + k * 5)) * r * k / 4, 480 + Math.sin(a + .16 * Math.sin(i + k * 5)) * r * k / 4); g.stroke(); }
});
function door(cracked = false) {
  const g = new THREE.Group(), red = toon('#cf3a2f'), whole = glassMap(cracked), broken = glassMap(true), mat = new THREE.MeshBasicMaterial({map: whole, transparent: true, depthWrite: false, side: THREE.DoubleSide});
  for (const q of [-1, 1]) g.add(solid(box(.1, TALL, .07), red, [q * (HALF - .05), TALL / 2, 0], [0, 0, 0], .012));
  g.add(solid(box(HALF * 2, .1, .072), red, [0, TALL - .05, 0], [0, 0, 0], .012), solid(box(HALF * 2, .16, .072), red, [0, .08, 0], [0, 0, 0], .012));
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2 - .18, TALL - .24), mat); pane.position.set(0, TALL / 2 + .03, 0); pane.renderOrder = 6; g.add(pane);
  g.add(solid(rounded(.055, .62, .027, .05), toon('#e8e4f2'), [-HALF + .17, 1.02, .05], [0, 0, 0], .01), solid(rounded(.055, .62, .027, .05), toon('#e8e4f2'), [-HALF + .17, 1.02, -.08], [0, 0, 0], .01));
  return {g, crack: (k: boolean) => { mat.map = k ? broken : whole; }};
}
export function buildEntrance() {
  const root = new THREE.Group(), add = (...o: THREE.Object3D[]) => root.add(...o);
  // the street
  const street = paint(1024, 1024, (g) => { const q = g.createLinearGradient(0, 0, 0, 800); q.addColorStop(0, '#8fd0e6'); q.addColorStop(1, '#fbe6c0'); g.fillStyle = q; g.fillRect(0, 0, 1024, 1024); g.strokeStyle = INK; g.lineWidth = 7;
    [[30, 250, 200, '#e8a48c'], [235, 330, 170, '#9ccfc6'], [410, 210, 210, '#f0c27a'], [625, 300, 180, '#c98fb0'], [810, 240, 200, '#8fb0d8']].forEach(([x, y, w, col], n) => { const [X, Y, Q] = [x, y, w] as number[]; g.fillStyle = col as string; g.fillRect(X, Y, Q, 900); g.strokeRect(X, Y, Q, 900); g.fillStyle = n % 2 ? '#fff3c9' : '#d9eeea'; for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) { g.fillRect(X + 24 + i * (Q - 40) / 3, Y + 34 + j * 92, 34, 50); g.strokeRect(X + 24 + i * (Q - 40) / 3, Y + 34 + j * 92, 34, 50); } }); });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), new THREE.MeshBasicMaterial({map: street})); back.position.set(0, 1.75, -4); add(back);
  const pave = new THREE.Mesh(new THREE.PlaneGeometry(9, 4), toon('#c9bfc4')); pave.rotation.x = -Math.PI / 2; pave.position.set(0, -.012, -2.05); pave.receiveShadow = true; add(pave); add(solid(box(9, .1, .1), toon('#efe6da'), [0, 0, -2.3], [0, 0, 0], .01));
  // the wall, with a hole for the door
  const paper = paint(512, 512, (g) => { g.fillStyle = '#a9d8cf'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#9ccdc3'; for (let i = 0; i < 4; i++) g.fillRect(i * 128, 0, 64, 512); }); paper.wrapS = THREE.RepeatWrapping; paper.repeat.set(2, 1);
  const wall = toon('#ffffff', paper), S = 3.4; for (const q of [-1, 1]) add(solid(box(S, 4.4, .16), wall, [q * (HALF + .08 + S / 2), 2.2, -.02], [0, 0, 0], 0), solid(box(S, .5, .05), toon('#e58f8a'), [q * (HALF + .08 + S / 2), .25, .08], [0, 0, 0], .01), solid(box(.1, TALL + .1, .24), toon('#fffaf0'), [q * (HALF + .05), TALL / 2 + .05, 0], [0, 0, 0], .012));
  add(solid(box(HALF * 2 + .4, 2, .16), wall, [0, TALL + 1.1, -.02], [0, 0, 0], 0), solid(box(HALF * 2 + .2, .1, .24), toon('#fffaf0'), [0, TALL + .05, 0], [0, 0, 0], .012));
  const name = board(1.3, .34, '#962a28', sign(1300, 340, '#cf3a2f', '#fffaf0', [['MEH MART', 190]])); name.position.set(0, TALL + .36, .11); add(name);
  const tiles = paint(512, 512, (g) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#f6e3c8' : '#e3b99a'; g.fillRect(i * 256, j * 256, 256, 256); } }); tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(7, 5);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 6.4), toon('#ffffff', tiles)); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 3.12); floor.receiveShadow = true; add(floor);
  // the clue: this happens a lot
  const days = board(.58, .44, '#8a5138', paint(660, 500, (g) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 660, 500); g.fillStyle = '#2f8f88'; g.fillRect(0, 0, 660, 200); g.strokeStyle = INK; g.lineWidth = 16; g.strokeRect(0, 0, 660, 500); g.textAlign = 'center'; g.fillStyle = '#fffaf0'; g.font = '74px "Archivo Black", Arial'; g.fillText('DAYS SINCE', 330, 88); g.fillText('LAST DOOR', 330, 168); g.fillStyle = '#cf3a2f'; g.font = '260px "Archivo Black", Arial'; g.fillText('0', 330, 445); })); days.position.set(-1.06, 2.13, .1); days.rotation.z = .025; add(days);
  for (const [x, z, ry, rz] of [[-1.5, .3, .5, .05], [-1.62, .5, .62, -.04], [1.22, .3, -.42, -.05], [1.42, .46, -.55, .03]]) { const d = door(true).g; d.scale.setScalar(.8); d.position.set(x, 0, z); d.rotation.set(-.1, ry, rz); add(d); }
  // THE door, and its sign: one word on each side
  const main = door(), hinge = new THREE.Group(); hinge.add(main.g); add(hinge);
  const word = (w: string) => sign(840, 360, '#ffd23f', INK, [[w, 246]]), pull = word('PULL'), push = word('PUSH'), plate = board(.84, .36, '#fffaf0', pull); let mats: THREE.MeshToonMaterial[] = [];
  plate.traverse((o) => { const m = (o as THREE.Mesh).material; if (Array.isArray(m)) mats = m as THREE.MeshToonMaterial[]; }); mats[5] = toon('#ffffff', pull); add(plate);
  return {root, hinge, plate, crack: main.crack, words: (front: 'PULL' | 'PUSH', rear: 'PULL' | 'PUSH') => { mats[4].map = front === 'PULL' ? pull : push; mats[5].map = rear === 'PULL' ? pull : push; }};
}
