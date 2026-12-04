import React from "react";
import { Composition, Folder } from "remotion";
import { COMP_FRAMES, LlaveFilm } from "./Film";
import { LlaveThumb } from "./Thumb";
// "La llave" (16:9, Spanish). Canvas 2560x1440, render with --scale=0.75 for 1920x1080.
export const LaLlaveRoot: React.FC = () => (
  <Folder name="la-llave">
    <Composition id="la-llave-FILM" component={LlaveFilm} width={2560} height={1440} fps={30} durationInFrames={COMP_FRAMES} />
    <Composition id="la-llave-THUMB" component={LlaveThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
