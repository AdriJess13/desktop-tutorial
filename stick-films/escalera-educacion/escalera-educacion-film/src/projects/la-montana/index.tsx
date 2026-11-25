import React from "react";
import { Composition, Folder } from "remotion";
import { Thumb } from "./Thumb";
import { COMP_FRAMES, MontanaFilm } from "./Film";
// "La montaña" (16:9, Spanish). Canvas 2560x1440, render with --scale=0.75 for 1920x1080.
export const LaMontanaRoot: React.FC = () => (
  <Folder name="la-montana">
    <Composition id="la-montana-FILM" component={MontanaFilm} width={2560} height={1440} fps={30} durationInFrames={COMP_FRAMES} />
    <Composition id="la-montana-THUMB" component={Thumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
