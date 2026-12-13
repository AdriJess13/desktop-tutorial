import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, Figure, INK, VH, VW } from "./kit";

// YouTube thumbnail for "Un hola": the new kid alone on a bench, the crowd laughing far away, "SIEMPRE SOLO…".
const GOLD = "#ffcf5a";
const GROUND = 1340;
const COATS = ["#6f8fb5", "#9a6b8a", "#5d8c74"];
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
export const UnHolaThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#3b4a6e" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <defs><radialGradient id="g"><stop offset="0" stopColor="#fff1cf" stopOpacity="0.5" /><stop offset="1" stopColor="#fff1cf" stopOpacity="0" /></radialGradient></defs>
      <rect width={VW} height={VH} fill="#3b4a6e" />
      <rect y={820} width={VW} height={GROUND - 820} fill="#8c7663" stroke={INK} strokeWidth={8} />
      <circle cx={1700} cy={1000} r={700} fill="url(#g)" />
      <rect y={GROUND} width={VW} height={VH - GROUND} fill="#2a2a32" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={10} />
      {COATS.map((c, i) => <Figure key={i} x={200 + i * 150} y={GROUND} s={1.0} facing={i ? -1 : 1} coat={c} hair={i % 2 ? "bun" : "tuft"} hairColor="#3b2a22" mood="happy" blink={1} look={[0, 0]} />)}
      <path d={`M 1410,${GROUND - 250} L 1410,${GROUND - 560} M 1990,${GROUND - 250} L 1990,${GROUND - 560}`} stroke={INK} strokeWidth={18} />
      <rect x={1350} y={GROUND - 580} width={700} height={36} rx={8} fill="#7a5a40" stroke={INK} strokeWidth={9} />
      <Figure x={1700} y={GROUND + 40} s={2.3} facing={-1} coat="#ee8a2a" hair="tuft" hairColor="#3b2a22" mood="sad" look={[0, 12]} blink={1} />
      <rect x={1350} y={GROUND - 250} width={700} height={50} rx={8} fill="#8a6a4c" stroke={INK} strokeWidth={9} />
      <rect x={1365} y={GROUND - 200} width={670} height={200} fill="#2a2a32" />
      <path d={`M 1410,${GROUND - 200} L 1410,${GROUND} M 1990,${GROUND - 200} L 1990,${GROUND}`} stroke={INK} strokeWidth={18} />
      <rect x={1250} y={GROUND - 8} width={900} height={130} fill="#2a2a32" /><line x1={1250} y1={GROUND} x2={2150} y2={GROUND} stroke={INK} strokeWidth={10} />
      <Outline x={1280} y={250} size={230} fill={GOLD} rotate={-2}>SIEMPRE SOLO…</Outline>
    </svg>
  </AbsoluteFill>
);
