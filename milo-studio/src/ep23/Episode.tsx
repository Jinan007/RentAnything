import React from 'react';
import {makeEpisode, Noise} from '../kit/Shell';
import {createScene, STOPS} from './scene';
import timing from './timing.json';

export const {Episode, FRAMES} = makeEpisode({n: '23', timing, stops: STOPS, bg: '#f6cfa8', subTop: 0.03, scene: createScene,
  Over: ({t}) => { const E = timing.events; return t >= E.zap && t < E.zap + .45 ? <Noise t={t} text="ZAP!" top={.05} size={270} /> : null; },
});
