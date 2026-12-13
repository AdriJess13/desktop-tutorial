import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, DosLunesFilm } from "./Film";
import { DosLunesThumb } from "./Thumb";
export const DosLunesRoot: React.FC = () => (
  <Folder name="dos-lunes">
    <Composition id="dos-lunes-FILM" component={DosLunesFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="dos-lunes-THUMB" component={DosLunesThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
