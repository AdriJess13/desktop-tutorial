import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, GraciasFilm } from "./Film";
import { GraciasThumb } from "./Thumb";
export const GraciasRoot: React.FC = () => (
  <Folder name="gracias">
    <Composition id="gracias-FILM" component={GraciasFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="gracias-THUMB" component={GraciasThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
