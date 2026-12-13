import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, ZonaDeConfortFilm, ZonaDeConfortThumb } from "./Film";
export const ZonaDeConfortRoot: React.FC = () => (
  <Folder name="zona-de-confort">
    <Composition id="zona-de-confort-FILM" component={ZonaDeConfortFilm} width={1080} height={1920} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="zona-de-confort-THUMB" component={ZonaDeConfortThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
