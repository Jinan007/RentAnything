// The checkout: a warm, slightly wonky toy supermarket. Units are metres; Milo is about 1.7 tall.
import * as THREE from 'three';

export const INK = '#2b1a2a';
const ramp = new THREE.DataTexture(new Uint8Array([150, 150, 150, 255, 208, 208, 208, 255, 255, 255, 255, 255]), 3, 1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter; ramp.needsUpdate = true;
export const toon = (color: string, map?: THREE.Texture) => new THREE.MeshToonMaterial({color, gradientMap: ramp, map});
const inkMat = new THREE.MeshBasicMaterial({color: INK, side: THREE.BackSide});
const rnd = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

export function paint(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')!);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const FONT = '"Archivo Black", Arial';
const label = (bg: string, fg: string, lines: string[], w = 512, h = 256, size = 90) => paint(w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 16; g.strokeRect(0, 0, w, h);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${size}px ${FONT}`;
  lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.08));
});

type P3 = [number, number, number];
/** Mesh with an ink outline (inverted hull). */
export function solid(geo: THREE.BufferGeometry, mat: THREE.Material | THREE.Material[], pos: P3, rot: P3 = [0, 0, 0], ink = .014) {
  const g = new THREE.Group(), m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; g.add(m);
  if (ink) { geo.computeBoundingBox(); const s = geo.boundingBox!.getSize(new THREE.Vector3()), c = geo.boundingBox!.getCenter(new THREE.Vector3());
    const o = new THREE.Mesh(geo, inkMat); o.scale.set(1 + 2 * ink / s.x, 1 + 2 * ink / s.y, 1 + 2 * ink / s.z); o.position.set(-c.x * (o.scale.x - 1), -c.y * (o.scale.y - 1), -c.z * (o.scale.z - 1)); g.add(o); }
  g.position.set(...pos); g.rotation.set(...rot); return g;
}
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

function shelf(side: -1 | 1, r: () => number) {
  const g = new THREE.Group(), L = 6.4, cols = ['#d8604c', '#2f8f88', '#f4ead6', '#5b7fb5', '#e58f8a', '#7fbfae', '#b4432f', '#c85f86'];
  g.add(solid(box(.7, 2.3, L), toon('#efd9bd'), [side * .2, 1.15, 0]));
  const geo = box(.2, 1, .24), n = 4 * 23, im = new THREE.InstancedMesh(geo, toon('#ffffff'), n), ol = new THREE.InstancedMesh(geo, inkMat, n);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let k = 0;
  for (let row = 0; row < 4; row++) {
    const y = .22 + row * .54; g.add(solid(box(.34, .05, L), toon('#cfae8c'), [-side * .22, y - .025, 0], [0, 0, 0], .008));
    let col = cols[0];
    for (let i = 0; i < 23; i++) { if (i % 3 === 0) col = cols[Math.floor(r() * cols.length)];
      const h = .26 + (Math.floor(i / 3) * 7 % 4) * .045; q.setFromEuler(e.set((r() - .5) * .1, (r() - .5) * .2, 0)); const p = new THREE.Vector3(-side * .25, y + h / 2, -L / 2 + .18 + i * .275);
      im.setMatrixAt(k, m.compose(p, q, new THREE.Vector3(1, h, 1))); im.setColorAt(k, new THREE.Color(col)); ol.setMatrixAt(k, m.compose(p, q, new THREE.Vector3(1.12, h + .024, 1.1))); k++; }
  }
  im.castShadow = true; im.receiveShadow = true; g.add(im, ol); return g;
}

export function buildStore() {
  const root = new THREE.Group(), r = rnd(77);
  const tiles = paint(512, 512, (g) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#f6e3c8' : '#e3b99a'; g.fillRect(i * 256, j * 256, 256, 256); } });
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(8, 9);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 10.8), toon('#ffffff', tiles)); floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, -2.6); floor.receiveShadow = true; root.add(floor);
  // back wall: mint, with a stripe and a big sign
  root.add(solid(box(9, 4.4, .1), toon('#9ccfc6'), [0, 2.2, -7.6], [0, 0, 0], 0), solid(box(9, .34, .06), toon('#f4ead6'), [0, 2.75, -7.52], [0, 0, 0], .01));
  root.add(solid(box(2.7, .8, .1), [0, 1, 2, 3].map(() => toon('#cf3a2f')).concat([toon('#ffffff', label('#cf3a2f', '#fffaf0', ['MEH MART'], 1024, 300, 150)), toon('#cf3a2f')]), [.2, 3.05, -7.4], [0, 0, -.02]));
  for (const x of [-1.6, 0, 1.6]) root.add(solid(box(1.4, 2.1, .4), toon('#d9eeea'), [x, 1.05, -7.2]), solid(box(1.16, 1.7, .04), toon('#6fa9b5'), [x, 1.1, -6.98], [0, 0, 0], .01));
  const a = shelf(-1, r), b = shelf(1, r); a.position.set(-2.3, 0, -3.9); a.rotation.set(0, .03, .015); b.position.set(2.3, 0, -3.9); b.rotation.set(0, -.03, -.015); root.add(a, b);
  // warm lamps
  for (const [x, z] of [[-1.1, -1.6], [1.1, -3.2], [-1.1, -4.9]] as const) { root.add(solid(new THREE.CylinderGeometry(.08, .36, .26, 20), toon('#d8604c'), [x, 2.95, z]), solid(new THREE.SphereGeometry(.13, 16, 12), new THREE.MeshBasicMaterial({color: '#fff1c4'}), [x, 2.82, z], [0, 0, 0], .01), solid(new THREE.CylinderGeometry(.012, .012, 2, 6), toon(INK), [x, 4, z], [0, 0, 0], 0)); }
  // counter + belt, in front of everyone
  root.add(solid(box(4.4, .5, .62), toon('#e58f8a'), [0, .25, .98]), solid(box(4.5, .07, .72), toon('#f4ead6'), [0, .53, .98]), solid(box(2.3, .03, .5), toon('#4b4150'), [1.02, .58, .98], [0, 0, 0], .008));
  for (let i = 0; i < 11; i++) root.add(solid(box(.012, .034, .5), toon('#6b5f70'), [-.05 + i * .21, .58, .98], [0, 0, 0], 0));
  // till beside Denise
  root.add(solid(box(.5, .3, .4), toon('#b8b0a8'), [-1.92, .72, .95], [0, .25, 0]), solid(box(.42, .3, .05), [0, 1, 2, 3].map(() => toon('#4b4150')).concat([toon('#ffffff', label('#22333b', '#8ff0c8', ['47.30'], 512, 360, 130)), toon('#4b4150')]), [-1.9, 1.06, 1], [-.2, .3, .02]));
  root.add(solid(new THREE.CylinderGeometry(.03, .03, 2.2, 8), toon('#cfae8c'), [-2.0, 1.1, -.35]), solid(box(.62, .42, .1), [0, 1, 2, 3].map(() => toon('#2f8f88')).concat([toon('#ffffff', label('#2f8f88', '#fffaf0', ['TILL 3'], 512, 340, 120)), toon('#2f8f88')]), [-1.72, 2.16, -.3], [0, 0, -.05]));
  // groceries: eggs, bread, milk, and the candle
  const it = (x: number, z: number, ry: number, ...m: THREE.Object3D[]) => { const g = new THREE.Group(); g.position.set(x, .6, z); g.rotation.y = ry; g.add(...m); root.add(g); return g; };
  const eggs = it(.1, 1.0, .2, solid(box(.36, .09, .2), toon('#c9b8ae'), [0, .045, 0]), ...[0, 1, 2, 3, 4, 5].map((i) => solid(new THREE.SphereGeometry(.05, 12, 10), toon('#fbeedd'), [-.115 + (i % 3) * .115, .11, i < 3 ? -.05 : .05], [0, 0, 0], .008)));
  const bread = it(.86, .96, -.15, solid(new THREE.CapsuleGeometry(.1, .24, 6, 14), toon('#d3955c'), [0, .1, 0], [0, 0, Math.PI / 2]));
  const milk = it(1.24, .98, .2, solid(box(.17, .3, .17), toon('#fffaf0'), [0, .15, 0]), solid(box(.172, .1, .172), toon('#5b7fb5'), [0, .13, 0], [0, 0, 0], 0), solid(new THREE.CylinderGeometry(.015, .12, .1, 4), toon('#fffaf0'), [0, .35, 0], [0, Math.PI / 4, 0]));
  const candle = it(1.62, .98, -.1, solid(new THREE.CylinderGeometry(.15, .15, .32, 26), toon('#eaa3b6'), [0, .16, 0]), solid(new THREE.CylinderGeometry(.153, .153, .15, 26, 1, true, -.9, 1.8), toon('#ffffff', label('#fffaf0', INK, ['FINANCIAL', 'STABILITY'], 512, 220, 72)), [0, .16, 0], [0, 0, 0], 0), solid(new THREE.CylinderGeometry(.008, .008, .07, 6), toon(INK), [0, .35, 0], [0, 0, 0], 0));
  // card reader, the first thing you see
  const face = (bg: string, word = 'DECLINED', mood = ':(') => paint(560, 640, (g) => {
    g.fillStyle = '#3a3340'; g.fillRect(0, 0, 560, 640); g.fillStyle = bg; g.fillRect(44, 44, 472, 250); g.strokeStyle = INK; g.lineWidth = 12; g.strokeRect(44, 44, 472, 250);
    g.fillStyle = '#fffaf0'; g.textAlign = 'center'; g.font = `74px ${FONT}`; g.fillText(word, 280, 150); g.font = `96px ${FONT}`; g.fillText(mood, 280, 256);
    for (let i = 0; i < 12; i++) { g.fillStyle = i === 9 ? '#cf3a2f' : i === 11 ? '#3f9a6c' : '#f4ead6'; g.beginPath(); g.roundRect(60 + (i % 3) * 154, 330 + Math.floor(i / 3) * 74, 130, 56, 14); g.fill(); }
  });
  const on = face('#e2392c'), off = face('#8c2a2c'), yes = face('#2fa765', 'APPROVED', ':)'), bag = face('#35608f', 'BAG $0.10', '...'), screen = new THREE.MeshBasicMaterial({map: on}), body = toon('#3a3340');
  const reader = solid(box(.28, .32, .07), [body, body, body, body, screen, body], [-.42, .82, 1.02], [-.35, .1, .05]);
  const stalk = solid(new THREE.CylinderGeometry(.025, .05, .22, 10), toon('#b8b0a8'), [-.42, .66, .97]); root.add(reader, stalk);
  const apple = solid(new THREE.SphereGeometry(.065, 18, 14), toon('#cf3a2f'), [1.3, .7, 1.25], [0, 0, 0], .01); apple.add(solid(new THREE.CylinderGeometry(.007, .007, .05, 5), toon(INK), [0, .08, 0], [0, 0, .3], 0)); root.add(apple);
  const rays = new THREE.Mesh(new THREE.CircleGeometry(.6, 48), new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, fog: false, map: paint(512, 512, (g) => {
    for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(256, 256); g.arc(256, 256, 256, i / 14 * Math.PI * 2, (i + .5) / 14 * Math.PI * 2); const q = g.createRadialGradient(256, 256, 30, 256, 256, 250); q.addColorStop(0, 'rgba(255,238,150,1)'); q.addColorStop(1, 'rgba(255,238,150,0)'); g.fillStyle = q; g.fill(); } })}));
  root.add(rays); const glow = new THREE.PointLight('#ffd978', 0, 2.5); root.add(glow);
  return {root, apple, reader, stalk, eggs, bread, milk, candle, rays, glow, screen: (k: 'on' | 'off' | 'yes' | 'bag') => { screen.map = {on, off, yes, bag}[k]; }};
}
