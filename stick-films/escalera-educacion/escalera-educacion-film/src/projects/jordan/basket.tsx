import React from "react";
import { clamp01, eio, INK, lerp, mix, ramp, rnd, VH, VW } from "./kit";
import { GROUND, Motes, WARM } from "./common";
// Basketball sets (copied from the "todavia" film): outdoor court at dusk, hoop with net, ball, shot paths.
export const YX = 820, YS = 1.2;
export const HAND: [number, number] = [YX + 60, GROUND - 600];
export const RIM: [number, number] = [2050, 610];
export const Court: React.FC<{ f: number; dusk?: number }> = ({ f, dusk = 0.5 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#f0a36a", "#1b1f3a", dusk)} />
    <rect width={VW} height={700} fill={mix("#9cc8ff", "#141830", dusk)} opacity={0.6} />
    <circle cx={500} cy={lerp(420, 640, dusk)} r={70} fill="#ffd6a0" opacity={1 - dusk * 0.6} />
    {Array.from({ length: 16 }, (_, k) => { const h = 180 + rnd("b" + k) * 260; return <rect key={k} x={k * 165 - 20} y={GROUND - 260 - h} width={150} height={h + 260} fill={mix("#4b4f78", "#11142a", dusk)} />; })}
    {Array.from({ length: 30 }, (_, k) => rnd("w" + k) > 0.5 && <rect key={k} x={(k % 15) * 165 + 40 + (k > 14 ? 60 : 0)} y={GROUND - 340 - rnd("wy" + k) * 200} width={22} height={30} fill={WARM} opacity={dusk * 0.7} />)}
    <rect y={GROUND - 260} width={VW} height={260} fill={mix("#7a5a52", "#3a2f45", dusk)} />
    <path d={`M 0,${GROUND - 120} L ${VW},${GROUND - 120}`} stroke="#f6f1e6" strokeWidth={6} opacity={0.35} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill={mix("#5a4040", "#241c2e", dusk)} />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <Motes f={f} x={200} y={200} w={2200} h={900} seed="court" color="#ffe8c8" n={16} />
  </g>
);
export const Hoop: React.FC<{ swish?: number }> = ({ swish = 0 }) => {
  const sh = Math.sin(swish * Math.PI * 4) * 12 * (1 - swish);
  return (
    <g>
      <rect x={2190} y={380} width={26} height={GROUND - 380} fill="#5b6070" stroke={INK} strokeWidth={7} />
      <rect x={2120} y={400} width={40} height={300} rx={6} fill="#f2f2ee" stroke={INK} strokeWidth={8} />
      <path d={`M ${RIM[0] - 66},${RIM[1] + 6} L ${RIM[0] - 46 + sh},${RIM[1] + 110} L ${RIM[0] + 46 + sh},${RIM[1] + 110} L ${RIM[0] + 66},${RIM[1] + 6} M ${RIM[0] - 30},${RIM[1] + 8} L ${RIM[0] - 14 + sh},${RIM[1] + 110} M ${RIM[0] + 30},${RIM[1] + 8} L ${RIM[0] + 14 + sh},${RIM[1] + 110} M ${RIM[0] - 56 + sh * 0.5},${RIM[1] + 56} L ${RIM[0] + 56 + sh * 0.5},${RIM[1] + 56}`} fill="none" stroke="#f2f2ee" strokeWidth={5} />
      <path d={`M ${RIM[0] + 70},${RIM[1]} L 2120,${RIM[1]}`} stroke={INK} strokeWidth={10} />
      <ellipse cx={RIM[0]} cy={RIM[1]} rx={72} ry={14} fill="none" stroke="#e5562a" strokeWidth={10} />
    </g>
  );
};
export const Ball: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 36, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <circle r={r} fill="#ee7a2a" stroke={INK} strokeWidth={6} />
    <path d={`M ${-r},0 L ${r},0 M 0,${-r} L 0,${r} M ${-r * 0.7},${-r * 0.7} Q 0,0 ${-r * 0.7},${r * 0.7} M ${r * 0.7},${-r * 0.7} Q 0,0 ${r * 0.7},${r * 0.7}`} fill="none" stroke={INK} strokeWidth={4} />
  </g>
);
// a throw released at t0: kind "in" drops through the net; "miss" bounces off the rim (by = how far short / off)
export const throwAt = (F: number, t0: number, kind: "in" | "miss", off = 60): [number, number, number] => {
  const u = (F - t0) / 24;
  const end: [number, number] = kind === "in" ? RIM : [RIM[0] - off, RIM[1] - 6];
  if (u <= 1) return [lerp(HAND[0], end[0], u), lerp(HAND[1], end[1], u) - 420 * 4 * u * (1 - u), u * 400];
  const v = clamp01((F - t0 - 24) / 22);
  if (kind === "in") return [RIM[0], lerp(RIM[1], GROUND - 36, v * v), 400 + v * 100];
  return [lerp(end[0], end[0] - 380, v), lerp(end[1], GROUND - 36, v) - 220 * 4 * v * (1 - v) * 0.6, 400 - v * 300];
};
// arm pose for a throw at t0: wind up, release, follow through
export const armAt = (F: number, t0: number) => {
  const a = ramp(F, t0 - 14, t0), b = ramp(F, t0, t0 + 6), c = ramp(F, t0 + 20, t0 + 36);
  return { armR: lerp(lerp(lerp(30, 130, eio(a)), 170, b), 30, c), elbowR: lerp(lerp(lerp(0, -70, a), 0, b), 0, c) };
};
