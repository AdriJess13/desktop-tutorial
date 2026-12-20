import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, ElRegaloFilm } from "./Film";
import { ElRegaloThumb } from "./Film";
export const ElRegaloRoot: React.FC = () => (
  <Folder name="el-regalo">
    <Composition id="el-regalo-FILM" component={ElRegaloFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="el-regalo-THUMB" component={ElRegaloThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
