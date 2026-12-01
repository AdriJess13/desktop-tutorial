import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, Figure, INK, VH, VW } from "./kit";

// YouTube thumbnail for "Tu cerebro": you with a grey, switched-off brain above your head and a glowing AI orb, "¿LA IA PIENSA POR TI?".
const GOLD = "#ffcf5a", AI = "#8fd3ff";
const GROUND = 1340;
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
export const TuCerebroThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#1e2236" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <defs><radialGradient id="o"><stop offset="0" stopColor={AI} stopOpacity="0.8" /><stop offset="1" stopColor={AI} stopOpacity="0" /></radialGradient></defs>
      <rect width={VW} height={VH} fill="#1e2236" />
      <circle cx={1850} cy={820} r={600} fill="url(#o)" />
      <rect y={GROUND} width={VW} height={VH - GROUND} fill="#0a0d1a" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={10} />
      <Figure x={900} y={GROUND} s={2.3} facing={1} coat="#1fae9c" hair="tuft" mood="surprised" sweat={1} look={[14, -4]} blink={1} />
      <g transform="translate(900 370) scale(1.6)">
        <path d="M -70,10 C -96,-20 -70,-66 -34,-60 C -24,-86 24,-86 34,-60 C 70,-66 96,-20 70,10 C 84,40 50,64 26,52 C 14,70 -14,70 -26,52 C -50,64 -84,40 -70,10 Z" fill="#7a7680" stroke={INK} strokeWidth={6} />
        <path d="M 0,-64 C -8,-30 8,-10 0,40 M -46,-30 C -30,-24 -30,0 -46,10 M 46,-30 C 30,-24 30,0 46,10" fill="none" stroke="#55515a" strokeWidth={5} strokeLinecap="round" />
      </g>
      <circle cx={1850} cy={820} r={150} fill={AI} stroke={INK} strokeWidth={14} />
      <path transform="translate(1850 820) scale(3.5)" d="M 0,-24 L 6,-6 L 24,0 L 6,6 L 0,24 L -6,6 L -24,0 L -6,-6 Z" fill="#ffffff" />
      <Outline x={1280} y={230} size={190} fill={GOLD} rotate={-2}>¿LA IA PIENSA POR TI?</Outline>
    </svg>
  </AbsoluteFill>
);
