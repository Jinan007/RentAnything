// Episode 15: a smoothie bar with a very loud blender, and the thing he agreed to. Origin = the floor between Gus and Milo.
import * as THREE from 'three';
import {tree} from '../ep02/street';
import {INK, box, bunting, checks, cyl, flat, paint, pic, rounded, sign, signs, solid, stripes, tiled, toon} from '../kit/props';

export const COUNTER = .98, BLENDER: [number, number, number] = [-.02, COUNTER, -.66];
export function buildBar() {
  const root = new THREE.Group(), add = (...o: THREE.Object3D[]) => root.add(...o), wood = toon('#8a5138');
  add(solid(box(9, 5, .1), toon('#ffffff', stripes('#bfe0b4', '#b3d8a7', 26)), [0, 2.2, -2.1], [0, 0, 0], 0), solid(box(9, .1, 8), toon('#ffffff', checks('#f4dfc4', '#e3b99a', 9, 8)), [0, -.05, 1.5], [0, 0, 0], 0));
  add(solid(box(5, COUNTER - .06, .5), toon('#e8743b'), [0, (COUNTER - .06) / 2, -.75], [0, 0, 0], .012), solid(box(5.1, .06, .62), toon('#fffaf0'), [0, COUNTER - .03, -.73], [0, 0, 0], .014)); for (let i = 0; i < 13; i++) add(solid(box(.05, COUNTER - .1, .02), toon('#ff9a5c'), [-2.4 + i * .4, (COUNTER - .06) / 2, -.49], [0, 0, 0], .006));
  // the menu, and the reason for everything that follows
  add(signs(.98, .74, '#2f7a55', '#fffaf0', [['SMOOTHIES', 136], ['GREEN  4', 104], ['GREENER  5', 104], ['LAWN  9', 104]], [-.74, 2.36, -2.02], '#8a5138', .02));
  const run = paint(560, 720, (g) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, 560, 720); g.fillStyle = '#cf3a2f'; g.fillRect(0, 0, 560, 190); g.fillRect(0, 610, 560, 110); g.textAlign = 'center'; g.fillStyle = '#fffaf0'; g.font = '88px "Archivo Black", Arial'; g.fillText('MARATHON', 280, 132, 520); g.font = '66px "Archivo Black", Arial'; g.fillText('THIS SUNDAY', 280, 688, 500); g.fillStyle = INK; g.font = '270px "Archivo Black", Arial'; g.fillText('42', 280, 460); g.font = '100px "Archivo Black", Arial'; g.fillText('KM', 280, 570); g.strokeStyle = INK; g.lineWidth = 18; g.strokeRect(0, 0, 560, 720); });
  add(solid(box(.6, .77, .03), toon('#ffd23f'), [.7, 2.1, -2.03], [0, 0, -.03], .012)); const p = pic(.58, .75, run, [.7, 2.1, -2.0]); p.rotation.z = -.03; add(p);
  // fruit, cups
  for (const [x, c] of [[-1.05, '#ff9a3c'], [-.9, '#ff9a3c'], [-.98, '#ffd23f']] as const) add(solid(new THREE.SphereGeometry(.085, 20, 16), toon(c), [x, COUNTER + (x === -.98 ? .21 : .085), -.62], [0, 0, 0], .01)); for (let i = 0; i < 5; i++) add(solid(cyl(.075, .058, .14), toon(i % 2 ? '#fffaf0' : '#f4ead6'), [.98, COUNTER + .07 + i * .05, -.62], [Math.PI, 0, 0], .009));
  for (const x of [-1, .0, 1]) add(solid(cyl(.008, .008, 1.2, 6), toon(INK), [x, 3.7, -.9], [0, 0, 0], 0), solid(new THREE.SphereGeometry(.17, 22, 16), toon('#ff9a5c'), [x, 3.06, -.9], [0, 0, 0], .012));
  // the blender
  const b = new THREE.Group(); b.position.set(...BLENDER); b.add(solid(rounded(.28, .2, .05, .22), toon('#cf3a2f'), [0, .1, -.11], [0, 0, 0], .012), solid(cyl(.04, .04, .03, 18), toon('#ffd23f'), [0, .1, .13], [Math.PI / 2, 0, 0], .008));
  const goo = tiled(256, 256, 1, 1, (g) => { g.fillStyle = '#7fc46a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#4f9a48'; g.lineWidth = 26; for (let i = -1; i < 4; i++) { g.beginPath(); g.moveTo(0, i * 85); g.lineTo(256, i * 85 + 85); g.stroke(); } }); const jar = solid(cyl(.15, .11, .34), toon('#ffffff', goo), [0, .38, 0], [0, 0, 0], .012), lid = solid(cyl(.155, .155, .05), toon('#5b5468'), [0, .575, 0], [0, 0, 0], .01); b.add(jar, lid); add(b);
  const drops = Array.from({length: 10}, () => { const m = solid(new THREE.SphereGeometry(.024, 10, 8), toon('#7fc46a'), [0, 0, 0], [0, 0, 0], .007); add(m); return m; });
  return {root, /** on = running */ set(w: number, on: boolean) { goo.offset.set(on ? w * 6 % 1 : .2, 0); b.rotation.z = on ? .05 * Math.sin(w * 95) : 0; b.position.x = BLENDER[0] + (on ? .012 * Math.sin(w * 120) : 0); lid.position.y = .575 + (on ? .02 * Math.abs(Math.sin(w * 60)) : 0);
    drops.forEach((m, i) => { const u = (w * 1.7 + i * .137) % 1, s = i % 2 ? 1 : -1; m.visible = on; m.position.set(BLENDER[0] + s * u * (.2 + .05 * (i % 5)), COUNTER + .6 + 1.5 * u - 2.3 * u * u + .03 * (i % 4), BLENDER[2] + .1); }); }};
}
export function buildRace() {
  const root = new THREE.Group(), add = (...o: THREE.Object3D[]) => root.add(...o);
  const sky = paint(64, 512, (g) => { const q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, '#6fc0ea'); q.addColorStop(1, '#e6f6f2'); g.fillStyle = q; g.fillRect(0, 0, 64, 512); }); add(pic(16, 9, sky, [0, 3, -7]));
  for (const [x, y, r] of [[-1.5, 3.4, .3], [-1.15, 3.5, .4], [-.8, 3.4, .3], [1.4, 3.9, .28], [1.75, 4, .36]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), flat('#fffaf0')); m.position.set(x, y, -6.6); add(m); }
  const road = tiled(256, 256, 1, 6, (g) => { g.fillStyle = '#8d8798'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#fffaf0'; g.fillRect(120, 0, 16, 140); }); add(solid(box(5.2, .1, 14), toon('#ffffff', road), [0, -.05, -1], [0, 0, 0], 0), solid(box(20, .08, 14), toon('#8cc47a'), [0, -.07, -1], [0, 0, 0], 0));
  add(solid(box(5.2, .01, .22), toon('#ffffff', checks('#fffaf0', INK, 13, 1)), [0, .006, .62], [0, 0, 0], 0));
  for (const [x, z, s, c] of [[-2.6, -4.2, 1.2, '#6fae62'], [2.5, -4.4, 1.35, '#5f9e58'], [-3.6, -5.2, 1.5, '#5f9e58'], [3.7, -5, 1.3, '#7ab86c']] as const) add(tree(x, z, s, c));
  // the crowd, behind a fence
  const skin = ['#f0c3a4', '#b9785a', '#dca37c', '#8f5a44', '#f3cdb2'], tops = ['#4fa6b8', '#8d6bb0', '#e2574a', '#ffd9a0', '#5b7fb5', '#f28aa5'], fans = Array.from({length: 15}, (_, i) => { const g = new THREE.Group(), x = -2.6 + i * .37; g.add(solid(new THREE.CapsuleGeometry(.17, .5, 6, 16), toon(tops[i % 6]), [0, .75, 0], [0, 0, 0], .014), solid(new THREE.SphereGeometry(.18, 22, 16), toon(skin[i % 5]), [0, 1.3, .02], [0, 0, 0], .014), solid(new THREE.SphereGeometry(.185, 22, 10, 0, 6.3, 0, 1.3), toon(['#4a2c33', '#2b1c24', '#b4432f', '#f0cf7e'][i % 4]), [0, 1.34, -.02], [-.3, 0, 0], .01)); for (const q of [-1, 1]) { const e = new THREE.Mesh(new THREE.CircleGeometry(.022, 12), flat(INK)); e.position.set(q * .06, 1.3, .205); g.add(e); } g.position.set(x, 0, -2.6 - .3 * (i % 2)); add(g); return g; });
  add(solid(box(7, .12, .05), toon('#fffaf0'), [0, .86, -2.2], [0, 0, 0], .012), solid(box(7, .12, .05), toon('#e2574a'), [0, .6, -2.2], [0, 0, 0], .012)); for (let i = 0; i < 8; i++) add(solid(box(.07, .95, .07), toon('#fffaf0'), [-3 + i * .86, .47, -2.2], [0, 0, 0], .01));
  // the arch
  for (const q of [-1, 1]) add(solid(cyl(.09, .09, 3, 20), toon('#e2574a'), [q * 1.28, 1.5, -1.5], [0, 0, 0], .014)); add(signs(2.75, .66, '#ffd23f', INK, [['MARATHON', 300], ['42 KILOMETERS', 190]], [0, 2.62, -1.45], '#e2574a')); add(bunting(2.2, -1.36, -1.2, 1.2));
  // Denise's ladder
  const box1 = solid(box(.62, .5, .4), toon('#5b7fb5'), [-.02, .25, -1.0], [0, 0, 0], .014); add(box1);
  return {root, tick(w: number, wild: number) { fans.forEach((g, i) => { g.position.y = .07 * Math.abs(Math.sin(w * (5 + i % 3) + i)) * wild; }); }};
}
void sign;
