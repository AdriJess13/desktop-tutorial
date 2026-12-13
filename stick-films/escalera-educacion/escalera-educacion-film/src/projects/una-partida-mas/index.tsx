import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, UnaPartidaMasFilm } from "./Film";
import { UnaPartidaMasThumb } from "./Thumb";
export const UnaPartidaMasRoot: React.FC = () => (
  <Folder name="una-partida-mas">
    <Composition id="una-partida-mas-FILM" component={UnaPartidaMasFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="una-partida-mas-THUMB" component={UnaPartidaMasThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
