import React from "react";
import { Composition, Folder } from "remotion";
import { Thumb } from "./Thumb";
import { COMP_FRAMES, DosVecesFilm } from "./Film";
// "Dos veces" (16:9, Spanish). Canvas 2560x1440, render with --scale=0.75 for 1920x1080.
export const DosVecesRoot: React.FC = () => (
  <Folder name="dos-veces">
    <Composition id="dos-veces-FILM" component={DosVecesFilm} width={2560} height={1440} fps={30} durationInFrames={COMP_FRAMES} />
    <Composition id="dos-veces-THUMB" component={Thumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
