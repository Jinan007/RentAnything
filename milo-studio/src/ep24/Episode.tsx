import React from 'react';
import {makeEpisode, Noise} from '../kit/Shell';
import {createScene, STOPS} from './scene';
import timing from './timing.json';

export const {Episode, FRAMES} = makeEpisode({n: '24', timing, stops: STOPS, bg: '#f6cfa8', subTop: 0.03, scene: createScene,
  Over: ({t}) => { const E = timing.events; return t < .55 || t >= E.tail || (t >= E.thump && t < E.thump + .62) ? <Noise t={t} text="THUMP" top={.05} size={250} /> : null; },
});
