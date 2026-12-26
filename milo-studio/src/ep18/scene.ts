// Episode 18: "When you accidentally like a photo from years ago".
import {X, B, CutOut, HL, HR, c, cl, cut, director, inside, lerp, resetIds, seg, sharp, spring, stage, type MiloLook, type Pose, type Shot} from '../kit/stage';
import {rnd} from '../kit/props';
import {buildRoom, photos, PHONE, WX, WY} from './room';
import {smallPhone, squeegee, washCap} from '../characters/draw.js';
import timing from './timing.json';

const ST = [[timing.events.freeze, timing.events.unfreeze], [timing.events.freeze2, timing.events.unfreeze2]];
const {A, Z, E, milo: drawMilo, person, clock, world, cold} = director(timing, ST);
export const STOPS = ST;
const MX = -.42, OPEN = c(.12, 1.26, 0, 4.6, 0, .04), FACE = c(MX + .1, 1.1, 0, 2.7, 0, .03);
const SHOTS: Shot[] = [
  [0, 0, OPEN], cut(A.brain1 - .08, c(MX + .26, 1.08, 0, 2.6, 0, .03)), cut(A.milo2 - .08, c(PHONE[0] - .28, 1.24, 0, 3.4, 0, .02)), cut(E.freeze, c(MX + .3, 1.06, 0, 2.4, 0, .03)), cut(A.milo3 - .08, c(.06, 1.22, 0, 3.9, 0, .04)), cut(A.brain3 - .06, c(MX + .4, 1.0, 0, 2.0, 0, .03)), cut(A.milo4 - .06, FACE), cut(A.brain5 - .06, c(MX + .4, 1.0, 0, 2.0, 0, .03)),
  cut(E.unfreeze, c(.08, 1.3, 0, 4.2, 0, .03)), [E.unfreeze + .4, E.wed - .1, c(.06, 1.42, 0, 5.4, 0, .02)], cut(E.wed, c(.22, 1.24, 0, 3.9, 0, .03)), cut(A.grandma1 - .08, c(-.42, 1.2, 0, 4.5, 0, .04)), cut(A.brain6 - .06, c(MX + .34, 1.04, 0, 2.4, 0, .03)), cut(E.throw - .04, c(.1, 1.36, 0, 5.0, 0, .04)), cut(E.back, c(WX - .22, 1.46, -.6, 3.6, 0, .02)),
  cut(E.ding, c(.1, 1.26, 0, 4.3, 0, .04)), cut(A.brain7 - .06, c(MX + .28, 1.06, 0, 2.5, 0, .03)), cut(E.show, c(PHONE[0] - .06, 1.3, 0, 3.0, 0, .01)), cut(E.freeze2, c(MX + .34, 1.02, 0, 2.2, 0, .03)), cut(E.unfreeze2, OPEN),
];
const HOLD: Pose = [HL, [[98, 172], [196, 236], [300, 190]]], SET: Record<string, Pose> = {hold: HOLD, hang: [HL, HR], cheek: [[[-98, 172], [-190, 190], [-138, 74]], HOLD[1]], cheeks: [[[-98, 172], [-190, 190], [-138, 74]], [[98, 172], [190, 190], [138, 74]]], throw: [HL, [[98, 172], [196, 60], [210, -70]]], take: [HL, [[98, 172], [200, 170], [280, 84]]]};
const MILO: MiloLook = {
  set: SET, poses: [[-9, 'cheek'], [E.freeze, 'hold'], [A.brain6 - .1, 'hold'], [E.throw - .12, 'throw'], [E.throw + .35, 'cheeks'], [A.denise1, 'take'], [E.ding, 'hold'], [E.freeze2, 'cheek'], [E.tail - .02, 'cheek']], snap: [E.ding],
  faces: [[-9, X('panic', {look: [16, 0]})], [A.brain1 - .06, X('panic', {look: [14, -4], mouth: 'flat'})], [A.milo2 - .06, X('dying', {lid: 0, look: [15, 0]})], [E.freeze, X('panic', {look: [14, 2], pup: 7, mouth: 'wobble'})], [A.milo3 - .06, X('fake', {look: [15, 4]})], [E.unlike + .1, X('proud', {look: [12, 0]})], [A.brain3 - .06, X('panic', {look: [15, 0], mouth: 'flat'})], [A.milo4 - .06, X('confused', {look: [15, 0]})], [E.unfreeze, X('panic', {look: [16, 2], pup: 7, mouth: 'grin'})], [E.wed, X('confused', {look: [15, 0]})], [A.grandma1 - .06, X('panic', {look: [-16, 2], pup: 7, mouth: 'flat'})], [A.brain6 - .06, X('panic', {look: [14, 0]})], [E.throw, X('panic', {look: [14, -8], mouth: 'o'})], [E.back, X('panic', {look: [15, -2], pup: 7, mouth: 'flat'})], [E.ding, X('confused', {look: [15, 2], mouth: 'flat'})], [A.milo6 - .06, X('winning', {look: [14, 0]})], [A.milo7 - .06, X('dying', {lid: .1, look: [15, 0]})], [E.unfreeze2, X('sweet', {look: [15, 0]})], [E.tail, X('panic', {look: [16, 0]})]],
  tilts: [[-9, 5], [A.brain1, -3], [E.freeze, 4], [A.milo3, 7], [A.milo4, -6], [E.unfreeze, 6], [A.grandma1, -8], [E.throw, 6], [E.ding, 5], [A.milo7, -5], [E.unfreeze2, 7], [E.tail, 5]], jolts: [.02, E.freeze, E.wed, E.throw, E.ding, E.tail + .05],
  brains: [{in: A.brain1 - .15, out: A.milo2 - .08, faces: [[-9, X('tired', {look: [0, 0]})]], arms: [[-9, B.tie]]}, {in: E.freeze + .05, out: E.unfreeze - .05, faces: [[-9, X('panic', {pup: 9, sweat: 0})], [A.brain3 - .1, X('offended', {look: [-12, 0]})], [A.brain4 - .05, X('scheming')], [A.brain5 - .1, X('certain')]], arms: [[-9, B.up], [A.brain3 - .1, B.point], [A.brain4 - .05, B.tie], [A.brain5 - .1, B.open]]}, {in: A.brain6 - .2, out: E.throw - .05, faces: [[-9, X('panic', {pup: 9, sweat: 0})]], arms: [[-9, B.up]]}, {in: A.brain7 - .2, out: E.show - .02, faces: [[-9, X('scheming')]], arms: [[-9, B.chin]]}, {in: E.freeze2 + .02, out: E.unfreeze2 - .02, faces: [[-9, X('sweet')]], arms: [[-9, [[[-70, 168], [-138, 230], [-14, 206], -10], [[70, 168], [138, 230], [22, 210], 190]]]]}],
};

export function createScene(canvas: HTMLCanvasElement) {
  const s = stage(canvas, {bg: '#c7a9d6'}), room = buildRoom(), ready = photos(); s.scene.add(room.root);
  const milo = new CutOut(s.scene, [MX, 0, .1]), gran = new CutOut(s.scene, [MX, 0, 0], 4), den = new CutOut(s.scene, [WX, .52, -1.72], 2);
  return async (f: number) => {
    const t = clock(f), w = world(t), q = s.shot(SHOTS, t), res = sharp(q.d), pics = await ready, wild = inside(t, E.unfreeze, E.wed), u = t - E.unfreeze; resetIds();
    // the phone: where it is, what it shows
    const fly = seg(t, E.throw, E.throw + .48), gone = inside(t, E.throw + .48, E.ding), P = room.phone; P.visible = !gone; P.scale.setScalar(lerp(1, .3, fly) * 1); if (t >= E.ding) P.scale.setScalar(1);
    const up = t >= E.throw && t < E.ding ? fly : 0; P.position.set(lerp(PHONE[0], WX + .33, up), lerp(PHONE[1], WY + .43, up) + .45 * Math.sin(Math.PI * up) + .006 * Math.sin(w * 2.2), lerp(PHONE[2], -1.24, up)); P.rotation.set(0, up * 9, -.05 + up * 7);
    const n = Math.floor(u < .9 ? u / .18 : 5 + (u - .9) / .1); room.screen.map = wild ? pics.more[n % pics.more.length] : inside(t, E.unlike, E.unfreeze) || inside(t, E.unfreeze2, E.tail) ? pics.off : inside(t, E.wed, E.throw + .5) ? pics.gran : inside(t, E.ding, E.unfreeze2) ? pics.me : pics.hers; room.screen.needsUpdate = true;
    const tap = wild ? Math.abs(Math.sin(u * (14 + 6 * u))) : t < .3 ? cl(1 - t / .3) : inside(t, E.unlike - .15, E.unlike + .15) ? 1 - Math.abs(t - E.unlike) / .15 : t >= E.unfreeze2 ? (t >= E.tail ? 1 : seg(t, E.tail - .2, E.tail)) : 0; room.thumb.position.set(-.24 - .04 * (1 - tap), -.41 - .12 * (1 - tap), .1); room.thumb.rotation.z = -.3; room.thumb.visible = !up;
    const pump = t >= E.tail ? spring(t, E.tail + .02, 3, 9) : 1, show = t >= E.tail || t < E.freeze; room.big.visible = show && pump > .05; room.big.scale.setScalar(pump * (1 + .05 * Math.sin(w * 8))); room.big.position.set(.27, .4, .09); room.big.rotation.z = -.14;
    room.likes.forEach((m, i) => { const born = .1 + 1.45 * (1 - (1 - i / 64) ** 1.7), a = u - born, on = (wild || inside(t, E.wed, A.brain6)) && a > 0; m.visible = on; if (!on) return; const x = -1.0 + 2.1 * rnd(i), y = .55 + 2.0 * rnd(i + 90), k = Math.min(1, a / .5); m.position.set(lerp(PHONE[0], x, k), lerp(PHONE[1] + .5, y, k) + .02 * Math.sin(t * 3 + i), lerp(.45, -.75 + .5 * rnd(i + 40), k)); m.scale.setScalar(Math.min(1.2, .2 + k * (.6 + rnd(i + 7)))); m.rotation.z = .5 * (rnd(i + 3) - .5); });
    room.crack.visible = t >= E.throw + .46 && t < E.tail; room.lift.visible = inside(t, E.throw + .3, E.unfreeze2);
    await drawMilo(milo, t, res, MILO);
    gran.pivot.visible = inside(t, A.grandma1 - .1, E.throw + 1.0); gran.pivot.position.set(-1.0, 0, -.1); if (gran.pivot.visible) await person(gran, 'grandma', 'grandma', t, res, 41, {expr: X('sweet', {look: [15, 0]}), arms: [HL, [[98, 172], [160, 250], [90, 230]]]});
    // Denise does windows now
    den.pivot.visible = room.lift.visible; den.blob.visible = false; const hand = seg(t, A.denise1 - .3, A.denise1 + .1), sw = 40 * Math.sin(w * 6) * (1 - hand); den.pivot.position.y = .5 + .38 * (seg(t, E.throw + .3, E.back) - 1);
    if (den.pivot.visible) await person(den, 'denise', 'denise', t, res, 37, {expr: X('stare', {look: [lerp(0, -13, hand), 2]}), on: washCap() as string, arms: [hand > 0 ? [[-98, 172], [-180, 220], [lerp(-150, -150, hand), lerp(270, 150, hand)]] : HL, [[98, 172], [196, 180], [150 + sw, 70]]], over: (squeegee(150 + sw, 0) as string) + (hand > 0 && t < E.ding ? smallPhone(-150, lerp(260, 96, hand), -8, .95, '#ffd23f', false) as string : '')});
    s.render(t, q, cold(t), [[E.freeze, 1], [E.wed, .5], [E.throw + .46, 1.3], [E.ding, .4]]);
  };
}
void Z;
