import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, EneroFilm } from "./Film";
import { EneroThumb } from "./Thumb";
export const EneroRoot: React.FC = () => (
  <Folder name="enero">
    <Composition id="enero-FILM" component={EneroFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="enero-THUMB" component={EneroThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
