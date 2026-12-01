import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, LaHuchaFilm } from "./Film";
import { LaHuchaThumb } from "./Thumb";
export const LaHuchaRoot: React.FC = () => (
  <Folder name="la-hucha">
    <Composition id="la-hucha-FILM" component={LaHuchaFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="la-hucha-THUMB" component={LaHuchaThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
