import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, DiezFilm } from "./Film";
// "Diez minutos" (16:9, Spanish). Canvas 2560x1440, render with --scale=0.75 for 1920x1080.
export const DiezMinutosRoot: React.FC = () => (
  <Folder name="diez-minutos">
    <Composition id="diez-minutos-FILM" component={DiezFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
  </Folder>
);
