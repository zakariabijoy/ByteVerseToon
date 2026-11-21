import React from "react";
import { registerRoot, Composition, Still } from "remotion";
import {Cover} from './Cover';
import { Episode } from "./Episode";
registerRoot(() => (<>
  <Composition
    id="Episode06"
    component={Episode}
    width={1080}
    height={1920}
    fps={30}
    durationInFrames={3166}
  />
  <Still id="Episode06Cover" component={Cover} width={1080} height={1920}/>
</>));
