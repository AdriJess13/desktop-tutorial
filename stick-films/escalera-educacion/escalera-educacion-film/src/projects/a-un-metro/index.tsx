import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, AUnMetroFilm, AUnMetroThumb } from "./Film";
export const AUnMetroRoot: React.FC = () => (
  <Folder name="a-un-metro">
    <Composition id="a-un-metro-FILM" component={AUnMetroFilm} width={1080} height={1920} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="a-un-metro-THUMB" component={AUnMetroThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
