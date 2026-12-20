import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, Ia1GuionFilm } from "./Film";
import { Ia1GuionThumb } from "./Film";
export const Ia1GuionRoot: React.FC = () => (
  <Folder name="ia-1-guion">
    <Composition id="ia-1-guion-FILM" component={Ia1GuionFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="ia-1-guion-THUMB" component={Ia1GuionThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
