import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, LaTorreVendidaFilm, LaTorreVendidaThumb } from "./Film";
export const LaTorreVendidaRoot: React.FC = () => (
  <Folder name="la-torre-vendida">
    <Composition id="la-torre-vendida-FILM" component={LaTorreVendidaFilm} width={1080} height={1920} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="la-torre-vendida-THUMB" component={LaTorreVendidaThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
