import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, Figure, INK, VH, VW } from "./kit";
import { Talk } from "./Film";

// YouTube thumbnail for "Gracias": you on your phone ignoring the grown-up who's looking at you, "¿CUÁNDO FUE LA ÚLTIMA VEZ?".
const GOLD = "#ffcf5a";
const GROUND = 1340;
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
const Phone = <g transform="translate(0 -40) scale(0.55)"><rect x={-60} y={-110} width={120} height={220} rx={18} fill="#1c1d26" stroke={INK} strokeWidth={7} /><rect x={-48} y={-94} width={96} height={188} rx={8} fill="#bfe3ff" /></g>;
export const GraciasThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#2a2433" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <defs><radialGradient id="w"><stop offset="0" stopColor="#ffcf7a" stopOpacity="0.5" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient></defs>
      <rect width={VW} height={VH} fill="#2a2433" />
      <circle cx={1280} cy={900} r={900} fill="url(#w)" />
      <rect y={GROUND} width={VW} height={VH - GROUND} fill="#0a0d1a" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={10} />
      <Figure x={850} y={GROUND} s={2.2} facing={1} coat="#1fae9c" hair="tuft" mood="neutral" look={[8, 16]} blink={1} armR={60} elbowR={-80} holdR={Phone} />
      <Figure x={1750} y={GROUND} s={2.2} facing={-1} coat="#9a6b8a" hair="bun" hairColor="#5a4a44" mood="sad" look={[-14, 0]} blink={1} />
      <Talk x={2150} y={560} k={1.1} kind="heart" flip />
      <Outline x={1280} y={240} size={175} fill={GOLD} rotate={-2}>¿LE DISTE LAS GRACIAS?</Outline>
    </svg>
  </AbsoluteFill>
);
