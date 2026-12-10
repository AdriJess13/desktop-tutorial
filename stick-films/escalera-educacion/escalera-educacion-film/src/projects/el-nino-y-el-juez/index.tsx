import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, ElNinoYElJuezFilm, ElNinoYElJuezThumb } from "./Film";
export const ElNinoYElJuezRoot: React.FC = () => (
  <Folder name="el-nino-y-el-juez">
    <Composition id="el-nino-y-el-juez-FILM" component={ElNinoYElJuezFilm} width={1080} height={1920} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="el-nino-y-el-juez-THUMB" component={ElNinoYElJuezThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
