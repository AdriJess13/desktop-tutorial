import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, DosPagasFilm } from "./Film";
import { DosPagasThumb } from "./Thumb";
export const DosPagasRoot: React.FC = () => (
  <Folder name="dos-pagas">
    <Composition id="dos-pagas-FILM" component={DosPagasFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="dos-pagas-THUMB" component={DosPagasThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
