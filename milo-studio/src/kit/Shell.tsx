import React, {useEffect, useRef, useState} from 'react';
import {AbsoluteFill, Audio, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import '@fontsource/archivo-black/latin-400.css';
import {FPS, H, W, type Timing} from './stage';
import {Subscribe} from '../subscribe';

type Opt = {n: string; timing: Timing<Record<string, number>>; stops: number[][]; bg: string; subTop?: number; scene: (c: HTMLCanvasElement) => (f: number) => Promise<void>; Over?: React.FC<{t: number}>};
/** Captions, freezes, the subscribe line and sound around a scene. */
export function makeEpisode({n, timing, stops, bg, subTop, scene, Over}: Opt): {Episode: React.FC; FRAMES: number} {
  const words = timing.lines.flatMap((l) => {
    const parts: (typeof l.words)[] = [[]]; for (const w of l.words) { parts[parts.length - 1].push(w); if (/[.!?]$/.test(w.t)) parts.push([]); }
    const len = (p: typeof l.words) => p.map((w) => w.t).join(' ').length;
    return parts.filter((p) => p.length).flatMap((p) => { if (len(p) <= 19) return [p]; const cost = (i: number) => Math.abs(len(p.slice(0, i)) - len(p.slice(i))) + (/^(of|the|a|and|to)$/i.test(p[i - 1].t) ? 9 : 0); let k = 1; for (let i = 1; i < p.length; i++) if (cost(i) < cost(k)) k = i; return [p.slice(0, k), p.slice(k)]; })
      .map((p) => ({t: p.map((w) => w.t).join(' '), s: p[0] === l.words[0] ? l.start - .001 : p[0].s, who: l.who, e: l.end + .16}));
  }).map((w, i, all) => ({...w, e: (all[i + 1]?.s ?? Infinity) < w.e + .1 ? all[i + 1].s : w.e}));
  const Caption: React.FC<{t: number}> = ({t}) => {
    const w = words.find((x) => t >= x.s && t < x.e); if (!w) return null; const pop = Math.min(1, (t - w.s) / .1), s = .8 + .2 * pop + .08 * Math.sin(pop * Math.PI);
    return <div style={{position: 'absolute', top: H * .735, height: 150, lineHeight: '150px', width: W, textAlign: 'center', transform: `scale(${s})`, font: `${Math.min(122, 1330 / w.t.length)}px "Archivo Black", Arial`, letterSpacing: -2, color: w.who === 'brain' ? '#ffd23f' : '#fff', WebkitTextStroke: '24px #2b1a2a', paintOrder: 'stroke fill', textTransform: 'uppercase'}}>{w.t.replace(/,$/, '')}</div>;
  };
  const Episode: React.FC = () => {
    const f = useCurrentFrame(), t = f / FPS, ref = useRef<HTMLCanvasElement>(null), draw = useRef<Promise<(f: number) => Promise<void>> | null>(null), queue = useRef<Promise<void>>(Promise.resolve()), [handle] = useState(() => delayRender('first frame'));
    useEffect(() => {
      const h = delayRender(`frame ${f}`, {timeoutInMilliseconds: 120000}); draw.current ??= document.fonts.load('80px "Archivo Black"').then(() => scene(ref.current!));
      queue.current = queue.current.then(async () => { await (await draw.current!)(f); for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(r)); }).then(() => { continueRender(h); continueRender(handle); }, (e) => cancelRender(e));
    }, [f, handle]);
    const up = (a: number, d: number) => Math.min(1, Math.max(0, (t - a) / d)), k = Math.max(0, ...stops.map(([a, b]) => up(a, .18) * (1 - up(b, .12)))), flash = Math.max(0, ...stops.map(([a]) => (t >= a ? 1 - up(a, .14) : 0)));
    return <AbsoluteFill style={{background: bg}}>
      <canvas ref={ref} width={W} height={H} style={{width: W, height: H}} />
      <AbsoluteFill style={{opacity: k, background: 'radial-gradient(ellipse 62% 46% at 50% 46%, rgba(18,20,48,0) 45%, rgba(18,20,48,.38) 100%)'}} /><AbsoluteFill style={{opacity: flash * .6, background: '#dfe8ff'}} />
      {Over ? <Over t={t} /> : null}<Caption t={t} />{t < timing.events.tail ? <Subscribe t={t} from={timing.lines[timing.lines.length - 1].end} top={subTop} /> : null}
      <Audio src={staticFile(`ep${n}/mix.mp3`)} />
    </AbsoluteFill>;
  };
  return {Episode, FRAMES: Math.round(timing.duration * FPS)};
}
/** A loud noise, written big. */
export const Noise: React.FC<{text: string; top: number; t: number; colour?: string; size?: number}> = ({text, top, t, colour = '#ffd23f', size = 250}) => <div style={{position: 'absolute', top: H * top, width: W, textAlign: 'center', whiteSpace: 'nowrap', font: `${size}px "Archivo Black", Arial`, lineHeight: 1, letterSpacing: -8, color: colour, WebkitTextStroke: '44px #2b1a2a', paintOrder: 'stroke fill', transform: `translate(${9 * Math.sin(t * 97)}px, ${8 * Math.cos(t * 83)}px) rotate(${-5 + 1.6 * Math.sin(t * 71)}deg)`}}>{text}</div>;
