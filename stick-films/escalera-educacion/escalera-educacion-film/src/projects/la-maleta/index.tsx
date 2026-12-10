import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, LaMaletaFilm, LaMaletaThumb } from "./Film";
export const LaMaletaRoot: React.FC = () => (
  <Folder name="la-maleta">
    <Composition id="la-maleta-FILM" component={LaMaletaFilm} width={1080} height={1920} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="la-maleta-THUMB" component={LaMaletaThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
