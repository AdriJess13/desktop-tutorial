import React from "react";
import { Composition, Folder } from "remotion";
import { FILM_FRAMES, SkillStickmanFilm } from "./Film";
import { SkillStickmanThumb } from "./Film";
export const SkillStickmanRoot: React.FC = () => (
  <Folder name="skill-stickman">
    <Composition id="skill-stickman-FILM" component={SkillStickmanFilm} width={2560} height={1440} fps={30} durationInFrames={FILM_FRAMES} />
    <Composition id="skill-stickman-THUMB" component={SkillStickmanThumb} width={2560} height={1440} fps={30} durationInFrames={1} />
  </Folder>
);
