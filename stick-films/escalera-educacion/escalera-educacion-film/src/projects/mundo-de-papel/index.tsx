import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, MundoFilm } from "./Film";
// "El mundo de papel" (16:9, Spanish). Canvas 2560x1440, render with --scale=0.75 for 1920x1080.
export const MundoDePapelRoot: React.FC = () => (
  <Folder name="mundo-de-papel">
    <Composition id="mundo-de-papel-FILM" component={MundoFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
  </Folder>
);
