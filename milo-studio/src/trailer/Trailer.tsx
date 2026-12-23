import React, {useLayoutEffect} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import '@fontsource/archivo-black/latin-400.css';
import {Shot, type Ep} from './Shot';
import {brand, button, card, type Card, INK, K, opening} from './stage';
import timing from './timing.json';

export const FPS = 30, FRAMES = Math.round(timing.duration * FPS);
type Frame = {z?: number; x?: number; y?: number; cap?: number; two?: boolean; top?: number}; // zoom, move the frame right / down, move the caption right
/** How each montage shot is framed: [16:9, 9:16]. The scene is filmed again for each, not cropped. */
const FRAMING: [Frame, Frame][] = [
  [{z: 1, x: .02, cap: -.13, top: .885}, {y: .1}], [{}, {}], [{x: .08, y: .05}, {}], [{y: .06}, {}], [{z: 1.08, x: -.06, y: .06}, {}], [{z: 1.35, x: .02, y: .06}, {}],
  [{z: 1.1}, {}], [{z: 1.25, x: .03, y: .1}, {}], [{z: 1.3, x: -.05, y: .1}, {}], [{z: .95, y: .06}, {z: .93, y: .05}], [{z: .88, y: .09}, {}], [{}, {}], [{y: .08}, {}], [{cap: .31}, {}], [{z: .92, cap: .27, two: true, top: .68}, {}],
];
const PLANS: Record<number, string> = {1: 'PLAN 1', 2: 'PLAN 2', 6: 'PLAN 17', 9: 'PLAN 48'};
const cl = (x: number) => Math.min(1, Math.max(0, x)), snap = (u: number, d = .13) => 1 - (1 - cl(u / d)) ** 3;

/** A new caption after each sentence; long sentences cut where the halves are most equal. */
const captions = timing.lines.flatMap((l) => {
  type W = (typeof l.words)[number]; const parts: W[][] = [[]]; for (const w of l.words) { parts[parts.length - 1].push(w); if (/[.!?]$/.test(w.t) && !w.t.endsWith('...')) parts.push([]); }
  return parts.filter((p) => p.length).map((p) => ({t: p.map((w) => w.t).join(' ').toUpperCase(), s: p[0].s, who: l.who, e: l.end + .14}));
}).map((c, i, all) => ({...c, s: i ? c.s : 0, e: Math.min(c.e, all[i + 1]?.s ?? Infinity, c.s < K.brand ? K.brand : 99)}))
  .map((c) => { const cut = timing.shots.map((s) => Math.round(s.at * FPS) / FPS).find((a) => a > c.s + .3 && a < c.e && c.e - a < .25); return cut ? {...c, e: cut - .001} : c; }); // never left hanging over the next shot
const shotAt = (t: number) => timing.shots.findIndex((s) => t >= s.at && t < s.end);
const Caption: React.FC<{t: number}> = ({t}) => {
  const {width: w, height: h} = useVideoConfig(), tall = h > w, c = captions.find((x) => t >= x.s && t < x.e); if (!c) return null;
  const n = shotAt(t), move = tall ? 0 : t >= K.milo && t < K.montage ? -.215 : t >= K.brand ? -.242 : n >= 0 ? FRAMING[n][0].cap ?? 0 : 0, k = snap(t - c.s, .1), pop = .8 + .2 * k + .08 * Math.sin(k * Math.PI);
  const o = n >= 0 && !tall ? FRAMING[n][0] : {}, two = (tall && c.t.length > 15) || !!o.two, words = c.t.split(' '); let cut = 1; for (let i = 1; i < words.length; i++) if (Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length) < Math.abs(words.slice(0, cut).join(' ').length - words.slice(cut).join(' ').length)) cut = i;
  const rows = two ? [words.slice(0, cut).join(' '), words.slice(cut).join(' ')] : [c.t], size = tall ? Math.min(112, 1240 / Math.max(...rows.map((r) => r.length))) : Math.min(t >= K.brand ? 78 : 92, (t >= K.milo && t < K.montage ? 1230 : 1900) / c.t.length);
  return <div style={{position: 'absolute', left: w * move, width: w, top: h * (tall ? .735 : o.top ?? .8), textAlign: 'center', transform: `scale(${pop})`, font: `${size}px/${size * 1.08}px "Archivo Black", Arial`, letterSpacing: -1.5, color: c.who === 'brain' ? '#ffd23f' : '#fff', WebkitTextStroke: `${size * .2}px ${INK}`, paintOrder: 'stroke fill'}}>{rows.map((r) => <div key={r}>{r}</div>)}</div>;
};
const Plan: React.FC<{t: number}> = ({t}) => {
  const {width: w, height: h} = useVideoConfig(), n = shotAt(t), text = PLANS[n]; if (!text) return null; const u = t - timing.shots[n].at - .06; if (u < 0) return null;
  return <div style={{position: 'absolute', ...(h > w ? {left: 70, top: n === 9 ? 700 : 220} : {right: 104, top: 84}), transform: `rotate(${h > w ? -7 : 6}deg) scale(${2 - snap(u, .12)})`, opacity: cl(u / .05), font: `${h > w ? 76 : 70}px "Archivo Black", Arial`, color: '#fff4dc', background: '#cf3a2f', border: `9px solid ${INK}`, borderRadius: 20, padding: '6px 28px 10px', boxShadow: `7px 9px 0 ${INK}`}}>{text}</div>;
};
/** id keeps two drawings on one page from borrowing each other's masks. */
const Svg: React.FC<{html: string; id?: string}> = ({html: raw, id = ''}) => { const html = id ? raw.replace(/id="/g, `id="${id}`).replace(/url\(#/g, `url(#${id}`) : raw; const {width: w, height: h} = useVideoConfig(); return <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} style={{position: 'absolute', inset: 0}} dangerouslySetInnerHTML={{__html: html}} />; };
const Clip: React.FC<{n: number}> = ({n}) => {
  const f = useCurrentFrame(), {width: w, height: h} = useVideoConfig(), s = timing.shots[n], q = FRAMING[n][h > w ? 1 : 0], u = f / FPS;
  return <AbsoluteFill style={{background: '#f6cfa8', transform: `scale(${1.07 - .07 * snap(u, .2)})`}}><Shot ep={s.ep as Ep} frame={Math.round(s.src * FPS) + f} w={w} h={h} zoom={q.z} x={q.x} y={q.y} /></AbsoluteFill>;
};
/** Cards push each other out: sideways in 16:9, upwards in 9:16. */
const Cards: React.FC<{t: number}> = ({t}) => {
  const {width: w, height: h} = useVideoConfig(), order: Card[] = ['milo', 'brain', 'denise', 'gus'], i = order.reduce((n, c, j) => (t >= K[c] ? j : n), 0), k = snap(t - K[order[i]], .2), tall = h > w;
  const move = (p: number) => (tall ? `translateY(${p * h}px)` : `translateX(${p * w}px)`);
  return <>{k < 1 ? <AbsoluteFill style={{transform: move(-k)}}><Svg id="last" html={i ? card(order[i - 1], t, w, h) : opening(t, w, h)} /></AbsoluteFill> : null}<AbsoluteFill style={{transform: move(1 - k)}}><Svg html={card(order[i], t, w, h)} /></AbsoluteFill></>;
};
export const Trailer: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, {width: w, height: h} = useVideoConfig();
  useLayoutEffect(() => { // never capture a frame before the drawings and captions are painted
    const wait = delayRender(`paint ${f}`); let n = 0; const tick = () => (++n < 3 ? requestAnimationFrame(tick) : continueRender(wait)); requestAnimationFrame(tick);
    return () => { n = 99; continueRender(wait); };
  }, [f]);
  const shot = t >= 29.15 && t < K.void + .3 ? 1 - cl((t - 29.2) / .3) : 0; // the photo flash becomes the dark
  return <AbsoluteFill style={{background: '#161e3b', overflow: 'hidden'}}>
    {t < K.milo ? <Svg html={opening(t, w, h)} /> : t < K.montage ? <Cards t={t} /> : t >= K.brand ? <Svg html={brand(t, w, h)} /> : t >= K.void ? <Svg html={button(t, w, h)} /> : null}
    {timing.shots.map((s, n) => <Sequence key={n} from={Math.round(s.at * FPS)} durationInFrames={Math.round(s.end * FPS) - Math.round(s.at * FPS)}><Clip n={n} /></Sequence>)}
    <AbsoluteFill style={{opacity: shot * .85, background: '#fff6e0'}} />
    <Plan t={t} /><Caption t={t} />
    <Audio src={staticFile('trailer/mix.mp3')} />
  </AbsoluteFill>;
};
