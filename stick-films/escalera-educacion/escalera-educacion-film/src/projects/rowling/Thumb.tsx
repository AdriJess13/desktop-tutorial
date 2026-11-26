import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, INK, rnd, VH, VW } from "./kit";
import { Defs, GROUND } from "./common";
import { Envelope, Jo, Room } from "./Film";
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
// YouTube thumbnail: the writer behind a heap of rejected envelopes.
export const Thumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#191624" }}><Defs />
    <svg width={VW} height={VH}>
      <Room f={0} night={0.6} lamp={0.6} desk={false} />
      <Jo x={700} y={GROUND + 150} s={1.7} facing={1} mood="sad" look={[12, 8]} headTilt={10} />
      {Array.from({ length: 12 }, (_, k) => <Envelope key={k} x={1300 + (k % 4) * 280} y={1250 - Math.floor(k / 4) * 170} r={(rnd("t" + k) - 0.5) * 30} s={1.1} stamp="no" />)}
      <Outline x={1280} y={260} size={240} fill="#ffcf5a" rotate={-3}>12 VECES "NO"</Outline>
    </svg>
  </AbsoluteFill>
);
