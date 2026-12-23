// Episode 6: the office. A normal Tuesday, except for the things left over from the last quick call. Origin = the floor behind the middle of Milo's desk.
import * as THREE from 'three';
import {INK, paint, solid, toon} from '../ep01/store';
import {board, rounded, sign} from '../ep03/bedroom';

export const DESK = .87; // height of the desk top
const FONT = '"Archivo Black", Arial', box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);

/** The message. PW x PH metres of phone. */
export function buildPhone(text: string) {
  const map = paint(720, 1240, (g) => {
    g.fillStyle = '#e9eef6'; g.fillRect(0, 0, 720, 1240); g.fillStyle = '#2f8f88'; g.fillRect(0, 0, 720, 250); g.textAlign = 'center'; g.fillStyle = '#fffaf0'; g.font = `112px ${FONT}`; g.fillText('DENISE', 360, 142); g.font = `60px ${FONT}`; g.fillText('(BOSS)', 360, 216);
    g.fillStyle = INK; g.beginPath(); g.roundRect(32, 392, 656, 452, 70); g.fill(); g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(46, 406, 628, 424, 58); g.fill();
    g.fillStyle = INK; g.font = `158px ${FONT}`; const [a, b] = text.split(' '); g.fillText(a, 360, 588); g.fillText(b, 360, 762); g.fillStyle = '#8f87a0'; g.font = `50px ${FONT}`; g.fillText('now', 590, 910);
  });
  const g = new THREE.Group(); g.add(solid(rounded(.6, 1.02, .07, .05), toon('#3a3346'), [0, 0, 0], [0, 0, 0], .014)); const s = new THREE.Mesh(new THREE.PlaneGeometry(.535, .921), new THREE.MeshBasicMaterial({map})); s.position.z = .028; g.add(s); return g;
}

/** One balloon from an earlier goodbye. It reached the ceiling and stayed. */
export function buildBalloon() {
  const g = new THREE.Group(), map = paint(512, 256, (c) => { c.fillStyle = '#f28aa5'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#fffaf0'; c.textAlign = 'center'; c.font = `46px ${FONT}`; c.fillText('BYE', 128, 146); });
  const ball = solid(new THREE.SphereGeometry(.17, 32, 22), toon('#ffffff', map), [0, 0, 0], [0, 0, 0], .012); ball.scale.y = 1.12; g.add(ball, solid(new THREE.ConeGeometry(.03, .045, 12), toon('#d2647f'), [0, -.2, 0], [0, 0, 0], .006), solid(new THREE.CylinderGeometry(.005, .005, .5, 6), toon(INK), [0, -.46, 0], [0, 0, 0], 0)); return g;
}

/** What is left of the last cake. */
export function buildSlice() {
  const g = new THREE.Group(); g.add(solid(new THREE.CylinderGeometry(.17, .12, .025, 32), toon('#dfeaf2'), [0, .014, 0], [0, 0, 0], .009));
  const map = paint(480, 300, (c) => { c.fillStyle = '#fff3e6'; c.fillRect(0, 0, 480, 300); c.fillStyle = '#f28aa5'; c.fillRect(0, 0, 480, 84); c.fillStyle = '#cf3a2f'; c.textAlign = 'center'; c.font = `116px ${FONT}`; c.fillText('SORRY', 240, 226); });
  g.add(solid(box(.26, .165, .12), [0, 1, 2, 3].map((i): THREE.Material => toon(i === 2 ? '#f28aa5' : '#fff3e6')).concat([toon('#ffffff', map), toon('#fff3e6')]), [0, .11, 0], [0, 0, 0], .01)); return g;
}

export function buildOffice(opt: {name?: [number, number]; desk?: boolean; chair?: number; door?: number; clock?: [number, number]} = {}) {
  const root = new THREE.Group(), add = (...o: THREE.Object3D[]) => root.add(...o);
  const paper = paint(512, 512, (g) => { g.fillStyle = '#a9cbd0'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#a0c3c9'; for (let i = 0; i < 4; i++) g.fillRect(i * 128, 0, 64, 512); }); paper.wrapS = THREE.RepeatWrapping; paper.repeat.set(5, 1);
  add(solid(box(8, 5, .1), toon('#ffffff', paper), [0, 2, -1.75], [0, 0, 0], 0), solid(box(8, .14, .06), toon('#f4ead6'), [0, .07, -1.67], [0, 0, 0], .01), solid(box(8, .1, 7), toon('#8fa3b5'), [0, -.05, 1.6], [0, 0, 0], 0));
  if (opt.door === undefined) add(solid(box(8, 1.0, .08), toon('#e0a96a'), [0, .5, -1.1], [0, 0, 0], .012), solid(box(8, .06, .12), toon('#f4ead6'), [0, 1.02, -1.1], [0, 0, 0], .01)); // the low wall between desks
  if (opt.name) { const n = board(1.12, .46, '#33507a', sign(1120, 460, '#33507a', '#fffaf0', [['MEH & CO.', 158], ['WE ARE A FAMILY', 82]])); n.position.set(...opt.name, -1.62); add(n); }
  if (opt.clock) { const [x, y] = opt.clock; add(solid(new THREE.CylinderGeometry(.2, .2, .05, 36), toon('#fffaf0'), [x, y, -1.64], [Math.PI / 2, 0, 0], .014), solid(box(.022, .12, .02), toon(INK), [x, y + .05, -1.6], [0, 0, 0], 0), solid(box(.022, .09, .02), toon(INK), [x + .035, y + .02, -1.6], [0, 0, -1.1], 0)); }
  const desk = new THREE.Group(); root.add(desk); desk.visible = opt.desk !== false;
  desk.add(solid(box(2.7, .06, .82), toon('#f0c98f'), [0, DESK - .03, .6], [0, 0, 0], .014), solid(box(2.62, .84, .74), toon('#d9a865'), [0, .42, .6], [0, 0, 0], .012), solid(box(.7, .3, .02), toon('#e6bd80'), [.8, .6, .98], [0, 0, 0], .01), solid(box(.16, .03, .03), toon('#5b5468'), [.8, .6, 1.0], [0, 0, 0], .006));
  const things = new THREE.Group(); desk.add(things); // everything he sweeps into the box
  const mug = new THREE.Group(); mug.position.set(-.86, DESK, .42); mug.add(solid(new THREE.CylinderGeometry(.06, .055, .13, 24), toon('#cf3a2f'), [0, .066, 0], [0, 0, 0], .009), solid(new THREE.TorusGeometry(.038, .011, 8, 18), toon('#cf3a2f'), [.068, .068, 0], [0, 0, 0], .006));
  const pot = new THREE.Group(); pot.position.set(.84, DESK, .36); pot.add(solid(new THREE.CylinderGeometry(.075, .055, .12, 20), toon('#c8704c'), [0, .06, 0], [0, 0, 0], .009)); for (const [x, y, r] of [[-.05, .2, .06], [.05, .2, .06], [0, .27, .065]]) pot.add(solid(new THREE.SphereGeometry(r, 16, 12), toon('#5f9a4e'), [x, y, 0], [0, 0, 0], .008));
  things.add(mug, pot);
  const chair = new THREE.Group(); chair.visible = opt.chair !== undefined; chair.position.set(opt.chair ?? 0, 0, -.14); chair.add(solid(rounded(.56, .74, .16, .1), toon('#4f86c6'), [0, 1.0, -.1], [0, 0, 0], .014), solid(box(.08, .5, .08), toon('#8f87b0'), [0, .5, -.12], [0, 0, 0], .01)); add(chair);
  const door = new THREE.Group(); // hinged on the left, opens towards us
  if (opt.door !== undefined) {
    const x = opt.door; add(solid(box(1.02, 2.5, .05), toon('#f4ead6'), [x, 1.22, -1.68], [0, 0, 0], .014), solid(box(.88, 2.36, .03), toon('#4b5f78'), [x, 1.16, -1.645], [0, 0, 0], .008));
    door.position.set(x - .43, 0, -1.6); const pl = board(.6, .3, '#c9973f', sign(600, 300, '#e3b04b', INK, [['DENISE', 128], ['BOSS', 84]])); pl.position.set(.43, 1.78, .04); door.add(solid(box(.86, 2.34, .06), toon('#b0714e'), [.43, 1.17, 0], [0, 0, 0], .014), pl, solid(new THREE.SphereGeometry(.04, 16, 12), toon('#ffd23f'), [.76, 1.1, .07], [0, 0, 0], .008)); add(door);
  }
  return {root, desk, things, chair, door};
}
