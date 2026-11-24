import React from "react";
import { Composition, Folder } from "remotion";
import { COMP_FRAMES, MapaFilm } from "./Film";
// "El mapa del error" (16:9, Spanish). Canvas 2560x1440, render with --scale=0.75 for 1920x1080.
export const ElMapaDelErrorRoot: React.FC = () => (
  <Folder name="el-mapa-del-error">
    <Composition id="el-mapa-del-error-FILM" component={MapaFilm} width={2560} height={1440} fps={30} durationInFrames={COMP_FRAMES} />
  </Folder>
);
