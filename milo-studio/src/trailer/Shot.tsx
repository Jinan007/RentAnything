import React, {useEffect, useRef, useState} from 'react';
import {cancelRender, continueRender, delayRender} from 'remotion';
import * as ep01 from '../ep01/scene'; import * as ep02 from '../ep02/scene'; import * as ep03 from '../ep03/scene'; import * as ep04 from '../ep04/scene';
import * as ep05 from '../ep05/scene'; import * as ep06 from '../ep06/scene'; import * as ep07 from '../ep07/scene'; import * as ep08 from '../ep08/scene';
import {framing} from './view';

const EPS = {ep01, ep02, ep03, ep04, ep05, ep06, ep07, ep08};
export type Ep = keyof typeof EPS;
/** A real episode scene, filmed again for this frame. frame = the episode's own frame. */
export const Shot: React.FC<{ep: Ep; frame: number; w: number; h: number; zoom?: number; x?: number; y?: number}> = ({ep, frame, w, h, zoom = 1, x = 0, y = 0}) => {
  const ref = useRef<HTMLCanvasElement>(null), lens = useRef({zoom, x, y}), draw = useRef<Promise<(f: number) => Promise<void>> | null>(null), queue = useRef<Promise<void>>(Promise.resolve());
  const [handle] = useState(() => delayRender('first frame', {timeoutInMilliseconds: 120000}));
  useEffect(() => {
    const h0 = delayRender(`${ep} ${frame}`, {timeoutInMilliseconds: 120000});
    draw.current ??= document.fonts.load('80px "Archivo Black"').then(() => EPS[ep].createScene(ref.current!, {w, h, lens: (cam) => framing(w, h, lens.current.zoom, lens.current.x, lens.current.y)(cam)}));
    queue.current = queue.current.then(async () => { const d = await draw.current!; lens.current = {zoom, x, y}; await d(frame);
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))); }) // let the page finish painting, or a caption can miss the first frame of a shot
     .then(() => { continueRender(h0); continueRender(handle); }, (e) => cancelRender(e));
  }, [ep, frame, zoom, x, y, w, h, handle]);
  const t = frame / 30, up = (a: number, d: number) => Math.min(1, Math.max(0, (t - a) / d));
  const k = Math.max(...EPS[ep].STOPS.map(([a, b]) => up(a, .18) * (1 - up(b, .12)))); // the freeze goes dark at the edges, as in the episodes
  return <div style={{position: 'absolute', inset: 0}}><canvas ref={ref} width={w} height={h} style={{width: w, height: h}} />
    <div style={{position: 'absolute', inset: 0, opacity: k, background: 'radial-gradient(ellipse 62% 56% at 50% 46%, rgba(18,20,48,0) 45%, rgba(18,20,48,.38) 100%)'}} /></div>;
};
