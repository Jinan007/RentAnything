import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Episode, FRAMES} from './ep01/Episode';

registerRoot(() => <>
  <Composition id="Ep01" component={Episode} durationInFrames={FRAMES} fps={30} width={1080} height={1920} />
</>);
