// Cover (JPG, 1080x1920) for a finished episode: one caption-free frame plus a big line. usage: node tools/covers.mjs 12 [...]
import {createRequire} from 'module'; import {execFileSync} from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path';
const {chromium} = createRequire(import.meta.url)('playwright');
export const EP = { // frame, lines, distance from the top, folder name
  10: {f: 368, t: ['YOU', 'LIKE IT?'], y: 1230, n: 'Haircut'}, 11: {f: 42, t: ['SHE SAW', 'US PUSH'], y: 1370, n: 'Push Pull Door'},
  12: {f: 98, t: ['WE GOT HIM', 'NOTHING'], y: 1340, n: 'Christmas Gift', filter: 'brightness(1.25) saturate(1.15)'}, 13: {f: 300, t: ['WHY AM', 'I HERE?'], y: 250, n: 'Forgot Why'},
  14: {f: 400, t: ['NEW YEAR', 'NEW ME'], y: 250, n: 'New Year'}};
const font = fs.readFileSync('node_modules/@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2').toString('base64'), b = await chromium.launch(), p = await b.newPage({viewport: {width: 1080, height: 1920}});
for (const n of process.argv.slice(2)) {
  const e = EP[n], png = path.join(os.tmpdir(), `cover${n}.png`), slug = 'Milo-' + e.n.replaceAll(' ', '-'), dir = `out/Videos to post/Episode ${n} - ${e.n}`; fs.mkdirSync(dir, {recursive: true});
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(e.f / 30 + .005), '-i', `out/Episode-${n}.mp4`, '-frames:v', '1', png]);
  const line = (t, i) => `<div style="font-size:${Math.min(200, 1180 / t.length * 1.18)}px;color:${i ? '#ffd23f' : '#fff'}">${t}</div>`;
  await p.setContent(`<style>@font-face{font-family:A;src:url(data:font/woff2;base64,${font})}*{margin:0}div{font-family:A;line-height:1.02;letter-spacing:-4px;-webkit-text-stroke:36px #2b1a2a;paint-order:stroke fill}</style><img src="data:image/png;base64,${fs.readFileSync(png).toString('base64')}" style="position:absolute;width:1080px;filter:${e.filter ?? 'none'}"><section style="position:absolute;top:${e.y}px;width:1080px;text-align:center;transform:rotate(-3deg)">${e.t.map(line).join('')}</section>`);
  await p.evaluate(() => document.fonts.ready); await p.screenshot({path: `${dir}/${slug}-Cover.jpg`, type: 'jpeg', quality: 92});
  fs.copyFileSync(`out/Episode-${n}.mp4`, `${dir}/${slug}-HD.mp4`); fs.writeFileSync(`${dir}/${slug}-YouTube.txt`, fs.readFileSync(`out/Episode-${n}-YouTube-text.txt`, 'utf8').replace(/\r?\n/g, '\r\n')); console.log(dir);
}
await b.close();
