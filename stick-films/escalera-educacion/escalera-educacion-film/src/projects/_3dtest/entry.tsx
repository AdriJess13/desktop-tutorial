import React from "react";
import { AbsoluteFill, Composition, registerRoot, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Cam, Fig, Lights, Room } from "../_3d/kit3d";
const T: React.FC = () => { const f = useCurrentFrame(); return (
  <AbsoluteFill style={{ background: "#1b1624" }}>
    <ThreeCanvas width={1080} height={1920} shadows camera={{ fov: 40 }}>
      <Cam pos={[0, 1.6, 4.2]} target={[0, 1.2, 0]} />
      <Lights /><Room />
      <Fig coat="#1fae9c" mood="happy" walk={f * 0.3} armR={60} elbowR={30} />
      <Fig x={-1.3} z={-0.8} coat="#ee8a2a" mood="worried" yaw={0.5} />
    </ThreeCanvas>
  </AbsoluteFill>); };
registerRoot(() => <Composition id="T" component={T} width={1080} height={1920} fps={30} durationInFrames={30} />);
