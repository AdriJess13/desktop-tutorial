import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { blinkAt, CAPTION_FONT, eout, Figure, Glint, INK, LIB, lerp, pop, ramp, VH, VW } from "./kit";
import { Coin, GOLD, Pct, RED } from "./common";

// Intro hook + cover (portada) for "Mismo sueldo", and a reusable "¿Quieres más? Dale like y suscríbete" outro.
// Monochrome look like the split-screen film, gold/red accents only.
const BG = "#0d0d10", PANEL = "#2b2b31", TXT = "#f2f2f2", DIM = "#9a9aa4";
const FONT = { fontFamily: CAPTION_FONT, fontWeight: 800 } as const;
export const INTRO_FRAMES = 45;
export const LIKE_END_FRAMES = 120;

const Big: React.FC<{ x: number; y: number; size: number; fill: string; children: string; t?: number }> = ({ x, y, size, fill, children, t = 1 }) => (
  <text x={x} y={y} textAnchor="middle" {...FONT} fontSize={size} fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round"
    opacity={Math.min(1, t * 2)} transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * t}) translate(${-x} ${-y})`} style={{ letterSpacing: -3 }}>{children}</text>
);
// one mini panel: label, a figure, a prop
const MiniPanel: React.FC<{ y: number; label: string; good: boolean; f: number; t: number }> = ({ y, label, good, f, t }) => (
  <g transform={`translate(${lerp(good ? -800 : 800, 0, eout(t))} 0)`}>
    <rect x={90} y={y} width={1260} height={560} rx={26} fill={PANEL} stroke="#3c3c44" strokeWidth={5} />
    <rect x={90} y={y + 470} width={1260} height={90} fill="#18181c" />
    <text x={130} y={y + 76} {...FONT} fontSize={56} fill={TXT}>{label}</text>
    <Figure x={640} y={y + 470} s={0.9} facing={1} coat={good ? "#e6e6e6" : "#8e8e96"} hair={good ? "bun" : "tuft"} hairColor="#cfcfd4"
      blink={blinkAt(f, good ? 2 : 1)} mood={good ? "happy" : "sad"} sweat={good ? 0 : 1} look={[10, good ? -4 : 10]} headTilt={good ? 0 : 12} />
    {good ? (
      <g>
        <rect x={940} y={y + 240} width={150} height={230} rx={28} fill="#3a3f48" stroke="#c9ccd4" strokeWidth={6} />
        <rect x={954} y={y + 330} width={122} height={126} rx={16} fill={GOLD} />
        <Coin x={1015} y={y + 200} s={1.1} spin={f * 0.2} />
      </g>
    ) : (
      <g>
        <circle cx={1000} cy={y + 400} r={70} fill="#3a3f48" stroke="#c9ccd4" strokeWidth={6} />
        <Pct x={1000} y={y + 400} s={1.1} color={RED} />
        <path d={`M 680,${y + 455} Q 820,${y + 490} 930,${y + 420}`} fill="none" stroke="#6a6d76" strokeWidth={8} strokeDasharray="16 8" />
      </g>
    )}
    <path d={good ? `M 1150,${y + 80} L 1200,${y + 135} L 1300,${y + 30}` : `M 1170,${y + 40} L 1290,${y + 140} M 1290,${y + 40} L 1170,${y + 140}`} stroke={good ? GOLD : RED} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </g>
);
const CoverArt: React.FC<{ f: number; tTitle: number; tTop: number; tBot: number; tQ: number }> = ({ f, tTitle, tTop, tBot, tQ }) => (
  <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
    <rect width={VW} height={VH} fill={BG} />
    <Big x={VW / 2} y={360} size={170} fill={TXT} t={tTitle}>MISMO SUELDO</Big>
    <Big x={VW / 2} y={540} size={120} fill={GOLD} t={tTitle}>50 € DE DIFERENCIA</Big>
    <MiniPanel y={700} label="A · APARTA 50 €" good f={f} t={tTop} />
    <MiniPanel y={1320} label="B · «SI SOBRA»" good={false} f={f} t={tBot} />
    <Big x={VW / 2} y={2080} size={110} fill={TXT} t={tQ}>¿QUIÉN TERMINA MEJOR?</Big>
  </svg>
);

// 1.5 s hook before the film: title slams in, the two panels slide in, the question pops
export const MismoIntro: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Sequence from={0} durationInFrames={30}><Audio src={LIB("sfx_reveal_hit")} volume={0.35} /></Sequence>
      <Sequence from={8} durationInFrames={30}><Audio src={LIB("sfx_whoosh")} volume={0.3} /></Sequence>
      <Sequence from={22} durationInFrames={23}><Audio src={LIB("sfx_coin")} volume={0.35} /></Sequence>
      <CoverArt f={f} tTitle={pop(f, 0, 8)} tTop={ramp(f, 6, 16)} tBot={ramp(f, 12, 22)} tQ={pop(f, 22, 8)} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: ramp(f, INTRO_FRAMES - 6, INTRO_FRAMES - 1) * 0.8 }} />
    </AbsoluteFill>
  );
};
// the cover / thumbnail: the intro's final frame, fully settled
export const MismoCover: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: BG }}>
    <CoverArt f={40} tTitle={1} tTop={1} tBot={1} tQ={1} />
  </AbsoluteFill>
);

// "¿Quieres más? ¡Dale like y suscríbete!" — a heart button and a subscribe button get tapped
export const LikeEnd: React.FC = () => {
  const f = useCurrentFrame();
  const heart = pop(f, 30, 10), liked = f >= 46;
  const sub = pop(f, 44, 10), subbed = f >= 70;
  const fadeIn = 1 - ramp(f, 0, 6), fadeOut = ramp(f, LIKE_END_FRAMES - 10, LIKE_END_FRAMES - 1);
  const burst = ramp(f, 46, 64);
  const press = (a: number) => 1 - Math.sin(ramp(f, a - 4, a + 4) * Math.PI) * 0.08;
  return (
    <AbsoluteFill style={{ backgroundColor: BG }}>
      <Sequence from={6}><Audio src={staticFile("projects/cierre-like/narration.wav")} /></Sequence>
      <Sequence from={46} durationInFrames={40}><Audio src={LIB("sfx_heart_chime")} volume={0.35} /></Sequence>
      <Sequence from={70} durationInFrames={40}><Audio src={LIB("sfx_hand")} volume={0.4} /></Sequence>
      <Audio src={LIB("music_hope")} volume={(x) => 0.22 * (1 - ramp(x, LIKE_END_FRAMES - 20, LIKE_END_FRAMES - 2))} />
      <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
        <rect width={VW} height={VH} fill={BG} />
        <circle cx={VW / 2} cy={1200} r={900} fill="#ffcf7a" opacity={0.06} />
        <Big x={VW / 2} y={470} size={170} fill={TXT} t={pop(f, 2, 10)}>¿QUIERES MÁS?</Big>
        <Big x={VW / 2} y={650} size={110} fill={GOLD} t={pop(f, 30, 10)}>DALE LIKE</Big>
        <Big x={VW / 2} y={790} size={110} fill={TXT} t={pop(f, 44, 10)}>Y SUSCRÍBETE</Big>
        {/* heart button */}
        <g transform={`translate(470 1250) scale(${heart * press(46)})`}>
          <circle r={150} fill={liked ? RED : "#2b2b31"} stroke={TXT} strokeWidth={10} />
          <path d="M 0,70 L -78,-6 C -120,-56 -56,-112 0,-56 C 56,-112 120,-56 78,-6 Z" fill={liked ? "#ffffff" : "none"} stroke="#ffffff" strokeWidth={12} strokeLinejoin="round" />
          {burst > 0 && burst < 1 && Array.from({ length: 8 }, (_, k) => {
            const a = (k / 8) * Math.PI * 2, d = 170 + burst * 120;
            return <path key={k} d="M 0,22 L -18,4 C -28,-8 -14,-22 0,-10 C 14,-22 28,-8 18,4 Z" fill={RED} opacity={1 - burst} transform={`translate(${Math.cos(a) * d} ${Math.sin(a) * d}) scale(${1.4})`} />;
          })}
        </g>
        {/* subscribe button */}
        <g transform={`translate(1000 1250) scale(${sub * press(70)})`}>
          <rect x={-230} y={-90} width={460} height={180} rx={40} fill={subbed ? "#8a8f9c" : "#e0302b"} stroke={TXT} strokeWidth={8} />
          <text x={0} y={28} textAnchor="middle" {...FONT} fontSize={72} fill="#ffffff">{subbed ? "SUSCRITO" : "SUSCRIBIRSE"}</text>
        </g>
        {/* tapping finger cursor */}
        {f > 20 && f < 100 && <g transform={`translate(${f < 52 ? lerp(700, 500, ramp(f, 22, 44)) : lerp(500, 1040, ramp(f, 52, 68))} ${f < 52 ? lerp(1600, 1300, ramp(f, 22, 44)) : 1300})`}>
          <path d="M 0,0 L 0,110 L 28,84 L 48,128 L 68,118 L 48,76 L 86,76 Z" fill="#fbfbf8" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        </g>}
        <Figure x={VW / 2} y={2150} s={1.5} facing={1} coat="#e6e6e6" hair="bun" hairColor="#cfcfd4" blink={blinkAt(f, 2)} mood="happy" look={[0, -10]}
          armR={150 + Math.sin(f * 0.35) * 25} elbowR={-20} />
        <rect y={2150} width={VW} height={VH - 2150} fill="#18181c" />
        <line x1={0} y1={2150} x2={VW} y2={2150} stroke="#050507" strokeWidth={6} />
        <Glint x={1180} y={1080} t={ramp(f, 72, 92)} r={60} />
      </svg>
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: Math.max(fadeIn, fadeOut) }} />
    </AbsoluteFill>
  );
};
