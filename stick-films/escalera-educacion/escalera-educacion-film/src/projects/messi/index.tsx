import React from "react";
import { Composition, Folder } from "remotion";
import { COMP_FRAMES, MessiFilm } from "./Film";
import { Thumb } from "./Thumb";
// "Messi" (16:9, Spanish). Canvas 2560x1440, render with --scale=0.75 for 1920x1080.
export const MessiRoot: React.FC = () => (
  <Folder name="messi">
    <Composition id="messi-FILM" component={MessiFilm} width={2560} height={1440} fps={30} durationInFrames={COMP_FRAMES} />
    <Composition id="messi-THUMB" component={Thumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
