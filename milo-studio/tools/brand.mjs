// Channel pictures: brand/logo.png (800x800, safe inside a circle) and brand/banner.png (2560x1440). usage: node tools/brand.mjs [preview dir]
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {EXPR, C, miloFront, brainFront, extra} from '../src/characters/draw.js';
const {chromium} = createRequire(import.meta.url)('playwright');
const font = readFileSync(new URL('../node_modules/@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2', import.meta.url)).toString('base64');
const at = (x, y, k, s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`, look = (e, x, y) => ({...EXPR[e], look: [x, y]});
const rays = (cx, cy, r, fill, n = 14) => Array.from({length: n}, (_, i) => { const a = i / n * 6.2832, b = (i + .5) / n * 6.2832; return `<path d="M${cx},${cy} L${cx + r * Math.cos(a)},${cy + r * Math.sin(a)} L${cx + r * Math.cos(b)},${cy + r * Math.sin(b)}Z" fill="${fill}"/>`; }).join('');
const word = (x, y, size, t, fill, w = size * .17, anchor = 'start') => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${fill}" stroke="${C.ink}" stroke-width="${w}" stroke-linejoin="round" paint-order="stroke" letter-spacing="${-size * .02}">${t}</text>`;
const milo = (expr, arms, bexpr, barms, tilt) => miloFront({expr, arms, head: [0, 0, tilt], brain: brainFront({expr: bexpr, arms: barms, head: 4})});

const logo = `<rect width="800" height="800" fill="#2f8f88"/>${rays(400, 420, 700, '#3a9f97')}${at(322, 452, 1.42, milo('fake', 'hang', 'selling', 'point', -4))}`;

const W = 2560, H = 1440;
const lamp = (x, y) => `<path d="M${x},0 V${y}" stroke="${C.ink}" stroke-width="8"/><path d="M${x - 105},${y + 92} Q${x - 80},${y} ${x},${y} Q${x + 80},${y} ${x + 105},${y + 92}Z" fill="#d8604c" stroke="${C.ink}" stroke-width="10" stroke-linejoin="round"/><path d="M${x - 42},${y + 97} a42,34 0 0 0 84,0Z" fill="#fff1c9" stroke="${C.ink}" stroke-width="8"/>`;
const person = (who, x, y, k, e, tilt) => at(x, y, k, extra(who, {expr: e, head: [0, 0, tilt]}));
let b = `<rect width="${W}" height="${H}" fill="#9ccfc6"/><rect y="372" width="${W}" height="70" fill="#f4ead6"/>` + rays(1700, 740, 1900, 'rgba(255,250,240,.16)', 22);
b += lamp(330, 150) + lamp(1280, 210) + lamp(2230, 150);
b += person('teen', 385, 742, .82, look('stare', 14, 2), 7) + person('denise', 125, 765, .98, look('stare', 15, 2), 3);
b += person('office', 2215, 742, .82, look('stare', -14, 2), -6) + person('bigguy', 2420, 765, .98, look('stare', -15, 2), -4);
b += at(1712, 742, 1.1, milo('fake', 'hang', 'selling', 'point', -4));
b += `<rect y="1090" width="${W}" height="60" fill="#f4ead6" stroke="${C.ink}" stroke-width="10"/><rect x="-10" y="1150" width="${W + 20}" height="320" fill="#e58f8a" stroke="${C.ink}" stroke-width="10"/>`;
b += word(590, 680, 168, 'MILO', '#f3c355', 30) + word(590, 820, 118, 'OVERTHINKS', '#fffaf0', 26);
b += `<rect x="590" y="850" width="520" height="66" rx="33" fill="${C.ink}"/><text x="850" y="897" font-size="38" text-anchor="middle" fill="#ffd23f">IT’S FINE. IT’S FINE.</text>`;

const br = await chromium.launch(), pg = await br.newPage();
const shot = async (path, w, h, s) => { await pg.setViewportSize({width: w, height: h}); await pg.setContent(`<style>@font-face{font-family:AB;src:url(data:font/woff2;base64,${font})}body{margin:0}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" font-family="AB">${s}</svg>`); await pg.evaluate(() => document.fonts.load('80px AB').then(() => document.fonts.ready)); await pg.screenshot({path}); };
await shot('brand/logo.png', 800, 800, logo); await shot('brand/banner.png', W, H, b);
const dir = process.argv[2];
if (dir) { // how YouTube crops them
  const img = (p) => `data:image/png;base64,${readFileSync(p).toString('base64')}`, ban = img('brand/banner.png'), lo = img('brand/logo.png');
  const crop = (y, w, label) => `<text x="40" y="${y - 14}" font-size="26" fill="#333">${label}</text><svg x="40" y="${y}" width="${w * .55}" height="${423 * .55}" viewBox="${(W - w) / 2} 508 ${w} 423"><image href="${ban}" width="${W}" height="${H}"/></svg>`;
  const circ = (x, y, r) => `<clipPath id="c${r}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><image href="${lo}" x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" clip-path="url(#c${r})"/>`;
  await shot(`${dir}/brand_preview.png`, 1500, 1000, `<rect width="1500" height="1000" fill="#fff"/>${crop(50, 2560, 'Computer')}${crop(340, 1546, 'Phone')}${circ(1180, 460, 140)}${circ(1400, 400, 48)}${circ(1400, 500, 20)}<image href="${ban}" x="40" y="620" width="620"/>`);
}
await br.close();
