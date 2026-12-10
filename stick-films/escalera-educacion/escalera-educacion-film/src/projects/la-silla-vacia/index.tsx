import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, LaSillaVaciaFilm, LaSillaVaciaThumb } from "./Film";
export const LaSillaVaciaRoot: React.FC = () => (
  <Folder name="la-silla-vacia">
    <Composition id="la-silla-vacia-FILM" component={LaSillaVaciaFilm} width={1080} height={1920} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="la-silla-vacia-THUMB" component={LaSillaVaciaThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
