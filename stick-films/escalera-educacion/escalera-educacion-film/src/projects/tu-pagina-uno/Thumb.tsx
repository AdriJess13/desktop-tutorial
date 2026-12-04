import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, Figure, INK, VH, VW } from "./kit";

// YouTube thumbnail for "Tu página uno" (1280x720 at --scale=0.5): your page 1 VS their page 100, "NO TE COMPARES".
const TEAL = "#1fae9c", ORANGE = "#ee8a2a", GOLD = "#ffcf5a", PAPER = "#f6f1e6";
const GROUND = 1340;
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
const Book: React.FC<{ x: number; y: number; thick: number; num: string; c: string }> = ({ x, y, thick, num, c }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-230} y={-thick} width={460} height={thick} rx={10} fill="#efe8d8" stroke={INK} strokeWidth={8} />
    {Array.from({ length: Math.floor(thick / 14) }, (_, k) => <line key={k} x1={-220} y1={-thick + 10 + k * 14} x2={220} y2={-thick + 10 + k * 14} stroke="#d4cbb6" strokeWidth={3} />)}
    <rect x={-240} y={0} width={480} height={30} rx={8} fill={c} stroke={INK} strokeWidth={8} />
    <rect x={-200} y={-thick - 260} width={400} height={260} rx={8} fill={PAPER} stroke={INK} strokeWidth={8} />
    <Outline x={0} y={-thick - 80} size={170} fill="#3a3440">{num}</Outline>
  </g>
);
export const PaginaThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0d1226" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <defs><radialGradient id="g"><stop offset="0" stopColor={GOLD} stopOpacity="0.6" /><stop offset="1" stopColor={GOLD} stopOpacity="0" /></radialGradient></defs>
      <rect width={VW} height={VH} fill="#1a2250" />
      <path d={`M 0,0 L 1400,0 L 1160,${VH} L 0,${VH} Z`} fill="#123a36" />
      <path d={`M 1400,0 L 1160,${VH}`} stroke={INK} strokeWidth={14} />
      <circle cx={640} cy={760} r={600} fill="url(#g)" />
      <circle cx={1960} cy={760} r={600} fill="url(#g)" />
      <rect y={GROUND} width={VW} height={VH - GROUND} fill="#0a0d1a" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={10} />
      <Book x={760} y={GROUND} thick={30} num="1" c="#4b6a8a" />
      <Figure x={300} y={GROUND} s={1.9} facing={1} coat={TEAL} hair="tuft" mood="worried" look={[12, 6]} blink={1} />
      <Book x={1780} y={GROUND} thick={330} num="100" c="#8a4b4b" />
      <Figure x={2300} y={GROUND} s={1.9} facing={-1} coat={ORANGE} hair="bun" hairColor="#3b2a22" mood="sly" look={[8, -4]} blink={1} armR={150} elbowR={20} />
      <circle cx={1290} cy={760} r={150} fill="#e5674a" stroke={INK} strokeWidth={14} />
      <Outline x={1290} y={820} size={170} fill="#ffffff">VS</Outline>
      <Outline x={1280} y={250} size={220} fill={GOLD} rotate={-2}>NO TE COMPARES</Outline>
    </svg>
  </AbsoluteFill>
);
