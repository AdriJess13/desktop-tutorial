import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, LoSientoFilm } from "./Film";
import { LoSientoThumb } from "./Thumb";
export const LoSientoRoot: React.FC = () => (
  <Folder name="lo-siento">
    <Composition id="lo-siento-FILM" component={LoSientoFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="lo-siento-THUMB" component={LoSientoThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
