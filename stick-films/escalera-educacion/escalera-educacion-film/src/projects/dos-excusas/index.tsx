import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, DosExcusasFilm } from "./Film";
import { DosExcusasThumb } from "./Thumb";
export const DosExcusasRoot: React.FC = () => (
  <Folder name="dos-excusas">
    <Composition id="dos-excusas-FILM" component={DosExcusasFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="dos-excusas-THUMB" component={DosExcusasThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
