import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, Ia3AnimarFilm } from "./Film";
import { Ia3AnimarThumb } from "./Film";
export const Ia3AnimarRoot: React.FC = () => (
  <Folder name="ia-3-animar">
    <Composition id="ia-3-animar-FILM" component={Ia3AnimarFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="ia-3-animar-THUMB" component={Ia3AnimarThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
