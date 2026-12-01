import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, Figure, INK, VH, VW } from "./kit";
import { Guitar, Note } from "./Film";

// YouTube thumbnail for "Día 100": split — day 1 (sad, grey crooked notes) vs day 100 (happy, coloured notes), "DÍA 1 vs DÍA 100".
const GOLD = "#ffcf5a";
const GROUND = 1340;
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
const G = <g transform="translate(-30 -10)"><Guitar s={0.9} r={-60} /></g>;
export const Dia100Thumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#1d1a28" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <defs><radialGradient id="w"><stop offset="0" stopColor="#ffcf7a" stopOpacity="0.6" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient></defs>
      <rect width={1280} height={VH} fill="#1d1a28" />
      <rect x={1280} width={1280} height={VH} fill="#3a2f2c" />
      <circle cx={1920} cy={800} r={700} fill="url(#w)" />
      <rect y={GROUND} width={VW} height={VH - GROUND} fill="#0a0d1a" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={10} />
      <Figure x={600} y={GROUND} s={2.0} facing={1} coat="#1fae9c" hair="tuft" mood="sad" sweat={1} look={[6, 14]} blink={1} armR={40} elbowR={-60} armL={70} elbowL={-30} holdR={G} />
      {[0, 1, 2].map((i) => <Note key={i} x={820 + i * 120} y={620 - i * 90} c={i} ugly={1} s={1.8} />)}
      <Figure x={1820} y={GROUND} s={2.0} facing={1} coat="#1fae9c" hair="tuft" mood="happy" look={[6, 6]} blink={1} armR={50} elbowR={-60} armL={70} elbowL={-30} holdR={G} />
      {[0, 1, 2, 3].map((i) => <Note key={i} x={2050 + (i % 2) * 150} y={700 - i * 110} c={i} s={1.8} />)}
      <rect x={1270} y={0} width={20} height={VH} fill={INK} />
      <Outline x={640} y={250} size={200} fill="#ffffff" rotate={-2}>DÍA 1</Outline>
      <Outline x={1920} y={250} size={200} fill={GOLD} rotate={-2}>DÍA 100</Outline>
    </svg>
  </AbsoluteFill>
);
