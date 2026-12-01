import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, Figure, INK, rnd, VH, VW } from "./kit";

// YouTube thumbnail for "La escalera" (1280x720 when rendered at --scale=0.5): money vs books, "¿QUIÉN GANÓ?".
// Left: your friend (orange + bun) with a fan of bills under falling money. Right: you (teal + tuft) on top of a book staircase in gold light.
const TEAL = "#1fae9c", ORANGE = "#ee8a2a", BILL = "#86a873", GOLD = "#ffcf5a";
const BOOKS = ["#8a4b4b", "#4b6a8a", "#5d7d5a", "#8a7a4b", "#6b5a8a", "#4b8a82", "#7d5f4a"];
const GROUND = 1340;

const Bill: React.FC<{ x: number; y: number; r: number; s?: number }> = ({ x, y, r, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-60} y={-32} width={120} height={64} rx={6} fill={BILL} stroke={INK} strokeWidth={6} />
    <circle cx={0} cy={0} r={18} fill="none" stroke="#5d7d4f" strokeWidth={5} />
  </g>
);
const Fan: React.FC = () => (
  <g transform="translate(0 -10)">
    {Array.from({ length: 6 }, (_, k) => (
      <g key={k} transform={`rotate(${(k - 2.5) * 13 - 20})`}>
        <rect x={-16} y={-92} width={52} height={92} rx={5} fill={BILL} stroke={INK} strokeWidth={5} />
        <circle cx={10} cy={-46} r={11} fill="none" stroke="#5d7d4f" strokeWidth={4} />
      </g>
    ))}
  </g>
);
const Book: React.FC<{ x: number; y: number; c: number; w?: number; h?: number }> = ({ x, y, c, w = 230, h = 58 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-w / 2} y={-h} width={w} height={h} rx={8} fill={BOOKS[c % 7]} stroke={INK} strokeWidth={7} />
    <rect x={-w / 2 + 32} y={-h + 12} width={w - 42} height={h - 24} fill="#efe8d8" stroke={INK} strokeWidth={4} />
  </g>
);
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);

export const EscaleraThumb: React.FC = () => {
  // staircase on the right: 6 columns, the last is the tallest
  const X0 = 1480, STEP = 170, BH = 58;
  const top = (i: number) => GROUND - (i + 1) * BH;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0d1226" }}>
      <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
        <defs>
          <linearGradient id="left" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1d3a2a" /><stop offset="1" stopColor="#0f1d16" /></linearGradient>
          <linearGradient id="right" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2250" /><stop offset="1" stopColor="#0d1226" /></linearGradient>
          <radialGradient id="gold"><stop offset="0" stopColor={GOLD} stopOpacity="0.75" /><stop offset="1" stopColor={GOLD} stopOpacity="0" /></radialGradient>
          <radialGradient id="cash"><stop offset="0" stopColor="#b9f0a0" stopOpacity="0.45" /><stop offset="1" stopColor="#b9f0a0" stopOpacity="0" /></radialGradient>
        </defs>
        {/* split background with a diagonal */}
        <rect width={VW} height={VH} fill="url(#right)" />
        <path d={`M 0,0 L 1400,0 L 1160,${VH} L 0,${VH} Z`} fill="url(#left)" />
        <path d={`M 1400,0 L 1160,${VH}`} stroke={INK} strokeWidth={14} />
        <path d={`M 1400,0 L 1160,${VH}`} stroke="#ffffff" strokeWidth={4} opacity={0.5} />
        {/* glows */}
        <circle cx={600} cy={760} r={620} fill="url(#cash)" />
        <circle cx={2320} cy={560} r={700} fill="url(#gold)" />
        {/* falling bills on the left */}
        {Array.from({ length: 14 }, (_, k) => <Bill key={k} x={80 + rnd("bx" + k) * 1080} y={60 + rnd("by" + k) * 900} r={(rnd("br" + k) - 0.5) * 80} s={0.7 + rnd("bs" + k) * 0.5} />)}
        {/* the ground */}
        <rect y={GROUND} width={VW} height={VH - GROUND} fill="#0a0d1a" />
        <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={10} />
        {/* left: your friend with the money */}
        <Figure x={600} y={GROUND} s={2.25} facing={1} coat={ORANGE} hair="bun" hairColor="#3b2a22" mood="sly" look={[10, -4]} blink={1}
          armR={78} elbowR={-55} holdR={<Fan />} armL={-40} elbowL={60} />
        {/* right: the staircase of books with you on top */}
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i}>{Array.from({ length: i + 1 }, (_, j) => <Book key={j} x={X0 + i * STEP + (rnd("st" + i + j) - 0.5) * 18} y={GROUND - j * BH} c={i * 3 + j} />)}</g>
        ))}
        <Figure x={X0 + 5 * STEP} y={top(5)} s={1.55} facing={-1} coat={TEAL} hair="tuft" mood="happy" look={[0, 0]} blink={1}
          armR={160} elbowR={10} armL={-30} elbowL={0} />
        {/* centre: VS */}
        <circle cx={1290} cy={760} r={150} fill="#e5674a" stroke={INK} strokeWidth={14} />
        <Outline x={1290} y={820} size={170} fill="#ffffff">VS</Outline>
        {/* headline */}
        <Outline x={1280} y={250} size={230} fill={GOLD} rotate={-2}>¿QUIÉN GANÓ?</Outline>
      </svg>
    </AbsoluteFill>
  );
};
