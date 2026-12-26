import React from 'react';
import {makeEpisode, Noise} from '../kit/Shell';
import {createScene, STOPS} from './scene';
import timing from './timing.json';

export const {Episode, FRAMES} = makeEpisode({n: '20', timing, stops: STOPS, bg: '#f6cfa8', subTop: 0.03, scene: createScene,
  Over: ({t}) => { const E = timing.events, g = t < E.quiet || t >= E.tail || (t >= E.growl2 && t < E.freeze2) || (t >= E.growl3 && t < E.growl3 + .9); return g ? <Noise t={t} text="GRRRRR" top={t >= E.growl3 && t < E.tail ? .06 : .69} size={215} colour="#a6e06a" /> : t >= E.unfreeze + .08 && t < E.stop ? <Noise t={t} text="EEEEK" top={.69} size={230} /> : t >= E.bite && t < E.bite + .6 ? <Noise t={t} text="CRUNCH" top={.69} size={215} /> : null; },
});
