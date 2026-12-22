import React, {useEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/archivo-black/latin-400.css';
import {createScene, E, FPS, H, STOPS, W} from './scene';
import timing from './timing.json';

const SHE_ASKS = timing.lines.find((l) => l.id === 'denise5')!.start - .04; // only Milo sees the confetti
export const FRAMES = Math.round(timing.duration * FPS);
const words = timing.lines.flatMap((l) => l.words.map((w, i) => ({...w, who: l.who, e: l.words[i + 1]?.s ?? l.end + .16}))).map((w, i, all) => ({...w, e: Math.min(w.e, all[i + 1]?.s ?? Infinity)}));

const Caption: React.FC<{t: number}> = ({t}) => {
  const w = words.find((x) => t >= x.s && t < x.e); if (!w) return null;
  const pop = Math.min(1, (t - w.s) / .1), s = .8 + .2 * pop + .08 * Math.sin(pop * Math.PI);
  return <div style={{position: 'absolute', top: H * .735, width: W, textAlign: 'center', transform: `scale(${s})`, font: '122px "Archivo Black", Arial', letterSpacing: -2, color: w.who === 'brain' ? '#ffd23f' : '#fff', WebkitTextStroke: '24px #2b1a2a', paintOrder: 'stroke fill', textTransform: 'uppercase'}}>{w.t.replace(/,$/, '')}</div>;
};

export const Episode: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, ref = useRef<HTMLCanvasElement>(null), draw = useRef<Promise<(f: number) => Promise<void>> | null>(null), queue = useRef<Promise<void>>(Promise.resolve());
  const [handle] = useState(() => delayRender('first frame'));
  useEffect(() => {
    const h = delayRender(`frame ${f}`, {timeoutInMilliseconds: 120000});
    draw.current ??= document.fonts.load('80px "Archivo Black"').then(() => createScene(ref.current!));
    queue.current = queue.current.then(async () => { await (await draw.current!)(f); }).then(() => { continueRender(h); continueRender(handle); }, (e) => cancelRender(e));
  }, [f, handle]);
  const up = (a: number, d: number) => Math.min(1, Math.max(0, (t - a) / d));
  const k = Math.max(...STOPS.map(([a, b]) => up(a, .18) * (1 - up(b, .12)))), flash = Math.max(...STOPS.map(([a]) => (t >= a ? 1 - up(a, .14) : 0)));
  const party = t - E.ding, green = party >= 0 ? .28 * (1 - up(E.ding + .25, .6)) : 0;
  return (
    <AbsoluteFill style={{background: '#f6cfa8'}}>
      <canvas ref={ref} width={W} height={H} style={{width: W, height: H}} />
      <AbsoluteFill style={{opacity: k, background: 'radial-gradient(ellipse 62% 46% at 50% 46%, rgba(18,20,48,0) 45%, rgba(18,20,48,.5) 100%)'}} />
      <AbsoluteFill style={{opacity: flash * .6, background: '#dfe8ff'}} />
      <AbsoluteFill style={{opacity: green, background: '#39d98a', mixBlendMode: 'multiply'}} />
      {party > .55 && t < SHE_ASKS ? <svg viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', opacity: 1 - up(E.ding + 1.7, .7)}}>
        {Array.from({length: 46}, (_, i) => { const r = (n: number) => { const x = Math.sin(i * 91.7 + n * 37.3) * 43758.5; return x - Math.floor(x); }, a = party - .55, x = 540 + (r(1) - .5) * 1500 * (1 - Math.exp(-a * 3)), y = 980 - (700 + 700 * r(2)) * a * 1.7 + 1100 * a * a;
          return <rect key={i} x={-14} y={-9} width={28} height={18} rx={3} fill={['#cf3a2f', '#2f8f88', '#f3c355', '#c85f86', '#5b7fb5'][i % 5]} stroke="#2b1a2a" strokeWidth={4} transform={`translate(${x} ${y}) rotate(${r(3) * 360 + a * 500 * (r(4) - .5)}) scale(1 ${Math.cos(a * 9 + i)})`} />; })}
      </svg> : null}
      <Caption t={t} />
      <Audio src={staticFile('ep01/mix.mp3')} />
    </AbsoluteFill>
  );
};
