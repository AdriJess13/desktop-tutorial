import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, UnHolaFilm } from "./Film";
import { UnHolaThumb } from "./Thumb";
export const UnHolaRoot: React.FC = () => (
  <Folder name="un-hola">
    <Composition id="un-hola-FILM" component={UnHolaFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="un-hola-THUMB" component={UnHolaThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
