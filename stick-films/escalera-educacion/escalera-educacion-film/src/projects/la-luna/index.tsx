import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, LaLunaFilm } from "./Film";
import { LaLunaThumb } from "./Film";
export const LaLunaRoot: React.FC = () => (
  <Folder name="la-luna">
    <Composition id="la-luna-FILM" component={LaLunaFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="la-luna-THUMB" component={LaLunaThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
