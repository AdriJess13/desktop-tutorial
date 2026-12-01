import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, ElComentarioFilm } from "./Film";
import { ElComentarioThumb } from "./Thumb";
export const ElComentarioRoot: React.FC = () => (
  <Folder name="el-comentario">
    <Composition id="el-comentario-FILM" component={ElComentarioFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="el-comentario-THUMB" component={ElComentarioThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
