import React from "react";
import { Composition, Folder } from "remotion";
import { COMP_FRAMES, EscaleraFilm } from "./Film";
import { EscaleraThumb } from "./Thumb";
// Compositions for project "escalera-educacion": "La escalera" (16:9, Spanish). The canvas is 2560x1440;
// render with --scale=0.75 for 1920x1080. The mix (narration + music + SFX) lives in the composition.

export const EscaleraEducacionRoot: React.FC = () => (
  <Folder name="escalera-educacion">
    <Composition id="escalera-educacion-FILM" component={EscaleraFilm} width={2560} height={1440} fps={30} durationInFrames={COMP_FRAMES} />
    <Composition id="escalera-educacion-THUMB" component={EscaleraThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
