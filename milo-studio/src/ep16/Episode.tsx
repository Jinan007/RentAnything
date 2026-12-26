import React from 'react';
import {makeEpisode} from '../kit/Shell';
import {createScene, STOPS} from './scene';
import timing from './timing.json';

export const {Episode, FRAMES} = makeEpisode({n: '16', timing, stops: STOPS, bg: '#f6cfa8', scene: createScene, subTop: .03,
});
