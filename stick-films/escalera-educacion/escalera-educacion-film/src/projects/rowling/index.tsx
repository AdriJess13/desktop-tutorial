import React from "react";
import { Composition, Folder } from "remotion";
import { COMP_FRAMES, RowlingFilm } from "./Film";
import { Thumb } from "./Thumb";
// "Rowling" (16:9, Spanish). Canvas 2560x1440, render with --scale=0.75 for 1920x1080.
export const RowlingRoot: React.FC = () => (
  <Folder name="rowling">
    <Composition id="rowling-FILM" component={RowlingFilm} width={2560} height={1440} fps={30} durationInFrames={COMP_FRAMES} />
    <Composition id="rowling-THUMB" component={Thumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
