import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, MochilaFilm } from "./Film";
import { MochilaThumb } from "./Thumb";
export const LaMochilaRoot: React.FC = () => (
  <Folder name="la-mochila">
    <Composition id="la-mochila-FILM" component={MochilaFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="la-mochila-THUMB" component={MochilaThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
