import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, Ia4PublicarFilm } from "./Film";
import { Ia4PublicarThumb } from "./Film";
export const Ia4PublicarRoot: React.FC = () => (
  <Folder name="ia-4-publicar">
    <Composition id="ia-4-publicar-FILM" component={Ia4PublicarFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="ia-4-publicar-THUMB" component={Ia4PublicarThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
