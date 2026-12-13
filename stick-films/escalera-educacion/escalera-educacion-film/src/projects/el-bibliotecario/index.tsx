import React from "react";
import { Composition, Folder } from "remotion";
import { COMP_FRAMES, BiblioFilm } from "./Film";
import { BiblioThumb } from "./Thumb";
// "El bibliotecario" (16:9, Spanish). Canvas 2560x1440, render with --scale=0.75 for 1920x1080.
export const ElBibliotecarioRoot: React.FC = () => (
  <Folder name="el-bibliotecario">
    <Composition id="el-bibliotecario-FILM" component={BiblioFilm} width={2560} height={1440} fps={30} durationInFrames={COMP_FRAMES} />
    <Composition id="el-bibliotecario-THUMB" component={BiblioThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
