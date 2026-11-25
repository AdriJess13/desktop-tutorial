import React from "react";
import { clamp01, Figure, FigureProps, INK, lerp, mix, rnd, VH, VW } from "./kit";

// Shared sets for the stick films (one copy per project so each folder renders on its own).
export const TEAL = "#1fae9c", ORANGE = "#ee8a2a", WARM = "#ffcf7a", PAPER = "#f6f1e6", DAY = "#dbe8ff", MOON = "#cfd8ff";
export const RED = "#d8443a", GREEN = "#4fb36a", GOLD = "#ffcf5a", LIBC = "#6f8fb5";
export const GROUND = 1230;
export const BOOKC = ["#8a4b4b", "#4b6a8a", "#5d7d5a", "#8a7a4b", "#6b5a8a", "#4b8a82", "#7d5f4a"];

// hand-held camera drift
export const hand = (F: number, a = 7) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3}) rotate(${Math.sin(F * 0.031) * 0.25} ${VW / 2} ${VH / 2})`;
export const Scaled: React.FC<{ k: number; cx: number; cy: number; children: React.ReactNode }> = ({ k, cx, cy, children }) => (
  <g transform={`translate(${VW / 2} ${VH / 2}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>
);
export const Motes: React.FC<{ f: number; n?: number; x: number; y: number; w: number; h: number; color?: string; seed?: string }> = ({ f, n = 22, x, y, w, h, color = "#fff3d6", seed = "m" }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: n }, (_, k) => {
      const px = x + ((rnd(seed + k) * w + f * (0.6 + rnd(seed + "v" + k) * 0.8)) % w);
      const py = y + ((rnd(seed + "y" + k) * h - f * (0.4 + rnd(seed + "u" + k) * 0.7) + h * 10) % h);
      return <circle key={k} cx={px} cy={py} r={2 + rnd(seed + "r" + k) * 3.5} fill={color} opacity={0.25 + 0.35 * Math.abs(Math.sin(f * 0.05 + k))} />;
    })}
  </g>
);
export const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;
export const CLOUD = "M -170,40 a 80,80 0 0 1 90,-110 a 90,90 0 0 1 160,-10 a 80,80 0 0 1 90,110 a 70,70 0 0 1 -40,120 a 90,90 0 0 1 -150,30 a 90,90 0 0 1 -140,-30 a 70,70 0 0 1 -10,-110 z";
// a thought cloud (local origin = cloud centre) with the two little bubbles towards the head at bottom-left
export const Thought: React.FC<{ x: number; y: number; k: number; children?: React.ReactNode; fill?: string; flip?: boolean }> = ({ x, y, k, children, fill = "#ffffff", flip }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k * (flip ? -1 : 1)} ${k})`}>
    <circle cx={-170} cy={150} r={14} fill={fill} stroke={INK} strokeWidth={4} /><circle cx={-210} cy={190} r={9} fill={fill} stroke={INK} strokeWidth={4} />
    <path d={CLOUD} fill={fill} stroke={INK} strokeWidth={5} />
    <g transform={`scale(${flip ? -1 : 1} 1)`}>{children}</g>
  </g>
);
export const Pencil = <rect x={-5} y={-36} width={10} height={44} rx={3} fill="#e8b84a" stroke={INK} strokeWidth={3} transform="rotate(30)" />;
export const Sheet: React.FC<{ w?: number; h?: number; lines?: number; torn?: boolean }> = ({ w = 140, h = 90, lines = 3, torn }) => (
  <g>
    <path d={torn ? `M ${-w / 2},${-h / 2} L ${w / 2},${-h / 2} L ${w / 2},${-h / 2 + h * 0.45} l -20,14 l -24,-12 l -22,14 l -26,-10 l -20,12 l ${-(w - 112)},-8 Z` : `M ${-w / 2},${-h / 2} h ${w} v ${h} h ${-w} Z`} fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {Array.from({ length: torn ? 1 : lines }, (_, k) => <line key={k} x1={-w / 2 + 18} x2={w / 2 - 18} y1={-h / 2 + 22 + k * 20} y2={-h / 2 + 22 + k * 20} stroke="#b9b2a2" strokeWidth={4} />)}
  </g>
);
// a pile of loose sheets, `n` high (each sheet 16 units), slightly messy
export const Pile: React.FC<{ x: number; y: number; n: number; w?: number; tidy?: boolean; seed?: string }> = ({ x, y, n, w = 220, tidy, seed = "p" }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: Math.ceil(n) }, (_, k) => {
      const dx = tidy ? 0 : (rnd(seed + k) - 0.5) * 40, r = tidy ? 0 : (rnd(seed + "r" + k) - 0.5) * 6;
      const op = k === Math.ceil(n) - 1 ? clamp01(n - k) : 1;
      return <rect key={k} x={-w / 2 + dx} y={-16 - k * 16} width={w} height={16} fill={k % 2 ? "#ece5d4" : PAPER} stroke={INK} strokeWidth={4} transform={`rotate(${r} ${dx} ${-8 - k * 16})`} opacity={op} />;
    })}
  </g>
);
// wall calendar: five day boxes (Mon–Fri), Friday ringed. marks[i]: 0 nothing, 0..1 red X being drawn (value = progress), 2..3 green tick being drawn (value-2 = progress)
export const Calendar: React.FC<{ x: number; y: number; s?: number; marks: number[]; ring?: number }> = ({ x, y, s = 1, marks, ring = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-300} y={-150} width={600} height={300} rx={14} fill={PAPER} stroke={INK} strokeWidth={8} />
    <rect x={-300} y={-150} width={600} height={70} rx={14} fill={RED} stroke={INK} strokeWidth={8} />
    {[-180, 180].map((cx) => <circle key={cx} cx={cx} cy={-150} r={14} fill="#cfcfd8" stroke={INK} strokeWidth={5} />)}
    {Array.from({ length: 5 }, (_, i) => {
      const cx = -240 + i * 120, cy = 40, m = marks[i] ?? 0;
      return (
        <g key={i}>
          <rect x={cx - 48} y={cy - 70} width={96} height={130} rx={8} fill={i === 4 ? "#fff1d0" : "#ffffff"} stroke={INK} strokeWidth={5} />
          {i === 4 && ring > 0 && <ellipse cx={cx} cy={cy - 5} rx={60} ry={80} fill="none" stroke={RED} strokeWidth={9} strokeDasharray={440} strokeDashoffset={440 * (1 - ring)} transform={`rotate(-8 ${cx} ${cy})`} />}
          {m > 0 && m <= 1 && <path d={`M ${cx - 30},${cy - 40} L ${cx + 30},${cy + 30} M ${cx + 30},${cy - 40} L ${cx - 30},${cy + 30}`} stroke={RED} strokeWidth={12} strokeLinecap="round" fill="none" strokeDasharray={200} strokeDashoffset={200 * (1 - m)} />}
          {m > 2 && <path d={`M ${cx - 30},${cy} L ${cx - 8},${cy + 26} L ${cx + 34},${cy - 34}`} stroke={GREEN} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeDasharray={120} strokeDashoffset={120 * (1 - Math.min(1, m - 2))} />}
        </g>
      );
    })}
  </g>
);
// a window whose sky goes day (0) → dusk (0.5) → night (1); the sun/moon ride an arc with `arc` 0..1
export const Window: React.FC<{ x: number; y: number; w?: number; h?: number; night: number; arc?: number }> = ({ x, y, w = 520, h = 400, night, arc = 0.5 }) => {
  const sky = night < 0.5 ? mix("#9cc8ff", "#f0a36a", night * 2) : mix("#f0a36a", "#141830", (night - 0.5) * 2);
  const a = Math.PI * (1 - arc);
  const bx = x + w / 2 + Math.cos(a) * w * 0.38, by = y + h * 0.85 - Math.sin(a) * h * 0.65;
  return (
    <g>
      <clipPath id={`win${x}`}><rect x={x} y={y} width={w} height={h} /></clipPath>
      <rect x={x} y={y} width={w} height={h} fill={sky} />
      <g clipPath={`url(#win${x})`}>
        {night < 0.75 ? <circle cx={bx} cy={by} r={40} fill="#ffe08a" opacity={1 - clamp01((night - 0.55) * 5)} /> : <circle cx={bx} cy={by} r={34} fill={MOON} opacity={clamp01((night - 0.75) * 5)} />}
        <path d={`M ${x},${y + h} L ${x + w * 0.2},${y + h * 0.75} L ${x + w * 0.45},${y + h * 0.88} L ${x + w * 0.7},${y + h * 0.7} L ${x + w},${y + h * 0.85} L ${x + w},${y + h} Z`} fill={mix("#7fa0c8", "#0c0f20", night)} />
      </g>
      <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={12} />
      <path d={`M ${x + w / 2},${y} L ${x + w / 2},${y + h} M ${x},${y + h / 2} L ${x + w},${y + h / 2}`} stroke={INK} strokeWidth={9} />
    </g>
  );
};
export const Clock: React.FC<{ x: number; y: number; hour: number; s?: number; bell?: boolean }> = ({ x, y, hour, s = 1, bell }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {bell && <g><circle cx={-50} cy={-58} r={22} fill={RED} stroke={INK} strokeWidth={6} /><circle cx={50} cy={-58} r={22} fill={RED} stroke={INK} strokeWidth={6} /></g>}
    <circle r={66} fill={PAPER} stroke={INK} strokeWidth={7} />
    {Array.from({ length: 12 }, (_, k) => <line key={k} x1={0} y1={-54} x2={0} y2={-46} stroke={INK} strokeWidth={k % 3 ? 3 : 6} transform={`rotate(${k * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-30} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${hour * 30})`} />
    <line x1={0} y1={0} x2={0} y2={-46} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${(hour % 1) * 360})`} />
    <circle r={6} fill={INK} />
  </g>
);
// your room: wall planks, a window, a desk with a lamp. light: 1 = lamp on (warm), 0 = off
export const Room: React.FC<{ f: number; night: number; arc?: number; lamp?: number; desk?: boolean; children?: React.ReactNode; win?: boolean }> = ({ f, night, arc, lamp = 0, desk = true, children, win = true }) => (
  <g>
    <rect width={VW} height={VH} fill={mix(mix("#3b4664", "#191624", night), "#2c2433", lamp * night)} />
    {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke={mix(mix("#414d6c", "#1d1a28", night), "#31283a", lamp * night)} strokeWidth={10} />)}
    {win && <Window x={160} y={220} night={night} arc={arc} />}
    {win && night < 0.6 && <g style={{ mixBlendMode: "screen" }} opacity={0.6 - night}><path d={`M 160,220 L 680,220 L 1300,${GROUND} L 360,${GROUND} Z`} fill="url(#dayCone)" /></g>}
    <rect y={GROUND} width={VW} height={VH - GROUND} fill={mix("#262b3f", "#1b1621", night)} />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    {desk && <g>
      <rect x={980} y={880} width={900} height={30} rx={6} fill="#6b5442" stroke={INK} strokeWidth={7} />
      <path d="M 1020,910 L 1020,1230 M 1840,910 L 1840,1230" stroke={INK} strokeWidth={12} />
      <path d="M 1760,880 L 1760,620 L 1660,560" fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 1590,520 L 1720,520 L 1690,600 L 1620,600 Z" fill="#3d5a52" stroke={INK} strokeWidth={7} strokeLinejoin="round" transform="rotate(16 1655 560)" />
    </g>}
    {children}
    {desk && lamp > 0.01 && <g style={{ mixBlendMode: "screen" }} opacity={lamp}>
      <path d="M 1610,600 L 1700,610 L 1900,890 L 1040,890 Z" fill="url(#lampCone)" />
      <circle cx={1300} cy={760} r={700} fill="url(#lampPool)" />
    </g>}
    <Motes f={f} x={600} y={300} w={1500} h={700} seed="room" n={14} />
  </g>
);
export const Classroom: React.FC<{ f: number; board?: React.ReactNode }> = ({ f, board }) => (
  <g>
    <rect width={VW} height={VH} fill="#252c42" />
    {Array.from({ length: 27 }, (_, k) => <line key={k} x1={k * 96 + 12} y1={0} x2={k * 96 + 12} y2={GROUND} stroke="#2a3149" strokeWidth={6} />)}
    <rect x={100} y={220} width={420} height={520} rx={8} fill={DAY} stroke={INK} strokeWidth={10} />
    <path d="M 310,220 L 310,740 M 100,480 L 520,480" stroke={INK} strokeWidth={8} />
    <rect x={1520} y={250} width={880} height={520} rx={10} fill="#1f3a33" stroke={INK} strokeWidth={10} />
    {board}
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1a1f30" />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <g style={{ mixBlendMode: "screen" }}><path d={`M 100,220 L 520,220 L 1500,${GROUND + 40} L 500,${GROUND + 40} Z`} fill="url(#dayCone)" /></g>
    <Motes f={f} x={200} y={260} w={1400} h={900} seed="class" color="#eaf2ff" />
  </g>
);
// a school desk seen from the side (local origin: the floor under the student standing at it)
export const SideDesk: React.FC<{ x: number; y: number; s: number; top?: React.ReactNode }> = ({ x, y, s, top }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={50} y={-190} width={260} height={18} rx={4} fill="#6b5442" stroke={INK} strokeWidth={6} />
    <path d="M 70,-172 L 70,0 M 290,-172 L 290,0" stroke={INK} strokeWidth={9} />
    {top}
  </g>
);
export const Bulb: React.FC<{ x: number; y: number; on: number; s?: number }> = ({ x, y, on, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {on > 0.01 && <circle r={150} fill="url(#goldGlow)" opacity={on} style={{ mixBlendMode: "screen" }} />}
    <path d="M -46,10 A 60,60 0 1 1 46,10 Q 30,30 28,56 L -28,56 Q -30,30 -46,10 Z" fill={mix("#e9e6dc", "#ffe27a", on)} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-28} y={56} width={56} height={34} rx={6} fill="#a7a7b3" stroke={INK} strokeWidth={6} />
    <path d="M -14,40 L -14,6 Q 0,-14 14,6 L 14,40" fill="none" stroke={mix("#8d8a80", "#c97a00", on)} strokeWidth={5} />
  </g>
);
export const Defs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <linearGradient id="dayCone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={DAY} stopOpacity="0.35" /><stop offset="1" stopColor={DAY} stopOpacity="0.04" /></linearGradient>
      <linearGradient id="lampCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={WARM} stopOpacity="0.5" /><stop offset="1" stopColor={WARM} stopOpacity="0.08" /></linearGradient>
      <radialGradient id="lampPool"><stop offset="0" stopColor={WARM} stopOpacity="0.28" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
      <radialGradient id="goldGlow"><stop offset="0" stopColor="#ffe08a" stopOpacity="0.85" /><stop offset="1" stopColor="#ffe08a" stopOpacity="0" /></radialGradient>
      <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#05070d" stopOpacity="0" /><stop offset="1" stopColor="#05070d" stopOpacity="0.6" /></radialGradient>
    </defs>
  </svg>
);
export const lerpc = lerp;
