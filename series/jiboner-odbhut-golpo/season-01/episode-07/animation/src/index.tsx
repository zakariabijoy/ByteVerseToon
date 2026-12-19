import React from "react";
import { AbsoluteFill, Audio, Composition, registerRoot, Still, staticFile, useCurrentFrame } from "remotion";
import { Cover } from "./Cover";
import { shots } from "./Shots";
import { Branding } from "./Visuals";
import { Captions } from "./Captions";
import config from "./episode-config.json";

const Episode = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#172b45", fontFamily: "Nirmala UI", overflow: "hidden" }}>
      <Audio src={staticFile("voiceover-original.wav")} />
      <Audio src={staticFile("score.wav")} />
      <Audio src={staticFile("effects.wav")} />
      {shots}
      {frame < 3551 && <AbsoluteFill style={{ background: "linear-gradient(180deg,transparent 62%,#0d1b2eaa 88%)" }} />}
      <Captions frame={frame} />
      <Branding />
    </AbsoluteFill>
  );
};
registerRoot(() => (
  <>
    <Composition id="Episode07" component={Episode} width={1080} height={1920} fps={30} durationInFrames={config.frames} />
    <Still id="Episode07Cover" component={Cover} width={1080} height={1920} />
  </>
));
