import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, NoFilm } from "./Film";
import { NoThumb } from "./Thumb";
export const DecirQueNoRoot: React.FC = () => (
  <Folder name="decir-que-no">
    <Composition id="decir-que-no-FILM" component={NoFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="decir-que-no-THUMB" component={NoThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
