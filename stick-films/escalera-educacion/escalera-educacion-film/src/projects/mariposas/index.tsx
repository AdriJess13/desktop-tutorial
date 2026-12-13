import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, MariposasFilm } from "./Film";
import { MariposasThumb } from "./Thumb";
export const MariposasRoot: React.FC = () => (
  <Folder name="mariposas">
    <Composition id="mariposas-FILM" component={MariposasFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="mariposas-THUMB" component={MariposasThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
