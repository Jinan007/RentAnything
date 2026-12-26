// Episode 19: the birthday. A low table, a cake with a small mistake, and no way out. Origin = the floor under Milo.
import * as THREE from 'three';
import {FONT, INK, balloon, box, bunting, cyl, flat, halo, paint, pic, rounded, signs, solid, tiled, toon} from '../kit/props';

export const TABLE = .34, CAKE_Z = .62;
export function buildBirthday() {
  const root = new THREE.Group(), add = (...o: THREE.Object3D[]) => root.add(...o), Z = -1.4;
  const dots = tiled(256, 256, 9, 5, (g) => { g.fillStyle = '#7cc0bb'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#8bcac5'; for (const [x, y] of [[64, 64], [192, 192]]) { g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); } }); add(solid(box(9, 5, .1), toon('#ffffff', dots), [0, 2.2, Z - .06], [0, 0, 0], 0), solid(box(9, .22, .06), toon('#f4ead6'), [0, .11, Z + .02], [0, 0, 0], .012), solid(box(9, .1, 6), toon('#d79a6c'), [0, -.05, 1.6], [0, 0, 0], 0), solid(new THREE.CircleGeometry(1.7, 40), toon('#cf5b6c'), [0, .012, .1], [-Math.PI / 2, 0, 0], 0));
  add(bunting(2.62, Z + .1), signs(.86, .5, '#ffd23f', INK, [['IT IS', 170], ['YOUR DAY', 160]], [.52, 2.1, Z + .05], '#c9973f'));
  const air = [[-1.02, 2.2, '#f28aa5'], [-.84, 2.4, '#ffd23f'], [1.0, 2.2, '#8d6bb0'], [.84, 2.42, '#e2574a'], [1.18, 2.46, '#ffd23f']].map(([x, y, k]) => { const b = balloon(x as number, y as number, Z + .3, k as string); add(b); return b; });
  add(solid(rounded(.5, 1.7, .05, .3), toon('#8a5138'), [-1.6, .85, Z + .1], [0, 0, 0], .014));
  // table and cake
  add(solid(cyl(.72, .72, .05, 48), toon('#fffaf0'), [0, TABLE - .025, CAKE_Z], [0, 0, 0], .014), solid(cyl(.08, .16, TABLE - .04), toon('#c98a5e'), [0, TABLE / 2, CAKE_Z], [0, 0, 0], .012));
  const icing = paint(1000, 330, (g) => { g.fillStyle = '#fff3e6'; g.fillRect(0, 0, 1000, 330); g.fillStyle = '#f28aa5'; g.fillRect(0, 0, 1000, 50); for (let i = 0; i < 10; i++) { g.beginPath(); g.arc(50 + i * 100, 50, 48, 0, Math.PI); g.fill(); } g.textAlign = 'center'; g.fillStyle = INK; g.font = `92px ${FONT}`; g.fillText('HAPPY BIRTHDAY', 500, 178, 930); g.fillStyle = '#cf3a2f'; g.font = `150px ${FONT}`; g.fillText('MILD', 500, 308); });
  add(solid(cyl(.5, .5, .02, 48), toon('#dfeaf2'), [0, TABLE + .01, CAKE_Z], [0, 0, 0], .01), solid(box(.82, .27, .32), [0, 1, 2, 3].map((i): THREE.Material => toon(i === 2 ? '#f28aa5' : '#fff3e6')).concat([toon('#ffffff', icing), toon('#fff3e6')]), [0, TABLE + .155, CAKE_Z], [0, 0, 0], .013));
  const flames = [-.3, -.15, 0, .15, .3].map((x, i) => { add(solid(cyl(.017, .017, .08, 12), toon(['#4fa6b8', '#ffd23f', '#e2574a', '#8d6bb0', '#4fa6b8'][i]), [x, TABLE + .33, CAKE_Z], [0, 0, 0], .007)); const g = new THREE.Group(), m = solid(new THREE.SphereGeometry(.024, 14, 12), flat('#ffb43c'), [0, 0, 0], [0, 0, 0], .006), h = halo(.13, 'rgba(255,214,120,.75)'); m.scale.y = 1.7; h.renderOrder = 6; g.add(m, h); g.position.set(x, TABLE + .405, CAKE_Z); add(g); return g; });
  const smoke = flames.map((_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(.03, 16), flat('#fffaf0', {transparent: true, opacity: 0, depthWrite: false})); m.position.set(-.3 + .15 * i, 0, CAKE_Z + .02); m.renderOrder = 7; add(m); return m; }); void pic;
  return {root, /** lit = candles burn; lean = wind; u = seconds since they went out */ set(w: number, lit: boolean, lean: number, u: number) { air.forEach((b, i) => { b.rotation.z = .04 * Math.sin(w * 1.2 + i * 2); }); flames.forEach((g, i) => { g.visible = lit; g.rotation.x = -.9 * lean; g.scale.setScalar(1 + .12 * Math.sin(w * 17 + i * 2)); }); smoke.forEach((m, i) => { const k = u / 1.2; m.visible = u > 0 && k < 1; (m.material as THREE.MeshBasicMaterial).opacity = .5 * (1 - k); m.position.y = TABLE + .5 + .5 * k + .02 * i; m.scale.setScalar(1 + 2 * k); }); }};
}
