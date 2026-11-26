import React from "react";
import { Composition, Folder } from "remotion";
import { Thumb } from "./Thumb";
import { COMP_FRAMES, CristianoFilm } from "./Film";
// "Cristiano" (16:9, Spanish). Canvas 2560x1440, render with --scale=0.75 for 1920x1080.
export const CristianoRoot: React.FC = () => (
  <Folder name="cristiano">
    <Composition id="cristiano-FILM" component={CristianoFilm} width={2560} height={1440} fps={30} durationInFrames={COMP_FRAMES} />
    <Composition id="cristiano-THUMB" component={Thumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
