import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, ElPescadorFilm } from "./Film";
import { ElPescadorThumb } from "./Film";
export const ElPescadorRoot: React.FC = () => (
  <Folder name="el-pescador">
    <Composition id="el-pescador-FILM" component={ElPescadorFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="el-pescador-THUMB" component={ElPescadorThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
