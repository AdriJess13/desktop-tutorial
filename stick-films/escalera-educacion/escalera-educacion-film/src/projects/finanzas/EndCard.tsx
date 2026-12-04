import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { blinkAt, CAPTION_FONT, eio, Glint, INK, LIB, lerp, pop, ramp, VH, VW } from "./kit";
import { GROUND, hand, Motes, You } from "./common";

// End card appended after every stick-man Short (9:16): you wave, a red "SUSCRÍBETE" button pops, a cursor clicks it,
// a bell rings. Voice: Brian, "¡Suscríbete para más!" (projects/cierre/narration.wav, 1.6 s).
export const END_FRAMES = 84;

const Bell: React.FC<{ x: number; y: number; t: number; F: number }> = ({ x, y, t, F }) => {
  if (t <= 0) return null;
  const swing = Math.sin(F * 0.9) * 18 * (1 - ramp(F, 52, 78));
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.min(1, t * 1.1)}) rotate(${swing} 0 -60)`}>
      <path d="M -60,30 Q -60,-60 0,-66 Q 60,-60 60,30 L 76,52 L -76,52 Z" fill="#ffcf5a" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <circle cx={0} cy={66} r={16} fill="#ffcf5a" stroke={INK} strokeWidth={7} />
      <circle cx={0} cy={-74} r={10} fill={INK} />
    </g>
  );
};

export const EndCard: React.FC = () => {
  const F = useCurrentFrame();
  const btn = pop(F, 8, 12);
  const click = F >= 40;
  const press = Math.sin(ramp(F, 38, 46) * Math.PI) * 0.08;
  const cur = eio(ramp(F, 20, 40));
  const fadeIn = 1 - ramp(F, 0, 6), fadeOut = ramp(F, END_FRAMES - 10, END_FRAMES - 1);
  const wave = Math.sin(F * 0.35) * 25;
  return (
    <AbsoluteFill style={{ backgroundColor: "#1d2540" }}>
      <Sequence from={6}><Audio src={staticFile("projects/cierre/narration.wav")} /></Sequence>
      <Sequence from={10} durationInFrames={40}><Audio src={LIB("sfx_whoosh")} volume={0.2} /></Sequence>
      <Sequence from={40} durationInFrames={40}><Audio src={LIB("sfx_hand")} volume={0.45} /></Sequence>
      <Sequence from={48} durationInFrames={36}><Audio src={LIB("sfx_heart_chime")} volume={0.35} /></Sequence>
      <Audio src={LIB("music_hope")} volume={(f) => 0.25 * (1 - ramp(f, END_FRAMES - 20, END_FRAMES - 2))} />
      <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
        <defs><radialGradient id="eg"><stop offset="0" stopColor="#ffcf7a" stopOpacity="0.45" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient></defs>
        <g transform={hand(F, 4)}>
          <rect width={VW} height={VH} fill="#2a2f50" />
          <circle cx={VW / 2} cy={1100} r={1000} fill="url(#eg)" style={{ mixBlendMode: "screen" }} />
          <Motes f={F} n={22} y={100} h={1700} seed="end" />
          <rect y={GROUND} width={VW} height={VH - GROUND} fill="#161a2c" />
          <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
          <You x={440} y={GROUND} s={1.9} facing={1} blink={blinkAt(F, 2)} mood="happy" look={[10, -6]} armR={150 + wave} elbowR={-20} armL={-10} />
          {/* the button */}
          <g transform={`translate(960 ${GROUND - 560}) scale(${btn * (1 - press)})`}>
            <rect x={-300} y={-95} width={600} height={190} rx={40} fill={click ? "#8a8f9c" : "#e0302b"} stroke={INK} strokeWidth={10} />
            <text x={0} y={30} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={86} fill="#ffffff">{click ? "SUSCRITO" : "SUSCRÍBETE"}</text>
          </g>
          <Bell x={1120} y={GROUND - 900} t={ramp(F, 46, 56)} F={F} />
          <Glint x={1200} y={GROUND - 1000} t={ramp(F, 50, 68)} r={60} />
          {/* cursor hand */}
          {F > 18 && F < 70 && <g transform={`translate(${lerp(1400, 1060, cur)} ${lerp(GROUND - 200, GROUND - 520, cur)}) scale(${1 - press * 2})`}>
            <path d="M 0,0 L 0,110 L 28,84 L 48,128 L 68,118 L 48,76 L 86,76 Z" fill="#fbfbf8" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
          </g>}
          {/* the title */}
          <g transform={`translate(${VW / 2} 560) scale(${pop(F, 4, 12)})`}>
            {["¡SUSCRÍBETE", "PARA MÁS!"].map((t, k) => (
              <text key={k} x={0} y={k * 170} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={150}
                fill={k ? "#ffffff" : "#ffcf5a"} stroke={INK} strokeWidth={18} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -3 }}>{t}</text>
            ))}
          </g>
        </g>
      </svg>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: Math.max(fadeIn, fadeOut) }} />
    </AbsoluteFill>
  );
};
