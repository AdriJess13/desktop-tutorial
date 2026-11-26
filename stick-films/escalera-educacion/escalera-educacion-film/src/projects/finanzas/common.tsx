import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, Figure, FigureProps, INK, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW } from "./kit";

// Shared pieces for the money-problems Shorts (native 9:16, Spanish). Same cast as the 16:9 films:
// you (teal + tuft) and your friend (orange + bun). Ground line at GROUND; captions sit on the dark ground below it.
export const TEAL = "#1fae9c", ORANGE = "#ee8a2a", GOLD = "#ffcf5a", RED = "#d8443a", WARM = "#ffcf7a";
export const GROUND = 1780;

export const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;
export const Friend: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={ORANGE} hair="bun" hairColor="#3b2a22" />;

// gentle hand-held drift
export const hand = (F: number, a = 6) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3})`;
export const Scaled: React.FC<{ k: number; cx: number; cy: number; children: React.ReactNode }> = ({ k, cx, cy, children }) => (
  <g transform={`translate(${VW / 2} ${VH / 2}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>
);
export const Motes: React.FC<{ f: number; n?: number; y?: number; h?: number; color?: string; seed?: string; fall?: boolean }> = ({ f, n = 18, y = 200, h = 1500, color = "#fff3d6", seed = "m", fall }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: n }, (_, k) => {
      const px = (rnd(seed + k) * VW + f * (0.5 + rnd(seed + "v" + k) * 0.7)) % VW;
      const dir = fall ? 1 : -1;
      const py = y + ((rnd(seed + "y" + k) * h + dir * f * (0.6 + rnd(seed + "u" + k) * 1.2) + h * 20) % h);
      return <circle key={k} cx={px} cy={py} r={3 + rnd(seed + "r" + k) * 5} fill={color} opacity={0.3 + 0.35 * Math.abs(Math.sin(f * 0.05 + k))} />;
    })}
  </g>
);

// a gold coin with a € mark
export const Coin: React.FC<{ x: number; y: number; s?: number; spin?: number }> = ({ x, y, s = 1, spin = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * (0.35 + 0.65 * Math.abs(Math.cos(spin)))} ${s})`}>
    <circle r={34} fill={GOLD} stroke={INK} strokeWidth={6} />
    <circle r={23} fill="none" stroke="#d9a531" strokeWidth={4} />
    <text x={0} y={13} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={36} fill="#8a5a12">€</text>
  </g>
);
// a credit card
export const Card: React.FC<{ x: number; y: number; s?: number; r?: number }> = ({ x, y, s = 1, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-70} y={-44} width={140} height={88} rx={12} fill="#3b6fd8" stroke={INK} strokeWidth={6} />
    <rect x={-52} y={-20} width={26} height={20} rx={4} fill={GOLD} stroke={INK} strokeWidth={3} />
    <path d="M -52,22 L 52,22" stroke="#cfe0ff" strokeWidth={6} strokeLinecap="round" />
  </g>
);
// icon bubble above the head (no text: a drawn symbol inside a round badge)
export const Badge: React.FC<{ x: number; y: number; t: number; fill?: string; children: React.ReactNode }> = ({ x, y, t, fill = "#fbfbf8", children }) => {
  if (t <= 0) return null;
  const k = t < 1 ? Math.min(1.08, t * 1.2) : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle r={110} fill={fill} stroke={INK} strokeWidth={8} />
      {children}
    </g>
  );
};
// a percent sign drawn with shapes
export const Pct: React.FC<{ x: number; y: number; s?: number; color?: string }> = ({ x, y, s = 1, color = RED }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={-18} cy={-18} r={11} fill="none" stroke={color} strokeWidth={8} />
    <circle cx={18} cy={18} r={11} fill="none" stroke={color} strokeWidth={8} />
    <path d="M 22,-26 L -22,26" stroke={color} strokeWidth={9} strokeLinecap="round" />
  </g>
);

// the frame every film shares: soundtrack, shots, vignette, captions, fades
export const ShortFrame: React.FC<{
  slug: string; total: number; voiceEnd: number; shots: ShotDef[]; sfx: Sfx[]; bg: string; amb?: string;
  words: [number, number, string][]; chunks: [number, number][];
}> = ({ slug, total, voiceEnd, shots, sfx, bg, amb = "amb_room_tone", words, chunks }) => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, total - 18, total - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: bg }}>
      <Soundtrack total={total} voice={staticFile(`projects/${slug}/narration.wav`)} voiceEnd={voiceEnd}
        music="music_hope" musicLen={total} amb={amb} ambVol={0.35} sfx={sfx} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="warmPool"><stop offset="0" stopColor={WARM} stopOpacity="0.45" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
          <radialGradient id="vig" cx="0.5" cy="0.45" r="0.8"><stop offset="0.55" stopColor="#05070d" stopOpacity="0" /><stop offset="1" stopColor="#05070d" stopOpacity="0.6" /></radialGradient>
        </defs>
      </svg>
      <Shots f={f} shots={shots} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={words} chunks={chunks} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};
