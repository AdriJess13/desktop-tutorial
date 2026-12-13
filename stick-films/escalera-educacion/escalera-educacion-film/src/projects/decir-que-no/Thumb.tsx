import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, Figure, INK, VH, VW } from "./kit";

// YouTube thumbnail for "Decir que no": you with your palm up facing the group at a bright door, "DIJE QUE NO…".
const TEAL = "#1fae9c", GOLD = "#ffcf5a";
const GROUND = 1340;
const GANG = ["#6f8fb5", "#9a6b8a", "#5d8c74", "#ee8a2a"];
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
export const NoThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#252c42" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <defs><radialGradient id="g"><stop offset="0" stopColor="#fff1cf" stopOpacity="0.55" /><stop offset="1" stopColor="#fff1cf" stopOpacity="0" /></radialGradient></defs>
      <rect width={VW} height={VH} fill="#252c42" />
      <rect x={1950} y={380} width={480} height={GROUND - 380} fill="#fff1cf" stroke={INK} strokeWidth={14} />
      <circle cx={2190} cy={900} r={800} fill="url(#g)" />
      <rect y={GROUND} width={VW} height={VH - GROUND} fill="#0a0d1a" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={10} />
      {GANG.map((c, i) => <Figure key={i} x={1300 + i * 190} y={GROUND} s={1.3} facing={-1} coat={c} hair={i % 2 ? "bun" : "tuft"} hairColor="#3b2a22" mood="surprised" look={[10, 0]} blink={1} />)}
      <Figure x={560} y={GROUND} s={2.3} facing={1} coat={TEAL} hair="tuft" mood="neutral" look={[12, -2]} blink={1} armR={90} elbowR={-95} />
      <Outline x={1280} y={250} size={230} fill={GOLD} rotate={-2}>DIJE QUE NO…</Outline>
    </svg>
  </AbsoluteFill>
);
