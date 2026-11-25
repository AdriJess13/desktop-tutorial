import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, INK, VH, VW } from "./kit";
import { Defs } from "./common";
// YouTube thumbnail (render with --scale=0.5 for 1280x720): one big headline + the film's key image.
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
import { Figure } from "./kit";
import { Bulb, Classroom, You } from "./common";
export const Thumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#191624" }}><Defs />
    <svg width={VW} height={VH}>
      <Classroom f={0} />
      <rect width={VW} height={VH} fill="#05070d" opacity={0.35} />
      <Figure x={850} y={1420} s={2} facing={1} coat="#ee8a2a" hair="none" scarf="#f5c331" mood="happy" look={[12, -10]} armR={150} />
      <You x={1750} y={1420} s={2} facing={-1} mood="surprised" look={[0, -14]} />
      <Bulb x={850} y={430} on={1} s={1.2} /><Bulb x={1750} y={400} on={1} s={1.6} />
      <Outline x={1280} y={230} size={205} fill="#ffcf5a" rotate={-3}>APRENDE EL DOBLE</Outline>
    </svg>
  </AbsoluteFill>
);
