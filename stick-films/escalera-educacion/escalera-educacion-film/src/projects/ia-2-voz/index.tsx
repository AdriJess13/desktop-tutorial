import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, Ia2VozFilm } from "./Film";
import { Ia2VozThumb } from "./Film";
export const Ia2VozRoot: React.FC = () => (
  <Folder name="ia-2-voz">
    <Composition id="ia-2-voz-FILM" component={Ia2VozFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="ia-2-voz-THUMB" component={Ia2VozThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
