import * as THREE from 'three';
import {INK, paint, solid, toon} from '../ep01/store';
import {board, rounded, sign} from '../ep03/bedroom';
export {INK, paint, solid, toon, board, rounded, sign};
export const FONT = '"Archivo Black", Arial';
export type P3 = [number, number, number];
export const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d), cyl = (a: number, b: number, h: number, n = 28) => new THREE.CylinderGeometry(a, b, h, n), flat = (color: string, more: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({color, ...more});
export const pic = (w: number, h: number, map: THREE.Texture, pos: P3, more: THREE.MeshBasicMaterialParameters = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({map, ...more})); m.position.set(...pos); return m; };
export const tiled = (w: number, h: number, x: number, y: number, draw: (g: CanvasRenderingContext2D) => void) => { const t = paint(w, h, draw); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };
export const checks = (a: string, b: string, x: number, y: number) => tiled(256, 256, x, y, (g) => { g.fillStyle = a; g.fillRect(0, 0, 256, 256); g.fillStyle = b; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); });
export const stripes = (a: string, b: string, x: number) => tiled(128, 16, x, 1, (g) => { g.fillStyle = a; g.fillRect(0, 0, 128, 16); g.fillStyle = b; g.fillRect(0, 0, 64, 16); });
export const heartShape = (s: number) => { const h = new THREE.Shape(); h.moveTo(0, -s); h.bezierCurveTo(-1.5 * s, 0, -1.25 * s, s * 1.05, -.5 * s, s); h.bezierCurveTo(-.15 * s, s, 0, .7 * s, 0, .5 * s); h.bezierCurveTo(0, .7 * s, .15 * s, s, .5 * s, s); h.bezierCurveTo(1.25 * s, s * 1.05, 1.5 * s, 0, 0, -s); return h; };
export const heart3 = (s: number, col: string, pos: P3) => solid(new THREE.ExtrudeGeometry(heartShape(s), {depth: s * .35, bevelEnabled: false}), toon(col), pos, [0, 0, 0], .012);
const pen = document.createElement('canvas').getContext('2d')!;
/** Lettering that always fits its board. */
const fit = (w: number, lines: [string, number][]) => lines.map(([t, s]): [string, number] => { pen.font = `${s}px ${FONT}`; return [t, Math.floor(s * Math.min(1, w * .9 / pen.measureText(t).width))]; });
export const signs = (w: number, h: number, bg: string, fg: string, lines: [string, number][], pos: P3, side = bg, rot = 0) => { const b = board(w, h, side, sign(Math.round(w * 1000), Math.round(h * 1000), bg, fg, fit(w * 1000, lines))); b.position.set(...pos); b.rotation.z = rot; return b; };
export const cols = ['#ffd23f', '#f28aa5', '#4fa6b8', '#8d6bb0', '#e2574a'];
export const rnd = (n: number) => { const x = Math.sin(n * 91.7 + 4.1) * 43758.5; return x - Math.floor(x); };
/** A flat halo of light. */
export const halo = (r: number, col: string) => new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, map: paint(256, 256, (g) => { const q = g.createRadialGradient(128, 128, 8, 128, 128, 128); q.addColorStop(0, col); q.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.fillRect(0, 0, 256, 256); })}));
export function bunting(y: number, z: number, x0 = -2.2, x1 = 2.2) {
  const g = new THREE.Group(), curve = new THREE.CatmullRomCurve3(Array.from({length: 9}, (_, i) => new THREE.Vector3(x0 + (x1 - x0) * i / 8, y - (i % 2) * .16, z))), tri = new THREE.Shape([new THREE.Vector2(-.08, 0), new THREE.Vector2(.08, 0), new THREE.Vector2(0, -.17)]); g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 80, .009, 6), flat(INK)));
  for (let i = 0; i < 22; i++) { const q = curve.getPoint(i / 21); g.add(solid(new THREE.ExtrudeGeometry(tri, {depth: .01, bevelEnabled: false}), toon(cols[i % 5]), [q.x, q.y, q.z], [0, 0, 0], .008)); } return g;
}
export const balloon = (x: number, y: number, z: number, col: string, r = .17) => { const g = new THREE.Group(), m = solid(new THREE.SphereGeometry(r, 24, 18), toon(col), [0, 0, 0], [0, 0, 0], .012); m.scale.y = 1.15; const s = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .8, 6), flat(INK)); s.position.y = -.4 - r; g.add(m, s); g.position.set(x, y, z); return g; };
/** Paper rain. u = seconds since the bang. */
export function confetti(n = 80) {
  const g = new THREE.Group(), geo = new THREE.PlaneGeometry(.06, .042), bits = Array.from({length: n}, (_, i) => { const m = new THREE.Mesh(geo, flat(cols[i % 5], {side: THREE.DoubleSide})); m.renderOrder = 6; g.add(m); return m; });
  return {g, at(u: number, x0 = 0) { g.visible = u > 0 && u < 4; bits.forEach((m, i) => { const [a, b, q] = [rnd(i), rnd(i + 100), rnd(i + 200)], y = 3.2 + 1.6 * q - u * (1.1 + .5 * a); m.visible = y > .02 && y < 3.1; m.position.set(x0 - 1.4 + 2.8 * b + .09 * Math.sin(u * 3 + i), y, -.9 + 1.0 * a); m.rotation.set(u * 5 * a + i, u * 6 * b, i); }); }};
}
