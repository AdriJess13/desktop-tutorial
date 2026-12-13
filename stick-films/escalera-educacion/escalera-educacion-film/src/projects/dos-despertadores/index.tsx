import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, DosDespertadoresFilm } from "./Film";
import { DosDespertadoresThumb } from "./Thumb";
export const DosDespertadoresRoot: React.FC = () => (
  <Folder name="dos-despertadores">
    <Composition id="dos-despertadores-FILM" component={DosDespertadoresFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="dos-despertadores-THUMB" component={DosDespertadoresThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
