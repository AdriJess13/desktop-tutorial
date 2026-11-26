import React from "react";
import { INK, lerp, mix, rnd, VH, VW } from "./kit";
import { GROUND, Motes } from "./common";
// Shared football sets (copied from the "cristiano" film): ball, training pitch, night stadium.
const FIELD = "#3f7d4a";
export const Ball: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 30, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <circle r={r} fill="#fbfbf8" stroke={INK} strokeWidth={5} />
    <path d={`M 0,${-r * 0.35} l ${r * 0.33},${r * 0.24} l ${-r * 0.13},${r * 0.38} l ${-r * 0.4},0 l ${-r * 0.13},${-r * 0.38} z`} fill={INK} />
    <path d={`M 0,${-r * 0.35} L 0,${-r} M ${r * 0.33},${-r * 0.11} L ${r * 0.95},${-r * 0.3} M ${-r * 0.33},${-r * 0.11} L ${-r * 0.95},${-r * 0.3} M ${r * 0.2},${r * 0.27} L ${r * 0.55},${r * 0.8} M ${-r * 0.2},${r * 0.27} L ${-r * 0.55},${r * 0.8}`} stroke={INK} strokeWidth={3} />
  </g>
);
// training ground: sky from dawn (0) to night (1), goal on the right, floodlight on when night
export const Pitch: React.FC<{ f: number; night: number; goal?: boolean; lights?: number }> = ({ f, night, goal = true, lights = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={night < 0.5 ? mix("#f5b98a", "#9cc8ff", 1 - night * 2) : mix("#9cc8ff", "#10142a", (night - 0.5) * 2)} />
    {night < 0.5 ? <circle cx={300} cy={lerp(560, 300, 1 - night * 2)} r={70} fill="#ffe08a" opacity={0.9} /> : <circle cx={2200} cy={260} r={50} fill="#cfd8ff" opacity={(night - 0.5) * 2} />}
    <rect y={620} width={VW} height={200} fill={mix("#3a5a6a", "#151a2e", night)} />
    {Array.from({ length: 60 }, (_, k) => <rect key={k} x={k * 44} y={660} width={34} height={20} fill={mix("#567a8a", "#1d2338", night)} />)}
    <rect y={820} width={VW} height={VH - 820} fill={mix(FIELD, "#1f3a26", night * 0.7)} />
    {Array.from({ length: 6 }, (_, k) => <rect key={k} x={k * 460} y={820} width={230} height={VH - 820} fill="#000" opacity={0.05} />)}
    <path d={`M 0,${GROUND - 40} L ${VW},${GROUND - 40}`} stroke="#f6f1e6" strokeWidth={6} opacity={0.4} />
    {goal && <g>
      <path d={`M 2080,${GROUND} L 2080,${GROUND - 340} L 2460,${GROUND - 340} L 2460,${GROUND}`} fill="none" stroke="#f6f1e6" strokeWidth={14} />
      {Array.from({ length: 8 }, (_, k) => <line key={k} x1={2080 + k * 54} y1={GROUND - 340} x2={2080 + k * 54} y2={GROUND} stroke="#f6f1e6" strokeWidth={3} opacity={0.5} />)}
      {Array.from({ length: 7 }, (_, k) => <line key={"h" + k} x1={2080} y1={GROUND - 340 + k * 50} x2={2460} y2={GROUND - 340 + k * 50} stroke="#f6f1e6" strokeWidth={3} opacity={0.5} />)}
    </g>}
    {lights > 0.01 && <g>
      <rect x={160} y={140} width={24} height={680} fill="#3a3f52" stroke={INK} strokeWidth={6} /><rect x={100} y={100} width={150} height={70} rx={8} fill="#fffbe6" stroke={INK} strokeWidth={6} />
      <g style={{ mixBlendMode: "screen" }} opacity={lights}><path d={`M 120,170 L 230,170 L 1700,${GROUND} L 300,${GROUND} Z`} fill="url(#lightCone)" /></g>
    </g>}
    <Motes f={f} x={0} y={200} w={VW} h={900} seed="pitch" n={12} />
  </g>
);
export const Stadium: React.FC<{ f: number; flash?: number }> = ({ f, flash = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill="#0d1124" />
    {[0, 1, 2].map((r) => <path key={r} d={`M 0,${300 + r * 170} Q 1280,${200 + r * 170} 2560,${300 + r * 170} L 2560,${470 + r * 170} Q 1280,${370 + r * 170} 0,${470 + r * 170} Z`} fill={mix("#1c2242", "#262d55", r / 2)} />)}
    {Array.from({ length: 260 }, (_, k) => { const x = rnd("cx" + k) * VW, r = Math.floor(rnd("cr" + k) * 3); const y = 330 + r * 170 + rnd("cy" + k) * 110 - Math.sin((x / VW) * Math.PI) * 100; return <circle key={k} cx={x} cy={y} r={7} fill={["#c8323a", "#2f7a4a", "#f6f1e6", "#ffcf5a"][k % 4]} opacity={0.65} />; })}
    {Array.from({ length: 18 }, (_, k) => { const on = (Math.floor(f / 4) + k * 7) % 11 === 0 || flash > rnd("fl" + k); return on ? <circle key={"f" + k} cx={rnd("fx" + k) * VW} cy={360 + rnd("fy" + k) * 420} r={14} fill="#ffffff" /> : null; })}
    {[300, 2260].map((x) => <g key={x} style={{ mixBlendMode: "screen" }}><circle cx={x} cy={120} r={260} fill="url(#goldGlow)" opacity={0.6} /><rect x={x - 90} y={90} width={180} height={60} rx={8} fill="#fffbe6" /></g>)}
    <rect y={820} width={VW} height={VH - 820} fill="#2f6b3c" />
    {Array.from({ length: 6 }, (_, k) => <rect key={k} x={k * 460} y={820} width={230} height={VH - 820} fill="#000" opacity={0.06} />)}
    <Motes f={f} x={0} y={100} w={VW} h={1000} seed="stad" n={20} color="#ffffff" />
  </g>
);
