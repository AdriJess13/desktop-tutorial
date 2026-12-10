import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, Figure, INK, mix, VH, VW } from "./kit";

// YouTube thumbnail for "Mariposas": you, nervous, with a swirl of butterflies around you, "¿TIENES NERVIOS?".
const TEAL = "#1fae9c", GOLD = "#ffcf5a";
const GROUND = 1340;
const WINGS = ["#7fd6c8", "#ffd166", "#f4a6c0", "#a6c8ff", "#c7a6ff"];
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
const Butterfly: React.FC<{ x: number; y: number; s: number; c: number; r: number }> = ({ x, y, s, c, r }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    {[-1, 1].map((d) => (
      <g key={d} transform={`scale(${d} 1)`}>
        <path d="M 2,-2 C 30,-46 62,-30 46,-4 C 40,8 18,6 2,2 Z" fill={WINGS[c % 5]} stroke={INK} strokeWidth={4} />
        <path d="M 2,4 C 26,10 40,30 22,38 C 10,42 4,22 2,6 Z" fill={mix(WINGS[c % 5], "#ffffff", 0.3)} stroke={INK} strokeWidth={4} />
      </g>
    ))}
    <rect x={-4} y={-18} width={8} height={40} rx={4} fill={INK} />
  </g>
);
export const MariposasThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#252c42" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <defs><radialGradient id="g"><stop offset="0" stopColor="#bfeee6" stopOpacity="0.45" /><stop offset="1" stopColor="#bfeee6" stopOpacity="0" /></radialGradient></defs>
      <rect width={VW} height={VH} fill="#252c42" />
      <circle cx={1280} cy={820} r={800} fill="url(#g)" />
      <rect y={GROUND} width={VW} height={VH - GROUND} fill="#0a0d1a" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={10} />
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <Butterfly key={i} x={1280 + Math.cos(a) * (520 + (i % 3) * 60)} y={800 + Math.sin(a) * 330} s={2 + (i % 3) * 0.4} c={i} r={Math.cos(a) * 40} />; })}
      <Figure x={1280} y={GROUND} s={2.3} facing={1} coat={TEAL} hair="tuft" mood="worried" sweat={1} look={[0, -6]} blink={1} />
      <Outline x={1280} y={250} size={220} fill={GOLD} rotate={-2}>¿TIENES NERVIOS?</Outline>
    </svg>
  </AbsoluteFill>
);
