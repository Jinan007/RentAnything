// Cover (JPG, 1080x1920) for a finished episode: one caption-free frame plus a big line. usage: node tools/covers.mjs 12 [...]
import {createRequire} from 'module'; import {execFileSync} from 'child_process'; import fs from 'fs'; import os from 'os'; import path from 'path';
const {chromium} = createRequire(import.meta.url)('playwright');
export const EP = { // frame, lines, distance from the top, folder name (v, x: video and text when they are not out/Episode-N*)
  1: {f: 104, t: ['CARD', 'DECLINED'], y: 1330, n: 'Card Declined', v: 'ep01-elevenlabs.mp4'}, 2: {f: 215, t: ["WASN'T", 'FOR ME'], y: 1330, n: 'Wrong Wave', v: 'ep02.mp4'},
  3: {f: 690, t: ['5 MORE', 'MINUTES'], y: 1380, n: 'Five More Minutes', v: 'ep03.mp4'}, 4: {f: 375, t: ['ON MY WAY!'], y: 130, n: 'On My Way', v: 'ep04.mp4'},
  5: {f: 475, t: ['YOU TOO!'], y: 1560, n: 'You Too', v: 'ep05.mp4'}, 6: {f: 450, t: ['QUICK CALL?'], y: 1690, n: 'Quick Call', v: 'ep06.mp4'},
  7: {f: 475, t: ['BE A PLANT'], y: 130, n: 'Same Way', v: 'ep07.mp4'}, 8: {f: 500, t: ['HE SAW IT'], y: 1540, n: 'No Reply', v: 'ep08.mp4'}, 9: {f: 484, t: ['WHAT WAS', 'HIS NAME?'], y: 1500, n: 'Forgot The Name', v: 'Episode-9.mp4'},
  10: {f: 368, t: ['YOU', 'LIKE IT?'], y: 1230, n: 'Haircut'}, 11: {f: 42, t: ['SHE SAW', 'US PUSH'], y: 1370, n: 'Push Pull Door'},
  12: {f: 98, t: ['WE GOT HIM', 'NOTHING'], y: 1340, n: 'Christmas Gift', filter: 'brightness(1.25) saturate(1.15)'}, 13: {f: 300, t: ['WHY AM', 'I HERE?'], y: 250, n: 'Forgot Why'},
  14: {f: 400, t: ['NEW YEAR', 'NEW ME'], y: 70, n: 'New Year'},
  15: {f: 20, t: ['WHAT?'], y: 60, n: 'Say What'}, 16: {f: 2, t: ["DIDN'T BUY", 'ANYTHING'], y: 1480, n: 'Bought Nothing'}, 17: {f: 2, t: ['LOVE YOU,', 'BOSS'], y: 1480, n: 'Love You Boss'},
  18: {f: 2, t: ["IT'S FROM", '2016'], y: 60, n: 'Old Photo'}, 19: {f: 2, t: ['WHAT DO', 'I DO?'], y: 1480, n: 'Happy Birthday'},
  20: {f: 27, t: ["THAT WASN'T", 'ME'], y: 1380, n: 'Growling Stomach'}, 21: {f: 2, t: ['TOO FAR', 'AWAY'], y: 1480, n: 'Holding the Door'}, 22: {f: 2, t: ['ANY PLANS', 'THIS WEEKEND?'], y: 1480, n: 'Dentist'},
  23: {f: 2, t: ['ONE', 'PERCENT'], y: 1480, n: 'One Percent'}, 24: {f: 18, t: ['WHAT WAS', 'THAT?'], y: 60, n: 'Home Alone'}}; // 15 to 19: check the frames again after the real voices
const font = fs.readFileSync('node_modules/@fontsource/archivo-black/files/archivo-black-latin-400-normal.woff2').toString('base64'), b = await chromium.launch(), p = await b.newPage({viewport: {width: 1080, height: 1920}});
const md = fs.readFileSync('brand/youtube-text.md', 'utf8'), text = (n) => md.split(/^(?=# )/m).find((x) => x.startsWith(`# Episode ${n}\n`)).replaceAll('**', '').trim() + '\n';
for (const n of process.argv.slice(2)) {
  const e = EP[n], video = `out/${e.v ?? `Episode-${n}.mp4`}`, png = path.join(os.tmpdir(), `cover${n}.png`), slug = 'Milo-' + e.n.replaceAll(' ', '-'), dir = `out/Videos to post/Episode ${String(n).padStart(2, '0')} - ${e.n}`; fs.mkdirSync(dir, {recursive: true});
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(e.f / 30 + .005), '-i', video, '-frames:v', '1', png]);
  const line = (t, i, a) => `<div style="font-size:${Math.min(200, 1180 / t.length * 1.18)}px;color:${i === a.length - 1 ? '#ffd23f' : '#fff'}">${t}</div>`;
  await p.setContent(`<style>@font-face{font-family:A;src:url(data:font/woff2;base64,${font})}*{margin:0}div{font-family:A;line-height:1.02;letter-spacing:-4px;-webkit-text-stroke:36px #2b1a2a;paint-order:stroke fill}</style><img src="data:image/png;base64,${fs.readFileSync(png).toString('base64')}" style="position:absolute;width:1080px;filter:${e.filter ?? 'none'}"><section style="position:absolute;top:${e.y}px;width:1080px;text-align:center;transform:rotate(-3deg)">${e.t.map(line).join('')}</section>`);
  await p.evaluate(() => document.fonts.ready); await p.screenshot({path: `${dir}/${slug}-Cover.jpg`, type: 'jpeg', quality: 92});
  fs.copyFileSync(e.v ? `out/Episode-0${n}.mp4` : video, `${dir}/${slug}-HD.mp4`); fs.writeFileSync(`${dir}/${slug}-YouTube.txt`, text(n).replace(/\r?\n/g, '\r\n')); console.log(dir);
}
await b.close();
