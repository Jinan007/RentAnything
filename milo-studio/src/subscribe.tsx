import React from 'react';
const W = 1080, H = 1920;

/** Right after the punchline, gone when the video starts again: one clear reason to come back. from = end of the last spoken line. */
export const Subscribe: React.FC<{t: number; from: number; who?: string; top?: number}> = ({t, from, who = 'Brain', top = .105}) => {
  const a = t - from - .04; if (a < 0) return null;
  const pop = (d: number) => { const k = Math.min(1, Math.max(0, (a - d) / .16)); return k + .16 * Math.sin(k * Math.PI); }, press = a > .62 && a < .78 ? .93 : 1;
  const text: React.CSSProperties = {font: '62px "Archivo Black", Arial', letterSpacing: -1, color: '#fff', WebkitTextStroke: '18px #2b1a2a', paintOrder: 'stroke fill', whiteSpace: 'nowrap'};
  return <div style={{position: 'absolute', top: H * top, width: W, textAlign: 'center'}}>
    <div style={{display: 'inline-block', transform: `scale(${pop(0) * press}) rotate(-2deg)`, background: '#e2231a', border: '9px solid #2b1a2a', borderRadius: 34, padding: '14px 46px 18px', font: '92px "Archivo Black", Arial', letterSpacing: -2, color: '#fff', lineHeight: 1}}>SUBSCRIBE</div>
    <div style={{...text, marginTop: 22, transform: `scale(${pop(.1)})`}}>to see what <span style={{color: '#ffd23f'}}>{who}</span> does next</div>
  </div>;
};
