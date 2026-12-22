import React, {useEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/archivo-black/latin-400.css';
import {createScene, FPS, FREEZE, H, W} from './scene';
import timing from './timing.json';

export const FRAMES = Math.round(timing.duration * FPS);
const words = timing.lines.flatMap((l) => l.words.map((w, i) => ({...w, who: l.who, e: l.words[i + 1]?.s ?? l.end + .16}))).map((w, i, all) => ({...w, e: Math.min(w.e, all[i + 1]?.s ?? Infinity)}));

const Caption: React.FC<{t: number}> = ({t}) => {
  const w = words.find((x) => t >= x.s && t < x.e); if (!w) return null;
  const pop = Math.min(1, (t - w.s) / .1), s = .8 + .2 * pop + .08 * Math.sin(pop * Math.PI);
  return <div style={{position: 'absolute', top: H * .735, width: W, textAlign: 'center', transform: `scale(${s})`, font: '122px "Archivo Black", Arial', letterSpacing: -2, color: w.who === 'brain' ? '#ffd23f' : '#fff', WebkitTextStroke: '24px #2b1a2a', paintOrder: 'stroke fill', textTransform: 'uppercase'}}>{w.t}</div>;
};

export const Episode: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS, ref = useRef<HTMLCanvasElement>(null), draw = useRef<Promise<(f: number) => Promise<void>> | null>(null), queue = useRef<Promise<void>>(Promise.resolve());
  const [handle] = useState(() => delayRender('first frame'));
  useEffect(() => {
    const h = delayRender(`frame ${f}`, {timeoutInMilliseconds: 120000});
    draw.current ??= document.fonts.load('80px "Archivo Black"').then(() => createScene(ref.current!));
    queue.current = queue.current.then(async () => { await (await draw.current!)(f); }).then(() => { continueRender(h); continueRender(handle); }, (e) => cancelRender(e));
  }, [f, handle]);
  const k = Math.min(1, Math.max(0, (t - FREEZE) / .2)), flash = t >= FREEZE ? Math.max(0, 1 - (t - FREEZE) / .16) : 0;
  return (
    <AbsoluteFill style={{background: '#f6cfa8'}}>
      <canvas ref={ref} width={W} height={H} style={{width: W, height: H}} />
      <AbsoluteFill style={{opacity: k, background: 'radial-gradient(ellipse 62% 46% at 50% 46%, rgba(18,20,48,0) 45%, rgba(18,20,48,.55) 100%)'}} />
      <AbsoluteFill style={{opacity: flash * .6, background: '#dfe8ff'}} />
      <Caption t={t} />
      <Audio src={staticFile('ep01/mix.mp3')} />
    </AbsoluteFill>
  );
};
