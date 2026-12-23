// The trailer's own pictures, drawn as SVG text: the dark place where everybody stares, the cast cards, the button, the brand frame.
// Each function is a pure function of time, for either frame shape (tall = 9:16).
import {C, EXPR, blend, brainFront, courierCap, extra, headset, miloFront, resetIds, vest} from '../characters/draw.js';
import timing from './timing.json';

export const K = timing.cut, CREAM = '#fff4dc', NIGHT = '#1d2748', DEEP = '#161e3b', INK = '#2b1a2a';
type Expr = (typeof EXPR)[keyof typeof EXPR] & {mouth: string; blink?: number; tuft?: number; sweat?: number; shine?: number};
const cl = (x: number) => Math.min(1, Math.max(0, x)), lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const out3 = (t: number, a: number, d: number) => 1 - (1 - cl((t - a) / d)) ** 3;
export const spring = (t: number, a: number, f = 2.6, d = 9) => (t < a ? 0 : 1 - Math.exp(-(t - a) * d) * Math.cos((t - a) * f * Math.PI * 2));
const hash = (n: number) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
const noise = (t: number, s: number) => { const i = Math.floor(t), k = t - i, u = k * k * (3 - 2 * k); return lerp(hash(i + s * 57), hash(i + 1 + s * 57), u); };
const at = (x: number, y: number, k: number, s: string, more = '') => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) ${more} scale(${k.toFixed(4)})">${s}</g>`;
const X = (e: object) => e as unknown as Expr;
/* ---- acting: mouths, brows and heads follow the recordings */
const FPS = 30;
const loud = (who: string, t: number) => { let v = 0; for (const l of timing.lines) if (l.who === who) for (const [d, w] of [[-.07, .25], [0, .5], [.07, .25]]) v += (l.amp[Math.floor((t + d - l.start) * FPS)] ?? 0) * w; return v; };
const talk = (who: string, t: number, e: Expr): Expr => { for (const l of timing.lines) if (l.who === who && t >= l.start && t < l.end) return X({...e, blink: 0, mouth: l.mouth[Math.min(l.mouth.length - 1, Math.floor((t - l.start) * FPS))], brow: [e.brow[0] - 7 * loud(who, t), e.brow[1], e.brow[2]]}); return e; };
const blinks = (e: Expr, t: number, ...a: number[]): Expr => (a.some((x) => t >= x && t < x + .1) ? X({...e, blink: 1}) : e);
/* ---- the pair. Brain is drawn bigger than in close-ups, so a phone can read him */
type Pair = {e: Expr; b: Expr; barms?: unknown; rise?: number; arms?: unknown; front?: string; tilt?: number; t: number; crouch?: number};
const pair = ({e, b, barms = 'point', rise = 1, arms = 'hang', front = '', tilt = -4, t, crouch = 0}: Pair) => miloFront({expr: talk('milo', t, e), arms, front, crouch, rise,
  head: [noise(t * 1.3, 3) * 3, noise(t * 1.5, 4) * 2 + loud('milo', t) * 6, tilt + noise(t * .9, 5) * 1.6],
  brain: at(30, -80, 1.6, brainFront({expr: talk('brain', t, b), arms: barms, head: -5 + noise(t * 1.4, 6) * 3 + loud('brain', t) * 6} as never))} as never).replace('<rect x="100" y="-400" width="300" height="520"/>', '<rect x="60" y="-500" width="600" height="625"/>');
const BRAIN_AT: [number, number] = [228, -14]; // where his face is, in Milo's units
const defsFor = (w: number, h: number) => `<defs><filter id="near" filterUnits="userSpaceOnUse" x="-20" y="-20" width="${w + 40}" height="${h + 40}"><feMorphology in="SourceAlpha" operator="dilate" radius="10" result="o"/><feGaussianBlur in="o" stdDeviation="2.2" result="b"/><feComponentTransfer in="b" result="s"><feFuncA type="linear" slope="6" intercept="-2.4"/></feComponentTransfer><feFlood flood-color="${CREAM}"/><feComposite in2="s" operator="in" result="c"/><feMerge><feMergeNode in="c"/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="sticker" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="10" result="o"/><feGaussianBlur in="o" stdDeviation="2.2" result="b"/><feComponentTransfer in="b" result="s"><feFuncA type="linear" slope="6" intercept="-2.4"/></feComponentTransfer><feFlood flood-color="${CREAM}"/><feComposite in2="s" operator="in" result="c"/><feMerge><feMergeNode in="c"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="cold" color-interpolation-filters="sRGB"><feColorMatrix values=".25 .14 .06 0 .03  .17 .26 .09 0 .06  .2 .26 .3 0 .16  0 0 0 1 0"/></filter><filter id="gone" color-interpolation-filters="sRGB" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="9" result="o"/><feFlood flood-color="${CREAM}"/><feComposite in2="o" operator="in" result="c"/><feFlood flood-color="#23496f"/><feComposite in2="SourceAlpha" operator="in" result="f"/><feMerge><feMergeNode in="c"/><feMergeNode in="f"/></feMerge></filter>
<radialGradient id="spot"><stop offset="0" stop-color="#ffe2a0"/><stop offset=".55" stop-color="#f2b65a" stop-opacity=".75"/><stop offset="1" stop-color="#f2b65a" stop-opacity="0"/></radialGradient></defs>`;
const sticker = (s: string, near = false) => `<g filter="url(#${near ? 'near' : 'sticker'})">${s}</g>`; // near = close-ups: only the visible part gets its outline
/** The channel's lettering: starts calm, loses its nerve. Same drawing as the banner, centred. */
export const word = (x: number, y: number, size: number, t: string, fill: string, nerve: number) => { const n = [...t], r = n.map((_, i) => (hash(i * 3.3 + 164) * nerve * (i + 1) / n.length).toFixed(1)).join(' '), dy = n.map((_, i) => hash(i * 1.9 + 164) * nerve * size / 180 * (i + 1) / n.length).map((v, i, a) => (v - (a[i - 1] ?? 0)).toFixed(1)).join(' ');
  const T = (more: string) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Archivo Black" font-size="${size}" rotate="${r}" dy="${dy}" letter-spacing="${size * .035}" ${more}>${t}</text>`, ink = `fill="#10162c" stroke="#10162c" stroke-width="${size * .17}" stroke-linejoin="round"`;
  return `<g transform="translate(${size * .055} ${size * .073})">${T(ink)}</g><g transform="translate(${size * .03} ${size * .036})">${T(ink)}</g>${T(ink)}${T(`fill="${fill}"`)}`; };

/* ---- everybody is watching */
function eyes(w: number, h: number, t: number, open: (n: number) => number, lx: (x: number, y: number) => [number, number]) {
  let s = ''; const cols = w > h ? 11 : 6, rows = w > h ? 6 : 10;
  for (let i = 0; i < cols * rows; i++) { const c = i % cols, r = Math.floor(i / cols), x = (c + .5 + (r % 2 ? .25 : -.25)) * w / cols + hash(i) * 22, y = (r + .5) * h / rows + hash(i + 90) * 20, k = .95 + .25 * hash(i + 30), o = open(i) * (((t + 9 * hash(i + 7) + 20) % 3.1) < .1 ? .06 : 1); if (o <= .02) continue;
    const [dx, dy] = lx(x, y); s += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${k.toFixed(2)} ${(k * o).toFixed(3)})">` + [-34, 34].map((q) => `<ellipse cx="${q}" rx="26" ry="29" fill="#dfe6ff"/><circle cx="${(q + dx).toFixed(1)}" cy="${dy.toFixed(1)}" r="10" fill="${NIGHT}"/><rect x="${q - 30}" y="-32" width="60" height="16" fill="${DEEP}"/>`).join('') + '</g>'; }
  return s; }
const toward = (tx: number, ty: number) => (x: number, y: number): [number, number] => { const a = Math.atan2(ty - y, tx - x); return [Math.cos(a) * 13, Math.sin(a) * 12]; };
type Cam = {x: number; y: number; s: number}; // which point of Milo sits in the middle, and how big he is
const film = (w: number, h: number, q: Cam, inner: string, cy = .44) => at(w / 2 - q.x * q.s, h * cy - q.y * q.s, q.s, inner);

export function opening(t: number, w: number, h: number) {
  resetIds(); const tall = h > w;
  const seen = t >= 1.08, panic = t >= 2.26, a: Cam = {x: 75, y: 20, s: tall ? 1.66 : 1.7}, b: Cam = {x: tall ? 42 : 10, y: 60, s: tall ? 1.66 : 1.6}, c: Cam = {x: tall ? 190 : 170, y: 10, s: tall ? 2.75 : 2.5};
  let q = panic ? {...c, s: c.s * (1 + .05 * out3(t, 2.26, 1.2))} : seen ? {...b, s: b.s * lerp(1.16, 1.02, out3(t, 1.08, .22)) * (1 + .03 * cl((t - 1.3) / .9))} : {...a, s: a.s * lerp(1.45, 1, out3(t, -.06, .5))};
  const shake = Math.exp(-Math.max(0, t) * 8) * 16 + (panic ? Math.exp(-(t - 2.26) * 7) * 18 : 0), sx = shake * Math.sin(t * 95), sy = shake * Math.cos(t * 83);
  const dart = t < .5 ? [-15, 2] : t < .8 ? [15, 0] : [-12, -2];
  const e = blinks(panic ? X({...EXPR.panic, pup: 6 + noise(t * 9, 2)}) : seen ? X({...EXPR.fake, eye: 1.1, look: [0, 0]}) : X({...EXPR.panic, pup: 9, look: dart, mouth: 'flat', eye: 1.12}), t, 1.06);
  const br = panic ? X({...EXPR.certain, look: [0, 2]}) : seen ? X({...EXPR.selling, look: [-14, 2]}) : X({...EXPR.panic, sweat: 0, pup: 9, look: [0, 0]});
  const wv = 26 * Math.sin((t - 1.1) * 17), up = spring(t, 1.1, 2, 10), arm = [[-98, 172], [lerp(-150, -206, up), lerp(232, 150, up)], [lerp(-136, -214 + wv, up), lerp(300, 26, up)]];
  const bodyarms = seen && !panic ? [arm, [[98, 172], [150, 232], [136, 300]]] : panic ? [[[-98, 180], [-146, 226], [-72, 170]], [[98, 180], [146, 226], [72, 170]]] : 'hang';
  const barms = panic ? [[[-70, 168], [-140, 220], [-150, 150 - 14 * loud('brain', t)], -90], [[70, 168], [140, 220], [150, 150 - 14 * loud('brain', t)], -90]] : t < .1 ? [[[-60, 168], [-80, 230], [-20, 196], -10], [[60, 168], [80, 232], [60, 290], 90]] : t < 1.08 ? 'point' : 'open';
  return defsFor(w, h) + `<rect width="${w}" height="${h}" fill="${DEEP}"/>` + eyes(w, h, t, (n) => .25 + .75 * spring(t, .01 + .3 * Math.abs(hash(n + 5)), 2, 14), seen ? () => [0, 5] : toward(w / 2, h * .45))
    + `<ellipse cx="${w / 2}" cy="${h * .46}" rx="${tall ? 640 : 760}" ry="${tall ? 760 : 600}" fill="url(#spot)"/>` + at(sx, sy, 1, sticker(film(w, h, q, pair({t, e, b: br, barms, arms: bodyarms, rise: lerp(.7, 1, spring(t, -.03, 2.4, 11)), tilt: seen && !panic ? 4 : -4})), true)); }

/* ---- the cast cards */
const rays = (w: number, h: number, cx: number, cy: number, t: number, a: string, b: string) => { let s = `<rect width="${w}" height="${h}" fill="${a}"/>`; const R = w + h; for (let i = 0; i < 12; i++) { const q = i * 30 + t * 14, p = (d: number) => `${(cx + R * Math.cos(d * Math.PI / 180)).toFixed(0)},${(cy + R * Math.sin(d * Math.PI / 180)).toFixed(0)}`; s += `<path d="M${cx},${cy} L${p(q)} L${p(q + 15)}Z" fill="${b}"/>`; } return s; };
export type Card = 'milo' | 'brain' | 'denise' | 'gus';
export function card(who: Card, t: number, w: number, h: number) {
  resetIds(); const tall = h > w, u = t - K[who], cx = tall ? w / 2 : w * .7, cy = tall ? h * .53 : h * .47, k = tall ? 1.95 : 1.72, inn = spring(t, K[who] + .02, 2.1, 9);
  const [a, b] = {milo: ['#1f7d78', '#2a908a'], brain: ['#b9372b', '#cf4a3b'], denise: ['#5d4380', '#6f5296'], gus: ['#35618c', '#41719f']}[who], quiet = (n: number) => noise(t * 1.1, n) * 3;
  let s = '', sq = 0;
  if (who === 'milo') s = miloFront({expr: talk('milo', t, blinks(X({...EXPR.tired, lid: .5}), t, K.milo + .16, K.milo + 1.38)), arms: [[[-98, 180], [-150, 240], [-30, 262]], [[98, 180], [150, 240], [34, 268]]], head: [quiet(1), quiet(2) + loud('milo', t) * 6 + 5 * cl(u - 1), -6 + quiet(3)]} as never);
  if (who === 'brain') { const v = loud('brain', t); s = brainFront({expr: talk('brain', t, X({...(u < 1.36 ? EXPR.certain : EXPR.selling), look: [0, 0]})), arms: [[[-70, 168], [-138, 236], [-92, 280], 40], [[70, 168], [132, 214], [182, 140 - v * 22], -62, true]], head: -4 + quiet(1) + v * 6} as never); }
  if (who === 'denise') { const n = u < .5 ? 0 : u < 1 ? 1 : 2; sq = Math.exp(-(u - n * .5) * 12) * .09; s = extra('denise', {expr: talk('denise', t, blinks(X({...EXPR.stare, lid: .42, look: [0, 3]}), t, K.denise + 1.3)), on: n === 1 ? headset() : n === 2 ? courierCap() : '', under: n === 2 ? vest() : '', head: [quiet(1), loud('denise', t) * 5, 3 + quiet(3) * .6]} as never); }
  if (who === 'gus') s = extra('bigguy', {expr: 'stare'} as never);
  const wob = who === 'gus' ? spring(t, K.gus + .1, 2, 5) : 1, big = who === 'gus' ? 1 : inn;
  const body = `<g filter="url(#${who === 'gus' ? 'gone' : 'sticker'})">${at(cx, cy + (1 - big) * h * .5 + (tall ? 0 : 20), k, `<g transform="translate(0 320) scale(${1 + sq} ${1 - sq}) translate(0 -320)">${s}</g>`, `rotate(${who === 'gus' ? (1 - wob) * 5 : (1 - inn) * 9})`)}</g>`;
  const nx = tall ? w / 2 : w * .285, ny = tall ? h * (who === 'denise' ? .19 : .225) : h * .5, z = spring(t, K[who] + .1, 2.4, 10), size = who === 'gus' ? (tall ? 330 : 330) : who === 'milo' ? (tall ? 290 : 290) : who === 'denise' ? (tall ? 192 : 176) : (tall ? 220 : 210), nm = {milo: 'MILO', brain: 'BRAIN', denise: 'DENISE', gus: 'GUS'}[who];
  const name = z > .01 ? at(nx, ny, z, (who === 'brain' ? word(-size * 1.24, -size * .95, size * .42, 'HIS', CREAM, 2) : '') + word(0, 0, size, nm, who === 'milo' ? '#ffc53d' : CREAM, who === 'denise' ? 0 : 5), `rotate(${-3 + (1 - z) * 6})`) : '';
  return defsFor(w, h) + rays(w, h, cx, cy, t, a, b) + body + name; }

/* ---- the button */
const plate = (x: number, y: number, k: number, press: number, done: number) => at(x, y, k, `<g transform="scale(${1 + press * .04} ${1 - press * .1})"><rect x="-272" y="${-88 + 16 * (1 - press)}" width="544" height="190" rx="44" fill="${done ? '#3b4358' : '#7d1f1a'}" stroke="${INK}" stroke-width="14"/><rect x="-272" y="${-96 + press * 14}" width="544" height="182" rx="44" fill="${done ? '#6b7690' : '#e23b2e'}" stroke="${INK}" stroke-width="12"/><rect x="-244" y="${-80 + press * 14}" width="488" height="20" rx="10" fill="#fff" opacity=".28"/>`
  + `<text y="${24 + press * 14}" text-anchor="middle" font-family="Archivo Black" font-size="${done ? 58 : 74}" fill="${CREAM}" ${done ? 'x="-28"' : ''}>${done ? 'SUBSCRIBED' : 'SUBSCRIBE'}</text>${done ? `<path d="M206,${2 + press * 14} l14,16 l28,-36" fill="none" stroke="${CREAM}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</g>`);
/** You. */
const cursor = (x: number, y: number, k: number, rot = 0) => at(x, y, k, `<path d="M0,0 L0,118 L28,92 L48,138 L74,126 L54,82 L92,80Z" fill="#10162c" opacity=".35" transform="translate(9 12)"/><path d="M0,0 L0,118 L28,92 L48,138 L74,126 L54,82 L92,80Z" fill="#fff" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/>`, `rotate(${rot})`);
const suited = (t: number, e: Expr, b: Expr, press: number, done: number, barms: unknown = 'point') => { const j = Math.exp(-Math.max(0, t - K.suit) * 5) * 26 * Math.sin((t - K.suit) * 30), f = 5 * Math.sin(t * 13); return pair({t, e, b, barms, tilt: 0, arms: [[[-98, 172], [-214, 216], [-306, 118 + j + f]], [[98, 172], [214, 216], [306, 118 - j - f]]], front: plate(0, 254, 1, press, done)}); };
export function button(t: number, w: number, h: number) {
  resetIds(); const tall = h > w, sky = (tx: number, ty: number) => defsFor(w, h) + `<rect width="${w}" height="${h}" fill="${DEEP}"/>` + eyes(w, h, t, (n) => spring(t, K.void + .04 + .2 * Math.abs(hash(n + 5)), 2, 14), toward(tx, ty));
  const glow = (x: number, y: number, r = 1) => `<ellipse cx="${x}" cy="${y}" rx="${(tall ? 640 : 700) * r}" ry="${(tall ? 700 : 560) * r}" fill="url(#spot)"/>`;
  const by = tall ? h * .6 : h * .43, bx = tall ? w / 2 : w * .765, drop = t < K.button ? -1 : 0, bounce = drop ? 0 : Math.abs(Math.cos((t - K.button - .12) * 11)) * Math.exp(-(t - K.button) * 6) * 90, fall = cl((t - K.button) / .12) ** 2;
  if (t < K.suit) {
    const closeB = (t >= 31.6 && t < 32.44) || t >= 33.42, closeM = t >= 32.44 && t < 33.42;
    const e = blinks(closeM ? X({...EXPR.confused, look: [10, -8], sweat: 1}) : closeB ? X({...EXPR.panic, look: [12, 0]}) : t < K.button + .14 ? X({...EXPR.fake, look: [0, 0]}) : X({...EXPR.panic, pup: 9, look: t < 30.3 ? [tall ? 0 : 15, tall ? 14 : 3] : [15, 8], mouth: 'wobble'}), t, K.void + .3), v = loud('brain', t);
    const b = closeB ? X({...EXPR.offended, look: [-6, 0], brow: [-6, 20, 0]}) : closeM ? X({...EXPR.scheming, look: [-12, 0]}) : X({...EXPR.stare, lid: .1, look: t < 30.3 ? [tall ? -4 : 12, 8] : [14, 8], sweat: 0});
    if (closeB || closeM) { const q: Cam = closeB ? {x: BRAIN_AT[0] - (tall ? 34 : 50), y: 20, s: (tall ? 2.8 : 2.6) * (1 + .05 * cl((t - (t > 33 ? 33.42 : 31.6)) / .8))} : {x: tall ? 50 : 60, y: 30, s: (tall ? 1.95 : 1.85) * (1 + .04 * cl(t - 32.44))};
      return sky(w * .5, h * .9) + glow(w / 2, h * .46) + sticker(film(w, h, q, pair({t, e, b, barms: closeB ? [[[-70, 168], [-138, 236], [-92, 280], 40], [[70, 168], [130, 214], [178, 150 - v * 26], -62, true]] : 'tie'})), true); }
    const mx = tall ? w * .43 : w * .25, my = tall ? h * .335 : h * .44, c = out3(t, K.cursor, 1.1), cx = lerp(w * 1.05, bx + (tall ? 300 : 210), c) + noise(t * 2.2, 60) * 10, cy = lerp(h * .98, by + (tall ? 70 : 160), c) + noise(t * 2.4, 61) * 10 - 34 * out3(t, 31.15, .4);
    return sky(t < K.button ? w / 2 : bx, t < K.button ? h * 3 : by) + glow(mx + 60, my + 20) + sticker(at(mx, my, tall ? 1.5 : 1.5, pair({t, e, b, barms: 'open', arms: t > K.button + .14 ? [[[-98, 180], [-146, 226], [-72, 170]], [[98, 180], [146, 226], [72, 170]]] : 'hang'})))
      + (drop ? '' : plate(bx, lerp(-200, by, fall) - (fall >= 1 ? bounce : 0), tall ? 1.45 : 1.24, fall >= 1 ? Math.exp(-(t - K.button - .12) * 9) : 0, 0)) + (t >= K.cursor ? cursor(cx, cy, tall ? 1.35 : 1.2, -8) : ''); }
  const done = t >= K.click + .06 ? 1 : 0, press = Math.exp(-Math.max(0, t - K.click) * 9) * (t >= K.click ? 1 : 0);
  if (t < K.approve) {
    const land = spring(t, K.suit, 2.6, 9), s = tall ? 1.62 : 1.16, x = w / 2, y = tall ? h * .33 : h * .285, look = t < 35.75;
    const px = x + 0, py = y + 262 * s, orb = (t - K.suit) * 2.6, away: [number, number] = [x + Math.cos(orb) * (tall ? 400 : 540), py - (tall ? 190 : 150) + Math.sin(orb) * (tall ? 200 : 170)], k = out3(t, 35.55, .38), cx = lerp(away[0], px + 90 * s, k), cy = lerp(away[1], py + 10 * s, k) + 0;
    const g = Math.atan2(cy - y, cx - x), e = done ? X({...EXPR.panic, pup: 5, look: [0, 0], mouth: 'wobble'}) : X({...EXPR.fake, eye: 1.08, look: look ? [13 * Math.cos(g), 9 * Math.sin(g)] : [6, 14], sweat: 2, mouth: 'smirk'});
    const wave = done ? [0, .1].map((q) => { const r = cl((t - K.click - q) / .4); return r > 0 && r < 1 ? `<ellipse cx="${cx}" cy="${cy}" rx="${60 + r * 420}" ry="${40 + r * 280}" fill="none" stroke="${CREAM}" stroke-width="${18 * (1 - r)}"/>` : ''; }).join('') : '';
    return sky(cx, cy) + glow(x, y + 90) + sticker(at(x, y + (1 - land) * 70, s, `<g transform="translate(0 440) scale(${1 + (1 - land) * .2} ${1 - (1 - land) * .2}) translate(0 -440)">${suited(t, blinks(e, t, 35.4), done ? X({...EXPR.panic, sweat: 0, pup: 8}) : X({...EXPR.certain, look: [-8, 2]}), press, done, done ? 'open' : 'tie')}</g>`)) + wave + cursor(cx, cy, (tall ? 1.35 : 1.2) * (1 - .18 * press), -8); }
  const inn = spring(t, K.approve + .02, 2, 9), v = loud('denise', t), dx = tall ? w * .33 : w * .33; // Denise has seen the whole thing
  return sky(dx, h * .4) + glow(dx, h * .45) + `<g filter="url(#sticker)">${at(tall ? w * .745 : w * .75, tall ? h * .5 : h * .42, tall ? .8 : 1.1, suited(t, blinks(X({...EXPR.fake, look: [-15, 0], sweat: 2}), t, K.approve + .1), X({...EXPR.selling, look: [-12, 0]}), 0, 1, 'open'))}</g>`
    + sticker(at(dx, h * (tall ? .42 : .47) + (1 - inn) * h * .4, tall ? 1.7 : 1.7, extra('denise', {expr: talk('denise', t, blinks(X({...EXPR.stare, lid: .4, look: [t < K.approve + .22 ? 13 : 0, 2]}), t, K.approve + .2)), head: [noise(t, 8) * 3, v * 5, 4]} as never), `rotate(${(1 - inn) * -8})`)); }

/* ---- the brand frame */
export function brand(t: number, w: number, h: number) {
  resetIds(); const tall = h > w, u = t - K.brand, z = lerp(1.7, 1, spring(t, K.brand - .1, 1.9, 9)), bump = Math.exp(-Math.max(0, t - K.late - .08) * 7) * (t > K.late + .08 ? 1 : 0), stare = (dx: number, l = .3) => X({...EXPR.stare, lid: l, look: [dx, 1]});
  const mx = tall ? w * .4 : w * .63, my = tall ? h * .53 : h * .42, ms = tall ? 1.1 : 1.14, late = spring(t, K.late - .14, 2, 8), gx = tall ? w * .858 : w * .908, run = t < K.late ? Math.abs(Math.sin((t - K.late) * 28)) * 26 : 0, shove = 12 * out3(t, K.late + .04, .2);
  const cold = (who: string, x: number, y: number, k: number, dx: number, tilt: number) => at(x, y, k, extra(who, {expr: blinks(stare(dx), t, K.brand + 1.2 + hash(x)), head: [0, 0, tilt]} as never));
  const crowd = tall ? cold('grandma', w * .3, h * .485, .8, 13, 5) + cold('teen', w * .76, h * .48, .84, -13, -5) + cold('denise', w * .125, h * .53, .95, 14, 4) : cold('teen', w * .93, h * .44, .9, -14, -6) + cold('denise', w * .825, h * .45, 1, -14, -4);
  const tap = [40.98, 41.23].reduce((n, a) => n + (t >= a ? Math.exp(-(t - a) * 14) : 0), 0), e = t < K.late ? X({...EXPR.fake, eye: 1.1, look: [0, 0], sweat: 1}) : t < 40.2 ? X({...EXPR.lying, look: [17, -2], sweat: 1}) : X({...EXPR.fake, eye: 1.1, look: [0, 0], sweat: 1});
  const fl = tall ? .775 : .84, conf = u < 2 ? Array.from({length: 54}, (_, i) => { const r = (n: number) => Math.abs(hash(i * 9.7 + n * 3.1)), side = i % 2 ? 1 : -1, x = w / 2 + side * w * .56 - side * (.1 + .75 * r(1)) * w * (1 - Math.exp(-u * 2.8)), y = h * .95 - (.45 + .6 * r(2)) * h * (1 - Math.exp(-u * 3)) + h * .42 * u * u; return `<rect x="-20" y="-12" width="40" height="24" rx="4" fill="${['#cf3a2f', '#2f8f88', '#f3c355', '#c85f86', '#5b7fb5'][i % 5]}" stroke="${INK}" stroke-width="5" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(r(3) * 360 + u * 420 * (r(4) - .5)).toFixed(0)}) scale(1 ${Math.cos(u * 9 + i).toFixed(2)})"/>`; }).join('') : '';
  const g = blinks(talk('gus', t, X({...(t < 40.1 ? EXPR.fake : EXPR.winning), look: [t < 40.1 ? -8 : 0, 0], sweat: t < 40.4 ? 2 : 0})), t, 40.3), puff = t > K.late && t < 41.4 ? 5 * Math.sin((t - K.late) * 15) : 0;
  const gus = t > K.late - .5 ? sticker(at(lerp(w * 1.3, gx, late), (tall ? h * .52 : h * .43) - run + puff * .5, tall ? .92 : 1.02, extra('bigguy', {expr: g, head: [0, loud('gus', t) * 6 + puff, -5 + 6 * bump], arms: [[[-98, 172], [-168, 214], [-150, 300]], t < K.late + .1 ? [[98, 172], [180, 200], [210, 110]] : [[98, 172], [168, 230], [104, 296]]]} as never), `rotate(${(-7 * (1 - late)).toFixed(2)})`)) : '';
  const tx = tall ? w / 2 + 20 : w * .258, ty = tall ? h * .165 : h * .37, S = tall ? 1.3 : 1.08, line = ["It’s fine.", "It’s fine.", "It’s fine."].filter((_, i) => t >= 38.0 + i * .25).length;
  const title = at(tx, ty, S * z, word(-126, 0, 164, 'MILO', '#ffc53d', 3) + word(192, -66, 56, 'AND', CREAM, 2) + word(180, -2, 56, 'HIS', CREAM, 3) + word(-14, 162, 176, 'BRAIN', CREAM, 6)) + [0, 1, 2].map((i) => (i < line ? `<text x="${tx + (i - 1) * (tall ? 256 : 222) - 18}" y="${ty + (tall ? 312 : 272)}" text-anchor="middle" font-family="Archivo Black" font-size="${tall ? 47 : 41}" fill="#b9c8f7">It’s fine.</text>` : '')).join('');
  return defsFor(w, h) + `<rect width="${w}" height="${h}" fill="${NIGHT}"/><rect width="${w}" height="${h * .32}" fill="${DEEP}"/><rect y="${h * .32}" width="${w}" height="12" fill="#2c3a68"/>` + (tall ? '' : `<svg width="${w}" height="${h * .3}" overflow="hidden">${eyes(w, h, t, (n) => (n < 11 ? 1 : 0), toward(mx, my))}</svg>`)
    + `<ellipse cx="${mx}" cy="${my + 60}" rx="${tall ? 560 : 560}" ry="${tall ? 600 : 520}" fill="url(#spot)"/><rect y="${h * fl}" width="${w}" height="${h * (1 - fl)}" fill="#222e58"/><rect y="${h * fl}" width="${w}" height="16" fill="#3a4a80"/><ellipse cx="${mx}" cy="${h * fl + 26}" rx="${tall ? 420 : 380}" ry="20" fill="#ffd98a" opacity=".8"/>`
    + `<g filter="url(#cold)">${crowd}</g>` + conf + sticker(at(mx - shove * .8, my, ms * lerp(.8, 1, spring(t, K.brand, 2.2, 9)), suited(t, blinks(e, t, 38.4, 40.6), X({...EXPR.selling, look: t > K.late && t < 40.2 ? [12, 0] : [0, 0]}), Math.min(1, tap), 0, 'open'), `rotate(${(-6 * bump).toFixed(2)})`)) + gus + title; }
export {C, blend};
