import React from "react";
import { Composition, registerRoot } from "remotion";
import { VideosConIaThumb } from "./Thumb";
registerRoot(() => <Composition id="videos-con-ia-completo-THUMB" component={VideosConIaThumb} width={2560} height={1440} fps={30} durationInFrames={1} />);
