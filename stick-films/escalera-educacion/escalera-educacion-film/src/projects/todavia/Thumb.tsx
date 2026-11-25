import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, INK, VH, VW } from "./kit";
import { Defs } from "./common";
// YouTube thumbnail (render with --scale=0.5 for 1280x720): one big headline + the film's key image.
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
import { You } from "./common";
import { CourtThumb } from "./Film";
export const Thumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#191624" }}><Defs />
    <svg width={VW} height={VH}>
      <CourtThumb />
      <You x={760} y={1420} s={2.1} facing={1} mood="surprised" look={[14, -6]} />
      <Outline x={1280} y={260} size={175} fill="#ffcf5a" rotate={-3}>NO ERES MALO. ES QUE…</Outline>
    </svg>
  </AbsoluteFill>
);
