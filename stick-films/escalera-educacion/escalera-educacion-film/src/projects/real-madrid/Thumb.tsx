import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, Figure, INK, VH, VW } from "./kit";
import { Defs, GROUND } from "./common";
import { Ball } from "./football";
import { Blanco, Score, Stadium } from "./Film";
// YouTube thumbnail (render with --scale=0.5 for 1280x720): the minute-93 header.
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
export const Thumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0d1124" }}><Defs />
    <svg width={0} height={0}><defs><radialGradient id="silverGlow"><stop offset="0" stopColor="#eef3ff" stopOpacity="0.8" /><stop offset="1" stopColor="#eef3ff" stopOpacity="0" /></radialGradient></defs></svg>
    <svg width={VW} height={VH}>
      <Stadium f={0} flash={0.4} />
      <rect width={VW} height={VH} fill="#05070d" opacity={0.2} />
      <g transform="translate(-820 0)"><Score a={0} b={1} time="92:48" y={300} /></g>
      <Figure x={900} y={GROUND - 40} s={1.5} facing={1} coat="#7a1f2b" mood="worried" look={[10, -16]} armL={-150} armR={150} />
      <Blanco x={1500} y={GROUND - 260} s={1.6} facing={1} mood="sly" look={[12, -16]} armL={-60} armR={60} hair="none" />
      <Ball x={1560} y={230} r={64} />
      <Outline x={1280} y={1360} size={230} fill="#ffcf5a" rotate={-3}>MINUTO 93…</Outline>
    </svg>
  </AbsoluteFill>
);
