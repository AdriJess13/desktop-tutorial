import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, Figure, INK, VH, VW } from "./kit";

// YouTube thumbnail for "Una partida más": you lit blue by a screen, red tired eyes, a clock at three, "SON LAS 3 AM…".
const GOLD = "#ffcf5a";
const GROUND = 1340;
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
const Pad = <g transform="translate(0 -10)"><path d="M -60,-20 C -80,-20 -90,30 -70,40 C -55,48 -40,20 -20,20 L 20,20 C 40,20 55,48 70,40 C 90,30 80,-20 60,-20 Z" fill="#2a2f3c" stroke={INK} strokeWidth={6} /><circle cx={-35} cy={0} r={8} fill="#7fd6c8" /><circle cx={38} cy={-4} r={7} fill="#e5674a" /></g>;
export const UnaPartidaMasThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0e0d16" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <defs><radialGradient id="b"><stop offset="0" stopColor="#7fb6ff" stopOpacity="0.6" /><stop offset="1" stopColor="#7fb6ff" stopOpacity="0" /></radialGradient></defs>
      <rect width={VW} height={VH} fill="#0e0d16" />
      <circle cx={1000} cy={800} r={800} fill="url(#b)" />
      <rect y={GROUND} width={VW} height={VH - GROUND} fill="#05070d" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={10} />
      <Figure x={1000} y={GROUND} s={2.3} facing={1} coat="#1fae9c" hair="tuft" mood="surprised" sweat={1} look={[16, -6]} blink={0.55} armR={60} elbowR={-60} holdR={<g transform="scale(1.4)">{Pad}</g>} />
      <g transform="translate(1900 760) scale(3.2)">
        <circle r={66} fill="#f6f1e6" stroke={INK} strokeWidth={7} />
        {Array.from({ length: 12 }, (_, k) => <line key={k} x1={0} y1={-54} x2={0} y2={-46} stroke={INK} strokeWidth={k % 3 ? 3 : 6} transform={`rotate(${k * 30})`} />)}
        <line x1={0} y1={0} x2={0} y2={-30} stroke={INK} strokeWidth={8} strokeLinecap="round" transform="rotate(90)" />
        <line x1={0} y1={0} x2={0} y2={-46} stroke="#e5674a" strokeWidth={5} strokeLinecap="round" />
        <circle r={6} fill={INK} />
      </g>
      <Outline x={1280} y={250} size={220} fill={GOLD} rotate={-2}>SON LAS 3 AM…</Outline>
    </svg>
  </AbsoluteFill>
);
