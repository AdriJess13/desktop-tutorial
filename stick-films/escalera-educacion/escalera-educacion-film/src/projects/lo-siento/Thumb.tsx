import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, Figure, INK, VH, VW } from "./kit";

// YouTube thumbnail for "Lo siento": you and your best friend back to back across a crack in the floor, "NO ME HABLA…".
const GOLD = "#ffcf5a";
const GROUND = 1340;
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
export const LoSientoThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#1e2236" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <defs><radialGradient id="g"><stop offset="0" stopColor="#ffcf7a" stopOpacity="0.45" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient></defs>
      <rect width={VW} height={VH} fill="#1e2236" />
      <circle cx={1280} cy={860} r={900} fill="url(#g)" />
      <rect y={GROUND} width={VW} height={VH - GROUND} fill="#0a0d1a" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={10} />
      <path d={`M 1280,420 L 1240,700 L 1320,900 L 1230,1120 L 1300,${GROUND} L 1340,${VH}`} fill="none" stroke="#05070d" strokeWidth={22} strokeLinejoin="round" />
      <Figure x={780} y={GROUND} s={2.3} facing={-1} coat="#1fae9c" hair="tuft" mood="sad" look={[8, 10]} blink={1} />
      <Figure x={1780} y={GROUND} s={2.3} facing={1} coat="#6f8fb5" hair="tuft" hairColor="#3b2a22" mood="sad" look={[-8, 10]} blink={1} />
      <Outline x={1280} y={250} size={190} fill={GOLD} rotate={-2}>YA NO ME HABLA…</Outline>
    </svg>
  </AbsoluteFill>
);
