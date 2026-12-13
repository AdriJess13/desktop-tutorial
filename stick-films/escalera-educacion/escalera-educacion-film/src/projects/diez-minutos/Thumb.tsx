import React from "react";
import { AbsoluteFill } from "remotion";
import { CAPTION_FONT, Figure, INK, rnd, VH, VW } from "./kit";
// YouTube thumbnail (1280x720 when rendered at --scale=0.5). Big short headline + one clear scene.
const TEAL = "#1fae9c", ORANGE = "#ee8a2a", GOLD = "#ffcf5a", PAPER = "#f6f1e6", RED = "#d8443a", SCREEN = "#6fa8ff";
const BOOKS = ["#8a4b4b", "#4b6a8a", "#5d7d5a", "#8a7a4b", "#6b5a8a", "#4b8a82", "#7d5f4a"];
const GROUND = 1340;
const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string; rotate?: number }> = ({ x, y, size, fill, children, rotate = 0 }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(${rotate} ${x} ${y})`}
    fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
);
const Defs = () => (
  <defs>
    <radialGradient id="gold"><stop offset="0" stopColor={GOLD} stopOpacity="0.75" /><stop offset="1" stopColor={GOLD} stopOpacity="0" /></radialGradient>
    <radialGradient id="blue"><stop offset="0" stopColor={SCREEN} stopOpacity="0.6" /><stop offset="1" stopColor={SCREEN} stopOpacity="0" /></radialGradient>
    <radialGradient id="redg"><stop offset="0" stopColor="#ff6a5a" stopOpacity="0.55" /><stop offset="1" stopColor="#ff6a5a" stopOpacity="0" /></radialGradient>
  </defs>
);
const Split: React.FC<{ left: string; right: string }> = ({ left, right }) => (
  <g>
    <rect width={VW} height={VH} fill={right} />
    <path d={`M 0,0 L 1400,0 L 1160,${VH} L 0,${VH} Z`} fill={left} />
    <path d={`M 1400,0 L 1160,${VH}`} stroke={INK} strokeWidth={14} />
    <path d={`M 1400,0 L 1160,${VH}`} stroke="#ffffff" strokeWidth={4} opacity={0.5} />
  </g>
);
const VS = () => (<g><circle cx={1290} cy={760} r={150} fill="#e5674a" stroke={INK} strokeWidth={14} /><Outline x={1290} y={820} size={170} fill="#ffffff">VS</Outline></g>);
const Ground = () => (<g><rect y={GROUND} width={VW} height={VH - GROUND} fill="#0a0d1a" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={10} /></g>);
const Book: React.FC<{ x: number; y: number; c: number; s?: number; r?: number }> = ({ x, y, c, s = 1, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-115} y={-58} width={230} height={58} rx={8} fill={BOOKS[c % 7]} stroke={INK} strokeWidth={7} />
    <rect x={-83} y={-46} width={188} height={34} fill="#efe8d8" stroke={INK} strokeWidth={4} />
  </g>
);
const OpenBook: React.FC<{ s?: number; glow?: boolean }> = ({ s = 1, glow }) => (
  <g transform={`scale(${s})`}>
    {glow && <circle r={160} fill="url(#gold)" />}
    <path d="M -96,-12 L 0,8 L 96,-12 L 96,14 L 0,30 L -96,14 Z" fill="#4b6a8a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {[-1, 1].map((d) => <path key={d} d={`M 0,6 Q ${d * 45},-26 ${d * 90},-18 L ${d * 90},40 Q ${d * 45},34 0,56 Z`} fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
  </g>
);
const Bird: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={60} fill="url(#gold)" />
    <path d="M -10,0 L -60,-40 L 10,-6 Z" fill="#e8dfcc" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -44,6 L 40,-4 L 10,10 Z" fill={PAPER} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -6,2 L -40,-10 L 18,-4 Z" fill={PAPER} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);
const Phone: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <circle r={150} fill="url(#blue)" />
    <rect x={-60} y={-110} width={120} height={220} rx={18} fill="#1c1d26" stroke={INK} strokeWidth={7} />
    <rect x={-48} y={-94} width={96} height={188} rx={8} fill="#3d5a9a" />
    {["#e5674a", "#f5c331", "#6fd0c0"].map((c, k) => <rect key={k} x={-40} y={-84 + k * 62} width={80} height={52} rx={6} fill={c} />)}
  </g>
);
const Clock: React.FC<{ x: number; y: number; hour: number; s?: number }> = ({ x, y, hour, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={70} fill={PAPER} stroke={INK} strokeWidth={8} />
    <line x1={0} y1={0} x2={0} y2={-32} stroke={INK} strokeWidth={9} strokeLinecap="round" transform={`rotate(${hour * 30})`} />
    <line x1={0} y1={0} x2={0} y2={-50} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    <circle r={7} fill={INK} />
  </g>
);
const Cup: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -34,-70 L 34,-70 L 28,0 L -28,0 Z" fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 32,-56 q 26,4 22,24 q -4,14 -24,12" fill="none" stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={-70} rx={34} ry={8} fill="#5a3a26" stroke={INK} strokeWidth={4} />
  </g>
);
const Key: React.FC<{ s?: number; r?: number }> = ({ s = 1, r = 0 }) => (
  <g transform={`rotate(${r}) scale(${s})`}>
    <circle cx={0} cy={-30} r={90} fill="url(#gold)" />
    <circle cx={0} cy={-46} r={22} fill={GOLD} stroke={INK} strokeWidth={5} />
    <circle cx={0} cy={-46} r={8} fill="#7a5a2a" stroke={INK} strokeWidth={3} />
    <rect x={-6} y={-26} width={12} height={62} rx={4} fill={GOLD} stroke={INK} strokeWidth={5} />
    <path d="M 6,18 L 20,18 L 20,26 L 6,26 M 6,30 L 16,30 L 16,36 L 6,36" fill={GOLD} stroke={INK} strokeWidth={4} />
  </g>
);
const Exam: React.FC<{ marks?: number }> = ({ marks = 4 }) => (
  <g>
    <rect x={-300} y={-400} width={600} height={800} rx={10} fill={PAPER} stroke={INK} strokeWidth={10} />
    {Array.from({ length: 12 }, (_, k) => <line key={k} x1={-240} y1={-320 + k * 56} x2={k % 3 === 2 ? 60 : 200} y2={-320 + k * 56} stroke="#cfc6b2" strokeWidth={8} strokeLinecap="round" />)}
    {[[-150, -230], [140, -90], [-120, 70], [150, 230]].slice(0, marks).map(([x, y], i) => <path key={i} d={`M ${x - 60},${y - 60} L ${x + 60},${y + 60} M ${x + 60},${y - 60} L ${x - 60},${y + 60}`} stroke={RED} strokeWidth={26} strokeLinecap="round" />)}
  </g>
);

export const DiezThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#0d1226" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <Defs />
  <Split left="#141c3a" right="#3a2a1e" />
  <circle cx={600} cy={700} r={600} fill="url(#blue)" />
  <circle cx={1980} cy={720} r={700} fill="url(#gold)" />
  <Ground />
  <g transform="translate(560 760)"><Phone s={2.6} /></g>
  <g transform="translate(1960 820) rotate(-6)">
    <rect x={-360} y={-240} width={720} height={480} rx={16} fill="#3d5a52" stroke={INK} strokeWidth={10} />
    <rect x={-340} y={-220} width={330} height={440} rx={6} fill={PAPER} stroke={INK} strokeWidth={6} />
    <rect x={10} y={-220} width={330} height={440} rx={6} fill={PAPER} stroke={INK} strokeWidth={6} />
    <g transform="translate(175 20) scale(0.7)"><path d="M -40,90 a 70,70 0 0 1 140,0 Z" fill="#f4b860" stroke="#3a3440" strokeWidth={8} /><path d="M -230,90 Q -150,-10 -60,60 Q 20,-40 110,50 Q 170,0 230,40 L 230,90 Z" fill="#9bc3a6" stroke="#3a3440" strokeWidth={8} /><path d="M -150,-90 q 18,-20 36,0 q 18,-20 36,0" fill="none" stroke="#3a3440" strokeWidth={8} /></g>
    <path d="M -280,-120 q 60,-50 130,0 M -280,-40 l 200,0 M -280,40 l 160,0" fill="none" stroke="#bcb3a0" strokeWidth={8} strokeLinecap="round" />
  </g>
  <VS />
  <Outline x={1280} y={250} size={210} fill={GOLD} rotate={-2}>10 MIN = 60 HORAS</Outline>
    </svg>
  </AbsoluteFill>
);
