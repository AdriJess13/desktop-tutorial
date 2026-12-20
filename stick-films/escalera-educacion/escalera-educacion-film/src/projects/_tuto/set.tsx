import React from "react";
import { Figure, FigureProps, INK, mix, pop, ramp, VH, VW, eout } from "../el-samurai/kit";

// Shared set + props for the "Cómo hacer vídeos con IA" series (2D, 16:9). Hero: you (teal top, tuft) at a night desk.
export const TEAL = "#1fae9c", GOLD = "#ffcf5a", PAPER = "#f6f1e6", SCREEN = "#14203a", GLOW = "#8fd0ff";
export const GROUND = 1230;
export const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;

export const hand = (F: number, a = 6) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3})`;
export const Scaled: React.FC<{ k: number; cx: number; cy: number; children: React.ReactNode }> = ({ k, cx, cy, children }) => (
  <g transform={`translate(${VW / 2} ${VH / 2}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>
);

// night studio: purple walls, a window with city lights, a desk lamp pool, floating dust
export const Studio: React.FC<{ f: number; warm?: number }> = ({ f, warm = 0.6 }) => (
  <g>
    <rect width={VW} height={VH} fill="#2e2840" />
    {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke="#2a2438" strokeWidth={10} />)}
    <rect x={160} y={200} width={560} height={420} fill="#10142a" stroke={INK} strokeWidth={12} />
    {Array.from({ length: 18 }, (_, i) => <rect key={i} x={190 + (i * 97) % 500} y={420 + ((i * 53) % 170)} width={18} height={24} fill={i % 3 ? "#ffcf7a" : "#3a3f60"} opacity={0.8} />)}
    <path d="M 440,200 L 440,620 M 160,410 L 720,410" stroke={INK} strokeWidth={9} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1b1621" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <circle cx={1500} cy={760} r={900} fill="url(#warmPool)" opacity={warm} style={{ mixBlendMode: "screen" }} />
    {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={(i * 181 + f * (0.5 + (i % 3) * 0.3)) % VW} cy={240 + ((i * 89 + f * 0.3) % 800)} r={3} fill="#fff1c4" opacity={0.4} />)}
  </g>
);
export const DESK_Y = GROUND - 330;
export const Desk: React.FC<{ x?: number; w?: number }> = ({ x = 1500, w = 1100 }) => (
  <g>
    <rect x={x - w / 2} y={DESK_Y} width={w} height={40} rx={6} fill="#5a3a2a" stroke={INK} strokeWidth={8} />
    {[-1, 1].map((d) => <rect key={d} x={x + d * (w / 2 - 60) - 16} y={DESK_Y + 40} width={32} height={GROUND - DESK_Y - 40} fill="#3e2618" stroke={INK} strokeWidth={6} />)}
    <g transform={`translate(${x + w / 2 - 110} ${DESK_Y})`}>
      <path d="M -40,0 L 40,0 L 20,-20 L -20,-20 Z" fill="#3a3a48" stroke={INK} strokeWidth={5} />
      <path d="M 0,-20 L -60,-200 L -10,-260" stroke={INK} strokeWidth={10} fill="none" strokeLinejoin="round" />
      <path d="M -40,-270 L 40,-270 L 20,-220 L -60,-220 Z" fill="#e5674a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  </g>
);
// laptop on the desk; children are drawn inside the screen (screen space: 0..W x 0..H)
export const LAP_W = 560, LAP_H = 340;
export const Laptop: React.FC<{ x: number; y?: number; s?: number; children?: React.ReactNode; glow?: number }> = ({ x, y = DESK_Y, s = 1, children, glow = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-LAP_W / 2 - 20} y={-LAP_H - 40} width={LAP_W + 40} height={LAP_H + 30} rx={18} fill="#3a3a48" stroke={INK} strokeWidth={8} />
    <svg x={-LAP_W / 2} y={-LAP_H - 25} width={LAP_W} height={LAP_H} viewBox={`0 0 ${LAP_W} ${LAP_H}`}>
      <rect width={LAP_W} height={LAP_H} fill={SCREEN} />
      {children}
    </svg>
    <path d={`M ${-LAP_W / 2 - 60},0 L ${LAP_W / 2 + 60},0 L ${LAP_W / 2 + 20},-14 L ${-LAP_W / 2 - 20},-14 Z`} fill="#4a4a58" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <ellipse cx={0} cy={-LAP_H / 2} rx={LAP_W * 0.75} ry={LAP_H * 0.75} fill={GLOW} opacity={0.035 * glow} />
  </g>
);
// screen contents ---------------------------------------------------------
// chat: user bubble then AI bubble with n lines growing
export const ChatScreen: React.FC<{ F: number; at: number; lines?: number; pick?: number }> = ({ F, at, lines = 10, pick = -1 }) => (
  <g>
    {F > at && <rect x={LAP_W - 250} y={20} width={220 * Math.min(1, (F - at) / 8)} height={40} rx={18} fill={TEAL} />}
    {Array.from({ length: lines }, (_, i) => {
      const t = ramp(F, at + 12 + i * 3, at + 20 + i * 3);
      return t > 0 && <g key={i}>
        <rect x={30} y={78 + i * 25} width={(180 + ((i * 53) % 160)) * t} height={14} rx={7} fill={i === pick ? GOLD : "#9aa8c8"} />
        <circle cx={18} cy={85 + i * 25} r={5} fill={i === pick ? GOLD : "#6a789a"} />
      </g>;
    })}
  </g>
);
// script page: lines appear; line 0 (the hook) gold; `cut` greys/strikes lines that "don't sound like you"
export const ScriptPage: React.FC<{ x: number; y: number; s?: number; F: number; at: number; n?: number; strike?: number[]; k?: number }> = ({ x, y, s = 1, F, at, n = 8, strike = [], k = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * k})`}>
    <rect x={-200} y={-270} width={400} height={540} rx={10} fill={PAPER} stroke={INK} strokeWidth={8} />
    {Array.from({ length: n }, (_, i) => {
      const t = ramp(F, at + i * 4, at + i * 4 + 8);
      const w = (i === 0 ? 320 : 200 + ((i * 61) % 110)) * t;
      return t > 0 && <g key={i}>
        <rect x={-160} y={-220 + i * 58} width={w} height={i === 0 ? 26 : 18} rx={9} fill={i === 0 ? GOLD : i === n - 1 ? "#e5674a" : "#9aa3b8"} />
        {strike.includes(i) && <path d={`M -170,${-211 + i * 58} L ${-160 + w + 10},${-211 + i * 58}`} stroke={INK} strokeWidth={6} />}
      </g>;
    })}
  </g>
);
export const Bulb: React.FC<{ x: number; y: number; k: number; s?: number }> = ({ x, y, k, s = 1 }) => k < 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k * s})`}>
    <circle cx={0} cy={0} r={130} fill="url(#warmPool)" />
    <path d="M -40,20 Q -70,-20 -50,-60 Q -20,-100 20,-96 Q 66,-90 70,-40 Q 72,0 40,24 L 36,50 L -36,50 Z" fill={GOLD} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-34} y={50} width={68} height={30} rx={6} fill="#9aa3b8" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={Math.cos(-Math.PI / 2 + (i - 2) * 0.5) * 100} y1={-30 + Math.sin(-Math.PI / 2 + (i - 2) * 0.5) * 100} x2={Math.cos(-Math.PI / 2 + (i - 2) * 0.5) * 130} y2={-30 + Math.sin(-Math.PI / 2 + (i - 2) * 0.5) * 130} stroke={GOLD} strokeWidth={8} strokeLinecap="round" />)}
  </g>
);
export const Mic: React.FC<{ x: number; y: number; s?: number; on?: number }> = ({ x, y, s = 1, on = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 0,0 L 0,-120" stroke={INK} strokeWidth={10} /><ellipse cx={0} cy={4} rx={60} ry={14} fill="#3a3a48" stroke={INK} strokeWidth={6} />
    <rect x={-40} y={-260} width={80} height={140} rx={40} fill={mix("#5a5f6e", "#e5674a", on)} stroke={INK} strokeWidth={7} />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={-26} y1={-230 + i * 26} x2={26} y2={-230 + i * 26} stroke={INK} strokeWidth={4} opacity={0.5} />)}
  </g>
);
// waveform bars; `bad` marks a red glitchy segment index
export const Wave: React.FC<{ x: number; y: number; w?: number; F: number; play?: number; bad?: number; n?: number }> = ({ x, y, w = 900, F, play = 0, bad = -1, n = 40 }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: n }, (_, i) => {
      const h = 20 + Math.abs(Math.sin(i * 1.7) * 70 + Math.sin(i * 0.6 + 1) * 40) * (i / n < play ? 1 + Math.sin(F * 0.6 + i) * 0.2 : 0.7);
      const seg = Math.floor(i / (n / 5));
      return <rect key={i} x={-w / 2 + i * (w / n)} y={-h / 2} width={w / n - 8} height={h} rx={6} fill={seg === bad ? "#e5674a" : i / n < play ? TEAL : "#6a789a"} />;
    })}
    {play > 0 && <line x1={-w / 2 + w * play} y1={-90} x2={-w / 2 + w * play} y2={90} stroke={GOLD} strokeWidth={6} />}
  </g>
);
// vertical phone; children in screen space 0..300 x 0..560
export const Phone: React.FC<{ x: number; y: number; s?: number; children?: React.ReactNode; rot?: number }> = ({ x, y, s = 1, children, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-170} y={-310} width={340} height={620} rx={40} fill="#22222c" stroke={INK} strokeWidth={8} />
    <svg x={-150} y={-280} width={300} height={560} viewBox="0 0 300 560"><rect width={300} height={560} fill={SCREEN} />{children}</svg>
  </g>
);
export const Heart: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} opacity={o} d="M 0,14 C -40,-10 -24,-40 0,-22 C 24,-40 40,-10 0,14 Z" fill="#ff5a7a" stroke={INK} strokeWidth={4} />
);
// a little stick-figure scene panel (a "shot"), used for storyboards / timelines
export const Panel: React.FC<{ x: number; y: number; w?: number; h?: number; kind: number; F: number; k?: number }> = ({ x, y, w = 260, h = 150, kind, F, k = 1 }) => k < 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill={["#3a4a6a", "#4a3a5a", "#2e4a4a", "#5a4a3a"][kind % 4]} stroke={INK} strokeWidth={6} />
    <g transform={`translate(${-w / 4 + (kind % 2) * w / 2 * 0.4} ${h / 2 - 8}) scale(${h / 600})`}><You x={0} y={0} blink={1} mood={kind % 2 ? "happy" : "neutral"} look={[0, 0]} armR={kind === 2 ? 120 + Math.sin(F * 0.5) * 20 : 20} /></g>
    <circle cx={w / 2 - 30} cy={-h / 2 + 30} r={16} fill={[GOLD, "#ff5a7a", GLOW, TEAL][kind % 4]} stroke={INK} strokeWidth={4} />
  </g>
);
export const Calendar: React.FC<{ x: number; y: number; s?: number; F: number; at: number; days?: number }> = ({ x, y, s = 1, F, at, days = 7 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-260} y={-200} width={520} height={400} rx={14} fill={PAPER} stroke={INK} strokeWidth={8} />
    <rect x={-260} y={-200} width={520} height={70} rx={14} fill="#e5674a" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 14 }, (_, i) => {
      const cx = -195 + (i % 7) * 65, cy = -70 + Math.floor(i / 7) * 120, done = i < days && F > at + i * 6;
      return <g key={i}><rect x={cx - 26} y={cy - 40} width={52} height={80} rx={6} fill={done ? "#d8f0e0" : "#ffffff"} stroke={INK} strokeWidth={4} />
        {done && <path transform={`translate(${cx} ${cy}) scale(${eout(ramp(F, at + i * 6, at + i * 6 + 6))})`} d="M -16,0 L -4,12 L 18,-14" stroke="#2f9a5a" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />}</g>;
    })}
  </g>
);
export const Defs: React.FC = () => (
  <defs>
    <radialGradient id="warmPool"><stop offset="0" stopColor="#ffcf7a" stopOpacity="0.35" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient>
    <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#05070d" stopOpacity="0" /><stop offset="1" stopColor="#05070d" stopOpacity="0.6" /></radialGradient>
  </defs>
);
