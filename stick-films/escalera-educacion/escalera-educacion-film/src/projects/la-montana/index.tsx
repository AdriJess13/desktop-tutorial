import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, MontanaFilm } from "./Film";
import { MontanaThumb } from "./Thumb";
// "La montaña" (16:9, Spanish). Canvas 2560x1440, render with --scale=0.75 for 1920x1080.
export const LaMontanaRoot: React.FC = () => (
  <Folder name="la-montana">
    <Composition id="la-montana-FILM" component={MontanaFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="la-montana-THUMB" component={MontanaThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
