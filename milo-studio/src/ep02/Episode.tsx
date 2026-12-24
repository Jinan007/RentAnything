import React, {useEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/archivo-black/latin-400.css';
import {createScene, E, FPS, H, STOPS, W} from './scene';
import timing from './timing.json';
import {Subscribe} from '../subscribe';

export const FRAMES = Math.round(timing.duration * FPS);
/** Two or three words at a time: readable, and never a lone "a". */
const words = timing.lines.flatMap((l) => {
  const out: {t: string; s: number; who: string; e: number}[] = [];
  for (const w of l.words) { const p = out[out.length - 1]; if (p && (p.t + ' ' + w.t).length <= 18) p.t += ' ' + w.t; else out.push({...w, who: l.who, e: l.end + .16}); }
  return out;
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
  const k = Math.max(...STOPS.map(([a, b]) => up(a, .18) * (1 - up(b, .12)))), flash = Math.max(...STOPS.map(([a]) => (t >= a ? 1 - up(a, .14) : 0)));
  return (
    <AbsoluteFill style={{background: '#f6cfa8'}}>
      <canvas ref={ref} width={W} height={H} style={{width: W, height: H}} />
      <AbsoluteFill style={{opacity: k, background: 'radial-gradient(ellipse 62% 46% at 50% 46%, rgba(18,20,48,0) 45%, rgba(18,20,48,.38) 100%)'}} />
      <AbsoluteFill style={{opacity: flash * .6, background: '#dfe8ff'}} />
      {t >= E.away + .4 && t < Math.min(E.stop2 + .1, timing.lines.find((l) => l.id === 'denise2')!.start - .3) - .001 ? <div style={{position: 'absolute', top: H * .16, width: W, textAlign: 'center', transform: `rotate(-2deg) scale(${.8 + .2 * up(E.away + .4, .1)})`}}><span style={{font: '66px "Archivo Black", Arial', color: '#2b1a2a', background: '#ffd23f', border: '10px solid #2b1a2a', borderRadius: 18, padding: '10px 30px', whiteSpace: 'nowrap'}}>ONE BUS RIDE LATER</span></div> : null}
      <Caption t={t} />
      <Subscribe t={t} from={timing.lines[timing.lines.length - 1].end} />
      <Audio src={staticFile('ep02/mix.mp3')} />
    </AbsoluteFill>
  );
};
