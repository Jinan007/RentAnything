// The street: same toy town as Meh Mart. Metres; Milo stands on the near pavement, the road and his own house are behind him.
import * as THREE from 'three';
import {INK, paint, solid, toon} from '../ep01/store';

const FONT = '"Archivo Black", Arial';
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const sign = (bg: string, fg: string, lines: string[], w: number, h: number, size: number, edge = 14) => paint(w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = edge; if (edge) g.strokeRect(0, 0, w, h);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${size}px ${FONT}`; lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.05));
});
/** A box whose front shows a picture. */
export const poster = (w: number, h: number, d: number, side: string, map: THREE.Texture, glow = false) => [box(w, h, d), [0, 1, 2, 3].map((): THREE.Material => toon(side)).concat([glow ? new THREE.MeshBasicMaterial({map}) : toon('#ffffff', map), toon(side)])] as const;
export const ROAD = -2.9, BUS_FACE = -1.75; // where the side of the bus is

export function house(x: number, wall: string, roof: string, door: string, h: number) {
  const g = new THREE.Group(); g.position.set(x, 0, -8.2);
  g.add(solid(box(2.7, h, 1.6), toon(wall), [0, h / 2, 0]), solid(new THREE.CylinderGeometry(.01, 2.05, 1.15, 4), toon(roof), [0, h + .56, 0], [0, Math.PI / 4, 0], .02), solid(box(.34, .8, .34), toon('#b4705c'), [.8, h + .75, .1]));
  g.add(solid(box(.74, 1.5, .08), toon(door), [0, .75, .84]), solid(new THREE.SphereGeometry(.045, 10, 8), toon('#f3c355'), [.25, .75, .92], [0, 0, 0], .008), solid(box(1, .12, .5), toon('#cfae8c'), [0, .06, 1.05]));
  for (const q of [-1, 1]) g.add(solid(box(.62, .72, .06), toon('#fffaf0'), [q * .86, 1.35, .82]), solid(box(.48, .58, .04), toon('#8fc7d3'), [q * .86, 1.35, .86], [0, 0, 0], 0), solid(box(.04, .58, .05), toon('#fffaf0'), [q * .86, 1.35, .88], [0, 0, 0], 0));
  return g;
}
export const tree = (x: number, z: number, s: number, c: string) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); g.add(solid(new THREE.CylinderGeometry(.09, .13, 1.1, 8), toon('#a8735a'), [0, .55, 0]), solid(new THREE.IcosahedronGeometry(.72, 2), toon(c), [0, 1.6, 0]), solid(new THREE.IcosahedronGeometry(.45, 2), toon(c), [.42, 1.25, .2])); return g; };

/** The bus faces right. Its side is one sheet with real holes, so people can sit behind the windows. */
function buildBus() {
  const g = new THREE.Group(), L = 7.4, red = '#d8604c', s = new THREE.Shape(), r = .28, x0 = -5.1, x1 = x0 + L, y0 = .34, y1 = 2.86;
  s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.quadraticCurveTo(x1, y0, x1, y0 + r); s.lineTo(x1, y1 - r); s.quadraticCurveTo(x1, y1, x1 - r, y1); s.lineTo(x0 + r, y1); s.quadraticCurveTo(x0, y1, x0, y1 - r); s.lineTo(x0, y0 + r); s.quadraticCurveTo(x0, y0, x0 + r, y0);
  const hole = (a: number, b: number, w: number, h: number) => { const p = new THREE.Path(); p.moveTo(a, b); p.lineTo(a, b + h); p.lineTo(a + w, b + h); p.lineTo(a + w, b); p.closePath(); s.holes.push(p); };
  const WIN = [-4.75, -3.65, -2.55, -1.45]; for (const x of WIN) hole(x, 1.16, .96, .92);
  hole(.02, .42, .92, 1.78); hole(1.12, 1.16, .98, .92); // the door, then the driver
  const side = new THREE.Mesh(new THREE.ExtrudeGeometry(s, {depth: .08, bevelEnabled: false}), toon(red)); side.castShadow = side.receiveShadow = true; g.add(side);
  const rim = (a: number, b: number, w: number, h: number) => { for (const [x, y, ww, hh] of [[a + w / 2, b, w + .07, .05], [a + w / 2, b + h, w + .07, .05], [a, b + h / 2, .05, h], [a + w, b + h / 2, .05, h]]) { const m = new THREE.Mesh(box(ww, hh, .05), new THREE.MeshBasicMaterial({color: INK})); m.position.set(x, y, .09); g.add(m); } };
  for (const x of WIN) rim(x, 1.16, .96, .92); rim(.02, .42, .92, 1.78); rim(1.12, 1.16, .98, .92);
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(s.getPoints(8)), new THREE.LineBasicMaterial({color: INK})); line.position.z = .085; g.add(line);
  g.add(solid(box(L - .1, 2.4, .1), toon('#8a5a66'), [x0 + L / 2, 1.6, -2.2], [0, 0, 0], .02), solid(box(L, .1, 2.2), toon('#b9483a'), [x0 + L / 2, y1 - .03, -1.08], [0, 0, 0], .02), solid(box(L - .1, .1, 2.1), toon('#6b4a52'), [x0 + L / 2, .42, -1.08], [0, 0, 0], 0), solid(box(.1, 2.4, 2.1), toon(red), [x1 - .05, 1.6, -1.08], [0, 0, 0], .02), solid(box(.1, 2.4, 2.1), toon(red), [x0 + .05, 1.6, -1.08], [0, 0, 0], .02));
  for (const a of [[x0 + L / 2 - 1.25, 4.7], [x1 - .14, .2]]) g.add(solid(box(a[1], .13, .02), toon('#f4ead6'), [a[0] - (a[1] > 1 ? .02 : 0), .92, .09], [0, 0, 0], .006)); // cream stripe
  const wheels = [-3.7, 1.62].map((x) => { const w = new THREE.Group(); w.position.set(x, .4, .06); w.add(solid(new THREE.CylinderGeometry(.4, .4, .2, 28), toon('#3a3340'), [0, 0, 0], [Math.PI / 2, 0, 0]), solid(new THREE.CylinderGeometry(.2, .2, .22, 6), toon('#cdbda6'), [0, 0, .01], [Math.PI / 2, 0, 0], .01)); g.add(w); return w; });
  const [geo, mats] = poster(2.5, .42, .08, '#22222e', paint(1830, 300, (c) => { c.fillStyle = '#1b1a26'; c.fillRect(0, 0, 1830, 300); c.fillStyle = '#ffb53d'; c.font = `150px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ANYWHERE BUT HERE', 915, 158, 1760); }), true); // the joke to screenshot
  g.add(solid(geo, mats, [.32, 2.5, .13], [0, 0, 0], .025));
  const leaves = [0, 1].map((i) => { const d = new THREE.Group(); d.position.set(i ? .94 : .02, .42, .03); const p = i ? -.23 : .23; d.add(solid(box(.45, 1.76, .04), toon('#b9483a'), [p, .88, 0], [0, 0, 0], .01), solid(box(.31, 1.2, .05), toon('#8fc7d3'), [p, 1.06, .005], [0, 0, 0], .008)); g.add(d); return d; });
  g.add(solid(new THREE.SphereGeometry(.09, 12, 10), toon('#ffe9a8'), [x1 - .05, .78, .02]));
  // the wheel Denise holds
  g.add(solid(new THREE.TorusGeometry(.2, .03, 10, 28), toon('#3a3340'), [1.94, 1.22, -.25], [0, -.9, 0], .008));
  const passing = [0, 1, 2, 3, 4].map((i) => { const k = new THREE.Shape(); const w = i % 2 ? .34 : .62; k.moveTo(0, .9); k.lineTo(w, .9); k.lineTo(w + .4, 2.3); k.lineTo(.4, 2.3); k.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(k), new THREE.MeshBasicMaterial({color: '#c98a78'})); m.position.z = -2.1; g.add(m); return m; });
  return {bus: g, passing, wheels, door: (k: number) => { leaves[0].rotation.y = -1.45 * k; leaves[1].rotation.y = 1.45 * k; }};
}

export function buildStreet() {
  const root = new THREE.Group(), flat = (w: number, d: number, m: THREE.Material, x: number, y: number, z: number) => { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); o.receiveShadow = true; root.add(o); return o; };
  const slabs = paint(512, 512, (g) => { g.fillStyle = '#f0d6b8'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#e8c9a8'; g.fillRect(0, 0, 256, 256); g.fillRect(256, 256, 256, 256); g.strokeStyle = '#cfa688'; g.lineWidth = 8; g.strokeRect(0, 0, 256, 256); g.strokeRect(256, 256, 256, 256); }); slabs.wrapS = slabs.wrapT = THREE.RepeatWrapping; slabs.repeat.set(12, 3);
  flat(22, 5.2, toon('#ffffff', slabs), 0, 0, 1.15); flat(26, 3.2, toon('#8b7d8e'), 0, -.1, -3.05); flat(26, 12, toon('#a9cf9c'), 0, 0, -11.6); flat(26, 1.3, toon('#f0d6b8'), 0, .01, -5.2);
  root.add(solid(box(22, .14, .14), toon('#fffaf0'), [0, -.05, -1.5], [0, 0, 0], .01), solid(box(22, .14, .14), toon('#fffaf0'), [0, -.05, -4.6], [0, 0, 0], .01));
  for (let i = -6; i < 7; i++) flat(.9, .1, toon('#f4ead6'), i * 1.7, -.09, -3.05);
  // three houses; the one in the middle is Milo's
  const mine = house(.75, '#f3c9a0', '#2f8f88', '#cf3a2f', 2.5); root.add(house(-2.6, '#e58f8a', '#7f4a63', '#2f8f88', 2.8), mine, house(4.1, '#9ccfc6', '#d8604c', '#f4ead6', 2.7));
  const [pg, pm] = poster(1.7, .46, .08, '#2b5f86', sign('#2b5f86', '#fffaf0', ["MILO'S PLACE"], 1000, 270, 128)); mine.add(solid(pg, pm, [0, 2.12, .88], [0, 0, -.03], .02));
  root.add(tree(-4.4, -6.7, 1.1, '#7fb58a'), tree(-.95, -7.3, .85, '#8cc293'), tree(2.45, -6.9, 1, '#7fb58a'), tree(5.6, -6.6, 1.2, '#8cc293'));
  const clouds = [[-3.4, 6.2, 1.1], [2.6, 7.1, 1.4], [6, 5.6, 1]].map(([x, y, s]) => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({color: '#fff6e6', fog: false}); for (const [a, b, r] of [[-.6, 0, .4], [0, .18, .58], [.65, 0, .42]]) { const o = new THREE.Mesh(new THREE.CircleGeometry(r, 28), m); o.position.set(a, b, 0); g.add(o); } g.position.set(x, y, -13); g.scale.setScalar(s); root.add(g); return {g, x, m}; });
  // the bus stop
  const [bg, bm] = poster(1.25, .46, .5, '#c98a5c', sign('#cf3a2f', '#fffaf0', ['MEH MART', '"IT\'S FINE."'], 680, 250, 88)); root.add(solid(bg, bm, [-1.42, .23, -.45]), solid(box(1.36, .07, .56), toon('#a8735a'), [-1.42, .49, -.47]));
  const [sg, sm] = poster(.58, .58, .06, '#2f8f88', sign('#2f8f88', '#fffaf0', ['BUS', 'STOP'], 400, 400, 124)); root.add(solid(new THREE.CylinderGeometry(.03, .03, 2.5, 10), toon('#cfae8c'), [-2.02, 1.25, -1.05]), solid(sg, sm, [-2.02, 2.3, -1], [0, 0, .04]));
  const b = buildBus(); b.bus.position.z = BUS_FACE; root.add(b.bus);
  return {root, clouds, ...b};
}
