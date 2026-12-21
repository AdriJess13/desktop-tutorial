import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, ElCaminoFilm } from "./Film";
import { ElCaminoThumb } from "./Film";
export const ElCaminoRoot: React.FC = () => (
  <Folder name="el-camino">
    <Composition id="el-camino-FILM" component={ElCaminoFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="el-camino-THUMB" component={ElCaminoThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
