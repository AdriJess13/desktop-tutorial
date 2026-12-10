import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, Figure, INK, VH, VW } from "./kit";

// YouTube thumbnail for "El comentario": your classmate alone in the dark, phone glowing, mean comment bubbles around, "LO LEYÓ TODO…".
const GOLD = "#ffcf5a", RED = "#e5674a";
const GROUND = 1340;
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
const Bubble: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) scale(1.3)`}>
    <rect x={-210} y={-50} width={420} height={100} rx={26} fill="#ffffff" stroke={INK} strokeWidth={5} />
    <circle cx={-166} cy={0} r={26} fill="#6f8fb5" stroke={INK} strokeWidth={4} />
    <rect x={-124} y={-24} width={190} height={12} rx={6} fill="#9aa3b8" />
    <path d="M -124,16 l 30,-14 l 30,14 l 30,-14 l 30,14 l 30,-14" fill="none" stroke={RED} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
  </g>
);
const Phone = <g transform="translate(0 -40) scale(0.55)"><rect x={-60} y={-110} width={120} height={220} rx={18} fill="#1c1d26" stroke={INK} strokeWidth={7} /><rect x={-48} y={-94} width={96} height={188} rx={8} fill="#bfe3ff" /></g>;
export const ElComentarioThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0e0c14" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <defs><radialGradient id="b"><stop offset="0" stopColor="#bfe3ff" stopOpacity="0.5" /><stop offset="1" stopColor="#bfe3ff" stopOpacity="0" /></radialGradient></defs>
      <rect width={VW} height={VH} fill="#0e0c14" />
      <circle cx={800} cy={850} r={700} fill="url(#b)" />
      <rect y={GROUND} width={VW} height={VH - GROUND} fill="#05070d" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={10} />
      <Figure x={800} y={GROUND} s={2.3} facing={1} coat="#ee8a2a" hair="bun" hairColor="#3b2a22" mood="sad" look={[8, 14]} blink={1} armR={60} elbowR={-80} holdR={Phone} />
      <Bubble x={1800} y={560} /><Bubble x={1880} y={800} /><Bubble x={1760} y={1040} />
      <Outline x={1280} y={250} size={220} fill={GOLD} rotate={-2}>LO LEYÓ TODO…</Outline>
    </svg>
  </AbsoluteFill>
);
