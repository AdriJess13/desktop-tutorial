import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, DineroFacilFilm, DineroFacilThumb } from "./Film";
export const DineroFacilRoot: React.FC = () => (
  <Folder name="dinero-facil">
    <Composition id="dinero-facil-FILM" component={DineroFacilFilm} width={1080} height={1920} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="dinero-facil-THUMB" component={DineroFacilThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
