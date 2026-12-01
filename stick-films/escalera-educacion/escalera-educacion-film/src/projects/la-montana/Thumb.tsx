import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, Figure, INK, rnd, VH, VW } from "./kit";

// YouTube thumbnail for "La montaña" (1280x720 at --scale=0.5): a tiny you at the foot of a huge paper mountain, "¿LO DEJAS PARA MAÑANA?".
const TEAL = "#1fae9c", GOLD = "#ffcf5a", PAPER = "#f6f1e6";
const GROUND = 1340;
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
export const MontanaThumb: React.FC = () => {
  const d = `M 700,${GROUND} L 1000,900 L 1150,980 L 1450,420 L 1650,640 L 1800,520 L 2200,${GROUND} Z`;
  return (
    <AbsoluteFill style={{ backgroundColor: "#10142a" }}>
      <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
        <defs><radialGradient id="g"><stop offset="0" stopColor="#ff6a5a" stopOpacity="0.45" /><stop offset="1" stopColor="#ff6a5a" stopOpacity="0" /></radialGradient></defs>
        <rect width={VW} height={VH} fill="#10142a" />
        {Array.from({ length: 40 }, (_, k) => <circle key={k} cx={rnd("s" + k) * VW} cy={rnd("t" + k) * 600} r={3} fill="#dfe6ff" opacity={0.6} />)}
        <circle cx={1450} cy={800} r={800} fill="url(#g)" />
        <clipPath id="m"><path d={d} /></clipPath>
        <path d={d} fill={PAPER} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        <g clipPath="url(#m)">{Array.from({ length: 60 }, (_, k) => <line key={k} x1={600} y1={GROUND - k * 18} x2={2300} y2={GROUND - k * 18 + (rnd("l" + k) - 0.5) * 30} stroke="#d4cbb6" strokeWidth={5} />)}</g>
        <rect y={GROUND} width={VW} height={VH - GROUND} fill="#0a0d1a" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={10} />
        <Figure x={420} y={GROUND} s={1.9} facing={1} coat={TEAL} hair="tuft" mood="surprised" sweat={1} look={[12, -14]} blink={1} armL={-150} elbowL={-30} armR={150} elbowR={30} />
        <Outline x={1280} y={230} size={160} fill={GOLD} rotate={-2}>¿LO DEJAS PARA MAÑANA?</Outline>
      </svg>
    </AbsoluteFill>
  );
};
