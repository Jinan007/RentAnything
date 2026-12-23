// Episode 5: Meh Bistro on a normal evening. One long table hides everybody's legs, so people can sit, stand and swap places. Origin = the floor behind the middle of the table.
import * as THREE from 'three';
import {INK, paint, solid, toon} from '../ep01/store';
import {board, rounded, sign} from '../ep03/bedroom';

export const TABLE = .87; // height of the table top
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const rnd = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/** A real plate of food. Everything on it is far too warm to be this sad. */
export function buildDinner(kind: 'spaghetti' | 'burger') {
  const g = new THREE.Group(), r = rnd(kind === 'burger' ? 5 : 11), food = new THREE.Group();
  g.add(solid(new THREE.CylinderGeometry(.235, .15, .035, 40), toon('#fffaf0'), [0, .018, 0], [0, 0, 0], .01), solid(new THREE.CylinderGeometry(.19, .19, .012, 36), toon('#dfeaf2'), [0, .036, 0], [0, 0, 0], 0), food);
  if (kind === 'spaghetti') {
    const noodle = toon('#f3cc6c'), dark = toon('#dfae4a'); food.add(solid(new THREE.SphereGeometry(.15, 24, 16), dark, [0, .05, 0], [0, 0, 0], .012)); (food.children[0] as THREE.Group).scale.y = .62;
    for (let i = 0; i < 26; i++) { const R = .05 + r() * .075, a = r() * 6.28, q = r() * .075, m = new THREE.Mesh(new THREE.TorusGeometry(R, .0105, 7, 26), i % 3 ? noodle : dark); m.position.set(Math.cos(a) * q, .06 + r() * .06 * (1 - q * 6), Math.sin(a) * q); m.rotation.set(1.2 + r() * .8, r() * 1.2 - .6, r() * 6); m.castShadow = true; food.add(m); }
    food.add(solid(new THREE.SphereGeometry(.088, 22, 14), toon('#cf3a2f'), [0, .118, .02], [0, 0, 0], .009)); (food.children[food.children.length - 1] as THREE.Group).scale.set(1.15, .52, 1);
    for (const [x, y, z] of [[-.055, .165, .03], [.05, .162, .045], [0, .195, .01]]) food.add(solid(new THREE.SphereGeometry(.037, 16, 12), toon('#7a4630'), [x, y, z], [0, 0, 0], .008));
  } else {
    const slab = (R: number, h: number, y: number, c: string) => food.add(solid(new THREE.CylinderGeometry(R, R, h, 30), toon(c), [0, y, 0], [0, 0, 0], .009));
    slab(.12, .045, .062, '#dc9a52'); slab(.13, .034, .1, '#7a4630'); slab(.137, .014, .124, '#ffd23f'); slab(.14, .018, .14, '#5f9a4e'); const bun = solid(new THREE.SphereGeometry(.125, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), toon('#dc9a52'), [0, .15, 0], [0, 0, 0], .009); bun.scale.y = .8; food.add(bun);
    for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.008, 8, 6), toon('#fff0c8')); const a = r() * 6.28, q = .03 + r() * .06; m.position.set(Math.cos(a) * q, .15 + .1 * Math.sqrt(1 - (q / .125) ** 2) + .002, Math.sin(a) * q); food.add(m); }
  }
  return {g, food};
}

export function buildBistro5(opt: {name?: [number, number]; chairs?: number[]; glasses?: number[]} = {}) {
  const root = new THREE.Group(), add = (...o: THREE.Object3D[]) => root.add(...o), wood = toon('#8a5138');
  const paper = paint(512, 512, (g) => { g.fillStyle = '#e7a083'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#e29677'; for (let i = 0; i < 4; i++) g.fillRect(i * 128, 0, 64, 512); }); paper.wrapS = THREE.RepeatWrapping; paper.repeat.set(5, 1);
  add(solid(box(8, 5, .1), toon('#ffffff', paper), [0, 2, -1.75], [0, 0, 0], 0), solid(box(8, 1.1, .06), toon('#2f8f88'), [0, .55, -1.67], [0, 0, 0], .012), solid(box(8, .07, .1), toon('#f4ead6'), [0, 1.12, -1.65], [0, 0, 0], .01), solid(box(8, .1, 7), toon('#c98f6e'), [0, -.05, 1.6], [0, 0, 0], 0));
  if (opt.name) { const n = board(1.15, .34, '#7a2f2c', sign(1150, 340, '#7a2f2c', '#ffe2a0', [['MEH BISTRO', 158]])); n.position.set(...opt.name, -1.62); add(n); }
  for (const x of [-1.15, 1.15]) { add(solid(new THREE.CylinderGeometry(.008, .008, 1.4, 6), toon(INK), [x, 3.4, -.9], [0, 0, 0], 0), solid(new THREE.ConeGeometry(.2, .2, 28, 1, true), toon('#cf3a2f'), [x, 2.68, -.9], [0, 0, 0], .012)); root.children.slice(-2).forEach((o) => o.traverse((m) => { m.castShadow = false; })); const b = new THREE.Mesh(new THREE.SphereGeometry(.06, 14, 12), new THREE.MeshBasicMaterial({color: '#fff3b0'})); b.position.set(x, 2.59, -.9); add(b); }
  const table = new THREE.Group(); root.add(table);
  const check = paint(512, 256, (g) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? 'rgba(207,58,47,.0)' : 'rgba(207,58,47,.26)'; g.fillRect(i * 64, j * 64, 64, 64); } }); check.wrapS = check.wrapT = THREE.RepeatWrapping; check.repeat.set(3, 1);
  table.add(solid(box(2.7, .05, .82), toon('#ffffff', check), [0, TABLE - .025, .6], [0, 0, 0], .014), solid(box(2.64, .9, .76), toon('#f4ead6'), [0, .4, .6], [0, 0, 0], .012), solid(box(2.68, .2, .8), toon('#ffffff', check), [0, .73, .605], [0, 0, 0], .01));
  const chairs = (opt.chairs ?? []).map((x) => { const ch = new THREE.Group(); ch.position.set(x, 0, -.12); ch.add(solid(rounded(.56, .74, .16, .06), toon('#cf3a2f'), [0, 1.0, -.1], [0, 0, 0], .014), solid(box(.5, .06, .4), wood, [0, .5, .1])); add(ch); return ch; });
  for (const x of opt.glasses ?? []) { const gl = new THREE.Group(); gl.position.set(x, TABLE, .44); gl.add(solid(new THREE.CylinderGeometry(.045, .036, .13, 20), toon('#cfe6ea'), [0, .068, 0], [0, 0, 0], .008)); table.add(gl); }
  return {root, table, chairs};
}

/** EMPLOYEE OF THE MONTH. It has always been on this wall. */
export function buildPhoto() {
  const canvas = document.createElement('canvas'); canvas.width = 760; canvas.height = 960; const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const g = board(.62, .783, '#c9973f', tex);
  return {g, async draw(svg: string) {
    const img = new Image(660, 640); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="660" height="640" viewBox="-215 -215 430 417">${svg}</svg>`); await img.decode();
    const c = canvas.getContext('2d')!; c.fillStyle = '#e3b04b'; c.fillRect(0, 0, 760, 960); c.fillStyle = INK; c.fillRect(42, 42, 676, 656); c.fillStyle = '#9fd6dc'; c.fillRect(50, 50, 660, 640); c.drawImage(img, 50, 50, 660, 640);
    c.fillStyle = INK; c.textAlign = 'center'; c.font = '104px "Archivo Black", Arial'; c.fillText('EMPLOYEE', 380, 812); c.font = '74px "Archivo Black", Arial'; c.fillText('OF THE MONTH', 380, 902); tex.needsUpdate = true;
  }};
}
