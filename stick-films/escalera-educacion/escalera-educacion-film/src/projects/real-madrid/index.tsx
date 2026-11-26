import React from "react";
import { Composition, Folder } from "remotion";
import { Thumb } from "./Thumb";
import { COMP_FRAMES, RealMadridFilm } from "./Film";
// "Real Madrid" (16:9, Spanish). Canvas 2560x1440, render with --scale=0.75 for 1920x1080.
export const RealMadridRoot: React.FC = () => (
  <Folder name="real-madrid">
    <Composition id="real-madrid-FILM" component={RealMadridFilm} width={2560} height={1440} fps={30} durationInFrames={COMP_FRAMES} />
    <Composition id="real-madrid-THUMB" component={Thumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
