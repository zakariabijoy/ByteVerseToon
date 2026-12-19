import React from "react";
import { AbsoluteFill } from "remotion";
import { Branding, SceneBackground } from "./Visuals";
import { Puppet } from "./Puppet";

export const Cover = () => (
  <AbsoluteFill style={{ background: "#172b45", fontFamily: "Nirmala UI", overflow: "hidden" }}>
    <SceneBackground place="office" zoom={1.15} blur={4} />
    <Puppet who="sajid" pose={3} x={440} y={1760} w={860} absolute={2000} gesture={0} />
    <Puppet who="tanvir" pose={0} x={-70} y={1900} w={920} absolute={2000} gesture={0} />
    <AbsoluteFill style={{ background: "linear-gradient(#172b4540 30%,transparent 50%,transparent 66%,#172b45f2 92%)" }} />
    <div style={{ position: "absolute", left: 70, right: 70, top: 215, textAlign: "center", fontSize: 122, fontWeight: 900, lineHeight: 1.25, color: "#172b45", padding: "18px 10px 26px", background: "#ffd16c", borderRadius: 14, boxShadow: "0 12px 0 #172b45" }}>
      সত্যি বলার
      <br />
      শাস্তি!
    </div>
    <div style={{ position: "absolute", bottom: 225, left: 60, right: 60, color: "#fff5df", textAlign: "center", fontWeight: 900, fontSize: 80, textShadow: "-4px -4px #172b45,4px -4px #172b45,-4px 4px #172b45,4px 4px #172b45,0 6px 12px #071323" }}>
      ভুলটা আসলে কার?
    </div>
    <Branding />
  </AbsoluteFill>
);
