import React from 'react';
import {makeEpisode, Noise} from '../kit/Shell';
import {createScene, STOPS} from './scene';
import timing from './timing.json';

export const {Episode, FRAMES} = makeEpisode({n: '15', timing, stops: STOPS, bg: '#f6cfa8', subTop: .025, scene: createScene,
  Over: ({t}) => { const E = timing.events, on = t < .34 || (t >= E.b1 && t < E.b1e) || (t >= E.b2 && t < E.freeze) || t >= E.tail; return on ? <Noise t={t} text="BRRRRR" top={.055} size={205} /> : t >= E.horn && t < E.tail - .06 ? <Noise t={t} text="HOOONK" top={.705} colour="#ff8a5c" size={200} /> : null; },
});
