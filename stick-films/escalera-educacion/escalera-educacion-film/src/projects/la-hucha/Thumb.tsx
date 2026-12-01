import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, Figure, INK, VH, VW } from "./kit";
import { Coin, Piggy } from "./Film";

// YouTube thumbnail for "La hucha": you pulling out empty pockets next to a heavy piggy bank, "¿SIEMPRE SIN DINERO?".
const GOLD = "#ffcf5a";
const GROUND = 1340;
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
export const LaHuchaThumb: React.FC = () => {
  const s = 2.3, hipY = GROUND - 140 * s;
  return (
    <AbsoluteFill style={{ backgroundColor: "#2a2433" }}>
      <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
        <defs><radialGradient id="w"><stop offset="0" stopColor="#ffcf7a" stopOpacity="0.55" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient></defs>
        <rect width={VW} height={VH} fill="#2a2433" />
        <circle cx={1800} cy={900} r={700} fill="url(#w)" />
        <rect y={GROUND} width={VW} height={VH - GROUND} fill="#0a0d1a" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={10} />
        <Figure x={800} y={GROUND} s={s} facing={1} coat="#1fae9c" hair="tuft" mood="sad" look={[0, 14]} blink={1} armR={25} armL={-25} />
        {[-1, 1].map((d) => <path key={d} transform={`translate(${800 + d * 100} ${hipY - 50}) scale(${d} 1)`} d="M 0,0 L 60,0 L 60,100 Q 30,120 6,100 Z" fill="#f6f1e6" stroke={INK} strokeWidth={6} />)}
        <Piggy x={1850} y={GROUND} s={2.2} />
        {[0, 1, 2].map((i) => <Coin key={i} x={1700 + i * 140} y={560 - (i % 2) * 70} s={1.8} />)}
        <Outline x={1280} y={250} size={200} fill={GOLD} rotate={-2}>¿SIEMPRE SIN DINERO?</Outline>
      </svg>
    </AbsoluteFill>
  );
};
