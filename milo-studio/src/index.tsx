import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {Episode, FRAMES} from './ep01/Episode';
import {Episode as Episode02, FRAMES as FRAMES02} from './ep02/Episode';
import {Episode as Episode03, FRAMES as FRAMES03} from './ep03/Episode';
import {Episode as Episode04, FRAMES as FRAMES04} from './ep04/Episode';
import {Episode as Episode05, FRAMES as FRAMES05} from './ep05/Episode';
import {Episode as Episode06, FRAMES as FRAMES06} from './ep06/Episode';
import {Episode as Episode08, FRAMES as FRAMES08} from './ep08/Episode';
import {Episode as Episode07, FRAMES as FRAMES07} from './ep07/Episode';
import {Episode as Episode09, FRAMES as FRAMES09} from './ep09/Episode';
import {Episode as Episode10, FRAMES as FRAMES10} from './ep10/Episode';
import {Episode as Episode11, FRAMES as FRAMES11} from './ep11/Episode';
import {Episode as Episode12, FRAMES as FRAMES12} from './ep12/Episode';
import {Episode as Episode13, FRAMES as FRAMES13} from './ep13/Episode';
import {Episode as Episode14, FRAMES as FRAMES14} from './ep14/Episode';
import {Episode as Episode15, FRAMES as FRAMES15} from './ep15/Episode';
import {Episode as Episode16, FRAMES as FRAMES16} from './ep16/Episode';
import {Episode as Episode17, FRAMES as FRAMES17} from './ep17/Episode';
import {Episode as Episode18, FRAMES as FRAMES18} from './ep18/Episode';
import {Episode as Episode19, FRAMES as FRAMES19} from './ep19/Episode';
import {Episode as Episode20, FRAMES as FRAMES20} from './ep20/Episode';
import {Episode as Episode21, FRAMES as FRAMES21} from './ep21/Episode';
import {Episode as Episode22, FRAMES as FRAMES22} from './ep22/Episode';
import {Episode as Episode23, FRAMES as FRAMES23} from './ep23/Episode';
import {Episode as Episode24, FRAMES as FRAMES24} from './ep24/Episode';
import {Trailer, FRAMES as TRAILER} from './trailer/Trailer';

registerRoot(() => <>
  <Composition id="Ep01" component={Episode} durationInFrames={FRAMES} fps={30} width={1080} height={1920} />
  <Composition id="Ep02" component={Episode02} durationInFrames={FRAMES02} fps={30} width={1080} height={1920} />
  <Composition id="Ep03" component={Episode03} durationInFrames={FRAMES03} fps={30} width={1080} height={1920} />
  <Composition id="Ep04" component={Episode04} durationInFrames={FRAMES04} fps={30} width={1080} height={1920} />
  <Composition id="Ep05" component={Episode05} durationInFrames={FRAMES05} fps={30} width={1080} height={1920} />
  <Composition id="Ep06" component={Episode06} durationInFrames={FRAMES06} fps={30} width={1080} height={1920} />
  <Composition id="Ep08" component={Episode08} durationInFrames={FRAMES08} fps={30} width={1080} height={1920} />
  <Composition id="Ep07" component={Episode07} durationInFrames={FRAMES07} fps={30} width={1080} height={1920} />
  <Composition id="Ep09" component={Episode09} durationInFrames={FRAMES09} fps={30} width={1080} height={1920} />
  <Composition id="Ep10" component={Episode10} durationInFrames={FRAMES10} fps={30} width={1080} height={1920} />
  <Composition id="Ep11" component={Episode11} durationInFrames={FRAMES11} fps={30} width={1080} height={1920} />
  <Composition id="Ep12" component={Episode12} durationInFrames={FRAMES12} fps={30} width={1080} height={1920} />
  <Composition id="Ep13" component={Episode13} durationInFrames={FRAMES13} fps={30} width={1080} height={1920} />
  <Composition id="Ep14" component={Episode14} durationInFrames={FRAMES14} fps={30} width={1080} height={1920} />
  <Composition id="Ep15" component={Episode15} durationInFrames={FRAMES15} fps={30} width={1080} height={1920} />
  <Composition id="Ep16" component={Episode16} durationInFrames={FRAMES16} fps={30} width={1080} height={1920} />
  <Composition id="Ep17" component={Episode17} durationInFrames={FRAMES17} fps={30} width={1080} height={1920} />
  <Composition id="Ep18" component={Episode18} durationInFrames={FRAMES18} fps={30} width={1080} height={1920} />
  <Composition id="Ep19" component={Episode19} durationInFrames={FRAMES19} fps={30} width={1080} height={1920} />
  <Composition id="Ep20" component={Episode20} durationInFrames={FRAMES20} fps={30} width={1080} height={1920} />
  <Composition id="Ep21" component={Episode21} durationInFrames={FRAMES21} fps={30} width={1080} height={1920} />
  <Composition id="Ep22" component={Episode22} durationInFrames={FRAMES22} fps={30} width={1080} height={1920} />
  <Composition id="Ep23" component={Episode23} durationInFrames={FRAMES23} fps={30} width={1080} height={1920} />
  <Composition id="Ep24" component={Episode24} durationInFrames={FRAMES24} fps={30} width={1080} height={1920} />
  <Composition id="Trailer" component={Trailer} durationInFrames={TRAILER} fps={30} width={1920} height={1080} />
  <Composition id="TrailerShort" component={Trailer} durationInFrames={TRAILER} fps={30} width={1080} height={1920} />
</>);
