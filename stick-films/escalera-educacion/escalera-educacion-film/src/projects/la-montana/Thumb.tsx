import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, INK, VH, VW } from "./kit";
import { Defs } from "./common";
// YouTube thumbnail (render with --scale=0.5 for 1280x720): one big headline + the film's key image.
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
import { Figure as _F } from "./kit";
import { Calendar, Room, You } from "./common";
import { MountainThumb } from "./Film";
export const Thumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#191624" }}><Defs />
    <svg width={VW} height={VH}>
      <Room f={0} night={1} lamp={1} desk={false}><Calendar x={2150} y={330} s={0.6} marks={[1, 1, 1, 1]} /></Room>
      <MountainThumb />
      <g transform="translate(-80 140)"><You x={700} y={1230} s={1.9} facing={1} mood="worried" look={[14, -18]} sweat={1} headTilt={-6} /></g>
      <Outline x={1280} y={250} size={240} fill="#ffcf5a" rotate={-3}>¿PARA EL FINAL?</Outline>
    </svg>
  </AbsoluteFill>
);
export { _F };
