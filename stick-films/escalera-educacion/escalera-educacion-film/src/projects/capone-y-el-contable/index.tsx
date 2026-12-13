import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, CaponeYElContableFilm, CaponeYElContableThumb } from "./Film";
export const CaponeYElContableRoot: React.FC = () => (
  <Folder name="capone-y-el-contable">
    <Composition id="capone-y-el-contable-FILM" component={CaponeYElContableFilm} width={1080} height={1920} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="capone-y-el-contable-THUMB" component={CaponeYElContableThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
