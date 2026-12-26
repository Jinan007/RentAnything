// Milo and Brain, drawn as SVG. Origin = centre of the head, y down.
// Every pose and expression comes from these functions, so the design never drifts.
export const C = {
  ink: '#2b1a2a', skin: '#e8b08a', skinD: '#cf8a6c', bag: '#b9707a',
  hair: '#4a2c33', hairL: '#6b434a', hoodie: '#e5a62c', hoodieD: '#bd7d1f', hoodieL: '#f3c355',
  jeans: '#4d6584', jeansD: '#384b68', shoe: '#f4ead6', shoeD: '#cdbda6',
  suit: '#2c3b6e', suitD: '#1e2950', shirt: '#fbf3e0', tie: '#cf3a2f', white: '#fffaf0', mouth: '#6e1f2e', tongue: '#e0705f',
};
let uid = 0;
/** Draw with other colours (used for the supporting cast). */
export function withColours(over, fn) { const keep = {...C}; Object.assign(C, over); try { return fn(); } finally { Object.assign(C, keep); } }
export const resetIds = () => { uid = 0; }; // same pose in = same SVG out
const p = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, w = 6, col = C.ink) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const tf = (t, s) => `<g transform="${t}">${s}</g>`;

/** Filled shape: ink heavier at lower left, one cel shadow, light from the upper right. */
function shape(d, base, dark, {w = 8, sx = 20, sy = -16, inside = ''} = {}) {
  const id = `c${uid++}`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>`
    + p(d, C.ink, `stroke="${C.ink}" stroke-width="${w}" stroke-linejoin="round" transform="translate(-3 4)"`)
    + `<g clip-path="url(#${id})">${p(d, dark)}${p(d, base, `transform="translate(${sx} ${sy})"`)}${inside}</g>`
    + line(d, w);
}
/** Tapered brush mark, thick at the start (brows). */
const brow = (x, y, len, ang, dir) => tf(`translate(${x} ${y}) rotate(${-ang * dir}) scale(${dir} 1)`,
  p(`M${-len / 2},-7 C${-len / 4},-15 ${len / 4},-13 ${len / 2},-1 C${len / 4},0 ${-len / 4},4 ${-len / 2},9 Z`, C.ink));

/* ---------- expressions ----------
 lid: 0 open .. 1 shut | eye: size | look: pupil offset | pup: pupil radius | brow: [y, inner angle, asymmetry] | tuft: degrees */
export const EXPR = {
  // Milo
  tired:   {lid: .46, eye: 1, look: [0, 4], pup: 13, brow: [0, -8, 0], mouth: 'flat', tuft: 0},
  fake:    {lid: .2, eye: 1, look: [0, 0], pup: 11, brow: [-10, -16, 0], mouth: 'fake', tuft: 25, sweat: 1},
  panic:   {lid: 0, eye: 1.22, look: [0, 0], pup: 6, brow: [-22, -22, 0], mouth: 'wobble', tuft: -14, sweat: 2},
  lying:   {lid: .25, eye: 1, look: [17, -4], pup: 12, brow: [-8, -4, 12], mouth: 'side', tuft: 12, sweat: 1},
  dying:   {lid: .62, eye: 1, look: [0, 10], pup: 12, brow: [4, -20, 0], mouth: 'sad', tuft: 78},
  winning: {lid: .1, eye: 1.08, look: [0, -3], pup: 17, brow: [-14, -4, 0], mouth: 'open', tuft: -10, shine: 1},
  confused:{lid: .08, eye: 1.08, look: [9, -13], pup: 11, brow: [-6, -16, 20], mouth: 'o', tuft: 34},
  proud:   {lid: .34, eye: 1, look: [0, -2], pup: 14, brow: [-12, 4, 0], mouth: 'smirk', tuft: -8},
  tempted: {lid: 0, eye: 1.12, look: [17, 10], pup: 18, brow: [-14, -18, 0], mouth: 'wobble', tuft: -6, shine: 1, sweat: 1},
  sweet:   {lid: .06, eye: 1.08, look: [-10, 2], pup: 17, brow: [-16, -20, 0], mouth: 'smirk', tuft: 0, shine: 1},
  stare:   {lid: .3, eye: .95, look: [0, 0], pup: 12, brow: [0, 0, 0], mouth: 'flat', tuft: 0},
  // Brain
  certain: {lid: .16, eye: 1, look: [0, 0], pup: 14, brow: [-4, 10, 8], mouth: 'smirk'},
  selling: {lid: 0, eye: 1.08, look: [0, 0], pup: 15, brow: [-16, -4, 0], mouth: 'grin', shine: 1},
  scheming:{lid: .42, eye: 1, look: [14, 0], pup: 13, brow: [2, 20, 0], mouth: 'smirk'},
  whisper: {lid: .3, eye: 1, look: [18, 2], pup: 13, brow: [0, 10, 10], mouth: 'o'},
  offended:{lid: .22, eye: 1.05, look: [-10, -6], pup: 11, brow: [-12, 16, 12], mouth: 'sad'},
  victory: {lid: 1, eye: 1, look: [0, 0], pup: 14, brow: [-14, -6, 0], mouth: 'open'},
};

const mix = (a, b, k) => a + (b - a) * k;
/** Blend two expressions; the mouth switches halfway. */
export function blend(a, b, k) {
  const A = typeof a === 'string' ? EXPR[a] : a, B = typeof b === 'string' ? EXPR[b] : b;
  if (k <= 0) return A; if (k >= 1) return B;
  const m = (n, d = 0) => mix(A[n] ?? d, B[n] ?? d, k);
  return {...(k > .5 ? B : A), lid: Math.min(m('lid'), .97), eye: m('eye'), pup: m('pup'), tuft: m('tuft'), look: [0, 1].map((i) => mix(A.look[i], B.look[i], k)), brow: [0, 1, 2].map((i) => mix(A.brow[i], B.brow[i], k))};
}
function eye(x, y, e, bags) {
  const id = `e${uid++}`, rx = 35 * e.eye, ry = 41 * e.eye, [lx, ly] = e.look;
  if (e.blink) return line(`M${x - 30},${y + 12} Q${x},${y + 24} ${x + 30},${y + 12}`, 9);
  if (e.lid >= 1) return line(`M${x - 32},${y + 10} Q${x},${y - 30} ${x + 32},${y + 10}`, 9);
  const top = y - ry, cut = top + 2 * ry * e.lid;
  return `<clipPath id="${id}"><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/></clipPath>`
    + (bags ? line(`M${x - 27},${y + ry + 7} Q${x},${y + ry + 23} ${x + 27},${y + ry + 7}`, 6, C.bag) : '')
    + `<g clip-path="url(#${id})"><rect x="${x - 60}" y="${y - 70}" width="120" height="140" fill="${C.white}"/>`
    + `<circle cx="${x + lx}" cy="${y + ly}" r="${e.pup}" fill="${C.ink}"/>`
    + `<circle cx="${x + lx + e.pup * .35}" cy="${y + ly - e.pup * .4}" r="${e.pup * (e.shine ? .42 : .28)}" fill="${C.white}"/>`
    + (e.lid > 0 ? `<rect x="${x - 60}" y="${top - 10}" width="120" height="${cut - top + 10}" fill="${C.skinD}"/>` : '') + '</g>'
    + `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="none" stroke="${C.ink}" stroke-width="6"/>`
    + (e.lid > 0 ? (() => { const h = rx * Math.sqrt(Math.max(0, 1 - ((cut - y) / ry) ** 2)); return line(`M${x - h},${cut} L${x + h},${cut}`, 8); })() : '');
}
function mouth(k, x, y) {
  const m = {
    flat: line('M-20,2 Q2,-3 24,3', 7),
    fake: p('M-46,-13 Q0,2 46,-13 Q40,24 0,25 Q-40,24 -46,-13Z', C.white, `stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"`) + line('M-42,4 Q0,14 42,4 M-22,-7 V21 M0,-4 V24 M22,-7 V21', 3.5),
    wobble: line('M-34,6 q8,-14 17,0 t17,0 t17,0 t17,0', 7),
    side: line('M-4,4 Q18,8 36,-6', 7),
    sad: line('M-24,9 Q0,-11 24,9', 7),
    open: p('M-38,-14 Q0,-6 38,-14 Q36,32 0,34 Q-36,32 -38,-14Z', C.mouth, `stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"`) + p('M-20,22 Q0,8 20,22 Q10,31 0,31 Q-10,31 -20,22Z', C.tongue),
    smirk: line('M-24,6 Q8,12 32,-10 M27,-17 Q35,-12 37,-4', 7),
    grin: p('M-54,-18 Q0,-4 54,-18 Q48,32 0,34 Q-48,32 -54,-18Z', C.white, `stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"`) + line('M-49,4 Q0,16 49,4', 4),
    talkA: p('M-28,-12 Q0,-20 28,-12 Q30,24 0,27 Q-30,24 -28,-12Z', C.mouth, `stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"`) + p('M-16,18 Q0,6 16,18 Q8,24 0,24 Q-8,24 -16,18Z', C.tongue),
    talkE: p('M-26,-6 Q0,-12 26,-6 Q22,13 0,14 Q-22,13 -26,-6Z', C.mouth, `stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"`),
    o: `<ellipse cx="12" cy="4" rx="11" ry="13" fill="${C.mouth}" stroke="${C.ink}" stroke-width="6"/>`,
  };
  return tf(`translate(${x} ${y})`, m[k]);
}
const sweat = (x, y, s = 1) => tf(`translate(${x} ${y}) scale(${s})`, p('M0,-20 C5,-6 13,2 13,11 A13,13 0 0 1 -13,11 C-13,2 -5,-6 0,-20Z', '#a9dbe6', `stroke="${C.ink}" stroke-width="5"`));
const tuft = (x, y, deg) => tf(`translate(${x} ${y}) rotate(${deg}) scale(1 ${deg > 50 ? .85 : 1})`,
  shape('M-26,14 C-34,-22 -22,-56 10,-84 C4,-58 8,-48 16,-36 C28,-54 46,-62 68,-62 C48,-44 38,-18 32,14Z', C.hair, '#351d27', {w: 7, sx: 8, sy: -5}));

const HEAD = 'M-150,-5 C-151,-95 -86,-145 0,-145 C86,-145 150,-95 150,-5 C154,78 96,136 5,138 C-92,139 -153,84 -150,-5Z';
const MOP = 'M-150,34 C-190,-78 -122,-178 -12,-178 C104,-180 186,-92 152,30 Q150,-8 136,-46 Q130,-32 116,-26 Q116,-62 92,-86 Q78,-62 46,-54 Q52,-80 30,-100 Q2,-68 -44,-56 Q-32,-78 -48,-96 Q-76,-56 -118,-32 Q-108,-54 -114,-64 Q-142,-20 -150,34Z';
const SLICK = 'M-152,20 C-182,-90 -112,-172 -4,-174 C110,-176 180,-92 152,20 Q146,-34 118,-58 C70,-74 -10,-72 -64,-104 Q-84,-70 -124,-52 Q-146,-24 -152,20Z';

/** Shaved: the hair is only drawn outside the stripes, and the stripes get an edge. */
const ROAD = 33, ACROSS = [-134, -86]; // half as wide as the road, and the crossroad from top to bottom
function shaved(cut, d, svg) {
  if (!cut) return svg;
  const a = `k${uid++}`, b = `k${uid++}`, [y0, y1] = cut > 1 ? ACROSS : [-80, -80], box = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`;
  return `<clipPath id="${a}">${[-1, 1].map((q) => { const x = q < 0 ? -300 : ROAD; return box(x, -400, 300 - ROAD, 400 + y0) + box(x, y1, 300 - ROAD, 500); }).join('')}</clipPath><g clip-path="url(#${a})">${svg}</g>`
    + `<clipPath id="${b}"><path d="${d}"/></clipPath><g clip-path="url(#${b})">${line([-1, 1].map((q) => `M${q * ROAD},-300 V${y0} M${q * ROAD},${y1} V60` + (cut > 1 ? ` M${q * ROAD},${y0} H${q * 200} M${q * ROAD},${y1} H${q * 200}` : '')).join(' '), 7)}</g>`;
}
export function headFront(who, exprName) {
  const e = typeof exprName === 'string' ? EXPR[exprName] : exprName, milo = who === 'milo', [by, ba, asym] = e.brow, ey = 26;
  let s = '';
  for (const k of [-1, 1]) s += tf(`translate(${k * 150} 24) scale(${k} 1)`, shape('M-14,-28 C14,-40 34,-20 28,6 C24,28 4,36 -14,26Z', C.skin, C.skinD, {w: 7, sx: 5, sy: -4}) + line('M4,-12 Q18,-6 8,12', 4));
  if (milo && !e.cut) s += tuft(6, -166, e.tuft);
  s += shape(HEAD, C.skin, C.skinD, {sx: 17, sy: -15});
  s += eye(-54, ey, {...e, ...e.left}, milo) + eye(54, ey, {...e, ...e.right}, milo); // left / right: one eye on its own
  s += line('M-3,58 Q13,66 2,76', 6);
  s += mouth(e.mouth, 0, 100);
  s += milo ? shaved(e.cut, MOP, shape(MOP, C.hair, '#351d27', {sx: 12, sy: -9, inside: line('M20,-158 Q74,-152 104,-116 M62,-128 Q92,-112 108,-86', 7, C.hairL)}))
            : shape(SLICK, C.hair, '#351d27', {sx: 12, sy: -9, inside: line('M-52,-104 C10,-142 84,-128 126,-78 M-24,-126 C30,-156 84,-146 116,-112', 7, C.hairL)});
  s += brow(-56, -30 + by, 62, ba, -1) + brow(56, -30 + by - asym, 62, ba, 1);
  if (e.drool) s += p(`M20,106 C32,${112 + 26 * e.drool} 26,${118 + 52 * e.drool} 36,${118 + 52 * e.drool} C48,${118 + 50 * e.drool} 44,${108 + 20 * e.drool} 40,102Z`, '#a9dbe6', `stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"`);
  if (e.sweat) s += sweat(118, 4, .9);
  if (e.sweat > 1) s += sweat(-124, 34, .75) + sweat(134, 58, .6);
  return s;
}

/** Thick limb through points. */
function limb(pts, w, base, dark) {
  const d = pts.length === 3 ? `M${pts[0]} Q${pts[1]} ${pts[2]}` : `M${pts.join(' L')}`;
  return tf('translate(-2 3)', line(d, w + 9)) + line(d, w + 8) + line(d, w, dark) + tf('translate(4 -3)', line(d, w - 9, base));
}
function sleeve(pts) { // hoodie arm: too long, only fingertips show
  const [ex, ey] = pts[2], [cx, cy] = pts[1], a = Math.atan2(ey - cy, ex - cx) * 180 / Math.PI;
  let tips = '';
  for (const [y, r] of [[-15, 9], [0, 10], [15, 9]]) tips += `<circle cx="29" cy="${y}" r="${r}" fill="${C.skin}" stroke="${C.ink}" stroke-width="6"/>`;
  return tf(`translate(${ex} ${ey}) rotate(${a})`, pts[3] ? limb([[14, 0], [46, 0], [pts[3], -2]], pts[4] ?? 18, C.skin, C.skinD) + tips : tips) + limb(pts.slice(0, 3), 52, C.hoodie, C.hoodieD)
    + tf(`translate(${ex} ${ey}) rotate(${a})`, shape('M-4,-31 Q24,-35 27,-27 Q32,0 27,27 Q24,35 -4,31 Q3,0 -4,-31Z', C.hoodie, C.hoodieD, {w: 7, sx: 6, sy: -5}) + line('M8,-22 Q12,0 8,22', 4, C.hoodieD));
}
function shoe(x, y, dir, lace) {
  return tf(`translate(${x} ${y}) scale(${dir} 1)`, shape('M-26,-22 L20,-22 Q28,-8 52,-2 Q62,4 60,20 L-28,20 Q-33,0 -26,-22Z', C.shoe, C.shoeD, {w: 7, sx: 5, sy: -6, inside: `<rect x="-40" y="11" width="110" height="12" fill="${C.tie}"/>`})
    + line('M10,-14 L24,-20 M20,-8 L32,-14', 5) + (lace ? line('M28,-12 q18,-14 20,4 M28,-12 q30,6 26,28', 4) : ''));
}
const sock = (x, y, dir) => tf(`translate(${x} ${y}) scale(${dir} 1)`, shape('M-24,-34 L20,-34 Q20,-10 50,-4 Q64,4 58,22 L-22,24 Q-32,0 -24,-34Z', '#fffaf0', '#d9cfc4', {w: 7, sx: 5, sy: -5, inside: line('M-30,-22 H26 M-30,-8 H26', 7, '#d8604c')}) + `<circle cx="48" cy="8" r="7" fill="${C.skin}" stroke="${C.ink}" stroke-width="4"/>`);
const TORSO = 'M-84,112 C-128,142 -134,250 -126,322 C-64,342 64,342 126,322 C134,250 128,142 84,112Z';
const ARMS = {
  hang: [[[-98, 172], [-150, 232], [-136, 300]], [[98, 172], [150, 232], [136, 300]]],
  shrug: [[[-98, 172], [-190, 250], [-206, 178]], [[98, 172], [172, 268], [232, 238]]],
};
/** Brain from the waist up: the hood hides the rest. */
const inHood = (s) => `<clipPath id="h${uid}"><rect x="-400" y="-400" width="800" height="710"/></clipPath><g clip-path="url(#h${uid++})">${s}</g>`;
const risen = (b, k) => { const id = `h${uid++}`; return `<clipPath id="${id}"><rect x="100" y="-400" width="300" height="520"/></clipPath><g clip-path="url(#${id})">${tf(`translate(214 ${6 + (1 - k) * 190}) scale(.36)`, b)}</g>`; };
/** Milo, front. arms: 'hang' | 'shrug' | [left, right] point lists. front = drawn over the body (e.g. a prop). */
export function miloFront({expr = 'tired', arms = 'hang', brain = null, rise = 1, head = [0, 0, -3], front = '', over = '', under = '', on = '', back = '', crouch = 0, step = [0, 0], socks = false, tuck = false} = {}) { // tuck = both arms are under what he is wrapped in, back = behind everything, crouch = units down, step = how far each foot is lifted
  const [l, r] = typeof arms === 'string' ? ARMS[arms] : arms, low = (q) => (crouch ? tf(`translate(0 ${crouch})`, q) : q);
  let s = shape('M-138,150 C-186,60 -140,20 -96,40 L96,40 C148,14 196,62 138,150Z', C.hoodieD, '#8f5b1c', {sx: 10, sy: -8}); // hood, behind the head
  if (brain) s += risen(brain, rise) + shape('M108,150 C112,96 160,84 208,90 C262,88 288,104 270,142 C250,196 160,206 108,176Z', C.hoodie, C.hoodieD, {sx: 12, sy: -10});
  const feetOn = socks ? sock(-58, 428 - step[0], -1) + sock(58, 428 - step[1], 1) : shoe(-60, 432 - step[0], -1, false) + shoe(60, 432 - step[1], 1, true);
  const feet = [-1, 1].map((q, i) => [[q * 52, 320 + crouch], [q * (54 + crouch * .9), 370 + crouch * .5 - step[i] * .4], [q * 54, 408 - step[i]]]);
  s = back + low(s) + limb(feet[0], 56, C.jeans, C.jeansD) + limb(feet[1], 56, C.jeans, C.jeansD) + (crouch ? '' : feetOn);
  const legs = s; s = '';
  s += shape(TORSO, C.hoodie, C.hoodieD, {inside:
      p('M-140,298 C-60,318 60,318 140,298 L140,350 L-140,350Z', C.hoodieD) + line('M-90,314 V332 M-54,320 V336 M-18,322 V338 M18,322 V338 M54,320 V336 M90,314 V332', 4, '#96611b')
      + line('M-66,232 L66,232 L88,296 M-66,232 L-88,296', 6)});
  s += shape('M-112,132 C-104,104 -60,96 0,140 C60,96 104,104 112,132 C104,176 44,196 0,200 C-44,196 -104,176 -112,132Z', C.hoodie, C.hoodieD, {sx: 10, sy: -9});
  s += line('M-30,176 Q-36,206 -30,226', 7, C.shoe) + line('M32,174 Q38,226 30,254', 7, C.shoe);
  if (crouch) s += tf(`translate(0 ${-crouch})`, limb([feet[0][1], feet[0][2]], 56, C.jeans, C.jeansD) + limb([feet[1][1], feet[1][2]], 56, C.jeans, C.jeansD) + feetOn); // knees and shoes in front of him
  s += under + (over ? '' : sleeve(l)) + (tuck ? '' : sleeve(r)) + front; // under = behind the hands (a steering wheel)
  return legs + low(s + tf(`translate(${head[0]} ${head[1]}) rotate(${head[2]} 0 120)`, headFront('milo', expr) + on) + (over ? over + (tuck ? '' : sleeve(l)) : '')); // over = hugged against his cheek
}

const hand = (x, y, deg = 0, point = false) => tf(`translate(${x} ${y}) rotate(${deg})`, (point ? limb([[0, 0], [22, 0], [48, -2]], 16, C.skin, C.skinD) : '')
  + `<circle r="25" fill="${C.skin}" stroke="${C.ink}" stroke-width="7"/>` + line('M4,-12 Q14,-6 10,4 M4,4 Q14,8 6,16', 4));
const BARMS = {
  tie: [[[-70, 168], [-138, 230], [-20, 196], -10], [[70, 168], [140, 232], [116, 296], 90]],
  point: [[[-70, 168], [-138, 236], [-92, 280], 40], [[70, 168], [128, 214], [176, 146], -62, true]],
  open: [[[-70, 168], [-140, 220], [-196, 168], 200], [[70, 168], [140, 220], [196, 168], -20]],
};
/** Brain: Milo's head, awake and combed, on a small navy suit. */
export function brainFront({expr = 'certain', arms = 'tie', head = 0, gloves = '', on = '', coat = '', over = ''} = {}) { // gloves = a colour, on = worn on his face, coat = over the suit, over = in front of his hands
  const [l, r] = typeof arms === 'string' ? BARMS[arms] : arms;
  let s = limb([[-34, 310], [-36, 360], [-36, 400]], 42, C.suit, C.suitD) + limb([[34, 310], [36, 360], [36, 400]], 42, C.suit, C.suitD);
  for (const k of [-1, 1]) s += tf(`translate(${k * 42} 418) scale(${k} 1)`, shape('M-24,-16 L12,-16 Q44,-8 48,14 L-26,14Z', '#5a2f2a', '#3d1d1e', {w: 7, sx: 6, sy: -5}));
  s += shape('M-72,118 C-98,136 -92,250 -86,318 Q0,330 86,318 C92,250 98,136 72,118Z', C.suit, C.suitD, {inside:
      p('M-38,110 L0,256 L38,110Z', C.shirt, `stroke="${C.ink}" stroke-width="6"`) + line('M0,256 V330', 6) + `<circle cx="16" cy="276" r="5" fill="${C.ink}"/>`
      + p('M-78,112 L-40,112 L0,256 L-46,206 L-32,188 L-62,176Z M78,112 L40,112 L0,256 L46,206 L32,188 L62,176Z', '#3a4c89', `stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"`)});
  s += p('M-15,142 L15,142 L9,162 L20,222 L0,246 L-20,222 L-9,162Z', C.tie, `stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"`);
  const H = (q) => limb(q.slice(0, 3), 38, C.suit, C.suitD) + withColours(gloves ? {skin: gloves, skinD: gloves} : {}, () => hand(...q[2], q[3], q[4]));
  s += coat + H(r) + H(l);
  return s + tf(`rotate(${head} 0 120)`, headFront('brain', expr) + on) + over;
}

/** Milo from the side, facing right. The hood hangs at the back: that's where Brain lives. */
export function miloSide({expr = 'tired', brain = null} = {}) {
  const e = EXPR[expr], [by, ba] = e.brow;
  let s = '';
  if (brain) s += tf('translate(-212 18) scale(.36)', inHood(brain));
  s += limb([[-8, 320], [-4, 366], [-14, 408]], 56, C.jeansD, C.jeansD) + shoe(-10, 432, 1, false);
  s += limb([[8, 320], [16, 366], [10, 408]], 56, C.jeans, C.jeansD) + shoe(14, 432, 1, true);
  s += shape('M-70,120 C-118,170 -104,270 -78,326 C-30,342 50,342 88,324 C104,260 92,150 52,116Z', C.hoodie, C.hoodieD, {inside:
      p('M-120,300 C-40,318 40,318 120,298 L120,350 L-120,350Z', C.hoodieD) + line('M-50,316 V334 M-14,320 V338 M22,320 V338 M58,316 V334', 4, '#96611b') + line('M84,236 L36,240 L22,300', 6)});
  s += shape('M-40,116 C-100,86 -176,96 -238,108 C-262,150 -212,222 -128,226 C-66,226 -10,196 58,150 C52,122 0,112 -40,116Z', C.hoodie, C.hoodieD, {sx: 12, sy: -12, inside: line('M-226,136 C-190,150 -120,150 -72,132', 6)});
  s += line('M50,158 Q62,196 54,226', 7, C.shoe);
  s += sleeve([[-6, 184], [-22, 250], [22, 306]]);
  let h = tuft(-10, -166, e.tuft);
  h += shape('M-150,-10 C-150,-98 -84,-146 6,-145 C92,-144 142,-92 144,-22 C146,-4 146,8 150,20 C176,30 178,54 152,58 C150,104 96,138 26,138 C-86,138 -152,84 -150,-10Z', C.skin, C.skinD, {sx: 17, sy: -15});
  h += eye(86, 24, e, true) + mouth(e.mouth, 100, 98).replace('<g ', '<g data-m="1" ');
  h += shape('M-104,96 C-196,40 -186,-176 -8,-178 C96,-180 160,-112 142,-34 Q134,-62 122,-72 Q118,-56 98,-50 Q100,-76 78,-94 Q58,-62 20,-46 Q30,-68 14,-84 Q4,-30 -18,4 Q-26,-14 -40,-20 Q-44,40 -58,74 Q-68,62 -74,60 Q-84,86 -104,96Z', C.hair, '#351d27', {sx: 12, sy: -9, inside: line('M0,-160 Q62,-154 96,-116', 7, C.hairL)});
  h += tf('translate(-24 30)', shape('M-16,-26 C10,-38 30,-20 24,6 C18,28 0,34 -16,24Z', C.skin, C.skinD, {w: 7, sx: 5, sy: -4}) + line('M0,-12 Q14,-6 4,10', 4));
  h += brow(88, -32 + by, 58, ba, 1);
  return s + tf('translate(14 6) rotate(5)', h); // slouch
}

/* ---------- supporting cast: same construction, different silhouettes ---------- */
const dots = (list, fill) => list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.ink}" stroke="${C.ink}" stroke-width="12"/>`).join('') + list.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('');
const CAST = {
  denise: {pal: {skin: '#f0c3a4', skinD: '#d8997f', bag: '#c98a86', hair: '#b4432f', hairL: '#d56b50'}, dark: '#7f2a24', top: '#2f8f88', topD: '#1f6b69', glasses: 'cat',
    back: () => shape('M-120,-40 C-160,-150 -120,-300 0,-305 C120,-300 160,-150 120,-40Z', C.hair, '#7f2a24', {inside: line('M-84,-190 Q0,-236 84,-190 M-100,-140 Q0,-190 100,-140 M-54,-246 Q0,-270 54,-246', 7, C.hairL)}),
    front: 'M-152,24 C-178,-90 -110,-168 0,-170 C110,-168 178,-90 152,24 Q138,-40 104,-66 Q30,-40 -40,-96 Q-60,-54 -122,-48 Q-144,-20 -152,24Z',
    body: () => `<rect x="-78" y="186" width="66" height="34" rx="6" fill="#fffaf0" stroke="${C.ink}" stroke-width="5"/><text x="-45" y="209" font-family="Arial" font-weight="900" font-size="17" text-anchor="middle" fill="${C.ink}">DENISE</text>` + line('M0,150 V330', 6)},
  grandma: {pal: {skin: '#f3cdb2', skinD: '#d9a48c', bag: '#c99a94', hair: '#efeae2', hairL: '#ffffff'}, dark: '#c4bcc0', top: '#8d6bb0', topD: '#6a4c8c', glasses: 'round',
    back: () => shape('M-52,-160 C-64,-250 64,-250 52,-160Z', C.hair, '#c4bcc0'), front: SLICK, body: () => line('M0,150 V330', 6) + [180, 220, 260].map((y) => `<circle cx="14" cy="${y}" r="7" fill="#fffaf0" stroke="${C.ink}" stroke-width="4"/>`).join('')},
  bigguy: {pal: {skin: '#b9785a', skinD: '#955a45', bag: '#8a4c48', hair: '#2f2026', hairL: '#4c3840'}, dark: '#1e1319', top: '#d8604c', topD: '#aa4038', wide: 1.18, beard: 1, front: null},
  teen: {pal: {skin: '#dca37c', skinD: '#bb7c60', bag: '#ab6c68', hair: '#5b7fb5', hairL: '#8fb0dc'}, dark: '#3f5d8c', top: '#e9e0d2', topD: '#c2b6aa', phones: 1,
    front: 'M-156,-22 C-182,-120 -110,-186 0,-186 C110,-186 182,-120 156,-22 Q0,-70 -156,-22Z'},
  bob: {pal: {skin: '#f2bd9c', skinD: '#d9967a', bag: '#c98a86', hair: '#f0cf7e', hairL: '#fbe6ae'}, dark: '#c79c4a', top: '#5aa9d6', topD: '#3d82ac', wide: 1.2, cheeks: 1,
    back: () => dots([[-138, -40, 40], [138, -40, 40], [-150, 14, 34], [150, 14, 34]], C.hair), front: 'M-152,2 C-172,-100 -110,-170 0,-170 C110,-170 172,-100 152,2 Q140,-28 112,-34 Q104,-66 70,-52 Q48,-84 14,-58 Q-14,-84 -42,-56 Q-76,-72 -92,-38 Q-136,-34 -152,2Z',
    body: () => [-104, -52, 0, 52, 104].map((x) => line(`M${x},120 V330`, 9, '#8cc7e8')).join('') + `<rect x="-140" y="300" width="280" height="40" fill="#6d4a3c"/>`},
  office: {pal: {skin: '#8f5a44', skinD: '#6f4234', bag: '#6d3a3a', hair: '#2b1c24', hairL: '#48323c'}, dark: '#1a1016', top: '#c85f86', topD: '#99405f',
    back: () => dots([[-130, -60, 62], [130, -60, 62], [-150, 20, 50], [150, 20, 50], [-80, -140, 62], [80, -140, 62], [0, -165, 62]], C.hair),
    front: 'M-150,-2 C-168,-100 -100,-168 0,-168 C100,-168 168,-100 150,-2 Q120,-70 60,-88 Q0,-66 -60,-88 Q-120,-70 -150,-2Z'},
};
export function extra(who, {expr = 'stare', head = [0, 0, 0], arms = 'hang', under = '', on = '', over = '', step = [0, 0]} = {}) { // on = worn on the head, over = in front of everything
  const k = CAST[who], e = typeof expr === 'string' ? EXPR[expr] : expr, [by, ba, asym] = e.brow;
  return withColours(k.pal, () => {
    const [l, r] = typeof arms === 'string' ? ARMS[arms] : arms, w = k.wide ?? 1;
    let b = limb([[-46, 320], [-48, 370 - step[0] * .4], [-48, 410 - step[0]]], 54, C.jeans, C.jeansD) + limb([[46, 320], [48, 370 - step[1] * .4], [48, 410 - step[1]]], 54, C.jeans, C.jeansD) + shoe(-54, 432 - step[0], -1) + shoe(54, 432 - step[1], 1);
    b += shape(TORSO, k.top, k.topD, {inside: k.body ? k.body() : ''}) + under;
    for (const a of [l, r]) b += limb(a, 46, k.top, k.topD) + hand(a[2][0], a[2][1], 90);
    let h = k.back ? shaved(e.cut, 'M-52,-160 C-64,-250 64,-250 52,-160Z', k.back()) : '';
    for (const q of [-1, 1]) h += tf(`translate(${q * 150} 24) scale(${q} 1)`, shape('M-14,-28 C14,-40 34,-20 28,6 C24,28 4,36 -14,26Z', C.skin, C.skinD, {w: 7, sx: 5, sy: -4}));
    h += shape(HEAD, C.skin, C.skinD, {sx: 17, sy: -15});
    if (k.cheeks) h += [-1, 1].map((q) => `<ellipse cx="${q * 100}" cy="82" rx="26" ry="17" fill="#ec8f7c"/>`).join('');
    if (k.beard) h += shape('M-150,10 Q-128,60 -84,62 Q0,46 84,62 Q128,60 152,10 C156,100 90,166 4,166 C-90,166 -156,100 -150,10Z', C.hair, k.dark, {sx: 12, sy: -9});
    h += eye(-54, 22, e, false) + eye(54, 22, e, false) + line('M-3,56 Q15,66 2,76', 6);
    h += k.beard ? withColours({ink: '#f3e2d2'}, () => mouth(e.mouth, 0, 102)) : mouth(e.mouth, 0, 102);
    if (k.front) h += shaved(e.cut, k.front, shape(k.front, C.hair, k.dark, {sx: 12, sy: -9}));
    h += brow(-56, -36 + by, 58, ba, -1) + brow(56, -36 + by - asym, 58, ba, 1);
    if (k.glasses === 'cat') h += line('M-104,-6 Q-58,-26 -14,2 Q-12,66 -56,70 Q-98,66 -104,-6Z M104,-6 Q58,-26 14,2 Q12,66 56,70 Q98,66 104,-6Z M-14,8 Q0,0 14,8 M-104,-6 L-124,-18 M104,-6 L124,-18', 9, '#7a2f5c');
    if (k.glasses === 'round') h += line('M-102,24 a47,47 0 1 0 94,0 a47,47 0 1 0 -94,0 M8,24 a47,47 0 1 0 94,0 a47,47 0 1 0 -94,0 M-8,20 Q0,12 8,20', 8, '#6b5240');
    if (k.phones) h += line('M-158,10 C-180,-240 180,-240 158,10', 20) + line('M-158,10 C-180,-240 180,-240 158,10', 9, '#cf3a2f') + [-1, 1].map((q) => tf(`translate(${q * 160} 28) scale(${q} 1)`, shape('M-18,-38 Q34,-38 34,0 Q34,38 -18,38Z', '#cf3a2f', '#962a28', {w: 7}))).join('');
    return tf(`scale(${w} 1)`, b) + tf(`translate(${head[0]} ${head[1]}) rotate(${head[2]} 0 120)`, h + on) + over;
  });
}

/* ---------- things Milo holds ---------- */
export const libraryCard = (x, y, rot) => tf(`translate(${x} ${y}) rotate(${rot})`, shape('M-82,-52 L82,-52 L82,52 L-82,52Z', '#2f8f88', '#1f6b69', {w: 7, sx: 5, sy: -5})
  + `<text y="-18" font-family="Inter, Arial" font-weight="900" font-size="25" text-anchor="middle" fill="#fffaf0">LIBRARY</text>` + p('M-34,0 Q-16,-8 0,2 Q16,-8 34,0 L34,34 Q16,26 0,36 Q-16,26 -34,34Z', '#fffaf0', `stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"`) + line('M0,2 V34', 4));
export const candle = (x, y) => tf(`translate(${x} ${y})`, shape('M-66,-68 L66,-68 L66,66 Q0,80 -66,66Z', '#f4b6c4', '#d98ea3', {w: 8, sx: 14, sy: -6})
  + p('M-58,-34 H58 V34 H-58Z', '#fffaf0', `stroke="${C.ink}" stroke-width="5"`) + `<g font-family="Inter, Arial" font-weight="900" font-size="18" text-anchor="middle" fill="${C.ink}"><text y="-5">FINANCIAL</text><text y="17">STABILITY</text></g>`);

/* ---------- Brain the lawyer ---------- */
/** Added after brainFront(), in Brain's own space. */
export const briefcase = (x, y, rot = 0) => tf(`translate(${x} ${y}) rotate(${rot})`, line('M-24,-44 V-64 H24 V-44', 18) + line('M-24,-44 V-64 H24 V-44', 7, '#8a5a3c') + shape('M-78,-46 L78,-46 L78,50 L-78,50Z', '#a86a44', '#7a4830', {w: 9, sx: 8, sy: -7}) + line('M-76,-6 H76', 6) + `<rect x="-13" y="-16" width="26" height="22" rx="4" fill="#f4ead6" stroke="${C.ink}" stroke-width="6"/>`);
export const penDraw = (x, y, rot = 0, s = 1) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, p('M-9,0 L0,24 L9,0Z', '#f4ead6', `stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"`) + shape('M-11,-96 L11,-96 L11,0 L-11,0Z', C.tie, '#962a28', {w: 7, sx: 5, sy: -4}) + line('M12,-88 V-52', 6));
/** Brain's arm across Milo's face, in Milo's space. k = how far it has reached. */
export const hush = (k, x = 14, y = 104) => { const ex = mix(176, x + 22, k), ey = mix(90, y + 26, k); return limb([[190, 74], [mix(186, 128, k), 142], [ex, ey]], 17, C.suit, C.suitD) + tf(`translate(${ex} ${ey}) rotate(${mix(-60, -112, k)}) scale(.62)`, limb([[0, 0], [24, 0], [54, -2]], 16, C.skin, C.skinD) + `<circle r="25" fill="${C.skin}" stroke="${C.ink}" stroke-width="9"/>`); };
export const signingArm = () => penDraw(-6, 54, 24, .9) + sleeve([[250, 400], [150, 250], [26, 96]]);
export const judgeWig = (x, y) => tf(`translate(${x} ${y})`, [-1, 1].map((q) => dots([[q * 92, 24, 24], [q * 100, 62, 22], [q * 96, 98, 18]], '#fffaf0')).join('') + shape('M-96,34 C-112,-50 112,-50 96,34 Q0,2 -96,34Z', '#fffaf0', '#cfc6cc', {w: 7, sx: 8, sy: -6}) + line('M-60,-2 q14,-14 28,0 t28,0 t28,0 t28,0', 5, '#b9aeb6'));

/* ---------- driving a bed ---------- */
export const GLOVE = '#8a5a3c';
export const sunglasses = (dy = 0) => tf(`translate(0 ${dy})`, line('M-150,10 L-96,8 M150,10 L96,8 M-14,14 Q0,4 14,14', 12) + [-1, 1].map((q) => tf(`translate(${q * 56} 28) scale(${q} 1)`, shape('M-46,-34 L48,-38 Q58,-10 44,22 Q24,42 -10,38 Q-44,30 -46,-34Z', '#3b3150', '#241b33', {w: 8, sx: 8, sy: -8}))).join('') + line('M-86,8 L-64,40 M26,8 L48,40', 7, '#8f87b0'));
const egg = (press, s = 1) => tf(`scale(${s})`, p('M-54,-6 C-60,-46 -18,-44 0,-52 C28,-60 60,-34 52,-4 C66,26 30,50 2,44 C-26,58 -62,30 -54,-6Z', C.white, `stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"`)) + `<circle r="${24 + press * 6}" cy="${press * 3}" fill="#ffb02e" stroke="${C.ink}" stroke-width="6"/><circle cx="-8" cy="-9" r="6" fill="#fff0b8"/>`;
/** A dinner plate for a steering wheel. The egg is the horn. */
export const plateWheel = (x, y, rot = 0, press = 0) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${1 + press * .05} ${1 - press * .06})`, `<circle r="112" cx="-3" cy="4" fill="${C.ink}"/><circle r="110" fill="#f4ead6" stroke="${C.ink}" stroke-width="8"/><circle r="94" fill="none" stroke="#5b7fb5" stroke-width="10" stroke-dasharray="26 12"/><circle r="76" fill="#fffaf0" stroke="#cdbda6" stroke-width="5"/>` + egg(press));
export const panWheel = (x, y, rot = 0) => tf(`translate(${x} ${y}) rotate(${rot})`, line('M70,70 L176,150', 40) + line('M70,70 L176,150', 26, '#8a5a3c') + `<circle r="108" cx="-3" cy="4" fill="${C.ink}"/><circle r="106" fill="#4a4458" stroke="${C.ink}" stroke-width="8"/><circle r="84" fill="#332d42" stroke="#6b6488" stroke-width="5"/>` + egg(0, .95));
/** A necktie worn as a seat belt. */
export const tieBelt = () => { const d = 'M-104,128 L-62,112 L112,296 L82,330Z'; return shape(d, C.tie, '#962a28', {w: 7, sx: 5, sy: -5, inside: line('M-84,154 L-40,132 M-40,200 L4,178 M4,246 L48,224 M48,292 L92,270', 9, '#f4ead6')}); };
/** Brain's gloved hand, reaching across to the horn. In Milo's space. */
export const reachHorn = (k, x, y) => { const ex = mix(190, x, k), ey = mix(150, y, k); return limb([[204, 128], [mix(196, 120, k), mix(170, 150, k)], [ex, ey]], 17, C.suit, C.suitD) + `<circle cx="${ex}" cy="${ey}" r="15" fill="${GLOVE}" stroke="${C.ink}" stroke-width="6"/>`; };

/* ---------- the accidental waiter ---------- */
/** Goes in `under`. dy = how far it still has to fall. */
export const apron = (dy = 0, sq = 0) => tf(`translate(0 ${dy}) translate(0 170) scale(${1 + sq * .1} ${1 - sq * .1}) translate(0 -170)`, line('M-52,166 Q-60,130 -40,112 M52,166 Q60,130 40,112', 9, '#fffaf0') + shape('M-58,160 L58,160 L64,214 Q108,222 116,238 L112,346 Q0,362 -112,346 L-116,238 Q-108,222 -64,214Z', '#fffaf0', '#d9cfc4', {w: 7, sx: 7, sy: -6})
  + `<g font-family="Inter, Arial" font-weight="900" text-anchor="middle" fill="${C.tie}"><text y="203" font-size="33">I ONLY</text><text y="252" font-size="44">CAME</text><text y="298" font-size="44">TO EAT</text></g>`);
/** One plate from the side; its middle is at x, y. */
const dish = (x, y, r = 88, rot = 0) => tf(`translate(${x} ${y}) rotate(${rot})`, `<ellipse cx="-2" cy="7" rx="${r + 3}" ry="${r * .2 + 4}" fill="${C.ink}"/>` + p(`M${-r},0 Q${-r * .5},${r * .3} 0,${r * .3} Q${r * .5},${r * .3} ${r},0Z`, '#cdbda6', `stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"`) + `<ellipse rx="${r}" ry="${r * .17}" fill="#fffaf0" stroke="${C.ink}" stroke-width="6"/><ellipse rx="${r * .74}" ry="${r * .1}" fill="none" stroke="#5b7fb5" stroke-width="4"/>`);
const FOOD = {
  burger: () => p('M-44,-8 H44 V6 Q0,16 -44,6Z', '#c98b4f', `stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"`) + line('M-46,-12 q12,12 23,0 t23,0 t23,0 t23,0', 9, '#5f9a4e') + p('M-46,-18 H46 V-8 H-46Z', '#7a4630', `stroke="${C.ink}" stroke-width="5"`) + p('M-46,-20 C-46,-62 46,-62 46,-20Z', '#dc9a52', `stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"`) + line('M-18,-40 l6,-3 M4,-44 l6,2 M22,-34 l6,2', 5, '#fff0c8'),
  pasta: () => p('M-56,4 C-52,-34 -24,-40 0,-44 C26,-40 54,-32 56,4 Q0,18 -56,4Z', '#f3cc6c', `stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"`) + line('M-42,-4 q18,-24 40,-10 M-10,2 q20,-26 46,-10 M-26,-20 q22,-14 44,-4', 4, '#c98f35') + p('M-26,-30 C-20,-52 24,-54 28,-28 Q14,-16 0,-22 Q-16,-14 -26,-30Z', '#cf3a2f', `stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"`) + `<circle cx="2" cy="-48" r="15" fill="#7a4630" stroke="${C.ink}" stroke-width="5"/>`,
  cake: () => p('M-40,4 L-34,-44 L38,-52 L42,4Z', '#f4b6c4', `stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"`) + line('M-36,-22 L40,-26', 7, '#fffaf0') + `<circle cx="4" cy="-60" r="12" fill="${C.tie}" stroke="${C.ink}" stroke-width="5"/>`,
};
/** A stack of n plates growing up from x, y, leaning with `lean`. The top one carries food. */
export const plates = (x, y, n, lean = 0, food = '', r = 84) => { let s = ''; for (let i = 0; i < n; i++) s += dish(x + lean * i * i * .5 + (i % 2 ? 5 : -4), y - i * 21, r - i * 2, lean * i * .5); const k = n - 1; return s + (food ? tf(`translate(${x + lean * k * k * .5} ${y - k * 21 - 6}) rotate(${lean * k * .5})`, FOOD[food]()) : ''); };
/** In Brain's space, over his collar. */
export const napkin = () => shape('M-62,118 Q0,152 62,118 L48,196 L0,252 L-48,196Z', '#fffaf0', '#d9cfc4', {w: 8, sx: 8, sy: -6}) + line('M-24,160 L-10,214 M24,160 L10,214', 5, '#cdbda6');
export const camera = (x, y, flash = 0) => tf(`translate(${x} ${y})`, line('M0,52 V96', 22) + (flash ? `<circle cx="56" cy="-78" r="${70 + 70 * flash}" fill="#fffbe0" opacity="${.9 * flash}"/>` : '') + line('M52,-50 V-66', 16) + shape('M26,-112 L86,-112 L78,-66 L34,-66Z', '#d8d4e6', '#a9a3c4', {w: 8, sx: 5, sy: -4}) + shape('M-78,-46 L78,-46 L78,56 L-78,56Z', '#4a4458', '#332d42', {w: 9, sx: 8, sy: -7}) + `<circle cx="-8" cy="6" r="40" fill="#8f87b0" stroke="${C.ink}" stroke-width="8"/><circle cx="-8" cy="6" r="23" fill="${C.ink}"/><circle cx="-16" cy="-3" r="7" fill="#fffaf0"/>`);
/** Spaghetti on its way up. y = where the strands end; wob makes them whip. */
export const noodles = (y, wob = 0) => { const q = [-13, -2, 10].map((x, i) => `M${x},${108 + i * 2} C${x - 14 + wob * 14},${mix(108, y, .35)} ${x + 14 - wob * 18},${mix(108, y, .7)} ${x + (i - 1) * 9 + wob * 10},${y - i * 9}`).join(' '); return line(q, 15) + line(q, 8, '#f3cc6c'); };
export const fork = (x, y, rot = 0) => tf(`translate(${x} ${y}) rotate(${rot})`, line('M0,60 V-34 M-13,-74 V-46 Q-13,-34 0,-34 Q13,-34 13,-46 V-74 M0,-34 V-74', 14) + line('M0,60 V-34 M-13,-74 V-46 Q-13,-34 0,-34 Q13,-34 13,-46 V-74 M0,-34 V-74', 6, '#d8d4e6'));
/** Gus never got dressed: stripes for `under`, a sleep mask for `on`. */
export const pyjamas = () => [-72, -36, 0, 36, 72].map((x) => line(`M${x},${150 + Math.abs(x) * .06} Q${x * 1.16},240 ${x * 1.08},318`, 8, '#f6c9b4')).join('') + line('M-44,122 L0,176 L44,122', 9, '#fffaf0') + [206, 248, 290].map((y) => `<circle cx="0" cy="${y}" r="8" fill="#fffaf0" stroke="${C.ink}" stroke-width="4"/>`).join('');
export const sleepMask = () => line('M-146,-46 Q-120,-78 -92,-84 M146,-46 Q120,-78 92,-84', 15) + line('M-146,-46 Q-120,-78 -92,-84 M146,-46 Q120,-78 92,-84', 6, '#8f87b0') + shape('M-98,-104 Q0,-132 98,-104 Q106,-58 58,-50 Q22,-48 0,-70 Q-22,-48 -58,-50 Q-106,-58 -98,-104Z', '#5a6d9a', '#42527a', {w: 8, sx: 7, sy: -6}) + line('M-70,-80 Q-46,-64 -24,-80 M24,-80 Q46,-64 70,-80', 7, '#fffaf0');
export const tear = (x, y, s = 1) => tf(`translate(${x} ${y}) scale(${s})`, p('M0,-20 C5,-6 13,2 13,11 A13,13 0 0 1 -13,11 C-13,2 -5,-6 0,-20Z', '#a9dbe6', `stroke="${C.ink}" stroke-width="5"`));
/** Somebody we can't see also wants something. */
export const raisedArm = (sleeveCol, dark, skin) => limb([[0, 420], [6, 260], [0, 120]], 50, sleeveCol, dark) + withColours({skin, skinD: skin}, () => tf('translate(0 88) rotate(-90)', [[-17, 34], [-6, 42], [6, 42], [17, 34]].map(([y, x]) => line(`M8,${y} L${x},${y * 1.25}`, 19) + line(`M8,${y} L${x},${y * 1.25}`, 9, skin)).join('')) + hand(0, 90, -90));

/* ---------- the office ---------- */
/** Brain in mourning (on = his hat, under his chin a black tie). k = how far he has lifted it off. */
export const funeralHat = (k = 0) => tf(`translate(${k * 120} ${-k * 60}) rotate(${k * 30} 0 -110)`, shape('M-84,-112 L-76,-250 Q0,-268 76,-250 L84,-112Z', '#3a3346', '#241f2e', {w: 9, sx: 10, sy: -7}) + p('M-83,-134 L83,-134 L85,-108 L-85,-108Z', '#8f87b0') + shape('M-148,-112 Q0,-84 148,-112 Q158,-88 128,-84 Q0,-58 -128,-84 Q-158,-88 -148,-112Z', '#3a3346', '#241f2e', {w: 9, sx: 6, sy: -5}));
export const partyHat = (rot = 14, sq = 0) => tf(`translate(-34 -146) rotate(${-rot}) scale(${1 + sq * .15} ${1 - sq * .2})`, shape('M-62,8 L0,-142 L62,8 Q0,28 -62,8Z', '#4fa6b8', '#33798a', {w: 9, sx: 8, sy: -5, inside: line('M-52,-18 Q0,4 44,-34 M-34,-62 Q0,-48 26,-78', 13, '#ffd23f')}) + `<circle cx="0" cy="-146" r="22" fill="#f28aa5" stroke="${C.ink}" stroke-width="8"/>`);
export const headset = () => line('M-154,10 C-172,-222 172,-222 154,10', 20) + line('M-154,10 C-172,-222 172,-222 154,10', 9, '#5b5468') + tf('translate(-158 28)', shape('M18,-34 Q-32,-34 -32,0 Q-32,34 18,34Z', '#5b5468', '#3d374a', {w: 7})) + tf('translate(158 28)', shape('M-18,-34 Q32,-34 32,0 Q32,34 -18,34Z', '#5b5468', '#3d374a', {w: 7})) + line('M-164,58 Q-150,132 -66,130', 15) + line('M-164,58 Q-150,132 -66,130', 6, '#8f87b0') + `<circle cx="-60" cy="130" r="13" fill="${C.ink}"/>`;
/** His whole career, in one box. (x, y) = middle of the front. */
export const movingBox = (x, y, wob = 0, s = 1) => tf(`translate(${x} ${y}) rotate(${wob}) scale(${s})`,
  line('M-62,-60 V-138', 14) + line('M-62,-60 V-138', 5, '#5f9a4e') + dots([[-86, -140, 24], [-42, -150, 26], [-64, -176, 24]], '#5f9a4e') // the plant
  + shape('M4,-150 L74,-138 L58,-44 L-12,-56Z', '#fffaf0', '#cdbda6', {w: 8, sx: 5, sy: -5, inside: p('M16,-134 L62,-126 L52,-68 L6,-76Z', '#9fd6dc')}) // a framed photo of nobody
  + shape('M-124,-62 L124,-62 L112,66 L-112,66Z', '#d9a865', '#b07e44', {w: 9, sx: 10, sy: -8}) + shape('M-124,-62 L-150,-22 L-104,-18 L-92,-62Z M124,-62 L150,-22 L104,-18 L92,-62Z', '#e6bd80', '#b07e44', {w: 8, sx: 4, sy: -4}) + `<text y="24" font-family="Archivo Black, Arial Black, Arial" font-weight="900" font-size="46" text-anchor="middle" fill="${C.ink}">MY LIFE</text>`);
/** The office chipped in. (x, y) = bottom middle. */
export const sorryCake = (x, y, rot = 0, s = 1) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, `<ellipse cx="0" cy="4" rx="218" ry="26" fill="${C.ink}"/><ellipse cx="0" cy="-3" rx="210" ry="20" fill="#dfeaf2"/>`
  + shape('M-180,-190 L180,-190 L180,-10 Q0,22 -180,-10Z', '#fff3e6', '#e6cdb8', {w: 9, sx: 12, sy: -8}) + shape('M-188,-198 Q0,-232 188,-198 L188,-166 Q166,-134 142,-164 Q118,-130 92,-160 Q66,-128 40,-158 Q14,-128 -12,-158 Q-40,-126 -66,-158 Q-94,-128 -118,-162 Q-146,-132 -188,-166Z', '#f28aa5', '#d2647f', {w: 9, sx: 8, sy: -6})
  + [['SORRY FOR', -97, 48], ['WHATEVER', -54, 50], ['IT WAS', -10, 50]].map(([q, v, z]) => `<text y="${v}" font-family="Archivo Black, Arial Black, Arial" font-weight="900" font-size="${z}" text-anchor="middle" fill="#cf3a2f">${q}</text>`).join('')
  + [-120, 0, 120].map((q) => line(`M${q},-214 V-262`, 15) + line(`M${q},-214 V-262`, 7, '#4fa6b8') + p(`M${q},-300 Q${q + 16},-276 ${q},-266 Q${q - 16},-276 ${q},-300Z`, '#ffd23f', `stroke="${C.ink}" stroke-width="5"`)).join(''));
/** The chair he will miss. */
export const chairBack = (x, y, rot = 0) => tf(`translate(${x} ${y}) rotate(${rot})`, line('M0,120 V230', 34) + line('M0,120 V230', 20, '#8f87b0') + shape('M-92,-104 Q0,-130 92,-104 L84,124 Q0,144 -84,124Z', '#4f86c6', '#38639a', {w: 9, sx: 11, sy: -8, inside: line('M-44,-64 Q0,-76 44,-64 M-42,-24 Q0,-36 42,-24', 7, '#38639a')}));

/* ---------- the investigation ---------- */
export const TAN = {suit: '#c49a62', suitD: '#94703f'}; // draw Brain inside withColours(TAN, ...) so the sleeves match the coat
/** Goes in `coat`: a detective's coat, buttoned all the way, collar up. */
export const detectiveCoat = () => shape('M-74,114 C-102,136 -98,250 -96,330 Q0,344 96,330 C98,250 102,136 74,114Z', '#c49a62', '#94703f', {inside: line('M4,190 V340', 6) + p('M-110,252 H110 V282 H-110Z', '#8a5a3c', `stroke="${C.ink}" stroke-width="6"`) + [-34, 40].map((x) => [214, 312].map((y) => `<circle cx="${x}" cy="${y}" r="7" fill="${C.ink}"/>`).join('')).join('')})
  + `<rect x="-20" y="246" width="44" height="42" rx="6" fill="none" stroke="${C.ink}" stroke-width="16"/><rect x="-20" y="246" width="44" height="42" rx="6" fill="none" stroke="#ffd23f" stroke-width="7"/>`
  + p('M-34,118 L4,196 L38,118Z', C.shirt, `stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"`) + p('M-9,136 L15,136 L10,172 L3,186 L-4,172Z', C.tie, `stroke="${C.ink}" stroke-width="5" stroke-linejoin="round"`)
  + p('M-104,96 L-34,122 L4,204 L-52,212 L-40,184 L-86,166Z M104,96 L38,122 L4,204 L58,212 L44,184 L86,166Z', '#d9b47c', `stroke="${C.ink}" stroke-width="7" stroke-linejoin="round"`);
export const detectiveHat = () => shape('M-128,-86 C-130,-214 130,-214 128,-86 Q0,-124 -128,-86Z', '#c49a62', '#94703f', {w: 9, sx: 11, sy: -8, inside: line('M-70,-210 V-60 M-10,-220 V-60 M52,-214 V-60 M-140,-140 H140', 6, '#a37c49')})
  + shape('M-132,-92 Q-196,-78 -186,-50 Q-90,-92 0,-94 Q90,-92 186,-50 Q196,-78 132,-92 Q0,-136 -132,-92Z', '#b58a52', '#8a6636', {w: 9, sx: 5, sy: -5}) + line('M-22,-190 Q0,-212 22,-190', 16, '#8a5a3c');
/** (x, y) = the middle of the lens. */
export const magnifier = (x, y, rot = 0, s = 1) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, line('M0,76 V158', 30) + line('M0,84 V156', 17, '#8a5a3c') + `<circle r="66" fill="#dff4fa" fill-opacity=".28" stroke="${C.ink}" stroke-width="24"/><circle r="66" fill="none" stroke="#ffd23f" stroke-width="11"/>` + line('M-40,-22 Q-30,-42 -10,-48', 8, '#fffaf0'));
export const marker = (x, y, rot = 0) => tf(`translate(${x} ${y}) rotate(${rot})`, shape('M-15,-70 L15,-70 L15,36 L-15,36Z', C.tie, '#962a28', {w: 7, sx: 5, sy: -4}) + p('M-9,-70 L-5,-96 L5,-96 L9,-70Z', '#7a1f1c', `stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"`));
const yarn = (d, w = 9) => line(d, w + 8) + line(d, w, '#e23b2e');
export const courierCap = () => shape('M-134,-70 C-140,-218 140,-218 134,-70 Q0,-112 -134,-70Z', '#4d6584', '#384b68', {w: 9, sx: 10, sy: -7}) + shape('M-138,-74 Q0,-122 138,-74 Q150,-42 112,-46 Q0,-82 -112,-46 Q-150,-42 -138,-74Z', '#384b68', '#26344a', {w: 9, sx: 5, sy: -4}) + `<circle cx="0" cy="-138" r="27" fill="#ffd23f" stroke="${C.ink}" stroke-width="7"/>` + line('M-12,-146 q12,-12 22,0 q-6,14 -20,10 q-6,12 14,10', 6, '#cf3a2f');
/** Denise's delivery, held in front of her. (x, y) = middle of the front. */
export const stringBox = (x, y, rot = 0) => tf(`translate(${x} ${y}) rotate(${rot})`, [[-76, -84, 44], [66, -86, 46], [-6, -104, 50]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#e23b2e" stroke="${C.ink}" stroke-width="8"/>` + line(`M${a - r * .7},${b - r * .3} Q${a},${b - r * .9} ${a + r * .8},${b} M${a - r * .8},${b + r * .2} Q${a},${b - r * .4} ${a + r * .7},${b + r * .4} M${a - r * .2},${b - r * .9} Q${a + r * .4},${b} ${a},${b + r * .8}`, 5, '#a02219')).join('')
  + yarn('M96,-70 C150,-60 120,10 158,20 C186,30 160,70 176,92') + shape('M-138,-74 L138,-74 L126,84 L-126,84Z', '#d9a865', '#b07e44', {w: 9, sx: 10, sy: -8}) + p('M-104,-46 H104 V50 H-104Z', '#fffaf0', `stroke="${C.ink}" stroke-width="6"`) + `<text y="24" font-family="Archivo Black, Arial Black, Arial" font-weight="900" font-size="50" text-anchor="middle" fill="${C.tie}">STRING</text>`
  + [-1, 1].map((q) => `<circle cx="${q * 134}" cy="26" r="25" fill="${C.skin}" stroke="${C.ink}" stroke-width="7"/>`).join(''));
/** He helped. `front` goes round his body, `on` round his head. */
export const tangleBody = () => yarn('M-150,168 C-80,214 60,150 152,206') + yarn('M-146,250 C-60,206 70,300 150,244') + yarn('M-138,204 C-40,290 40,190 146,292') + yarn('M-30,226 C-60,280 20,320 40,262 C52,220 -14,214 -10,262');
export const tangleHead = () => yarn('M-160,-62 C-70,-128 70,-40 158,-88') + yarn('M-152,-24 C-120,-70 -40,-86 0,-94 C60,-104 120,-60 154,-8') + yarn('M60,-176 C100,-196 130,-150 96,-134 C64,-124 48,-168 84,-190');

/* ---------- the plant ---------- */
const LEAF = ['#5f9e6e', '#7fb58a', '#4c8a63'];
export const leaf = (x, y, rot = 0, s = 1, n = 0) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, shape('M0,8 C-46,-24 -40,-92 0,-136 C40,-92 46,-24 0,8Z', LEAF[n % 3], ['#437a54', '#5c9168', '#356a4a'][n % 3], {w: 7, sx: 9, sy: -6, inside: line('M0,4 V-104 M0,-34 L-20,-56 M0,-34 L20,-56 M0,-64 L-14,-82 M0,-64 L14,-82', 4, '#3c6f4c')}));
/** Big leaves behind his head. wob = degrees of rustle. */
export const bush = (wob = 0, open = 1) => [-100, 100, -76, 76, -52, 52, -28, 28, 0].map((a, i) => { const q = a * open + wob * (i % 2 ? 1 : -1), z = q * Math.PI / 180; return leaf(Math.sin(z) * 128, 10 - Math.cos(z) * 128, q, 1.08 - (i % 3) * .08, i); }).join('');
/** A leafy twig to hold; x, y = the hand. */
export const twig = (x, y, rot = 0) => tf(`translate(${x} ${y}) rotate(${rot})`, line('M0,60 V-96', 14) + line('M0,60 V-96', 6, '#8a5a3c') + leaf(-4, -8, -58, .62, 1) + leaf(4, -30, 56, .62, 0) + leaf(-2, -56, -34, .6, 2) + leaf(0, -84, 14, .66, 1));
/** The pot he stands in. text = true hangs up the sign. */
export const pot = (sign = 0, dy = 0) => tf(`translate(0 ${dy})`, shape('M-138,270 L138,270 L106,414 Q0,424 -106,414Z', '#c9754f', '#a35638', {w: 9, sx: 12, sy: -6}) + shape('M-156,226 L156,226 L150,280 L-150,280Z', '#d98a62', '#b3654a', {w: 9, sx: 10, sy: -8})
  + (sign ? tf(`translate(0 306) rotate(${-3 + (1 - sign) * 24}) scale(${sign})`, line('M-80,-44 L0,-84 L80,-44', 5) + p('M-112,-46 H112 V74 H-112Z', '#fffaf0', `stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"`) + ['JUST', 'A PLANT'].map((q, i) => `<text y="${2 + i * 50}" font-family="Archivo Black, Arial Black, Arial" font-weight="900" font-size="${i ? 45 : 48}" text-anchor="middle" fill="${C.tie}">${q}</text>`).join('')) : ''));
/** One shoe on its own; x, y = the sole. */
export const looseShoe = (x, y, rot = 0, dir = 1) => tf(`translate(${x} ${y}) rotate(${rot})`, shoe(-12, 0, dir, true));
export const bird = (x, y, flap = 0, look = 1) => tf(`translate(${x} ${y}) scale(${look} 1)`, line('M-8,30 V46 M10,30 V46', 6) + shape('M-46,-6 C-50,-44 4,-60 30,-36 C52,-16 44,30 2,34 C-26,36 -44,20 -72,24 C-66,8 -52,8 -46,-6Z', '#5fa3bf', '#437f9a', {w: 7, sx: 7, sy: -6})
  + p('M42,-22 L70,-12 L42,-4Z', '#f2a04a', `stroke="${C.ink}" stroke-width="6" stroke-linejoin="round"`) + `<circle cx="20" cy="-22" r="6" fill="${C.ink}"/>` + tf(`translate(-14 0) rotate(${-flap * 80})`, shape('M-14,-10 C10,-16 20,8 -6,20 C-26,18 -34,8 -40,10 C-34,-4 -26,-8 -14,-10Z', '#7dbdd6', '#437f9a', {w: 6, sx: 4, sy: -4})));
/** Denise cleans the street. */
export const vest = () => shape('M-84,114 C-122,142 -128,240 -122,304 L-20,308 L-30,140 L30,140 L20,308 L122,304 C128,240 122,142 84,114 L40,118 L0,160 L-40,118Z', '#e8743b', '#b9532a', {w: 7, sx: 8, sy: -7, inside: line('M-130,262 L-16,268 M16,268 L130,262', 20, '#fffaf0')});
export const broom = (x, y, rot = 0) => tf(`translate(${x} ${y}) rotate(${rot})`, line('M0,-236 V0', 22) + line('M0,-236 V0', 11, '#b98556') + shape('M-52,-6 L52,-6 L74,74 Q0,92 -74,74Z', '#d9c08a', '#ad9058', {w: 8, sx: 8, sy: -6, inside: line('M-34,10 L-46,76 M-12,10 L-16,80 M12,10 L16,80 M34,10 L46,76', 5, '#8f7443')}) + shape('M-56,-22 L56,-22 L58,6 L-58,6Z', '#4d6584', '#384b68', {w: 7, sx: 5, sy: -4}));

/* ---------- the man whose name is everywhere ---------- */
const BLACK = 'font-family="Archivo Black, Arial Black, Arial" font-weight="900" text-anchor="middle"';
const word = (t, x, y, size, col = C.ink) => `<text x="${x}" y="${y}" ${BLACK} font-size="${size}" fill="${col}">${t}</text>`;
/** Only somebody's arms, to lay over another person (a hug). */
export const armsOf = (who, [l, r]) => { const k = CAST[who]; return withColours(k.pal, () => tf(`scale(${k.wide ?? 1} 1)`, [l, r].map((a) => limb(a, 46, k.top, k.topD) + hand(a[2][0], a[2][1], 90)).join(''))); };
export const bobCap = () => shape('M-138,-62 C-150,-222 150,-222 138,-62 Q0,-104 -138,-62Z', '#f07f6a', '#bf5648', {w: 9, sx: 10, sy: -7}) + shape('M-84,-82 C-92,-196 92,-196 84,-82 Q0,-104 -84,-82Z', '#fffaf0', '#d9cfc4', {w: 7, sx: 6, sy: -4}) + word('BOB', 0, -108, 62, C.tie)
  + shape('M-144,-66 Q0,-116 144,-66 Q160,-32 118,-36 Q0,-74 -118,-36 Q-160,-32 -144,-66Z', '#bf5648', '#8f3d34', {w: 9, sx: 5, sy: -4});
/** On his chest, inside the body's own width. */
export const bobBadge = (x = -28, y = 192) => tf(`translate(${x} ${y}) rotate(-4)`, shape('M-62,-46 L62,-46 L62,46 L-62,46Z', '#fffaf0', '#e6dccb', {w: 7, sx: 3, sy: -3, inside: p('M-70,-52 H70 V-20 H-70Z', C.tie)}) + word('HELLO I&apos;M', 0, -26, 18, '#fffaf0') + word('BOB', 0, 33, 54));
export const bobBuckle = () => `<rect x="-40" y="292" width="80" height="42" rx="9" fill="#d8d4e6" stroke="${C.ink}" stroke-width="7"/>` + word('BOB', 0, 324, 30);
/** Written by hand, by somebody who did not care. */
export const steveSticker = (x = -28, y = 192, rot = 5, s = 1) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, shape('M-80,-54 L80,-58 L82,54 L-78,58Z', '#fffaf0', '#e6dccb', {w: 7, sx: 4, sy: -4}) + word('BIG', 0, -8, 40, '#2f8f88') + word('STEVE', 0, 38, 41, '#2f8f88'));
/** A paper cup. (x, y) = its middle. show 0..1 = how much of the name is written. */
export const cup = (x, y, name = [], {rot = 0, s = 1, show = 1} = {}) => { const id = `q${uid++}`; return tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, shape('M-52,-62 L52,-62 L40,70 L-40,70Z', '#fffaf0', '#d9cfc4', {w: 8, sx: 6, sy: -4, inside: p('M-60,-34 H60 V44 H-60Z', '#f4d9b8')}) + shape('M-58,-80 L58,-80 L60,-60 L-60,-60Z', '#6d4a3c', '#4a3029', {w: 7, sx: 4, sy: -3})
  + `<clipPath id="${id}"><rect x="-56" y="-40" width="${112 * show}" height="90"/></clipPath><g clip-path="url(#${id})">` + (name.length > 1 ? word(name[0], 0, 0, 33) + word(name[1], 0, 29, 23) : name.length ? word(name[0], 0, 17, 33) : '') + '</g>'); };
export const mug = (x, y, name = 'BOB', rot = 0, s = 1) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, line('M-48,-26 C-96,-34 -96,36 -46,30', 24) + line('M-48,-26 C-96,-34 -96,36 -46,30', 11, C.tie) + shape('M-54,-56 L54,-56 L50,54 Q0,64 -50,54Z', C.tie, '#962a28', {w: 8, sx: 7, sy: -5}) + word(name, 0, 18, 46, '#fffaf0'));
/** What a hug leaves behind. Goes in `on`. */
export const cheekPrint = (k = 1) => tf('translate(98 88) rotate(9)', `<g opacity="${k}"><rect x="-40" y="-20" width="80" height="42" rx="7" fill="#d9705f" fill-opacity=".34" stroke="#b5463c" stroke-width="4"/>` + word('BOB', 0, 14, 34, '#a8362f') + '</g>');
/** Clipped to the rim of the hood, in Milo's space. card = the name going in, k 0..1 = how deep, run = the paper that comes out. */
export const shredder = (name, k = 0, run = 0, shake = 0, s = 1) => { const id = `v${uid++}`, y = mix(-66, 6, k), n = 7;
  return tf(`translate(${214 + shake} 152) scale(${s})`, `<clipPath id="${id}"><rect x="-80" y="-170" width="160" height="156"/></clipPath><g clip-path="url(#${id})">` + tf(`translate(0 ${y}) rotate(${-3 + shake})`, shape('M-45,-30 L45,-30 L45,30 L-45,30Z', '#fffaf0', '#e6dccb', {w: 6, sx: 3, sy: -3}) + word(name, 0, 13, name.length > 3 ? 30 : 38, C.tie)) + '</g>'
    + (run > 0 ? Array.from({length: n}, (_, i) => { const x = -36 + i * 12, l = 14 + run * (26 + (i * 37) % 17), w = Math.sin(run * 9 + i * 1.7) * 5; return line(`M${x},14 q${w},${l * .5} ${w * .4},${l}`, 11) + line(`M${x},14 q${w},${l * .5} ${w * .4},${l}`, 6, '#fffaf0'); }).join('') : '')
    + shape('M-62,-16 L62,-16 L56,20 L-56,20Z', '#5b5468', '#3d374a', {w: 7, sx: 5, sy: -4}) + line('M-48,-14 H48', 6) + `<circle cx="42" cy="6" r="5" fill="${run > 0 || k > 0 ? '#e23b2e' : '#8f87b0'}"/>`); };

/* ---------- the barber shop ---------- */
/** Goes in `front`, over the body and under the chin. hairs = how much has landed on it. */
export const barberCape = (hairs = 0, col = '#9fd6dc', dark = '#73b0b8') => shape('M-84,146 C-150,168 -186,260 -196,398 Q-100,426 0,418 Q100,426 196,398 C188,290 158,214 112,186 Q96,152 84,146 Q0,206 -84,146Z', col, dark, {w: 8, sx: 14, sy: -8, inside: line('M-70,176 Q-128,280 -134,420 M-30,196 Q-52,300 -48,430 M30,196 Q52,300 48,430 M70,184 Q128,290 134,420', 9, '#fffaf0')})
  + line('M-86,146 Q0,204 86,146', 17) + line('M-86,146 Q0,204 86,146', 7, '#fffaf0')
  + [[-92, 240, 20], [-44, 270, -30], [16, 236, 50], [70, 262, 10], [-10, 306, -20], [112, 292, 60], [-120, 312, 0], [50, 326, -50]].slice(0, hairs).map(([x, y, a]) => tf(`translate(${x} ${y}) rotate(${a})`, p('M-20,6 Q0,-16 22,-8 Q8,2 16,12 Q-6,2 -20,6Z', '#4a2c33', `stroke="${C.ink}" stroke-width="4" stroke-linejoin="round"`))).join('');
/** On a head with a stripe, in the head's own space. cars = [x, y, size, colour, turn]. */
export const roadOnHead = (k = 1, cross = 0, cars = []) => { const id = `r${uid++}`, dash = (d) => `<path d="${d}" stroke="#ffd23f" stroke-width="6" stroke-dasharray="15 11" fill="none"/>`;
  return `<clipPath id="${id}"><path d="M-150,-5 C-151,-95 -86,-145 0,-145 C86,-145 150,-95 150,-5Z"/></clipPath><g opacity="${k}" clip-path="url(#${id})"><rect x="${-ROAD + 3}" y="-150" width="${ROAD * 2 - 6}" height="94" fill="#5b5468"/>` + (cross ? `<rect x="-160" y="${ACROSS[0] + 3}" width="320" height="${ACROSS[1] - ACROSS[0] - 6}" fill="#5b5468"/>` + dash('M-150,-110 H-38 M150,-110 H38') + dash('M0,-82 V-58') : dash('M0,-150 V-58')) + '</g>'
    + (k > 0 ? line(`M${-ROAD},-57 H${ROAD}`, 6) : '') + cars.map((q) => tinyCar(...q)).join(''); };
export const tinyCar = (x, y, s = 1, col = '#cf3a2f', side = 0) => tf(`translate(${x} ${y}) scale(${side < 0 ? -s : s} ${s})`, side ? // side: driving across, else straight at us
  shape('M-34,8 L-34,-8 L-20,-10 L-10,-26 L14,-26 L22,-10 L36,-6 L36,8Z', col, '#7a1f1c', {w: 5, sx: 2, sy: -3, inside: p('M-13,-11 L-6,-21 L1,-21 L1,-11Z M5,-11 L5,-21 L12,-21 L17,-11Z', '#dff4fa')}) + [-18, 20].map((q) => `<circle cx="${q}" cy="9" r="7" fill="#3a3346" stroke="${C.ink}" stroke-width="4"/>`).join('')
  : [-18, 18].map((q) => `<rect x="${q - 6}" y="6" width="12" height="13" fill="${C.ink}"/>`).join('') + shape('M-26,10 L-26,-6 L-17,-10 L-12,-26 L12,-26 L17,-10 L26,-6 L26,10Z', col, '#7a1f1c', {w: 5, sx: 2, sy: -3, inside: p('M-13,-10 L-9,-21 L9,-21 L13,-10Z', '#dff4fa')}) + [-17, 17].map((q) => `<circle cx="${q}" cy="0" r="5" fill="#ffd23f" stroke="${C.ink}" stroke-width="3"/>`).join(''));
/** Brown cloud that hides the exact moment. k 0..1 */
export const hairCloud = (k, col = '#4a2c33', col2 = '#6b434a') => k <= 0 || k >= .78 ? '' : (() => { const g = Math.sin(Math.PI * Math.min(1, k * 1.15 + .08)) ** .5; return tf('translate(0 -118)', Array.from({length: 11}, (_, i) => { const a = i * 2.4 + k * 5, d = (i ? 34 + (i * 29) % 82 : 0) * (.7 + .5 * k), q = (44 + (i * 17) % 22) * Math.max(0, g); return [Math.cos(a) * d * 1.35, Math.sin(a) * d * .62, q]; }).map(([x, y, q]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(q + 5).toFixed(1)}" fill="${C.ink}"/>`).join('') + Array.from({length: 11}, (_, i) => { const a = i * 2.4 + k * 5, d = (i ? 34 + (i * 29) % 82 : 0) * (.7 + .5 * k), q = (44 + (i * 17) % 22) * Math.max(0, g); return `<circle cx="${(Math.cos(a) * d * 1.35).toFixed(1)}" cy="${(Math.sin(a) * d * .62).toFixed(1)}" r="${q.toFixed(1)}" fill="${i % 3 ? col : col2}"/>`; }).join('')); })();
export const clippers = (x, y, rot = 0, buzz = 0) => tf(`translate(${x + buzz} ${y}) rotate(${rot})`, shape('M-20,-14 L20,-14 L24,84 Q0,100 -24,84Z', '#cf3a2f', '#962a28', {w: 7, sx: 5, sy: -5}) + shape('M-24,-40 L24,-40 L20,-12 L-20,-12Z', '#d8d4e6', '#a9a3c4', {w: 7, sx: 4, sy: -3}) + line('M-20,-42 V-52 M-7,-42 V-54 M7,-42 V-54 M20,-42 V-52', 6) + `<circle cx="0" cy="22" r="8" fill="#ffd23f" stroke="${C.ink}" stroke-width="5"/>`);
/** The back of it: he sees the front. */
export const handMirror = (x, y, rot = 0, s = 1) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, line('M0,86 V170', 30) + line('M0,86 V168', 17, '#8a5138') + shape('M-78,0 C-78,-60 -44,-92 0,-92 C44,-92 78,-60 78,0 C78,60 44,92 0,92 C-44,92 -78,60 -78,0Z', '#e8967f', '#bf6a56', {w: 9, sx: 9, sy: -8}) + word('MEH', 0, 16, 44, '#fffaf0'));
export const barberApron = () => line('M-52,166 Q-60,130 -40,112 M52,166 Q60,130 40,112', 9, '#fffaf0') + shape('M-60,160 L60,160 L66,214 Q108,222 114,238 L110,346 Q0,362 -110,346 L-114,238 Q-108,222 -66,214Z', '#fffaf0', '#d9cfc4', {w: 7, sx: 7, sy: -6}) + word('MEH', 0, 212, 34, C.tie) + word('CUTS', 0, 254, 40, C.tie) + shape('M-46,276 L46,276 L42,330 L-42,330Z', '#f4ead6', '#d9cfc4', {w: 6, sx: 3, sy: -3}) + line('M-20,276 V256 M-20,256 h22', 6);
export const hardHat = (dy = 0) => tf(`translate(0 ${dy})`, shape('M-138,-72 C-140,-226 140,-226 138,-72 Q0,-108 -138,-72Z', '#ff8a3c', '#cf5f1c', {w: 9, sx: 10, sy: -8}) + shape('M-26,-200 Q0,-212 26,-200 L30,-92 L-30,-92Z', '#ffa765', '#e27a30', {w: 7, sx: 5, sy: -4}) + shape('M-170,-70 Q0,-124 170,-70 Q176,-44 150,-46 Q0,-84 -150,-46 Q-176,-44 -170,-70Z', '#ff8a3c', '#cf5f1c', {w: 9, sx: 5, sy: -5}));
export const stopSign = (x, y, rot = 0, s = 1) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, line('M0,60 V230', 22) + line('M0,60 V228', 11, '#d8d4e6') + shape('M-34,-82 L34,-82 L82,-34 L82,34 L34,82 L-34,82 L-82,34 L-82,-34Z', C.tie, '#962a28', {w: 9, sx: 5, sy: -5}) + p('M-29,-70 L29,-70 L70,-29 L70,29 L29,70 L-29,70 L-70,29 L-70,-29Z', 'none', 'stroke="#fffaf0" stroke-width="7"') + word('STOP', 0, 17, 47, '#fffaf0'));
/** Ten haircuts, nine stamps. last 0..1 = the tenth landing. */
export const loyaltyCard = (x, y, rot = 0, s = 1, last = 0) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, shape('M-150,-104 L150,-104 L150,104 L-150,104Z', '#fffaf0', '#e6dccb', {w: 8, sx: 4, sy: -4}) + p('M-146,-100 H146 V-52 H-146Z', '#2f8f88') + word('MEH CUTS CLUB', 0, -64, 32, '#fffaf0')
  + Array.from({length: 10}, (_, i) => { const cx = -112 + (i % 5) * 56, cy = -10 + Math.floor(i / 5) * 60, on = i < 9 ? 1 : last; return `<circle cx="${cx}" cy="${cy}" r="24" fill="#fff" stroke="${C.ink}" stroke-width="5"/>` + (i === 9 && !on ? word('FREE', cx, cy + 6, 16) : '') + (on > 0 ? tf(`translate(${cx} ${cy}) rotate(${(i * 37) % 40 - 20}) scale(${1 + (1 - on) * 1.6})`, `<g opacity="${Math.min(1, on * 2)}"><circle r="19" fill="${C.tie}"/><path d="M-9,-1 L-3,7 L10,-8" fill="none" stroke="#fffaf0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`) : ''); }).join(''));
export const stamper = (x, y, rot = 0) => tf(`translate(${x} ${y}) rotate(${rot})`, shape('M-14,-70 L14,-70 L18,-6 L-18,-6Z', '#8a5138', '#5f3626', {w: 7, sx: 4, sy: -4}) + `<circle cx="0" cy="-78" r="22" fill="#a86a44" stroke="${C.ink}" stroke-width="7"/>` + shape('M-34,-8 L34,-8 L34,14 L-34,14Z', C.tie, '#962a28', {w: 7, sx: 3, sy: -3}));
/** Everything he has. */
export const cash = (x, y, rot = 0) => tf(`translate(${x} ${y}) rotate(${rot})`, [-34, -17, 0, 17, 34].map((a, i) => tf(`rotate(${a} 0 60)`, shape('M-26,-66 L26,-66 L26,40 L-26,40Z', i % 2 ? '#7fb58a' : '#5f9e6e', '#437a54', {w: 6, sx: 3, sy: -3, inside: `<circle cx="0" cy="-14" r="13" fill="#cfe8cf"/>`}))).join(''));
export const bill = (x, y, rot = 0) => tf(`translate(${x} ${y}) rotate(${rot})`, shape('M-56,-84 L56,-84 L56,78 L38,66 L19,78 L0,66 L-19,78 L-38,66 L-56,78Z', '#fffaf0', '#e6dccb', {w: 7, sx: 4, sy: -4}) + word('1 ROAD', 0, -44, 26) + line('M-38,-26 H38', 4, '#cdbda6') + word('80', 0, 34, 60, C.tie));
/** Over the whole head, fresh from the wash. off 0..1 = pulled away. */
export const towel = (off = 0) => tf(`translate(${off * 260} ${-off * 420}) rotate(${off * 50})`, shape('M-166,96 C-196,-60 -150,-196 0,-200 C150,-196 196,-60 166,96 Q124,124 86,96 Q44,128 0,100 Q-44,128 -86,96 Q-124,124 -166,96Z', '#f6c9b4', '#dba38b', {w: 9, sx: 14, sy: -10, inside: line('M-190,40 Q0,84 190,40 M-190,62 Q0,106 190,62', 9, '#e8967f') + line('M-70,-150 Q-100,-80 -92,0 M60,-150 Q96,-70 84,10', 5, '#dba38b')}));
export const streetMap = (x, y, rot = 0) => tf(`translate(${x} ${y}) rotate(${rot})`, shape('M-96,-54 L-48,-66 L0,-54 L48,-66 L96,-54 L96,60 L48,48 L0,60 L-48,48 L-96,60Z', '#fffaf0', '#d9cfc4', {w: 7, sx: 4, sy: -4, inside: line('M-100,-10 Q-40,-30 0,6 T100,0', 9, '#5b7fb5') + line('M-60,-70 L-20,60 M40,-70 L60,60', 6, '#e8967f')}) + line('M-48,-66 V48 M0,-54 V60 M48,-66 V48', 4, '#cdbda6') + word('?', 72, 40, 40, C.tie));

/* ---------- the door ---------- */
/** His cheek on the glass, seen from the other side. Goes in `on`. k 0..1, breath 0..1 */
export const cheekOnGlass = (k = 1, breath = 0) => k <= 0 ? '' : `<ellipse cx="6" cy="118" rx="${70 + 26 * breath}" ry="${34 + 12 * breath}" fill="#fffaf0" opacity="${(.16 + .26 * breath) * k}"/>` + tf(`translate(84 78) scale(${k})`, `<ellipse rx="40" ry="33" fill="#f0bf9b"/><ellipse cx="3" cy="2" rx="25" ry="20" fill="#f7d3b6"/>` + line('M-34,-26 Q-46,-2 -36,24 M30,-30 Q44,-22 48,-6', 5, C.skinD));
/** Flat on his front, facing us. Floor = y 452. legs 1 = shoes in the air. */
export function miloFlat({expr = 'dying', brain = null, rise = 1, head = [0, 0, 0], legs = 1, on = ''} = {}) {
  let s = ''; if (legs > 0) for (const q of [-1, 1]) s += limb([[q * 48, 300], [q * 54, 210], [q * 62, 170 - 70 * legs]], 56, C.jeans, C.jeansD) + tf(`translate(${q * 62} ${150 - 70 * legs}) rotate(${q * 14})`, shape('M-38,24 C-44,-20 -30,-56 0,-58 C30,-56 44,-20 38,24 Q0,36 -38,24Z', C.tie, '#962a28', {w: 7, sx: 5, sy: -5, inside: line('M-40,-22 H40 M-40,-4 H40 M-40,14 H40', 5, '#7a1f1c')}));
  s += shape('M-176,452 C-196,330 -128,214 0,212 C128,214 196,330 176,452Z', C.hoodie, C.hoodieD, {sx: 14, sy: -9});
  s += tf('translate(0 316)', shape('M-138,136 C-186,60 -140,20 -96,40 L96,40 C148,14 196,62 138,136Z', C.hoodieD, '#8f5b1c', {sx: 10, sy: -8}) + (brain ? risen(brain, rise) + shape('M108,136 C112,96 160,84 208,90 C262,88 288,104 270,136Z', C.hoodie, C.hoodieD, {sx: 12, sy: -10}) : ''));
  s += sleeve([[-110, 420], [-190, 446], [-262, 428]]) + sleeve([[110, 424], [200, 452], [276, 430]]);
  return s + tf(`translate(${head[0]} ${316 + head[1]}) rotate(${head[2]} 0 120)`, headFront('milo', expr) + on);
}
/** Brain claims the land. */
export const tinyFlag = (x, y, wave = 0) => tf(`translate(${x} ${y})`, line('M0,30 V-150', 17) + line('M0,28 V-148', 7, '#d8d4e6') + shape(`M4,-146 C40,${-166 + wave * 14} 80,${-126 - wave * 14} 128,-146 L128,-68 C80,${-48 - wave * 14} 40,${-88 + wave * 14} 4,-68Z`, C.tie, '#962a28', {w: 7, sx: 5, sy: -5}) + word('OURS', 66, -92, 36, '#fffaf0'));

/* ---------- Christmas ---------- */
const bow = (x, y, s = 1, col = C.tie, dark = '#962a28') => tf(`translate(${x} ${y}) scale(${s})`, shape('M0,0 C-26,-46 -76,-44 -70,-8 C-66,18 -26,18 0,0Z', col, dark, {w: 7, sx: 4, sy: -4}) + shape('M0,0 C26,-46 76,-44 70,-8 C66,18 26,18 0,0Z', col, dark, {w: 7, sx: 4, sy: -4}) + `<circle r="14" fill="${col}" stroke="${C.ink}" stroke-width="7"/>`);
const slice = (x, y, rot = 0, s = 1) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, shape('M-44,50 L-44,-6 C-72,-22 -60,-58 -24,-54 L24,-54 C60,-58 72,-22 44,-6 L44,50Z', '#f3d9a4', '#dfb974', {w: 8, sx: 3, sy: -3, inside: line('M-44,50 L-44,-6 C-72,-22 -60,-58 -24,-54 L24,-54 C60,-58 72,-22 44,-6 L44,50Z', 18, '#c98545')}));
export const breadSlice = slice;
/** Something in it gave it away: a slice of bread. */
export const hugeGift = (x, y, rot = 0, s = 1, bread = 1) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, (bread ? slice(84, -122, 14, .86) : '') + shape('M-124,-74 L124,-74 L116,120 L-116,120Z', '#5b8fc9', '#3d679b', {w: 9, sx: 14, sy: -10, inside: [-90, -40, 60, 100].map((q, i) => [0, 1, 2].map((j) => `<circle cx="${q + (j % 2) * 18}" cy="${-34 + j * 58 + i * 5}" r="9" fill="#fffaf0"/>`).join('')).join('') + p('M-20,-80 H20 V130 H-20Z', C.tie) + p('M-130,8 H130 V44 H-130Z', C.tie)}) + shape('M-138,-104 L138,-104 L138,-62 L-138,-62Z', '#6fa3dc', '#4c7bb3', {w: 9, sx: 6, sy: -6, inside: p('M-20,-110 H20 V-50 H-20Z', C.tie)}) + bow(0, -108, 1.1));
const glowOf = (r, k) => { const id = `g${uid++}`; return `<radialGradient id="${id}"><stop offset="0" stop-color="#fff0a8" stop-opacity="${k}"/><stop offset="1" stop-color="#ffe27a" stop-opacity="0"/></radialGradient><circle cy="-50" r="${r}" fill="url(#${id})"/>`; };
/** Nobody could guess what this is. */
export const lampGift = (x, y, rot = 0, s = 1, glow = 1) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, glowOf(190, .8 * glow) + shape('M-20,-10 L-14,62 C-60,64 -62,86 -60,108 L60,108 C62,86 60,64 14,62 L20,-10 L78,-14 L48,-126 L-48,-126 L-78,-14Z', '#3f9a6c', '#2a7350', {w: 9, sx: 9, sy: -7, inside: line('M-90,-60 L90,-110 M-90,-10 L90,-62 M-80,96 L80,50', 12, '#fffaf0') + `<path d="M-78,-14 L-48,-126 L48,-126 L78,-14Z" fill="#ffe27a" opacity="${.42 * glow}"/>`}) + line('M-22,30 L22,22 M-20,46 L20,38', 9, '#e9dcc0') + bow(0, 12, .62));
export const lamp = (x, y, rot = 0, s = 1, glow = 1) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, glowOf(230, .85 * glow) + shape('M-13,-14 L13,-14 L15,70 L-15,70Z', '#8a5138', '#5f3626', {w: 7, sx: 4, sy: -3}) + shape('M-56,106 C-56,72 -30,64 0,64 C30,64 56,72 56,106Z', '#a86a44', '#7a4a2e', {w: 8, sx: 6, sy: -5}) + shape('M-80,-12 L-48,-126 L48,-126 L80,-12Z', '#ffe9a0', '#f7c65f', {w: 9, sx: 9, sy: -7, inside: line('M-90,-30 H90', 9, C.tie)}));
export const toaster = (x, y, rot = 0, s = 1, up = 0) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, slice(-26, -46 - up, -4, .74) + slice(30, -46 - up * .8, 5, .74) + shape('M-104,64 L-104,-26 Q-100,-66 -58,-66 L58,-66 Q100,-66 104,-26 L104,64Z', '#d8e4ea', '#a5b8c4', {w: 9, sx: 10, sy: -8, inside: line('M-70,-40 Q-88,-36 -88,-10', 9, '#ffffff')}) + line('M-96,64 V78 M96,64 V78', 15) + `<circle cx="50" cy="24" r="17" fill="${C.tie}" stroke="${C.ink}" stroke-width="7"/>` + line('M-60,0 H8 M-60,22 H8 M-60,44 H8', 7, '#7f95a3'));
export const santaHat = () => tf('translate(0 -96)', shape('M-124,2 C-120,-120 -30,-190 60,-168 C130,-150 168,-100 172,-34 C140,-76 118,-84 104,-76 C120,-50 124,-24 122,2Z', C.tie, '#962a28', {w: 9, sx: 10, sy: -8}) + shape('M-140,-20 Q0,-54 140,-20 Q156,4 138,26 Q0,-10 -138,26 Q-156,4 -140,-20Z', '#fffaf0', '#d9cfc4', {w: 9, sx: 5, sy: -5}) + `<circle cx="172" cy="-22" r="27" fill="#fffaf0" stroke="${C.ink}" stroke-width="9"/>`);
export const lapBlanket = () => shape('M-150,286 Q0,246 150,286 C176,340 178,400 172,440 Q0,462 -172,440 C-178,400 -176,340 -150,286Z', '#cf6a5a', '#a34a42', {w: 9, sx: 12, sy: -8, inside: line('M-170,330 Q0,296 170,330 M-176,384 Q0,352 176,384', 13, '#f4d9a8') + line('M-70,260 V450 M20,256 V450 M100,262 V450', 9, '#8f3d3a')});
export const knitting = (k = 0) => line(`M-86,${226 + k * 8} L34,${272 - k * 6} M86,${226 - k * 8} L-34,${272 + k * 6}`, 15) + line(`M-86,${226 + k * 8} L34,${272 - k * 6} M86,${226 - k * 8} L-34,${272 + k * 6}`, 6, '#e8e4f2') + shape('M-44,262 L44,262 L50,352 L-50,352Z', '#7fbfae', '#5a9686', {w: 7, sx: 5, sy: -4, inside: line('M-60,286 H60 M-60,312 H60 M-60,338 H60', 6, '#fffaf0')});

/* ---------- the flood ---------- */
export const sandwich = (x, y, rot = 0, s = 1, bite = 0) => { const id = `w${uid++}`; return tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, `<clipPath id="${id}"><path d="M-130,-90 H${bite ? 44 : 130} Q${bite ? '66,-20 40,0 Q70,30 44,90' : '130,0 130,90'} H-130Z"/></clipPath><g clip-path="url(#${id})">` + shape('M-88,14 L88,14 L84,44 Q0,56 -84,44Z', '#f3d9a4', '#dfb974', {w: 8, sx: 4, sy: -4}) + shape('M-96,6 Q-80,26 -62,8 Q-42,28 -22,8 Q0,28 20,8 Q42,28 60,8 Q80,26 96,6 L90,-4 L-90,-4Z', '#7fc46a', '#569a48', {w: 7, sx: 3, sy: -3}) + shape('M-86,-14 L86,-14 L88,4 L-88,4Z', '#e2574a', '#b83f35', {w: 6, sx: 3, sy: -2}) + shape('M-90,-22 L90,-22 L62,-6 L40,8 L22,-8 L-90,-8Z', '#ffd23f', '#e0ab28', {w: 6, sx: 3, sy: -2}) + shape('M-90,-22 C-100,-72 -52,-74 0,-74 C52,-74 100,-72 90,-22Z', '#e8bd7c', '#c9955a', {w: 8, sx: 7, sy: -6, inside: line('M-52,-56 h10 M-14,-60 h10 M26,-56 h10 M-34,-40 h10 M8,-42 h10', 6, '#fffaf0')}) + '</g>'); };
/** Worn at the waist; the front half only, so she sits in it. */
export const rubberRing = () => { const id = `r${uid++}`, d = 'M-206,300 C-206,250 -130,262 -104,284 Q0,312 104,284 C130,262 206,250 206,300 C206,366 90,388 0,388 C-90,388 -206,366 -206,300Z'; return shape(d, '#fffaf0', '#d9cfc4', {w: 9, sx: 10, sy: -10}) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">` + [-168, -58, 58, 168].map((q) => p(`M${q - 30},230 L${q + 30},230 L${q * .86 + 26},400 L${q * .86 - 26},400Z`, C.tie)).join('') + '</g>' + line(d, 9) + line('M-176,290 Q-168,276 -146,278', 8, '#ffffff'); };
/** Everything Brain knows is in here. Was. */
export const fileCabinet = (open = 0, empty = 0, s = 1) => tf(`translate(132 142) scale(${s})`, shape('M-60,-112 L60,-112 L60,120 L-60,120Z', '#7d8fa8', '#5a6a82', {w: 8, sx: 7, sy: -6}) + [-66, 74].map((y) => shape(`M-46,${y - 28} L46,${y - 28} L46,${y + 28} L-46,${y + 28}Z`, '#94a6be', '#74859c', {w: 6, sx: 4, sy: -3}) + line(`M-14,${y + 6} H14`, 8)).join('')
  + tf(`translate(${-8 * open} ${14 * open})`, (open > .3 ? shape('M-52,-34 L52,-34 L60,-8 L-60,-8Z', '#33283c', '#33283c', {w: 7}) + (empty ? '' : [-30, -8, 14, 34].map((x, i) => shape(`M${x - 16},-14 L${x - 14},${-58 - i % 2 * 12} L${x + 16},${-56 - i % 2 * 12} L${x + 14},-14Z`, i % 2 ? '#ffd98a' : '#fffaf0', '#d9cfc4', {w: 5, sx: 2, sy: -2})).join('')) : '') + shape(`M${-46 - 14 * open},-10 L${46 + 14 * open},-10 L${46 + 14 * open},42 L${-46 - 14 * open},42Z`, '#94a6be', '#74859c', {w: 7, sx: 4, sy: -3}) + `<rect x="-34" y="0" width="68" height="28" rx="3" fill="#fffaf0" stroke="${C.ink}" stroke-width="5"/>` + word('WHY', 0, 22, 23)));

/* ---------- New Year ---------- */
const RINGD = 'M0,-62 C46,-62 72,-30 72,2 C72,40 40,62 0,62 C-40,62 -72,40 -72,2 C-72,-30 -46,-62 0,-62Z';
export const donut = (x, y, rot = 0, s = 1, bite = 0) => { const id = `d${uid++}`; return tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, `<mask id="${id}"><rect x="-120" y="-120" width="240" height="240" fill="#fff"/>${bite ? '<circle cx="56" cy="-52" r="30" fill="#000"/><circle cx="76" cy="-22" r="22" fill="#000"/><circle cx="24" cy="-70" r="20" fill="#000"/>' : ''}</mask><g mask="url(#${id})">` + shape(RINGD, '#dfa463', '#b97c42', {w: 9, sx: 8, sy: -6, inside: p('M0,-56 C40,-56 64,-28 64,-4 C66,16 50,14 44,28 C36,44 24,30 12,42 C0,52 -12,34 -26,42 C-42,48 -44,26 -56,20 C-68,10 -62,-56 0,-56Z', '#f28aa5')}) + [[-38, -24, 30, '#ffd23f'], [-14, -44, -20, '#fffaf0'], [22, -36, 60, '#4fa6b8'], [42, -8, 10, '#ffd23f'], [-46, 6, -50, '#4fa6b8'], [-20, 30, 20, '#fffaf0'], [22, 28, -30, '#ffd23f']].map(([a, b, r, col]) => tf(`translate(${a} ${b}) rotate(${r})`, line('M-6,0 H6', 7, col))).join('') + `<ellipse cy="0" rx="19" ry="16" fill="#8a5138" stroke="${C.ink}" stroke-width="7"/></g>`); };
/** Signed, sealed, broken. */
export const resolution = (x, y, rot = 0, s = 1) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, shape('M-96,-112 L96,-112 L96,112 L-96,112Z', '#fffaf0', '#e6dccb', {w: 9, sx: 6, sy: -6}) + word('NEW ME', 0, -58, 44, C.tie) + line('M-72,-40 H72', 6) + word('NO', 0, 20, 56) + word('DONUTS', 0, 72, 38));
export const yearGlasses = () => { const star = (x) => tf(`translate(${x} 20)`, p('M0,-70 L20,-26 L68,-22 L32,10 L44,58 L0,32 L-44,58 L-32,10 L-68,-22 L-20,-26Z', '#ffd23f', `fill-opacity=".34" stroke="${C.ink}" stroke-width="20" stroke-linejoin="round"`) + p('M0,-70 L20,-26 L68,-22 L32,10 L44,58 L0,32 L-44,58 L-32,10 L-68,-22 L-20,-26Z', 'none', 'stroke="#ffd23f" stroke-width="9" stroke-linejoin="round"')); return line('M-150,8 L-118,4 M150,8 L118,4 M-10,8 H10', 12) + star(-56) + star(56); };
export const sugar = (y = 78) => [[-44, -6, 6], [-36, 14, 8], [-52, 10, 5], [-18, 24, 6], [4, 28, 7], [26, 22, 6], [40, 8, 8], [50, -8, 5], [54, 14, 5], [-28, -14, 4], [34, -14, 4]].map(([x, dy, r]) => `<circle cx="${x}" cy="${y + dy}" r="${r}" fill="#ffffff" stroke="#d9b9c4" stroke-width="2"/>`).join('');
export const cobweb = (x, y, s = 1) => tf(`translate(${x} ${y}) scale(${s})`, line('M0,0 L-96,24 M0,0 L-74,66 M0,0 L-30,92 M0,0 L14,96', 5, '#ffffff') + [.34, .62, .9].map((k) => line(`M${-96 * k},${24 * k} Q${-76 * k},${40 * k} ${-74 * k},${66 * k} Q${-48 * k},${70 * k} ${-30 * k},${92 * k} Q${-8 * k},${84 * k} ${14 * k},${96 * k}`, 4.5, '#ffffff')).join('') + line('M-30,92 V126', 4, '#ffffff') + `<circle cx="-30" cy="134" r="10" fill="${C.ink}"/>` + line('M-46,126 L-30,134 L-14,126 M-46,144 L-30,134 L-14,144', 4));
export const lastBox = (x, y, rot = 0, s = 1, n = 1) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, shape('M-104,-20 L104,-20 L90,-118 L-90,-118Z', '#f9c3d0', '#e09bb0', {w: 9, sx: 6, sy: -5}) + shape('M-104,-22 L104,-22 L104,10 L-104,10Z', '#fff3dc', '#e6d2ac', {w: 7}) + (n ? donut(0, -26, 8, .78) : line('M-30,-6 h8 M8,-4 h10 M40,-8 h7', 7, '#dfa463')) + shape('M-110,0 L110,0 L104,62 L-104,62Z', '#f28aa5', '#cf6783', {w: 9, sx: 7, sy: -6}) + word('DONUTS', 0, 46, 38, '#fffaf0'));
export const zzz = (k) => [0, 1, 2].map((i) => { const u = (k + i / 3) % 1; return `<g opacity="${Math.sin(Math.PI * u).toFixed(2)}">` + tf(`translate(${-118 - 40 * u + 12 * Math.sin(u * 9)} ${-190 - 150 * u}) scale(${.6 + .7 * u})`, line('M-16,-16 H16 L-16,16 H16', 17) + line('M-16,-16 H16 L-16,16 H16', 7, '#ffffff')) + '</g>'; }).join('');

/* ---------- episodes 15 to 19 ---------- */
/** Race number: goes in `under` (cast) or `front` (Milo). */
export const bib = (big, small = '42 KM', y = 226, s = 1) => tf(`translate(0 ${y}) scale(${s})`, shape('M-76,-54 L76,-54 L76,54 L-76,54Z', '#fffaf0', '#e6dccb', {w: 7, sx: 3, sy: -3, inside: p('M-80,-58 H80 V-24 H-80Z', C.tie)}) + word(small, 0, -30, 23, '#fffaf0') + word(big, 0, 36, big.length > 4 ? 42 : 58));
export const headband = (col = '#cf3a2f', dark = '#962a28') => shape('M-156,-52 Q0,-116 156,-52 L152,-14 Q0,-76 -152,-14Z', col, dark, {w: 8, sx: 6, sy: -6, inside: line('M-150,-34 Q0,-96 150,-34', 7, '#fffaf0')});
export const airHorn = (x, y, rot = 0, on = 0) => tf(`translate(${x} ${y}) rotate(${rot})`, (on ? [-34, -12, 12, 34].map((a) => tf(`rotate(${a} 40 -92)`, line(`M150,-92 H${190 + 26 * on}`, 14) + line(`M150,-92 H${190 + 26 * on}`, 6, '#ffd23f'))).join('') : '') + shape('M-26,-56 L26,-56 L26,52 Q0,64 -26,52Z', C.tie, '#962a28', {w: 8, sx: 6, sy: -5}) + shape('M-20,-106 L30,-106 L120,-146 L120,-38 L30,-76 L-20,-76Z', '#fffaf0', '#d9cfc4', {w: 8, sx: 5, sy: -5}) + word('HORN', 0, 12, 19, '#fffaf0'));
const peaked = (base, dark, label, col = '#fffaf0', size = 46) => shape('M-140,-62 C-150,-226 150,-226 140,-62 Q0,-106 -140,-62Z', base, dark, {w: 9, sx: 10, sy: -7}) + shape('M-146,-70 Q0,-122 146,-70 Q156,-34 112,-38 Q0,-78 -112,-38 Q-156,-34 -146,-70Z', dark, C.ink, {w: 8, sx: 4, sy: -4}) + word(label, 0, -124, size, col);
export const guardCap = () => peaked('#33507a', '#24395a', 'SECURITY', '#ffd23f', 43);
export const tillCap = () => peaked('#cf3a2f', '#962a28', 'MEH', '#fffaf0', 66);
export const washCap = () => peaked('#5aa9d6', '#3d82ac', 'WINDOWS', '#fffaf0', 42);
/** Empty pockets, on both sides. k 0..1 */
export const pockets = (k = 1) => [-1, 1].map((q) => tf(`translate(${q * 106} 258) scale(${q} 1) rotate(${-8 * k})`, shape(`M-20,-16 L22,-14 L${22 + 30 * k},${34 * k + 4} Q${20 * k},${66 * k + 6} -16,${40 * k + 4}Z`, '#fffaf0', '#d9cfc4', {w: 7, sx: 4, sy: -4, inside: line('M-14,8 L30,10', 4, '#cdbda6')}))).join('');
export const lint = (x, y, s = 1, rot = 0) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, shape('M-26,-4 C-34,-28 -6,-34 4,-24 C22,-34 34,-10 26,2 C36,22 10,30 -2,20 C-20,30 -36,14 -26,-4Z', '#b8b0c4', '#8f87a0', {w: 6, sx: 4, sy: -4}) + line('M-10,-6 q10,-10 16,2 M-4,10 q8,4 14,-4', 3, '#6b5f7a'));
export const heart = (x, y, s = 1, col = '#e23b4e', dark = '#ab2438', rot = 0) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, shape('M0,58 C-84,4 -72,-62 -30,-60 C-10,-60 0,-44 0,-34 C0,-44 10,-60 30,-60 C72,-62 84,4 0,58Z', col, dark, {w: 9, sx: 7, sy: -6}));
export const heartPage = (x, y, rot = 0, s = 1) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, shape('M-66,-88 L66,-88 L66,88 L-66,88Z', '#fffaf0', '#e6dccb', {w: 7, sx: 3, sy: -3}) + heart(0, 2, .82));
export const teacup = (x, y, rot = 0) => tf(`translate(${x} ${y}) rotate(${rot})`, line('M44,-14 C80,-20 78,26 38,22', 20) + line('M44,-14 C80,-20 78,26 38,22', 9, '#fffaf0') + shape('M-50,-30 L50,-30 Q48,34 0,38 Q-48,34 -50,-30Z', '#fffaf0', '#d9cfc4', {w: 8, sx: 6, sy: -5, inside: line('M-54,-8 H54', 8, '#e58f8a')}) + `<ellipse cx="0" cy="42" rx="62" ry="10" fill="#e58f8a" stroke="${C.ink}" stroke-width="7"/>` + line('M-14,-50 q-10,-16 2,-30 M14,-50 q-10,-16 2,-30', 6, '#fffaf0'));
export const squeegee = (x, y, rot = 0) => tf(`translate(${x} ${y}) rotate(${rot})`, line('M0,0 V96', 22) + line('M0,0 V94', 11, '#ffd23f') + shape('M-70,-22 L70,-22 L70,0 L-70,0Z', '#8f87b0', '#6b6390', {w: 7, sx: 3, sy: -3}) + line('M-70,-28 H70', 9));
export const veil = () => shape('M-140,150 C-216,20 -170,-196 0,-206 C170,-196 216,20 140,150 C176,20 130,-96 0,-104 C-130,-96 -176,20 -140,150Z', '#fffaf0', '#dcd3d8', {w: 8, sx: 8, sy: -6}) + [-60, -30, 0, 30, 60].map((a) => `<circle cx="${a}" cy="${-150 + Math.abs(a) * .3}" r="17" fill="${a % 60 ? '#fffaf0' : '#f4b6c4'}" stroke="${C.ink}" stroke-width="6"/>`).join('');
export const moustache = () => shape('M0,72 C-30,50 -76,66 -96,96 C-64,104 -26,104 0,88 C26,104 64,104 96,96 C76,66 30,50 0,72Z', '#4a3a36', '#2f2422', {w: 7, sx: 4, sy: -4});
/** Milo, 2016. His mother did it. Worn over everything on his head. */
export const bowlCut = () => shape('M-168,14 C-200,-110 -128,-206 0,-208 C128,-206 200,-110 168,14 L142,10 L140,-22 Q0,-34 -140,-22 L-142,10Z', C.hair, '#351d27', {w: 9, sx: 12, sy: -9, inside: line('M-120,-130 Q0,-196 120,-130 M-140,-84 Q0,-146 140,-84', 7, C.hairL)});
export const braces = () => line('M-30,104 H34', 6, '#8f87b0') + [-20, -2, 16].map((x) => `<rect x="${x - 6}" y="98" width="12" height="12" fill="#d8d4e6" stroke="${C.ink}" stroke-width="3"/>`).join('');
export const smallPhone = (x, y, rot = 0, s = 1, screen = '#8fd0f0', back = false) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, shape('M-42,-78 Q-42,-88 -32,-88 L32,-88 Q42,-88 42,-78 L42,78 Q42,88 32,88 L-32,88 Q-42,88 -42,78Z', '#4b4460', '#332d44', {w: 8, sx: 4, sy: -4}) + (back ? `<circle cx="-18" cy="-60" r="12" fill="#1b1a26" stroke="${C.ink}" stroke-width="5"/><circle cx="16" cy="-60" r="7" fill="#e23b2e"/>` : `<rect x="-32" y="-70" width="64" height="136" rx="6" fill="${screen}"/>`));
/** (x, y) = the end that goes in the mouth; it points down and out. */
export const kazoo = (x, y, rot = 0) => tf(`translate(${x} ${y}) rotate(${rot})`, shape('M-14,-6 L14,-6 L22,70 L10,104 L-10,104 L-22,70Z', '#ffd23f', '#d9a21f', {w: 8, sx: 5, sy: -4}) + `<circle cx="0" cy="40" r="12" fill="${C.tie}" stroke="${C.ink}" stroke-width="6"/>`);
export const notes = (x, y, k, s = 1) => tf(`translate(${x + 14 * Math.sin(k * 9)} ${y - 90 * k}) scale(${s})`, `<g opacity="${Math.min(1, (1 - k) * 3)}">` + line('M-12,24 V-34 L26,-42 V14', 13) + `<ellipse cx="-22" cy="26" rx="15" ry="11" fill="${C.ink}"/><ellipse cx="16" cy="16" rx="15" ry="11" fill="${C.ink}"/></g>`);

/* ---------- episodes 20 to 24 ---------- */
export const workCap = (label, base = '#fffaf0', dark = '#d9cfc4', col = '#cf3a2f', size = 46) => peaked(base, dark, label, col, size);
export const nameTag = (a, b, y = 214, bg = '#ffd23f') => tf(`translate(0 ${y})`, shape('M-92,-42 L92,-42 L92,42 L-92,42Z', bg, '#d9a21f', {w: 7, sx: 3, sy: -3}) + word(a, 0, 0, 33) + word(b, 0, 30, 22));
export const chips = (x, y, rot = 0) => tf(`translate(${x} ${y}) rotate(${rot})`, shape('M-52,-70 L52,-70 L58,70 L-58,70Z', '#e2574a', '#a83a30', {w: 8, sx: 7, sy: -5, inside: line('M-50,-52 H50 M-54,54 H54', 5, '#ffd23f')}) + word('LOUD', 0, -6, 36, '#ffd23f') + word('CHIPS', 0, 28, 28, '#fffaf0'));
export const chip = (x, y, s = 1, rot = 0) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, shape('M-40,6 C-36,-30 30,-36 42,-4 C36,26 -20,34 -40,6Z', '#f2b84b', '#cf8f2c', {w: 7, sx: 5, sy: -4, inside: line('M-18,-4 q8,-8 16,0 M4,8 q8,-8 16,0', 4, '#b9782a')}));
export const soupBowl = (x, y, s = 1) => tf(`translate(${x} ${y}) scale(${s})`, line('M-22,-52 q-10,-16 2,-32 M4,-54 q-10,-16 2,-32 M30,-52 q-10,-16 2,-32', 6, '#fffaf0') + shape('M-76,-30 L76,-30 Q70,40 0,44 Q-70,40 -76,-30Z', '#5b7fb5', '#3f5d8c', {w: 8, sx: 8, sy: -6}) + `<ellipse cx="0" cy="-30" rx="76" ry="15" fill="#f0913c" stroke="${C.ink}" stroke-width="8"/>`);
export const soupPot = (x, y) => tf(`translate(${x} ${y})`, line('M-96,-20 H-124 M96,-20 H124', 24) + line('M-24,-66 q-12,-20 2,-40 M14,-68 q-12,-20 2,-40', 7, '#fffaf0') + shape('M-96,-44 L96,-44 L88,62 Q0,78 -88,62Z', '#e2574a', '#a83a30', {w: 9, sx: 10, sy: -7}) + `<ellipse cx="0" cy="-44" rx="96" ry="17" fill="#f0913c" stroke="${C.ink}" stroke-width="8"/>` + word('SOUP', 0, 28, 50, '#fffaf0'));
export const coin = (x, y, s = 1) => tf(`translate(${x} ${y}) scale(${s})`, `<circle r="30" fill="#ffd23f" stroke="${C.ink}" stroke-width="8"/>` + word('1', 0, 14, 38));
/** Mouth held open: cotton, mirror and all. Worn on the head. k = how much he is trying to talk. */
export const dentistMouth = (k = 0) => `<ellipse cx="0" cy="${98 + 3 * k}" rx="50" ry="${35 + 8 * k}" fill="#6b2030" stroke="${C.ink}" stroke-width="8"/>` + shape(`M-40,${84} Q0,70 40,84 L36,96 Q0,86 -36,96Z`, '#fffaf0', '#e6dccb', {w: 4, sx: 0, sy: 0}) + `<ellipse cx="4" cy="${120 + 7 * k}" rx="28" ry="12" fill="#e58f8a"/>` + `<rect x="-56" y="92" width="34" height="18" rx="9" fill="#fffaf0" stroke="${C.ink}" stroke-width="6"/><rect x="24" y="96" width="32" height="18" rx="9" fill="#fffaf0" stroke="${C.ink}" stroke-width="6"/>`;
export const dentalBib = () => line('M-60,130 Q0,166 60,130', 7, '#d8d4e6') + shape('M-78,146 L78,146 L84,292 L-84,292Z', '#a9dbe6', '#7fb8c6', {w: 8, sx: 7, sy: -6, inside: line('M-70,262 H76', 5, '#7fb8c6')});
export const drill = (x, y, tx, ty) => { const a = Math.atan2(ty - y, tx - x) * 180 / Math.PI, d = Math.hypot(tx - x, ty - y); return tf(`translate(${x} ${y}) rotate(${a})`, line(`M0,0 H${d}`, 12) + line(`M0,0 H${d - 3}`, 4, '#d8d4e6') + shape('M-46,-15 L48,-13 L66,-6 L66,6 L48,13 L-46,15Z', '#4fa6b8', '#33798a', {w: 7, sx: 3, sy: -4})); };
export const headLamp = () => line('M-150,-66 Q0,-116 150,-66', 24) + line('M-150,-66 Q0,-116 150,-66', 12, '#5b5468') + `<circle cx="0" cy="-104" r="38" fill="#d8d4e6" stroke="${C.ink}" stroke-width="8"/><circle cx="0" cy="-104" r="22" fill="#fff6c4" stroke="${C.ink}" stroke-width="5"/>`;
export const weddingCake = (x, y, s = 1) => tf(`translate(${x} ${y}) scale(${s})`, shape('M-120,20 L120,20 L120,96 L-120,96Z', '#fff3e6', '#e6d3c0', {w: 8, sx: 8, sy: -6}) + shape('M-80,-46 L80,-46 L80,20 L-80,20Z', '#fff3e6', '#e6d3c0', {w: 8, sx: 8, sy: -6}) + line('M-116,28 q15,20 29,0 q15,20 29,0 q15,20 29,0 q15,20 29,0 q15,20 29,0 q15,20 29,0 q15,20 29,0 q15,20 29,0', 9, '#f28aa5') + word('CONGRATS', 0, 80, 40, '#cf3a2f') + word('MILO + ?', 0, 0, 34) + heart(0, -80, .5));
export const bouquet = (x, y, s = 1, rot = 0) => tf(`translate(${x} ${y}) rotate(${rot}) scale(${s})`, line('M-14,10 L0,86 M14,10 L0,86 M0,0 V86', 9, '#4f9a5c') + shape('M-44,14 L44,14 L8,92 L-8,92Z', '#fffaf0', '#d9cfc4', {w: 7, sx: 5, sy: -4}) + [[-36, -8, '#f28aa5'], [36, -8, '#ffd23f'], [0, -30, '#e2574a'], [-14, 6, '#8d6bb0'], [18, 8, '#f28aa5']].map(([a, b, c]) => `<circle cx="${a}" cy="${b}" r="25" fill="${c}" stroke="${C.ink}" stroke-width="7"/><circle cx="${a}" cy="${b}" r="8" fill="#fffaf0"/>`).join(''));
export const bowTie = (y = 134) => tf(`translate(0 ${y})`, shape('M0,0 L-54,-28 L-54,28Z', '#cf3a2f', '#962a28', {w: 7, sx: 3, sy: -3}) + shape('M0,0 L54,-28 L54,28Z', '#cf3a2f', '#962a28', {w: 7, sx: 3, sy: -3}) + `<circle r="13" fill="#cf3a2f" stroke="${C.ink}" stroke-width="6"/>`);
export const paddle = (x, y, spark = 0) => tf(`translate(${x} ${y})`, spark ? p('M' + Array.from({length: 20}, (_, i) => { const a = i * Math.PI / 10, r = i % 2 ? 62 : 118; return `${Math.round(Math.cos(a) * r)},${Math.round(Math.sin(a) * r)}`; }).join(' L') + 'Z', '#ffd23f', `stroke="${C.ink}" stroke-width="8" stroke-linejoin="round"`) : '') + tf(`translate(${x} ${y})`, shape('M-42,-30 L42,-30 L42,24 L-42,24Z', '#cf3a2f', '#962a28', {w: 8, sx: 5, sy: -5}) + word('+', 0, 16, 56, '#fffaf0'));
export const horns = () => [-1, 1].map((q) => tf(`scale(${q} 1)`, shape('M54,-168 C70,-214 104,-236 134,-232 C116,-214 112,-190 104,-148Z', '#e2574a', '#a83a30', {w: 8, sx: 5, sy: -4}))).join('');
/** A quilt pulled up to the chin. up = how many units higher than the chin. */
export const armor = (up = 0) => { const y = 122 - up, id = `q${uid++}`, d = `M-150,${y + 24} Q-120,${y - 10} 0,${y} Q120,${y - 10} 150,${y + 24} C214,${y + 120} 236,360 240,470 L-240,470 C-236,360 -214,${y + 120} -150,${y + 24}Z`; let s = ''; for (let i = -3; i < 3; i++) for (let j = 0; j < 7; j++) s += `<rect x="${i * 80}" y="${y - 12 + j * 80}" width="80" height="80" fill="${['#2f8f88', '#3a9d95', '#f4ead6', '#5b7fb5', '#2f8f88', '#e58f8a'][(i * 5 + j * 7 + 60) % 6]}"/>`; return `<clipPath id="${id}"><path d="${d}"/></clipPath>` + tf('translate(-4 5)', p(d, C.ink)) + `<g clip-path="url(#${id})">${s}</g>` + line(d, 9) + line(`M-146,${y + 26} Q-116,${y - 2} 0,${y + 6} Q116,${y - 2} 146,${y + 26}`, 20) + line(`M-146,${y + 26} Q-116,${y - 2} 0,${y + 6} Q116,${y - 2} 146,${y + 26}`, 10, '#fffaf0') + [-1, 1].map((q) => [0, 16, 32].map((k) => `<circle cx="${q * (70 + k)}" cy="${y + 8 + k * .16}" r="11" fill="${C.skin}" stroke="${C.ink}" stroke-width="6"/>`).join('')).join(''); };
