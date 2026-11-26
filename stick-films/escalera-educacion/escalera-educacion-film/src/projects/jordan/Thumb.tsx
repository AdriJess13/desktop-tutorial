import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, INK, VH, VW } from "./kit";
import { Defs, GROUND } from "./common";
import { Hall, MJ } from "./Film";
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
// YouTube thumbnail: the boy in front of the team list, his name not on it.
export const Thumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0d1124" }}><Defs />
    <svg width={VW} height={VH}>
      <g transform="translate(-300 -160) scale(1.12)"><Hall f={0} /></g>
      <MJ x={700} y={GROUND + 120} s={1.6} facing={1} mood="sad" sweat={1} look={[12, -10]} armR={110} elbowR={-10} />
      <Outline x={1280} y={1340} size={200} fill="#ffcf5a" rotate={-3}>NO ESTABA EN LA LISTA</Outline>
    </svg>
  </AbsoluteFill>
);
