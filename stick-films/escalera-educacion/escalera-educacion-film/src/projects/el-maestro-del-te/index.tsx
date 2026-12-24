import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, ElMaestroDelTeFilm, ElMaestroDelTeThumb } from "./Film";
export const ElMaestroDelTeRoot: React.FC = () => (
  <Folder name="el-maestro-del-te">
    <Composition id="el-maestro-del-te-FILM" component={ElMaestroDelTeFilm} width={1080} height={1920} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="el-maestro-del-te-THUMB" component={ElMaestroDelTeThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
