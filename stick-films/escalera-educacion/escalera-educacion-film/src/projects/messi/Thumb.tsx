import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, Figure, INK, VH, VW } from "./kit";
import { Defs, GROUND } from "./common";
import { Ball, Leo, Stadium } from "./Film";
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
// YouTube thumbnail: the tiny boy among taller kids, the grown player behind.
export const Thumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0d1124" }}><Defs />
    <svg width={VW} height={VH}>
      <Stadium f={0} />
      <rect width={VW} height={VH} fill="#05070d" opacity={0.25} />
      <Figure x={1500} y={GROUND + 100} s={1.6} facing={-1} coat="#c27a3a" mood="happy" look={[-10, 16]} armR={80} />
      <Figure x={1950} y={GROUND + 100} s={1.6} facing={-1} coat="#5d7d5a" hair="none" mood="happy" look={[-10, 16]} />
      <Leo x={1000} y={GROUND + 100} s={0.95} facing={1} mood="sad" look={[10, -16]} holdR={<g transform="translate(0 24)"><Ball x={0} y={0} r={28} /></g>} />
      <Outline x={1280} y={250} size={190} fill="#ffcf5a" rotate={-3}>"DEMASIADO BAJITO"</Outline>
    </svg>
  </AbsoluteFill>
);
