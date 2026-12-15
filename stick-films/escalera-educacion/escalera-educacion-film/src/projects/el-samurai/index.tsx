import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, ElSamuraiFilm } from "./Film";
import { ElSamuraiThumb } from "./Film";
export const ElSamuraiRoot: React.FC = () => (
  <Folder name="el-samurai">
    <Composition id="el-samurai-FILM" component={ElSamuraiFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="el-samurai-THUMB" component={ElSamuraiThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
