import {AbsoluteFill, Composition, Folder, Html5Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import landscape from '../../../studio/episodes/001/landscape.en.json';
import portrait from '../../../studio/episodes/001/portrait.en.json';
import type {Edition, EditionProps, Scene} from './edition';
import {GlassPanel, palette} from './Glass';
import {SearchDiagram} from './SearchDiagram';

const StudioScene = ({scene, edition, portraitLayout}: {
  scene: Scene;
  edition: Edition;
  portraitLayout: boolean;
}) => {
  const frame = useCurrentFrame();
  const cue = edition.captionMode === 'burned'
    ? scene.captions.find(({startFrame, endFrame}) => frame >= startFrame && frame < endFrame)
    : undefined;
  return <AbsoluteFill lang={edition.language === 'bn' ? 'bn-BD' : 'en-US'} style={{
    background: `radial-gradient(ellipse at 70% 42%, #12346c, ${palette.background} 72%)`,
    color: palette.text,
    boxSizing: 'border-box',
    fontFamily: '"Nirmala UI", "Segoe UI", sans-serif',
    padding: portraitLayout ? '150px 92px 300px 76px' : '84px 112px 164px',
  }}>
    <div style={{color: palette.cyan, fontSize: 32, fontWeight: 700}}>ByteVerseToon</div>
    <div style={{
      display: 'flex',
      flex: 1,
      flexDirection: portraitLayout ? 'column' : 'row',
      alignItems: portraitLayout ? 'stretch' : 'center',
      justifyContent: 'center',
      gap: portraitLayout ? 72 : 64,
    }}>
      <GlassPanel style={{flex: portraitLayout ? undefined : 1, minWidth: 0, padding: 42}}>
        <h1 style={{margin: 0, fontSize: portraitLayout ? 84 : 72, lineHeight: 1.12}}>{scene.title}</h1>
        <p style={{margin: '28px 0 0', color: palette.cyan, fontSize: 43, lineHeight: 1.25}}>{scene.detail}</p>
      </GlassPanel>
      {scene.visual.kind === 'binary-search' &&
        <SearchDiagram visual={scene.visual} width={portraitLayout ? 912 : 940}
          height={portraitLayout ? 310 : 270}/>}
    </div>
    {cue && <GlassPanel style={{
      position: 'absolute',
      left: portraitLayout ? 78 : 250,
      right: portraitLayout ? 94 : 250,
      bottom: portraitLayout ? 280 : 70,
      padding: '14px 30px',
      textAlign: 'center',
      fontSize: 46,
      whiteSpace: 'pre-line',
    }}>{cue.text}</GlassPanel>}
    {scene.audio && <Html5Audio src={staticFile(scene.audio)}/>}
  </AbsoluteFill>;
};

const StudioEpisode = ({edition, portraitLayout}: EditionProps & {portraitLayout: boolean}) => {
  let start = 0;
  return <AbsoluteFill>{edition.scenes.map((scene) => {
    const from = start;
    start += scene.durationInFrames;
    return <Sequence key={scene.id} name={scene.title} from={from} durationInFrames={scene.durationInFrames}>
      <StudioScene scene={scene} edition={edition} portraitLayout={portraitLayout}/>
    </Sequence>;
  })}</AbsoluteFill>;
};

const Landscape = (props: EditionProps) => <StudioEpisode {...props} portraitLayout={false}/>;
const Portrait = (props: EditionProps) => <StudioEpisode {...props} portraitLayout/>;
const duration = (edition: Edition) => edition.scenes.reduce((total, scene) => total + scene.durationInFrames, 0);

export const StudioCompositions = () => <Folder name="HybridStudio">
  <Composition id="StudioLandscape" component={Landscape} fps={30} width={1920} height={1080}
    defaultProps={{edition: landscape as Edition}} durationInFrames={duration(landscape as Edition)}
    calculateMetadata={({props}) => ({durationInFrames: duration(props.edition)})}/>
  <Composition id="StudioPortrait" component={Portrait} fps={30} width={1080} height={1920}
    defaultProps={{edition: portrait as Edition}} durationInFrames={duration(portrait as Edition)}
    calculateMetadata={({props}) => ({durationInFrames: duration(props.edition)})}/>
</Folder>;
