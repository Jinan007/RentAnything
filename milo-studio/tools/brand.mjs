// Channel pictures: brand/logo.png (800x800, safe inside a circle) and brand/banner-<name>.png (2560x1440). usage: node tools/brand.mjs [preview dir]
// The idea is the show's freeze: the world is cold and blue and staring, only Milo and Brain are lit.
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {EXPR, C, miloFront, brainFront, extra, candle} from '../src/characters/draw.js';
const {chromium} = createRequire(import.meta.url)('playwright');
const font = readFileSync(new URL('../node_modules/@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2', import.meta.url)).toString('base64');
const CREAM = '#fff4dc', NIGHT = '#1d2748', at = (x, y, k, s, more = '') => `<g transform="translate(${x} ${y}) scale(${k})" ${more}>${s}</g>`, look = (e, x, y, o = {}) => ({...EXPR[e], look: [x, y], ...o});
const hash = (n) => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
/** Brain at any size: the drawing's own is tuned for close-ups, pictures this small need him bigger. */
const pair = (expr, bexpr, barms, k, dx, dy, tilt) => miloFront({expr, head: [0, 0, tilt], brain: at(dx, dy, k, brainFront({expr: bexpr, arms: barms, head: -5}))}).replace('<rect x="100" y="-400" width="300" height="520"/>', '<rect x="60" y="-500" width="600" height="625"/>');
/** What overthinking looks like: a line that started out fine. */
const tangle = (cx, cy, rx, ry, turns, seed) => { let d = ''; const n = turns * 9; for (let i = 0; i <= n; i++) { const a = i / 9 * 6.2832 + hash(seed) * 3, r = .55 + .45 * Math.abs(hash(i * .37 + seed)), x = cx + Math.cos(a) * rx * r + hash(i + seed) * rx * .16, y = cy + Math.sin(a * 1.07) * ry * r + hash(i + 50 + seed) * ry * .16; d += i ? ` T${x.toFixed(0)},${y.toFixed(0)}` : `M${x.toFixed(0)},${y.toFixed(0)} Q${(x + 20).toFixed(0)},${(y - 30).toFixed(0)} ${(x + 40).toFixed(0)},${y.toFixed(0)}`; } return d; };
const defs = `<defs>
 <filter id="sticker" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="11" result="o"/><feGaussianBlur in="o" stdDeviation="2.2" result="b"/><feComponentTransfer in="b" result="s"><feFuncA type="linear" slope="6" intercept="-2.4"/></feComponentTransfer><feFlood flood-color="${CREAM}"/><feComposite in2="s" operator="in" result="c"/><feMerge><feMergeNode in="c"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
 <filter id="cold" color-interpolation-filters="sRGB"><feColorMatrix values=".25 .14 .06 0 .03  .17 .26 .09 0 .06  .2 .26 .3 0 .16  0 0 0 1 0"/></filter>
 <radialGradient id="spot"><stop offset="0" stop-color="#ffe2a0"/><stop offset=".55" stop-color="#f2b65a" stop-opacity=".75"/><stop offset="1" stop-color="#f2b65a" stop-opacity="0"/></radialGradient></defs>`;
const logos = {
  teal: `<rect width="800" height="800" fill="#1f7d78"/><circle cx="400" cy="420" r="318" fill="#38a59b"/>`,
  coral: `<rect width="800" height="800" fill="#c23a2c"/><circle cx="400" cy="420" r="318" fill="#ee6a4e"/>`,
  night: `<rect width="800" height="800" fill="${NIGHT}"/><circle cx="400" cy="420" r="335" fill="#ffd27a"/>`,
};
const logo = (bg) => defs + logos[bg] + `<g filter="url(#sticker)">${at(318, 486, 1.36, pair({...look('fake', 13, -1), eye: 1.12}, 'selling', [[[-70, 168], [-138, 230], [-20, 196], -10], [[62, 168], [70, 232], [40, 300], 90]], 1.62, 12, -85, -5))}</g>`;

const W = 2560, H = 1440;
const cold = (who, x, y, k, dx, tilt) => at(x, y, k, extra(who, {expr: look('stare', dx, 1), head: [0, 0, tilt]}));
const eyes = (x, y, k) => { const dx = Math.max(-11, Math.min(11, (1700 - x) / 60)), dy = Math.max(-9, Math.min(9, (740 - y) / 45)); return at(x, y, k, [-34, 34].map((q) => `<ellipse cx="${q}" rx="26" ry="29" fill="#dfe6ff"/><circle cx="${q + dx}" cy="${dy}" r="10" fill="${NIGHT}"/><rect x="${q - 30}" y="-32" width="60" height="22" fill="#131a33"/>`).join('')); };
/** Lettering that starts calm and loses its nerve. */
const word = (x, y, size, t, fill, nerve) => { const n = [...t], r = n.map((_, i) => (hash(i * 3.3 + size) * nerve * (i + 1) / n.length).toFixed(1)).join(' '), dy = n.map((_, i) => hash(i * 1.9 + size) * nerve * .9 * (i + 1) / n.length).map((v, i, a) => (v - (a[i - 1] ?? 0)).toFixed(1)).join(' ');
  const T = (more) => `<text x="${x}" y="${y}" font-size="${size}" rotate="${r}" dy="${dy}" letter-spacing="${size * .035}" ${more}>${t}</text>`, ink = `fill="#10162c" stroke="#10162c" stroke-width="${size * .17}" stroke-linejoin="round"`;
  return `<g transform="translate(9 12)">${T(ink)}</g><g transform="translate(5 6)">${T(ink)}</g>${T(ink)}${T(`fill="${fill}"`)}`; };
let b = defs + `<rect width="${W}" height="${H}" fill="${NIGHT}"/><rect width="${W}" height="330" fill="#161e3b"/><rect y="330" width="${W}" height="16" fill="#2c3a68"/>`;
for (let i = 0; i < 26; i++) { const x = 60 + (i % 13) * 203 + hash(i) * 50, y = 110 + Math.floor(i / 13) * 140 + hash(i + 9) * 28; b += eyes(x, y, .8 + .15 * hash(i + 30)); } // the rest of the queue
b += `<ellipse cx="1700" cy="760" rx="620" ry="560" fill="url(#spot)"/>`;
b += `<path d="${tangle(1690, 690, 400, 330, 5, 4)}" fill="none" stroke="${CREAM}" stroke-width="9" stroke-linecap="round" opacity=".5"/>`;
b += `<g filter="url(#cold)">${cold('office', 60, 700, .84, 15, 7) + cold('grandma', 445, 790, .8, 15, 8) + cold('denise', 235, 790, 1, 15, 4) + cold('teen', 2170, 720, .82, -15, -8) + cold('bigguy', 2400, 785, 1.02, -15, -5)}</g>`;
b += `<g filter="url(#sticker)">${at(1690, 768, 1.06, pair({...look('fake', 13, -1), eye: 1.1}, 'selling', 'point', 1.6, 30, -80, -5))}</g>`;
b += `<rect y="1100" width="${W}" height="350" fill="#222e58"/><rect y="1100" width="${W}" height="46" fill="#3a4a80"/><ellipse cx="1700" cy="1128" rx="560" ry="26" fill="#ffd98a" opacity=".85"/><g filter="url(#sticker)">${at(1330, 1060, .95, candle(0, 0))}</g>`;
b += `<text x="604" y="912" font-size="37" fill="#9fb2ee" letter-spacing="1.5">It’s fine. It’s fine. It’s fine.</text>`;
const NAMES = {'milo-overthinks': word(600, 702, 184, 'MILO', '#ffc53d', 3) + word(600, 838, 109, 'OVERTHINKS', CREAM, 9), 'milos-brain': word(600, 676, 150, 'MILO’S', '#ffc53d', 3) + word(600, 848, 184, 'BRAIN', CREAM, 8)};

const br = await chromium.launch(), pg = await br.newPage();
const shot = async (path, w, h, s) => { await pg.setViewportSize({width: w, height: h}); await pg.setContent(`<style>@font-face{font-family:AB;src:url(data:font/woff2;base64,${font})}body{margin:0}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" font-family="AB">${s}</svg>`); await pg.evaluate(() => document.fonts.load('80px AB').then(() => document.fonts.ready)); await pg.screenshot({path}); };
const PICK = 'night', dir = process.argv[2];
await shot('brand/logo.png', 800, 800, logo(PICK)); for (const n in NAMES) await shot(`brand/banner-${n}.png`, W, H, b + NAMES[n]);
if (dir) { // how YouTube crops them, at the sizes people see
  const img = (p) => `data:image/png;base64,${readFileSync(p).toString('base64')}`, bans = Object.keys(NAMES).map((n) => img(`brand/banner-${n}.png`)), lo = img('brand/logo.png');
  const crop = (ban, y, w) => `<svg x="40" y="${y}" width="${w * .58}" height="${423 * .58}" viewBox="${(W - w) / 2} 508 ${w} 423"><image href="${ban}" width="${W}" height="${H}"/></svg>`;
  const circ = (x, y, r) => `<clipPath id="c${r}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><image href="${lo}" x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" clip-path="url(#c${r})"/>`;
  await shot(`${dir}/brand_preview.png`, 1560, 1330, `<rect width="1560" height="1330" fill="#fff"/>${crop(bans[0], 20, 2560)}${crop(bans[1], 285, 2560)}${crop(bans[0], 550, 1546)}${crop(bans[1], 815, 1546)}<image href="${bans[0]}" x="960" y="1080" width="400"/>${circ(1220, 760, 200)}${circ(1450, 640, 48)}${circ(1450, 740, 24)}`);
}
await br.close();
