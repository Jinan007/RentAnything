// Exports every character, expression and held prop as an SVG, plus overview pictures. usage: node tools/export_library.mjs <out dir>
import {mkdirSync, writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {EXPR, C, resetIds, miloFront, miloSide, brainFront, extra, libraryCard, candle, apron, plates, napkin, camera, pyjamas, sleepMask, tear, funeralHat, partyHat, headset, movingBox, sorryCake, chairBack} from '../src/characters/draw.js';
const out = process.argv[2]; mkdirSync(out, {recursive: true});
const svg = (box, s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}">${s}</svg>`, BODY = '-330 -330 660 800', all = [];
const save = (name, box, fn) => { resetIds(); const s = svg(box, fn()); writeFileSync(`${out}/${name}.svg`, s); all.push([name, s]); };
const BRAIN = ['certain', 'selling', 'scheming', 'whisper', 'offended', 'victory'], MILO = Object.keys(EXPR).filter((e) => !BRAIN.includes(e));
for (const e of MILO) save(`milo_${e}`, BODY, () => miloFront({expr: e}));
save('milo_with_brain', BODY, () => miloFront({expr: 'panic', arms: 'shrug', brain: brainFront({expr: 'selling', arms: 'point'})}));
save('milo_side', BODY, () => miloSide({expr: 'dying', brain: brainFront()}));
for (const e of BRAIN) save(`brain_${e}`, BODY, () => brainFront({expr: e, arms: {selling: 'point', whisper: 'point', victory: 'open', offended: 'open'}[e] ?? 'tie'}));
for (const w of ['denise', 'grandma', 'bigguy', 'teen', 'office']) for (const e of ['stare', ...(w === 'grandma' ? ['sweet'] : [])]) save(`${w}_${e}`, BODY, () => extra(w, {expr: e}));
// costumes from episodes 5 and 6
const LOW = [[[-98, 172], [-186, 280], [-140, 366]], [[98, 172], [186, 280], [140, 366]]], CARRY = [[[-98, 172], [-168, 268], [-222, 232]], [[98, 172], [168, 268], [222, 232]]];
save('ep05_milo_waiter', '-350 -380 700 850', () => miloFront({expr: 'panic', arms: CARRY, under: apron(), front: plates(-218, 198, 4, -2, 'burger') + plates(218, 198, 4, 2, 'pasta'), on: plates(0, -172, 2, 0, 'cake', 92)}));
save('ep05_brain_camera', BODY, () => brainFront({expr: 'selling', arms: 'tie', on: napkin() + camera(122, 92)}));
save('ep05_gus_pyjamas', BODY, () => extra('bigguy', {expr: 'stare', under: pyjamas(), on: sleepMask()}));
save('ep06_brain_funeral', BODY, () => brainFront({expr: 'certain', on: funeralHat(0)}));
save('ep06_milo_farewell', '-350 -380 700 850', () => miloFront({expr: 'fake', arms: LOW, front: movingBox(0, 366, 0, 1.04) + sorryCake(0, 306, 0, .74), on: partyHat()}));
save('ep06_denise_boss', BODY, () => extra('denise', {expr: 'stare', on: headset()}));
save('ep06_gus_sobbing', BODY, () => extra('bigguy', {expr: {...EXPR.stare, mouth: 'sad'}, on: tear(-66, 88) + tear(70, 98)}));
save('prop_office_chair', '-130 -150 260 400', () => chairBack(0, 0));
save('prop_library_card', '-110 -80 220 160', () => libraryCard(0, 0, 0)); save('prop_candle', '-90 -110 180 210', () => candle(0, 0));
try {
  const {chromium} = createRequire(import.meta.url)('playwright'), b = await chromium.launch(), pg = await b.newPage({viewport: {width: 1500, height: 800}});
  await pg.setContent(`<body style="margin:0;background:#f7e6cf;display:grid;grid-template-columns:repeat(6,1fr);gap:10px;padding:20px;font:700 17px Arial;color:${C.ink};text-align:center">${all.map(([n, s]) => `<div><img style="height:240px;max-width:100%" src="data:image/svg+xml,${encodeURIComponent(s)}"><br>${n}</div>`).join('')}`);
  await pg.screenshot({path: `${out}/overview.png`, fullPage: true}); await b.close();
} catch (e) { console.log('no overview picture:', String(e).split('\n')[0]); }
console.log(all.length, 'files');
