import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, LaTazaDeTeFilm } from "./Film";
import { LaTazaDeTeThumb } from "./Film";
export const LaTazaDeTeRoot: React.FC = () => (
  <Folder name="la-taza-de-te">
    <Composition id="la-taza-de-te-FILM" component={LaTazaDeTeFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="la-taza-de-te-THUMB" component={LaTazaDeTeThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
