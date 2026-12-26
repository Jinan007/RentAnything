// Episode 18: his room, the window Denise is cleaning, and the phone. Origin = the floor under Milo's phone hand.
import * as THREE from 'three';
import {brainFront, extra, miloFront, bowlCut, braces, moustache, veil, resetIds} from '../characters/draw.js';
import {raster, X} from '../kit/stage';
import {FONT, INK, box, cyl, flat, heartShape, paint, pic, rounded, signs, solid, stripes, toon} from '../kit/props';
void brainFront;

export const WX = .62, WY = 1.62, WALL = -1.3, PHONE: [number, number, number] = [.5, 1.3, .3];
export function buildRoom() {
  const root = new THREE.Group(), add = (...o: THREE.Object3D[]) => root.add(...o), paper = toon('#ffffff', stripes('#c7a9d6', '#bf9fd0', 6)), Q = 1.08, R = 1.34, L = WX - Q / 2, T = WY + R / 2, K = WY - R / 2;
  for (const [w, h, x, y] of [[4, 5, L - 2, 2.2], [3, 5, WX + Q / 2 + 1.5, 2.2], [Q, 5 - T, WX, T + (5 - T) / 2], [Q, K + .3, WX, (K - .3) / 2]]) add(solid(box(w, h, .1), paper, [x, y, WALL - .06], [0, 0, 0], 0));
  add(solid(box(9, .1, 6), toon('#c98a5e'), [0, -.05, 1.7], [0, 0, 0], 0), solid(box(9, .2, .06), toon('#f4ead6'), [0, .1, WALL + .02], [0, 0, 0], .012));
  const sky = paint(256, 512, (g) => { const q = g.createLinearGradient(0, 0, 0, 512); q.addColorStop(0, '#6fc0ea'); q.addColorStop(1, '#e6f6f2'); g.fillStyle = q; g.fillRect(0, 0, 256, 512); g.fillStyle = '#fffaf0'; for (const [x, y, r] of [[70, 200, 22], [96, 190, 30], [126, 200, 22]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } for (let i = 0; i < 6; i++) { g.fillStyle = ['#d99a8c', '#e8c07a', '#a9b7d8'][i % 3]; g.fillRect(i * 44, 330 + 24 * (i % 3), 40, 200); } }); add(pic(5, 5, sky, [WX, 2, -4]));
  for (const [w, h, x, y] of [[Q + .16, .09, WX, T], [Q + .24, .1, WX, K], [.09, R, L, WY], [.09, R, L + Q, WY]]) add(solid(box(w, h, .16), toon('#fffaf0'), [x, y, WALL + .02], [0, 0, 0], .012));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(Q, R), flat('#d8f2fa', {transparent: true, opacity: .2, depthWrite: false})); glass.position.set(WX, WY, WALL + .02); glass.renderOrder = 7; add(glass); for (const x of [-.22, -.08]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.05, 1.1), flat('#ffffff', {transparent: true, opacity: .4, depthWrite: false})); m.position.set(WX + x - .1, WY + .1, WALL + .03); m.rotation.z = -.5; m.renderOrder = 7; add(m); }
  // the hole
  const crack = new THREE.Mesh(new THREE.PlaneGeometry(.72, .72), new THREE.MeshBasicMaterial({transparent: true, depthWrite: false, map: paint(512, 512, (g) => { g.translate(256, 256); g.strokeStyle = '#ffffff'; g.lineWidth = 7; for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + .2 * Math.sin(i * 5); g.beginPath(); g.moveTo(70 * Math.cos(a), 70 * Math.sin(a)); g.lineTo((150 + 90 * Math.abs(Math.sin(i * 7))) * Math.cos(a + .08), (150 + 90 * Math.abs(Math.sin(i * 7))) * Math.sin(a + .08)); g.stroke(); } g.fillStyle = 'rgba(43,26,42,.55)'; g.beginPath(); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = i % 2 ? 62 : 98; g.lineTo(r * Math.cos(a), r * Math.sin(a)); } g.closePath(); g.fill(); g.stroke(); })})); crack.position.set(WX + .33, WY + .43, WALL + .05); crack.renderOrder = 8; add(crack);
  // shelf, poster, plant
  add(signs(.62, .8, '#ffd23f', INK, [['DO NOT', 128], ['SCROLL', 128], ['TOO FAR', 122]], [-.86, 2.12, WALL + .04], '#c9973f', -.03), solid(rounded(1.3, .62, .14, .5), toon('#4f86c6'), [-1.15, .42, WALL + .34], [0, 0, 0], .016), solid(rounded(1.2, .5, .14, .2), toon('#5f96d6'), [-1.15, .92, WALL + .16], [0, 0, 0], .016));
  // her side of the window
  const lift = new THREE.Group(); lift.position.set(WX, .86, -1.78); lift.add(solid(box(1.5, .1, .4), toon('#e8743b'), [0, 0, 0], [0, 0, 0], .014)); for (const x of [-.7, .7]) lift.add(solid(cyl(.014, .014, 4, 8), toon(INK), [x, 2, 0], [0, 0, 0], 0)); add(lift);
  // the phone
  const phone = new THREE.Group(); phone.position.set(...PHONE); const shell = solid(rounded(.72, 1.22, .08, .06), toon('#3a3346'), [0, 0, 0], [0, 0, 0], .016), screen = new THREE.MeshBasicMaterial({color: '#ffffff'}), face = new THREE.Mesh(new THREE.PlaneGeometry(.64, 1.12), screen); face.position.z = .034; const thumb = new THREE.Group(); thumb.add(solid(new THREE.CapsuleGeometry(.06, .26, 8, 18), toon('#f3c9a5'), [0, -.13, 0], [0, 0, 0], .012), solid(new THREE.CapsuleGeometry(.034, .03, 6, 14), toon('#fbe0cb'), [0, .03, .036], [0, 0, 0], .004)); phone.add(shell, face, thumb); add(phone);
  // likes
  const red = toon('#e23b4e'), geo = new THREE.ExtrudeGeometry(heartShape(.075), {depth: .03, bevelEnabled: false}), likes = Array.from({length: 64}, () => { const m = solid(geo, red, [0, 0, 0], [0, 0, 0], .011); add(m); return m; }), big = solid(new THREE.ExtrudeGeometry(heartShape(.15), {depth: .06, bevelEnabled: false}), red, [0, 0, 0], [0, 0, 0], .016); phone.add(big);
  return {root, phone, screen, thumb, likes, big, crack, lift};
}
/** Everything the phone ever shows. */
export async function photos() {
  const wave = [[[-98, 172], [-150, 232], [-132, 300]], [[98, 172], [204, 120], [176, 10]]], hang = [[[-98, 172], [-150, 232], [-132, 300]], [[98, 172], [150, 232], [132, 300]]], half = [[[-98, 172], [-150, 232], [-132, 300]], [[98, 172], [150, 232], [110, 270]]];
  const make = async (title: string, year: string, bg: string, svgs: [string, number][], liked: boolean, sub = '') => {
    const imgs = await Promise.all(svgs.map(async ([q, x]) => [await raster(q, [-300, -260, 600, 640], 600, 640), x] as const));
    return paint(640, 1120, (g) => {
      g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 640, 1120); g.fillStyle = INK; g.textAlign = 'left'; g.font = `64px ${FONT}`; g.fillText(title, 36, 96, 570); g.fillStyle = bg; g.fillRect(0, 132, 640, 660); g.save(); g.beginPath(); g.rect(0, 132, 640, 660); g.clip(); g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.arc(500, 260, 80, 0, 7); g.fill(); g.fillStyle = 'rgba(43,26,42,.14)'; g.fillRect(0, 690, 640, 110); for (const [im, x] of imgs) g.drawImage(im, 20 + x, 170); g.restore();
      g.save(); g.translate(92, 880); g.beginPath(); g.moveTo(0, 50); g.bezierCurveTo(-92, -8, -62, -66, -26, -56); g.bezierCurveTo(-8, -52, 0, -40, 0, -28); g.bezierCurveTo(0, -40, 8, -52, 26, -56); g.bezierCurveTo(62, -66, 92, -8, 0, 50); g.lineWidth = 12; g.strokeStyle = INK; g.fillStyle = liked ? '#e23b4e' : '#fffaf0'; g.fill(); g.stroke(); g.restore();
      g.fillStyle = INK; g.font = `190px ${FONT}`; g.textAlign = 'center'; g.fillText(year, 390, 946, 430); if (sub) { g.font = `62px ${FONT}`; g.fillStyle = '#e23b4e'; g.fillText(sub, 320, 1056, 590); }
    });
  };
  resetIds(); const her = (e: string, arms: unknown = wave) => extra('office', {expr: X(e as never), arms} as never) as string, granny = extra('grandma', {expr: X('sweet', {look: [8, 0]}), arms: half, over: '', on: veil()} as never) as string, groom = extra('teen', {expr: X('proud'), arms: half, on: moustache()} as never) as string, kid = miloFront({expr: X('fake', {look: [0, 0], mouth: 'grin'}), arms: hang, over: (bowlCut() as string) + (braces() as string)} as never) as string;
  const dog = `<g stroke="${INK}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"><path d="M120 250 q90 -20 80 -110" fill="none" stroke-width="34"/><path d="M120 250 q90 -20 80 -110" fill="none" stroke="#c98a4b" stroke-width="16"/><path d="M-120 310 q-20 -190 120 -190 q140 0 120 190 z" fill="#c98a4b"/><path d="M-60 310 q0 -120 60 -120 q60 0 60 120 z" fill="#fff3dc"/><path d="M-60 310 v-60 M60 310 v-60" fill="none"/><ellipse cx="0" cy="10" rx="150" ry="130" fill="#c98a4b"/><path d="M-120 -80 q-90 10 -80 130 q50 30 90 -60 z M120 -80 q90 10 80 130 q-50 30 -90 -60 z" fill="#7d4a2a"/><ellipse cx="0" cy="66" rx="74" ry="54" fill="#fff3dc"/><ellipse cx="0" cy="38" rx="26" ry="18" fill="${INK}"/><path d="M-34 74 q17 20 34 0 q17 20 34 0" fill="none"/><path d="M-14 88 q14 50 28 0 z" fill="#ff8a94"/><circle cx="-56" cy="-14" r="30" fill="#fffaf0"/><circle cx="56" cy="-14" r="30" fill="#fffaf0"/></g><circle cx="-50" cy="-12" r="13" fill="${INK}"/><circle cx="62" cy="-12" r="13" fill="${INK}"/>`;
  const [hers, off, gran, me, ...more] = await Promise.all([make('HER PHOTO', '2016', '#8fd0f0', [[her('winning'), 0]], true), make('HER PHOTO', '2016', '#8fd0f0', [[her('winning'), 0]], false), make('SOMEBODY', '1962', '#d9c7a6', [[groom, 120], [granny, -120]], true), make('SHE LIKED THIS', '2016', '#7fc46a', [[kid, 0]], true, 'MILO'),
    make('HER PHOTO', '2014', '#f6c9b4', [[her('sweet', hang), 0]], true), make('HER PHOTO', '2011', '#b7e0c0', [[her('victory'), 0]], true), make('HER PHOTO', '2008', '#ffd9a0', [[her('confused', hang), 0]], true), make('HER AUNT', '1997', '#c7b3e6', [[her('proud'), 0]], true), make('A DOG', '1984', '#e6d2a8', [[dog, 0]], true)]);
  return {hers, off, gran, me, more};
}
