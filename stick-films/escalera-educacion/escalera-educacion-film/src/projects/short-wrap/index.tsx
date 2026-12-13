import React from "react";
import { Composition, Folder } from "remotion";
import { EndCard, H, Intro, IntroProps, W } from "./Wrap";
export const ShortWrapRoot: React.FC = () => (
  <Folder name="short-wrap">
    <Composition id="short-wrap-INTRO" component={Intro as React.FC<IntroProps>} width={W} height={H} fps={30} durationInFrames={36} defaultProps={{ thumb: "mariposas", hook: "¿Tienes nervios?" }} />
    <Composition id="short-wrap-END" component={EndCard} width={W} height={H} fps={30} durationInFrames={120} />
  </Folder>
);
