import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { CAPTION_FONT, eout, Figure, INK, LIB, pop, ramp, blinkAt } from "./kit";

// Vertical wrappers for every Short (1080x1920, 30 fps):
//  · INTRO (36 frames): an eye-catching cover — blurred art behind, the episode's thumbnail tilted in a white frame, a huge yellow
//    hook line, "MIRA HASTA EL FINAL" and a pulsing arrow. Frame 0 is the finished cover (it doubles as the TikTok/Instagram cover);
//    it then zooms gently with a whoosh before the film cuts in.
//  · ENDCARD (120 frames): you point up at a big like button that pops, gets tapped and bursts with hearts; "¡DALE LIKE PARA MÁS!";
//    Brian says "¿Te ha gustado? ¡Dale like para más vídeos como este!".
export const W = 1080, H = 1920;
const GOLD = "#ffcf5a", RED = "#e5674a", TEAL = "#1fae9c";

const Stroke: React.FC<{ size: number; color: string; children: React.ReactNode; style?: React.CSSProperties }> = ({ size, color, children, style }) => (
  <div style={{ fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: size, color, lineHeight: 1.02, textAlign: "center", letterSpacing: -2,
    WebkitTextStroke: `${Math.round(size * 0.1)}px ${INK}`, paintOrder: "stroke fill", textShadow: `0 ${size * 0.06}px 0 ${INK}`, ...style }}>{children}</div>
);

export type IntroProps = { thumb: string; hook: string };
export const Intro: React.FC<IntroProps> = ({ thumb, hook }) => {
  const f = useCurrentFrame();
  const z = 1 + eout(ramp(f, 8, 36)) * 0.08;
  const arrow = Math.sin(f * 0.4) * 14;
  const flash = f > 30 ? ramp(f, 30, 36) : 0;
  const src = staticFile(`projects/short-wrap/thumbs/${thumb}.jpg`);
  return (
    <AbsoluteFill style={{ backgroundColor: "#1b1624", overflow: "hidden" }}>
      <Img src={src} style={{ position: "absolute", left: -600, top: 0, width: 2280 * 1.1, height: H, objectFit: "cover", filter: "blur(28px) brightness(0.45) saturate(1.3)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(255,207,122,0.35), rgba(0,0,0,0) 60%)" }} />
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        <div style={{ position: "absolute", top: 110, width: W, display: "flex", justifyContent: "center" }}>
          <div style={{ fontFamily: CAPTION_FONT, fontWeight: 800, fontSize: 44, color: "#fff", background: TEAL, border: `6px solid ${INK}`, borderRadius: 40, padding: "8px 34px", letterSpacing: 4 }}>KURIO</div>
        </div>
        <div style={{ position: "absolute", top: 250, width: W, padding: "0 50px", boxSizing: "border-box" }}>
          <Stroke size={hook.length > 34 ? 88 : hook.length > 22 ? 100 : 120} color={GOLD} style={{ transform: "rotate(-3deg)" }}>{hook}</Stroke>
        </div>
        <div style={{ position: "absolute", top: 720, left: 40, width: 1000, height: 562, transform: "rotate(-2deg)", border: `14px solid #ffffff`, borderRadius: 26,
          boxShadow: `0 0 0 8px ${INK}, 0 30px 60px rgba(0,0,0,0.6)`, overflow: "hidden" }}>
          <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        <div style={{ position: "absolute", top: 1400, width: W }}>
          <Stroke size={88} color="#ffffff">MIRA HASTA</Stroke>
          <Stroke size={88} color="#ffffff">EL FINAL</Stroke>
        </div>
        <svg width={W} height={260} style={{ position: "absolute", top: 1620 + arrow }}>
          <path d="M 480,30 L 600,30 L 600,120 L 670,120 L 540,230 L 410,120 L 480,120 Z" fill={RED} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
        </svg>
      </AbsoluteFill>
      <AbsoluteFill style={{ backgroundColor: "#fff", opacity: flash * 0.8 }} />
      <Sequence from={4}><Audio src={LIB("sfx_whoosh")} volume={0.5} /></Sequence>
      <Sequence from={0}><Audio src={LIB("sfx_reveal_hit")} volume={0.35} /></Sequence>
    </AbsoluteFill>
  );
};

const ThumbsUp: React.FC<{ s: number; filled: number }> = ({ s, filled }) => (
  <g transform={`scale(${s})`}>
    <rect x={-120} y={-30} width={60} height={150} rx={10} fill={filled > 0.5 ? "#ffffff" : "#ffffff"} stroke={INK} strokeWidth={12} />
    <path d="M -50,-20 L -10,-40 L 20,-130 C 30,-160 80,-150 72,-110 L 60,-40 L 120,-40 C 150,-40 160,-10 145,10 C 165,25 160,55 140,62 C 155,80 145,108 122,112 C 130,135 112,150 90,150 L -50,150 Z"
      fill={filled > 0.5 ? GOLD : "#ffffff"} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
  </g>
);
export const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const btn = pop(f, 30, 12);
  const tap = f >= 50;
  const press = tap ? 1 - 0.12 * Math.max(0, 1 - (f - 50) / 6) : 1;
  const beat = 1 + 0.05 * Math.sin(f * 0.35) * (tap ? 1 : 0);
  const fade = ramp(f, 108, 119);
  return (
    <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, #4a3858, #1b1624 70%)", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 210, width: W, opacity: ramp(f, 2, 10) }}><Stroke size={100} color="#ffffff">¿TE HA GUSTADO?</Stroke></div>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
        <defs><radialGradient id="g"><stop offset="0" stopColor={GOLD} stopOpacity="0.6" /><stop offset="1" stopColor={GOLD} stopOpacity="0" /></radialGradient></defs>
        {tap && <circle cx={540} cy={760} r={520} fill="url(#g)" opacity={Math.min(1, (f - 50) / 8)} />}
        <g transform={`translate(540 760) scale(${btn * press * beat})`}>
          <circle r={250} fill={tap ? RED : "#2a2433"} stroke={INK} strokeWidth={16} />
          <circle r={250} fill="none" stroke="#ffffff" strokeWidth={10} opacity={0.25} transform="scale(0.9)" />
          <g transform="translate(-10 -30)"><ThumbsUp s={1.05} filled={tap ? 1 : 0} /></g>
        </g>
        {tap && Array.from({ length: 10 }, (_, i) => {
          const t = Math.min(1, (f - 50) / 40), a = (i / 10) * Math.PI * 2 + 0.3;
          return <path key={i} transform={`translate(${540 + Math.cos(a) * (280 + t * 260)} ${760 + Math.sin(a) * (280 + t * 260) - t * 120}) scale(${1.6 * (1 - t * 0.5)})`}
            d="M 0,24 C -40,0 -30,-30 0,-12 C 30,-30 40,0 0,24 Z" fill={i % 2 ? RED : GOLD} stroke={INK} strokeWidth={4} opacity={1 - t * 0.7} />;
        })}
        {f > 40 && f < 58 && <g transform={`translate(${640 - Math.max(0, 50 - f) * 8} ${900 - Math.max(0, 50 - f) * 8})`}>
          <circle r={44} fill="#ffffff" stroke={INK} strokeWidth={8} opacity={0.95} /></g>}
        <Figure x={190} y={1890} s={0.95} facing={1} coat={TEAL} hair="tuft" mood={tap ? "happy" : "neutral"} blink={blinkAt(f, 2)} look={[12, -14]} armR={145} elbowR={-10} />
      </svg>
      <div style={{ position: "absolute", top: 1090, width: W, transform: `scale(${pop(f, 40, 10)})` }}>
        <Stroke size={118} color={GOLD}>¡DALE LIKE</Stroke>
        <Stroke size={118} color={GOLD}>PARA MÁS!</Stroke>
      </div>
      <Sequence from={6}><Audio src={staticFile("projects/short-wrap/like.wav")} /></Sequence>
      <Sequence from={30}><Audio src={LIB("sfx_reveal_hit")} volume={0.3} /></Sequence>
      <Sequence from={50}><Audio src={LIB("sfx_heart_chime")} volume={0.5} /></Sequence>
      <Audio src={LIB("music_hope")} volume={(x) => 0.25 * Math.min(1, x / 10) * (1 - ramp(x, 100, 119))} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};
