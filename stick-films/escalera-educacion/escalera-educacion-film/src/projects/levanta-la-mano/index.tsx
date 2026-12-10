import React from "react";
import { Composition, Folder } from "remotion";
import { COMP_FRAMES, ManoFilm } from "./Film";
import { ManoThumb } from "./Thumb";
// "Levanta la mano" (16:9, Spanish). Canvas 2560x1440, render with --scale=0.75 for 1920x1080.
export const LevantaLaManoRoot: React.FC = () => (
  <Folder name="levanta-la-mano">
    <Composition id="levanta-la-mano-FILM" component={ManoFilm} width={2560} height={1440} fps={30} durationInFrames={COMP_FRAMES} />
    <Composition id="levanta-la-mano-THUMB" component={ManoThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
