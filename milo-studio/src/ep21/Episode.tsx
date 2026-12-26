import 'react';
import {makeEpisode} from '../kit/Shell';
import {createScene, STOPS} from './scene';
import timing from './timing.json';

export const {Episode, FRAMES} = makeEpisode({n: '21', timing, stops: STOPS, bg: '#f6cfa8', subTop: 0.03, scene: createScene,
});
