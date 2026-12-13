import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, DosEstudiantesFilm } from "./Film";
import { DosEstudiantesThumb } from "./Thumb";
export const DosEstudiantesRoot: React.FC = () => (
  <Folder name="dos-estudiantes">
    <Composition id="dos-estudiantes-FILM" component={DosEstudiantesFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="dos-estudiantes-THUMB" component={DosEstudiantesThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
