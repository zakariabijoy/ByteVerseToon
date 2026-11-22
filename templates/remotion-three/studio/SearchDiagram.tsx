import {ThreeCanvas} from '@remotion/three';
import {interpolate, useCurrentFrame} from 'remotion';
import type {SearchVisual} from './edition';
import {GlassTile, palette} from './Glass';

export const SearchDiagram = ({visual, width, height}: {
  visual: SearchVisual;
  width: number;
  height: number;
}) => {
  const frame = useCurrentFrame();
  const lift = interpolate(frame, [0, 14], [0, 0.65], {extrapolateRight: 'clamp'});
  const activeColor = visual.found ? palette.lime : palette.cyan;
  const gap = 10;
  const zoom = 100;
  const spacing = (width + gap) / visual.values.length / zoom;
  return <div style={{width, alignSelf: 'center'}}>
    <ThreeCanvas width={width} height={height} orthographic camera={{position: [0, 4, 9], zoom}}
      onCreated={({camera}) => camera.lookAt(0, 0.45, 0)}>
      <ambientLight intensity={1.25}/>
      <directionalLight position={[2, 5, 4]} intensity={3}/>
      {visual.values.map((_, index) => {
        const active = index === visual.probe;
        const available = index >= visual.first && index <= visual.last;
        return <mesh key={index} position={[
          (index - (visual.values.length - 1) / 2) * spacing,
          active ? lift : 0,
          0,
        ]}>
          <boxGeometry args={[Math.min(1, spacing * 0.76), 0.76, 1.15]}/>
          <meshPhysicalMaterial color={active ? activeColor : available ? palette.electricBlue : '#14223f'}
            roughness={0.25} transmission={available ? 0.25 : 0} thickness={0.7}
            emissive={active ? activeColor : '#000000'} emissiveIntensity={active ? 0.32 : 0}/>
        </mesh>;
      })}
    </ThreeCanvas>
    <div style={{display: 'flex', gap}}>
      {visual.values.map((value, index) => <GlassTile key={index}
        accent={index === visual.probe ? activeColor : undefined}
        available={index >= visual.first && index <= visual.last}>
        {value}
      </GlassTile>)}
    </div>
  </div>;
};
