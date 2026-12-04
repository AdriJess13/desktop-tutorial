import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, PaginaFilm } from "./Film";
import { PaginaThumb } from "./Thumb";
// "Tu página uno" (16:9, Spanish). Canvas 2560x1440, render with --scale=0.75 for 1920x1080.
export const TuPaginaUnoRoot: React.FC = () => (
  <Folder name="tu-pagina-uno">
    <Composition id="tu-pagina-uno-FILM" component={PaginaFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="tu-pagina-uno-THUMB" component={PaginaThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
