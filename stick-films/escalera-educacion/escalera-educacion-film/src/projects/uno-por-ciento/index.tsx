import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, UnoPorCientoFilm, UnoPorCientoThumb } from "./Film";
export const UnoPorCientoRoot: React.FC = () => (
  <Folder name="uno-por-ciento">
    <Composition id="uno-por-ciento-FILM" component={UnoPorCientoFilm} width={1080} height={1920} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="uno-por-ciento-THUMB" component={UnoPorCientoThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
