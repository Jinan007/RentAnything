// Milo's bedroom, and the courtroom it turns into. Same toy look as Meh Mart. Metres. The bed faces us: Milo is propped on the pillow, the blanket slopes towards the camera.
import * as THREE from 'three';
import {INK, paint, solid, toon} from '../ep01/store';

const FONT = '"Archivo Black", Arial';
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const BED = .42, TOP = .67, SLOPE = -.3, FLOOR = -1.75, PHONE: [number, number, number] = [-.37, 1.04, .3];
const PW = 1100, PH = 2600, PAPER = .98; // the contract, in pixels and metres
export const PAPER_LEN = PAPER * PH / PW;

export const rounded = (w: number, h: number, r: number, d: number) => { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); const g = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: false, curveSegments: 8}); g.translate(0, 0, -d / 2); return g; };
/** A soft box: puffed in the middle, rounded at the edges. */
export function puffy(w: number, h: number, d: number, bump: (x: number, y: number) => number) {
  const g = new THREE.BoxGeometry(w, h, d, 44, 44, 6), p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w * 2, v = p.getY(i) / h * 2, e = Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 5)) * Math.sqrt(Math.max(0, 1 - Math.abs(v) ** 7)); p.setZ(i, p.getZ(i) * (.25 + .75 * e) + (p.getZ(i) > 0 ? bump(u, v) * e : 0)); p.setX(i, p.getX(i) * (1 - .04 * v * v)); }
  g.computeVertexNormals(); return g;
}
export const sign = (w: number, h: number, bg: string, fg: string, lines: [string, number][]) => paint(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 16; g.strokeRect(0, 0, w, h); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const all = lines.reduce((n, l) => n + l[1] * 1.08, 0); let y = h / 2 - all / 2; for (const [t, s] of lines) { g.font = `${s}px ${FONT}`; g.fillText(t, w / 2, y + s * .56); y += s * 1.08; } });
export const board = (w: number, h: number, side: string, map: THREE.Texture) => solid(box(w, h, .05), [0, 1, 2, 3].map((): THREE.Material => toon(side)).concat([toon('#ffffff', map), toon(side)]), [0, 0, 0], [0, 0, 0], .016);

/** One juror: a sock with eyes. None of them match. */
function juror(c: string, stripe: string) {
  const g = new THREE.Group(); g.add(solid(new THREE.CapsuleGeometry(.082, .2, 8, 18), toon(c), [0, 0, 0], [0, 0, 0], .01));
  for (const y of [-.07, -.02]) g.add(solid(new THREE.CylinderGeometry(.0845, .0845, .024, 20, 1, true), toon(stripe), [0, y, 0], [0, 0, 0], 0));
  const eyes = new THREE.Group(); for (const q of [-1, 1]) eyes.add(solid(new THREE.SphereGeometry(.028, 14, 12), toon('#fffaf0'), [q * .033, .1, .072], [0, 0, 0], .006)); g.add(eyes);
  const pupils = [-1, 1].map((q) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.0125, 10, 8), new THREE.MeshBasicMaterial({color: INK})); m.position.set(q * .033, .1, .1); g.add(m); return m; });
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(.018, 18), new THREE.MeshBasicMaterial({color: INK})); mouth.position.set(0, .045, .084); g.add(mouth);
  return {g, pupils, mouth};
}

export function buildBedroom() {
  const root = new THREE.Group(), add = (...o: THREE.Object3D[]) => root.add(...o);
  // wall: peach with soft stripes; floor boards; a window with the morning in it
  const paper = paint(512, 512, (g) => { g.fillStyle = '#f3c3a2'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#efb896'; for (let i = 0; i < 4; i++) g.fillRect(i * 128, 0, 64, 512); }); paper.wrapS = paper.wrapT = THREE.RepeatWrapping; paper.repeat.set(4, 1);
  add(solid(box(7, 5, .1), toon('#ffffff', paper), [0, 1.6, -.95], [0, 0, 0], 0), solid(box(7, .1, 5), toon('#c98f6e'), [0, FLOOR - .05, 1.4], [0, 0, 0], 0));
  const win = new THREE.Group(); win.position.set(-.72, 1.93, -.86); add(win);
  win.add(solid(box(.82, .92, .06), toon('#fffaf0'), [0, 0, 0]), solid(box(.68, .78, .07), new THREE.MeshBasicMaterial({map: paint(256, 292, (g) => { const q = g.createLinearGradient(0, 0, 0, 292); q.addColorStop(0, '#9fd6dc'); q.addColorStop(1, '#ffe3b0'); g.fillStyle = q; g.fillRect(0, 0, 256, 292); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(170, 190, 44, 0, 7); g.fill(); g.fillStyle = '#7fb58a'; g.beginPath(); g.ellipse(60, 300, 150, 64, 0, 0, 7); g.fill(); })}), [0, 0, .01], [0, 0, 0], 0), solid(box(.04, .78, .09), toon('#fffaf0'), [0, 0, .02], [0, 0, 0], .006), solid(box(.68, .04, .09), toon('#fffaf0'), [0, 0, .02], [0, 0, 0], .006));
  for (const q of [-1, 1]) win.add(solid(box(.2, 1.06, .07), toon('#d8604c'), [q * .47, -.02, .06], [0, 0, q * .03], .012));
  const poster = board(.62, .42, '#2f8f88', sign(900, 610, '#2f8f88', '#fffaf0', [['MAYBE', 190], ['TOMORROW', 122]])); poster.position.set(.36, 2.04, -.84); poster.rotation.z = -.05; add(poster);
  // the bed
  const head = solid(rounded(1.6, 1.5, .3, .12), toon('#b4705c'), [BED, .86, -.72], [0, 0, 0], .018); add(head, solid(rounded(1.3, .5, .16, .04), toon('#c98a72'), [BED, 1.22, -.65], [0, 0, 0], .008));
  const pillow = solid(puffy(1.3, .74, .34, () => .03), toon('#fbeedd'), [BED, 1.08, -.46], [-.08, 0, .02], .012), cushion = solid(puffy(.95, .6, .22, () => .02), toon('#9ccfc6'), [BED - .09, 1.1, -.3], [-.06, 0, -.06], .012); add(pillow, cushion);
  const bed = new THREE.Group(); bed.position.set(BED, TOP, .1); bed.rotation.x = SLOPE; add(bed);
  const quilt = paint(1024, 1024, (g) => { const c = ['#2f8f88', '#3a9d95', '#d8604c', '#f4ead6', '#5b7fb5', '#e58f8a']; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { const k = (i * 3 + j * 5) % 11; g.fillStyle = k === 2 ? c[2] : k === 5 ? c[3] : k === 8 ? c[4] : k === 9 ? c[5] : c[(i + j) % 2]; g.fillRect(i * 171, j * 171, 172, 172); } g.strokeStyle = 'rgba(43,26,42,.35)'; g.lineWidth = 6; g.setLineDash([18, 14]); for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(i * 171, 0); g.lineTo(i * 171, 1024); g.moveTo(0, i * 171); g.lineTo(1024, i * 171); g.stroke(); } });
  const blanket = solid(puffy(1.5, 2.6, .26, (u, v) => .09 * Math.exp(-((u - .1) ** 2) * 5) * (1 - v * .4) + .02 * Math.sin(u * 9 + v * 4)), toon('#ffffff', quilt), [0, -1.31, 0], [0, 0, 0], .012); bed.add(blanket);
  const sheet = solid(new THREE.CapsuleGeometry(.085, 1.3, 8, 20), toon('#fffaf0'), [0, -.02, .1], [0, 0, Math.PI / 2], .012); sheet.scale.set(1, 1, .8); bed.add(sheet);
  // bedside table, and the phone standing on it
  const table = new THREE.Group(); table.position.set(-.55, 0, .3); add(table);
  table.add(solid(box(.86, .06, .5), toon('#e0a27c'), [0, .57, 0]), solid(box(.78, 2.3, .44), toon('#c98a5c'), [0, -.61, 0]), solid(box(.66, .26, .03), toon('#d99c70'), [0, .33, .23], [0, 0, 0], .01), solid(new THREE.SphereGeometry(.03, 12, 10), toon('#f4ead6'), [0, .33, .26], [0, 0, 0], .008));
  const phone = new THREE.Group(); phone.position.set(...PHONE); add(phone);
  phone.add(solid(rounded(.46, .88, .07, .05), toon('#d8604c'), [0, 0, 0], [0, 0, 0], .014));
  const glass = new THREE.MeshBasicMaterial(), g0 = new THREE.PlaneGeometry(.4, .82), m0 = new THREE.Mesh(g0, glass); m0.position.z = .027; phone.add(m0); const rim = new THREE.Mesh(new THREE.PlaneGeometry(.418, .838), new THREE.MeshBasicMaterial({color: INK})); rim.position.z = .026; phone.add(rim);
  const waves = [-1, 1].flatMap((q) => [0, 1].map((n) => { const m = new THREE.Mesh(new THREE.RingGeometry(.1 + n * .07, .122 + n * .07, 20, 1, q > 0 ? -.7 : Math.PI - .7, 1.4), new THREE.MeshBasicMaterial({color: '#cf3a2f'})); m.position.set(q * .19, .3, .03); phone.add(m); return m; }));
  // ---- the courtroom, only in Milo's head
  const court = new THREE.Group(); add(court);
  const banner = solid(box(1.1, .3, .05), [0, 1, 2, 3].map((): THREE.Material => toon('#962a28')).concat([new THREE.MeshBasicMaterial({map: sign(1100, 300, '#cf3a2f', '#fffaf0', [['MILO vs. 7:00', 136]])}), toon('#962a28')]), [0, 0, 0], [0, 0, 0], .016); court.add(banner);
  const bench = new THREE.Group(); court.add(bench); bench.add(solid(box(.94, .1, .3), toon('#8a5138'), [0, .55, .2]), solid(box(.86, 2.2, .24), toon('#a8653f'), [0, -.6, .2])); for (const q of [-1, 0, 1]) bench.add(solid(box(.2, .7, .03), toon('#8a5138'), [q * .27, .1, .33], [0, 0, 0], .008));
  const jury = [['#e58f8a', '#fffaf0'], ['#5b7fb5', '#cf3a2f'], ['#7fbfae', '#4d3a5c'], ['#f4ead6', '#d8604c'], ['#8d6bb0', '#9ccfc6']].map(([a, b], i) => { const j = juror(a, b); court.add(j.g); return {...j, x: BED - .6 + i * .3, s: i}; });
  const beams = [-1, 1].map((q) => { const s = new THREE.Shape(); s.moveTo(-.06, 0); s.lineTo(.06, 0); s.lineTo(.5, -2.6); s.lineTo(-.5, -2.6); s.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), new THREE.MeshBasicMaterial({color: '#ffe2a0', transparent: true, opacity: .16, depthWrite: false, fog: false, blending: THREE.AdditiveBlending})); m.position.set(BED + q * .9, 3, -.42); m.rotation.z = -q * .3; court.add(m); return m; });
  const gavel = new THREE.Group(); gavel.position.set(-.06, .72, .56); court.add(gavel); const arm = new THREE.Group(); gavel.add(arm);
  arm.add(solid(new THREE.CylinderGeometry(.017, .022, .34, 10), toon('#e0a27c'), [.17, 0, 0], [0, 0, Math.PI / 2], .008), solid(new THREE.CylinderGeometry(.066, .066, .19, 18), toon('#c98a5c'), [0, 0, 0], [0, 0, 0], .01)); arm.position.set(-.34, 0, 0);
  const block = solid(new THREE.CylinderGeometry(.1, .11, .045, 22), toon('#7a4830'), [-.4, .625, .56], [0, 0, 0], .01); court.add(block);
  // ---- the contract
  const deal = new THREE.Group(); deal.position.set(BED - .1, TOP + .04, .7); deal.rotation.x = SLOPE; deal.scale.setScalar(.88); add(deal);
  const cv = document.createElement('canvas'); cv.width = PW; cv.height = PH; const ink = cv.getContext('2d')!, map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; map.wrapT = THREE.ClampToEdgeWrapping;
  const sheetGeo = new THREE.PlaneGeometry(PAPER, 1); sheetGeo.translate(0, -.5, 0); const page = new THREE.Mesh(sheetGeo, new THREE.MeshBasicMaterial({map})); deal.add(page);
  const back = new THREE.Mesh(sheetGeo, new THREE.MeshBasicMaterial({color: INK})); back.position.z = -.004; back.scale.x = 1.022; deal.add(back);
  const roll = solid(new THREE.CylinderGeometry(1, 1, PAPER + .03, 24), toon('#f1e2c4'), [0, 0, 0], [0, 0, Math.PI / 2], 0), topRoll = solid(new THREE.CylinderGeometry(.03, .03, PAPER + .05, 18), toon('#f1e2c4'), [0, 0, .01], [0, 0, Math.PI / 2], .008); deal.add(roll, topRoll);
  let signed = -1;
  function write(k: number) { // k = how much of the signature is there
    k = Math.round(k * 24) / 24; if (k === signed) return; signed = k; const g = ink; g.fillStyle = '#fff6df'; g.fillRect(0, 0, PW, PH); g.fillStyle = INK; g.textBaseline = 'alphabetic';
    const t = (s: string, x: number, y: number, z: number, c = INK, a: CanvasTextAlign = 'left') => { g.font = `${z}px ${FONT}`; g.fillStyle = c; g.textAlign = a; g.fillText(s, x, y); };
    t('MILO GETS:', 60, 138, 72, '#2f8f88'); t('3 minutes', 610, 138, 78);
    t('MILO GIVES:', 60, 244, 72, '#cf3a2f'); t('breakfast,', 610, 244, 74); t('shower, matching socks', 60, 338, 74);
    g.fillStyle = '#cf3a2f'; g.fillRect(40, 372, PW - 80, 146); t('EVERY SATURDAY', PW / 2, 480, 100, '#fffaf0', 'center');
    g.fillStyle = '#cdb896'; for (let i = 0; i < 18; i++) for (let x = 60, n = 0; x < 1010; n++) { const w = 40 + (i * 37 + n * 53) % 90; g.fillRect(x, 600 + i * 46, Math.min(w, 1040 - x), 14); x += w + 18; }
    t('SIGN HERE', 60, 1560, 66, '#cf3a2f'); g.fillStyle = INK; g.fillRect(60, 1810, 980, 10); t('MILO', 60, 1880, 54, '#8a7a68'); t('no take-backs', 1040, 1880, 54, '#8a7a68', 'right');
    g.fillStyle = '#cdb896'; for (let i = 0; i < 13; i++) for (let x = 60, n = 0; x < 1010; n++) { const w = 40 + (i * 31 + n * 47) % 90; g.fillRect(x, 1980 + i * 46, Math.min(w, 1040 - x), 14); x += w + 18; }
    if (k > 0) { g.save(); g.beginPath(); g.rect(0, 1560, 210 + 720 * k, 330); g.clip(); g.strokeStyle = '#3a4c89'; g.lineWidth = 22; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(230, 1780); g.lineTo(290, 1620); g.lineTo(350, 1750); g.lineTo(420, 1610); g.lineTo(470, 1780); g.quadraticCurveTo(520, 1700, 540, 1700); g.quadraticCurveTo(530, 1790, 590, 1770); g.quadraticCurveTo(690, 1610, 650, 1600); g.quadraticCurveTo(600, 1660, 660, 1780); g.quadraticCurveTo(672, 1786, 690, 1780); g.stroke(); g.beginPath(); g.ellipse(782, 1732, 52, 50, 0, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.arc(548, 1645, 8, 0, 7); g.stroke(); g.restore(); }
    map.needsUpdate = true;
  }
  function unroll(k: number) { deal.visible = k > .001; if (!deal.visible) return; page.scale.y = back.scale.y = PAPER_LEN * k; const uv = sheetGeo.attributes.uv as THREE.BufferAttribute; uv.setY(2, 1 - k); uv.setY(3, 1 - k); uv.needsUpdate = true; const r = .03 + .075 * Math.sqrt(1 - k); roll.scale.set(r, 1, r); roll.position.set(0, -PAPER_LEN * k, r * .8); }
  const bits = Array.from({length: 40}, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.05, .035), new THREE.MeshBasicMaterial({color: ['#d8604c', '#2f8f88', '#f4ead6', '#e58f8a', '#5b7fb5'][i % 5], side: THREE.DoubleSide})); add(m); return m; });
  return {root, pillow, cushion, poster, phone, glass, waves, bed, sheet, court, banner, bench, jury, beams, gavel: arm, gavelBox: [gavel, block], deal, write, unroll, bits, table};
}
