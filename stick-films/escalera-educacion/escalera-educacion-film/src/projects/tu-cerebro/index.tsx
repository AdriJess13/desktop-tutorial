import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, TuCerebroFilm } from "./Film";
import { TuCerebroThumb } from "./Thumb";
export const TuCerebroRoot: React.FC = () => (
  <Folder name="tu-cerebro">
    <Composition id="tu-cerebro-FILM" component={TuCerebroFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="tu-cerebro-THUMB" component={TuCerebroThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
