import React, {useEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/archivo-black/latin-400.css';
import {createScene, FPS, H, STOPS, W} from './scene';
import timing from './timing.json';
import {Subscribe} from '../subscribe';

export const FRAMES = Math.round(timing.duration * FPS);
/** Short phrases: a new one after each sentence, long sentences cut where the halves are most equal. */
const words = timing.lines.flatMap((l) => {
  const parts: (typeof l.words)[] = [[]]; for (const w of l.words) { parts[parts.length - 1].push(w); if (/[.!?]$/.test(w.t)) parts.push([]); }
  const len = (p: typeof l.words) => p.map((w) => w.t).join(' ').length;
  return parts.filter((p) => p.length).flatMap((p) => { if (len(p) <= 19) return [p]; const cost = (i: number) => Math.abs(len(p.slice(0, i)) - len(p.slice(i))) + (/^(of|the|a|and|to)$/i.test(p[i - 1].t) ? 9 : 0); let k = 1; for (let i = 1; i < p.length; i++) if (cost(i) < cost(k)) k = i; return [p.slice(0, k), p.slice(k)]; })
    .map((p) => ({t: p.map((w) => w.t).join(' '), s: p[0].s, who: l.who, e: l.end + .16}));
}).map((w, i, all) => ({...w, e: Math.min(w.e, all[i + 1]?.s ?? Infinity)}));
const Caption: React.FC<{t: number}> = ({t}) => {
  const w = words.find((x) => t >= x.s && t < x.e); if (!w) return null;
  const pop = Math.min(1, (t - w.s) / .1), s = .8 + .2 * pop + .08 * Math.sin(pop * Math.PI);
  return <div style={{position: 'absolute', top: H * .735, height: 150, lineHeight: '150px', width: W, textAlign: 'center', transform: `scale(${s})`, font: `${Math.min(122, 1330 / w.t.length)}px "Archivo Black", Arial`, letterSpacing: -2, color: w.who === 'brain' ? '#ffd23f' : '#fff', WebkitTextStroke: '24px #2b1a2a', paintOrder: 'stroke fill', textTransform: 'uppercase'}}>{w.t.replace(/,$/, '')}</div>;
};

export const Episode: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, ref = useRef<HTMLCanvasElement>(null), draw = useRef<Promise<(f: number) => Promise<void>> | null>(null), queue = useRef<Promise<void>>(Promise.resolve());
  const [handle] = useState(() => delayRender('first frame'));
  useEffect(() => {
    const h = delayRender(`frame ${f}`, {timeoutInMilliseconds: 120000});
    draw.current ??= document.fonts.load('80px "Archivo Black"').then(() => createScene(ref.current!));
    queue.current = queue.current.then(async () => { await (await draw.current!)(f); for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(r)); }).then(() => { continueRender(h); continueRender(handle); }, (e) => cancelRender(e));
  }, [f, handle]);
  const up = (a: number, d: number) => Math.min(1, Math.max(0, (t - a) / d));
  const k = Math.max(...STOPS.map(([a, b]) => up(a, .18) * (1 - up(b, .12)))), flash = Math.max(...STOPS.map(([a]) => (t >= a ? 1 - up(a, .14) : 0))), snap = t >= timing.events.flash ? 1 - up(timing.events.flash, .22) : 0;
  return (
    <AbsoluteFill style={{background: '#f6cfa8'}}>
      <canvas ref={ref} width={W} height={H} style={{width: W, height: H}} />
      <AbsoluteFill style={{opacity: k, background: 'radial-gradient(ellipse 62% 46% at 50% 46%, rgba(18,20,48,0) 45%, rgba(18,20,48,.38) 100%)'}} />
      <AbsoluteFill style={{opacity: flash * .6, background: '#dfe8ff'}} />
      <AbsoluteFill style={{opacity: snap * .75, background: '#fffbe8'}} />
      <Caption t={t} />
      <Subscribe t={t} from={timing.lines[timing.lines.length - 1].end} />
      <Audio src={staticFile('ep05/mix.mp3')} />
    </AbsoluteFill>
  );
};
