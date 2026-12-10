import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, Figure, INK, VH, VW } from "./kit";

// YouTube thumbnail for "La mochila invisible": you bent under a huge backpack of stones, "¿LO CARGAS SOLO?".
const TEAL = "#1fae9c", GOLD = "#ffcf5a", STONE = "#8a8f9c", RED = "#d8443a";
const GROUND = 1340;
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
const Stone: React.FC<{ x: number; y: number; s: number; kind: number }> = ({ x, y, s, kind }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -62,10 Q -70,-40 -20,-52 Q 30,-62 58,-30 Q 76,6 50,34 Q 10,56 -36,44 Q -60,36 -62,10 Z" fill={STONE} stroke={INK} strokeWidth={7} />
    {kind === 0 && <path d="M -18,-18 L 18,18 M 18,-18 L -18,18" stroke={RED} strokeWidth={9} strokeLinecap="round" />}
    {kind === 1 && <path d="M -26,4 a 14,14 0 0 1 8,-24 a 18,18 0 0 1 32,2 a 12,12 0 0 1 8,22 z" fill="#4a5068" stroke={INK} strokeWidth={4} />}
    {kind === 2 && <path d="M -30,-30 L -8,-6 L -20,6 L 6,26 L 2,40" fill="none" stroke={INK} strokeWidth={6} />}
  </g>
);
export const MochilaThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#1a1e34" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <defs><radialGradient id="g"><stop offset="0" stopColor="#7fb2ff" stopOpacity="0.4" /><stop offset="1" stopColor="#7fb2ff" stopOpacity="0" /></radialGradient></defs>
      <rect width={VW} height={VH} fill="#1a1e34" />
      <circle cx={1280} cy={820} r={800} fill="url(#g)" />
      <rect y={GROUND} width={VW} height={VH - GROUND} fill="#0a0d1a" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={10} />
      <rect x={700} y={420} width={560} height={720} rx={110} fill="#5b4a3b" stroke={INK} strokeWidth={14} />
      {[[860, 560, 0], [1080, 640, 1], [880, 820, 2], [1100, 900, 0], [930, 1040, 1]].map(([x, y, k], i) => <Stone key={i} x={x} y={y} s={1.9} kind={k} />)}
      <Figure x={1450} y={GROUND} s={2.3} facing={1} coat={TEAL} hair="tuft" mood="sad" sweat={1} look={[8, 14]} blink={1} headTilt={18} bob={-30} />
      <Outline x={1280} y={250} size={210} fill={GOLD} rotate={-2}>¿LO CARGAS SOLO?</Outline>
    </svg>
  </AbsoluteFill>
);
