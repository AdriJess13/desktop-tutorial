import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, Dia100Film } from "./Film";
import { Dia100Thumb } from "./Thumb";
export const Dia100Root: React.FC = () => (
  <Folder name="dia-100">
    <Composition id="dia-100-FILM" component={Dia100Film} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="dia-100-THUMB" component={Dia100Thumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
