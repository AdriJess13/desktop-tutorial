import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, INK, VH, VW } from "./kit";
import { Defs } from "./common";
import { Cris, StadiumThumb } from "./Film";
// YouTube thumbnail (render with --scale=0.5 for 1280x720): the boy with his suitcase vs the grown player in the stadium.
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
const Suitcase = <g transform="translate(-6 30)"><rect x={-46} y={0} width={92} height={70} rx={10} fill="#8a5a3a" stroke={INK} strokeWidth={6} /><path d="M -16,0 L -16,-12 L 16,-12 L 16,0" fill="none" stroke={INK} strokeWidth={6} /></g>;
export const Thumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0d1124" }}><Defs />
    <svg width={VW} height={VH}>
      <StadiumThumb />
      <rect width={VW} height={VH} fill="#05070d" opacity={0.25} />
      <Cris x={700} y={1400} s={1.5} facing={1} mood="sad" look={[10, 6]} armR={20} holdR={Suitcase} />
      <Cris x={1750} y={1420} s={2.3} facing={-1} seven mood="happy" armL={-75} armR={75} />
      <Outline x={1280} y={250} size={175} fill="#ffcf5a" rotate={-3}>LLORABA CADA NOCHE…</Outline>
    </svg>
  </AbsoluteFill>
);
