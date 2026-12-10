import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "./kit";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Gracias" (16:9, Spanish): noticing who takes care of you, acted out. Cast: you (teal + tuft), the grown-up who looks after you (plum).
// Every morning breakfast is ready (a steaming cup set down); clean clothes appear folded on your bed; someone waits for you at the
// door with the keys and asks how you are (a bubble with three dots). You answer "fine" without looking up from your phone. You take it
// for granted, like the sun rising over the house. But behind each thing there's someone: the cup, the clothes and the keys each glow
// with a faint silhouette behind them. Today you put the phone down, look them in the eye and say thanks (a bubble with a heart);
// their face lights up. You end looking at the viewer, open palm. Story only; no in-scene text.
// Narration: ElevenLabs eleven_v4, voice Brian, +15 frames.
// Key frames: "desayuno está listo" f55–76 · "ropa, limpia" f107–123 · "te lleva" f161–166 · "te espera" f191 · "qué tal" f226–231 ·
// "bien" f289 · "Sin mirar" f313–320 · "por hecho" f353–358 · "el sol" f386–389 · "detrás de cada cosa" f421–447 · "alguien" f464 ·
// "mírale a los ojos" f512–531 · "gracias" f596 · "Entonces" f631 · "debes un gracias" f675–687.
export const FILM_FRAMES = VOICE_END + 100;

const SFX: Sfx[] = [
  [55, "sfx_hand", 0.3], [107, "sfx_unfold", 0.35], [161, "sfx_zip", 0.3], [226, "sfx_whoosh", 0.12], [289, "sfx_phone_buzz", 0.25],
  [380, "sfx_reveal_hit", 0.12], [421, "sfx_heart_chime", 0.2], [464, "sfx_heart_chime", 0.25], [500, "sfx_phone_down", 0.35],
  [596, "sfx_heart_chime", 0.4], [687, "sfx_heart_chime", 0.25],
];

const TEAL = "#1fae9c", CARER = "#9a6b8a", WARM = "#ffcf7a", PAPER = "#f6f1e6", SCREEN = "#bfe3ff", RED = "#e5674a";
const GROUND = 1230;

const hand = (F: number, a = 7) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3}) rotate(${Math.sin(F * 0.031) * 0.25} ${VW / 2} ${VH / 2})`;
const Scaled: React.FC<{ k: number; cx: number; cy: number; children: React.ReactNode }> = ({ k, cx, cy, children }) => (
  <g transform={`translate(${VW / 2} ${VH / 2}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>
);
const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;
const Carer: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={CARER} hair="bun" hairColor="#5a4a44" />;

// ---------- props ----------
const PhoneSmall = <g transform="translate(0 -40) scale(0.45)"><rect x={-60} y={-110} width={120} height={220} rx={18} fill="#1c1d26" stroke={INK} strokeWidth={7} /><rect x={-48} y={-94} width={96} height={188} rx={8} fill={SCREEN} /></g>;
const Cup: React.FC<{ x: number; y: number; f: number; s?: number }> = ({ x, y, f, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={110} ry={22} fill={PAPER} stroke={INK} strokeWidth={6} />
    <path d="M -50,-90 L 50,-90 L 40,-4 L -40,-4 Z" fill="#e8b04a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 48,-70 q 34,0 30,26 q -4,20 -34,16" fill="none" stroke={INK} strokeWidth={6} />
    {[0, 1, 2].map((k) => <path key={k} d={`M ${-24 + k * 24},${-110 - ((f * 1.5 + k * 20) % 60)} q 12,-16 0,-32`} fill="none" stroke={PAPER} strokeWidth={5} strokeLinecap="round" opacity={0.6} />)}
  </g>
);
const Clothes: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {["#7fd6c8", "#a6c8ff", "#ffd166"].map((c, i) => <rect key={i} x={-110 + i * 6} y={-40 - i * 40} width={220 - i * 12} height={40} rx={8} fill={c} stroke={INK} strokeWidth={5} />)}
  </g>
);
const Keys: React.FC<{ x: number; y: number; s?: number; r?: number }> = ({ x, y, s = 1, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <circle r={22} fill="none" stroke={INK} strokeWidth={6} />
    <path d="M 18,10 L 70,30 L 64,44 L 56,40 L 52,50 L 44,46 M 10,20 L 30,70" stroke="#d9b24a" strokeWidth={10} strokeLinecap="round" fill="none" />
  </g>
);
const CLOUD = "M -170,40 a 80,80 0 0 1 90,-110 a 90,90 0 0 1 160,-10 a 80,80 0 0 1 90,110 a 70,70 0 0 1 -40,120 a 90,90 0 0 1 -150,30 a 90,90 0 0 1 -140,-30 a 70,70 0 0 1 -10,-110 z";
const Talk: React.FC<{ x: number; y: number; k: number; kind: "dots" | "grey" | "heart"; flip?: boolean }> = ({ x, y, k, kind, flip }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * k * 0.8} ${k * 0.8})`}>
    <path d="M -60,90 L -120,150 L -20,100 Z" fill={kind === "grey" ? "#c9c6cf" : PAPER} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d={CLOUD} fill={kind === "grey" ? "#c9c6cf" : PAPER} stroke={INK} strokeWidth={5} />
    <g transform={`scale(${flip ? -1 : 1} 1)`}>
      {kind === "dots" && [-50, 0, 50].map((dx, i) => <circle key={i} cx={dx} cy={50} r={16} fill={INK} />)}
      {kind === "grey" && <rect x={-60} y={40} width={120} height={20} rx={10} fill="#8a8794" />}
      {kind === "heart" && <path transform="translate(0 40) scale(2.4)" d="M 0,24 C -40,0 -30,-30 0,-12 C 30,-30 40,0 0,24 Z" fill={RED} stroke={INK} strokeWidth={3} />}
    </g>
  </g>
);
// the home: kitchen counter/table on the left, a door on the right, morning window
const Home: React.FC<{ f: number; warm?: number }> = ({ f, warm = 0.5 }) => (
  <g>
    <rect width={VW} height={VH} fill="#3a3048" />
    {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke="#342b40" strokeWidth={10} />)}
    <rect x={240} y={220} width={460} height={360} fill="#ffe4b0" stroke={INK} strokeWidth={12} /><path d="M 470,220 L 470,580 M 240,400 L 700,400" stroke={INK} strokeWidth={9} />
    <g style={{ mixBlendMode: "screen" }}><path d={`M 240,220 L 700,220 L 1500,${GROUND + 40} L 600,${GROUND + 40} Z`} fill="url(#sunCone)" /></g>
    <rect x={1950} y={340} width={380} height={GROUND - 340} fill="#6b5442" stroke={INK} strokeWidth={10} /><circle cx={2010} cy={GROUND - 440} r={14} fill="#d9b24a" stroke={INK} strokeWidth={4} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#2a2230" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <rect x={500} y={900} width={800} height={30} rx={6} fill="#8a6a4c" stroke={INK} strokeWidth={7} />
    <path d={`M 540,930 L 540,${GROUND} M 1260,930 L 1260,${GROUND}`} stroke={INK} strokeWidth={12} />
    <circle cx={1000} cy={700} r={1000} fill="url(#warmPool)" opacity={warm} style={{ mixBlendMode: "screen" }} />
  </g>
);

const SHOTS: ShotDef[] = [
  // 1 · every morning, breakfast is ready: the grown-up sets down a steaming cup; you walk in, eyes on your phone
  { from: 0, to: 95, z0: 1.02, z1: 1.07, fx: 1100, fy: 760, render: (f) => {
    const set = eout(ramp(f, 50, 66));
    return (
      <g transform={hand(f)}>
        <Home f={f} />
        {f > 50 && <Cup x={lerp(1150, 1000, set)} y={lerp(760, 895, set)} f={f} s={0.8} />}
        <Carer x={1400} y={GROUND} s={1.4} facing={-1} blink={blinkAt(f, 4)} mood="happy" look={[-12, 8]} armR={keys(f, [[30, 20], [50, 80], [66, 50], [80, 15]])} elbowR={-20} />
        <You x={lerp(-100, 700, eio(ramp(f, 20, 80)))} y={GROUND} s={1.35} facing={1} walk={f > 20 && f < 80 ? f * 0.35 : 0} blink={blinkAt(f, 1)} mood="neutral" look={[8, 14]} armR={60} elbowR={-80} holdR={PhoneSmall} />
      </g>
    );
  } },
  // 2 · the clothes, clean: a folded pile lands on your bed while you scroll
  { from: 95, to: 148, z0: 1.04, z1: 1.08, fx: 1280, fy: 760, render: (f) => {
    const F = f + 95;
    return (
      <g transform={hand(F, 5)}>
        <rect width={VW} height={VH} fill="#3a3048" />
        <circle cx={1280} cy={700} r={1000} fill="url(#warmPool)" opacity={0.5} style={{ mixBlendMode: "screen" }} />
        <rect y={GROUND} width={VW} height={VH - GROUND} fill="#2a2230" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
        <rect x={1000} y={GROUND - 230} width={1100} height={230} rx={16} fill="#5a4a6a" stroke={INK} strokeWidth={8} />
        {F > 104 && <Clothes x={1500} y={lerp(GROUND - 520, GROUND - 230, eout(ramp(F, 104, 116)))} s={1.2} />}
        <Carer x={1900} y={GROUND} s={1.4} facing={-1} blink={blinkAt(F, 4)} mood="happy" look={[-12, 10]} armR={F < 118 ? 80 : 20} elbowR={-20} />
        <You x={650} y={GROUND} s={1.4} facing={1} blink={blinkAt(F, 1)} mood="neutral" look={[8, 14]} armR={60} elbowR={-80} holdR={PhoneSmall} />
      </g>
    );
  } },
  // 3 · someone drives you, waits for you, asks how it went: at the door with the keys, a bubble with three dots
  { from: 148, to: 250, z0: 1.02, z1: 1.07, fx: 1500, fy: 760, render: (f) => {
    const F = f + 148;
    return (
      <g transform={hand(F)}>
        <Home f={F} />
        <Carer x={1780} y={GROUND} s={1.4} facing={-1} blink={blinkAt(F, 4)} mood="happy" look={[-14, 0]} armR={70} elbowR={-30} holdR={<Keys x={0} y={-30} s={1.1} r={Math.sin(F * 0.3) * 20} />} />
        <You x={lerp(700, 1350, eio(ramp(F, 150, 200)))} y={GROUND} s={1.35} facing={1} walk={F > 150 && F < 200 ? F * 0.35 : 0} blink={blinkAt(F, 1)} mood="neutral" look={[8, 14]} armR={60} elbowR={-80} holdR={PhoneSmall} />
        <Talk x={1950} y={480} k={pop(F, 217, 10)} kind="dots" flip />
      </g>
    );
  } },
  // 4 · and you answer "fine". Without looking: close-up, eyes on the phone, a small grey bubble
  { from: 250, to: 340, z0: 1.04, z1: 1.1, fx: 1280, fy: 680, render: (f) => {
    const F = f + 250;
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.5} cx={1500} cy={760}><Home f={F} /></Scaled>
        <circle cx={1000} cy={950} r={500} fill="url(#screenPool)" opacity={0.7} style={{ mixBlendMode: "screen" }} />
        <You x={1000} y={1700} s={2.5} facing={1} blink={blinkAt(F, 1)} mood="neutral" look={[8, 16]} armR={60} elbowR={-80} holdR={PhoneSmall} />
        <Carer x={2000} y={1700} s={2.5} facing={-1} blink={blinkAt(F, 4)} mood={F > 300 ? "sad" : "happy"} look={[-14, 0]} />
        <Talk x={1350} y={300} k={pop(F, 286, 10) * 0.7} kind="grey" />
      </g>
    );
  } },
  // 5 · you take it for granted, like the sun: the sun arcs over the house again and again, a little time-lapse
  { from: 340, to: 415, z0: 1.0, z1: 1.05, fx: 1280, fy: 700, render: (f) => {
    const F = f + 340;
    const t = ((F - 340) * 0.02) % 1;
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill={mix("#7f9cc4", "#bcd6f0", Math.sin(t * Math.PI))} />
        <circle cx={300 + t * 1960} cy={800 - Math.sin(t * Math.PI) * 600} r={110} fill="#fff1c4" />
        <circle cx={300 + t * 1960} cy={800 - Math.sin(t * Math.PI) * 600} r={360} fill="url(#warmPool)" style={{ mixBlendMode: "screen" }} />
        <rect y={GROUND} width={VW} height={VH - GROUND} fill="#3e5a3a" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
        <path d={`M 900,${GROUND} L 900,760 L 1280,480 L 1660,760 L 1660,${GROUND} Z`} fill="#c98a5a" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <path d="M 860,780 L 1280,450 L 1700,780" fill="none" stroke="#8a3a2a" strokeWidth={40} strokeLinejoin="round" />
        <rect x={1200} y={GROUND - 300} width={160} height={300} fill="#6b5442" stroke={INK} strokeWidth={8} />
        {[1000, 1460].map((x, i) => <rect key={i} x={x} y={840} width={140} height={130} fill="#ffe4b0" stroke={INK} strokeWidth={8} />)}
      </g>
    );
  } },
  // 6 · but behind each thing there's someone: the cup, the clothes and the keys glow, each with the grown-up's silhouette behind it
  { from: 415, to: 488, z0: 1.02, z1: 1.06, fx: 1280, fy: 720, render: (f) => {
    const F = f + 415;
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#241e2e" />
        {[0, 1, 2].map((i) => {
          const x = 560 + i * 720, k = ramp(F, 420 + i * 12, 440 + i * 12), sil = ramp(F, 450, 470);
          return (
            <g key={i}>
              <circle cx={x} cy={760} r={320} fill="url(#warmPool)" opacity={k} style={{ mixBlendMode: "screen" }} />
              <g opacity={sil * 0.45}><Carer x={x} y={1180} s={1.5} facing={1} blink={1} mood="happy" look={[0, 0]} /></g>
              <g opacity={k}>{i === 0 ? <Cup x={x} y={900} f={F} s={1.3} /> : i === 1 ? <Clothes x={x} y={940} s={1.3} /> : <Keys x={x - 40} y={820} s={2.4} />}</g>
            </g>
          );
        })}
      </g>
    );
  } },
  // 7 · today, look them in the eye and say one word: thanks — you put the phone down, turn, a bubble with a heart; their face lights up
  { from: 488, to: 631, z0: 1.02, z1: 1.07, fx: 1280, fy: 700, render: (f) => {
    const F = f + 488;
    const down = F > 500;
    const lit = ramp(F, 600, 620);
    return (
      <g transform={hand(F)}>
        <Home f={F} warm={0.5 + lit * 0.5} />
        {down && <g transform={`translate(1100 ${lerp(760, 880, eout(ramp(F, 500, 512)))})`}><rect x={-40} y={-14} width={80} height={14} rx={4} fill="#1c1d26" stroke={INK} strokeWidth={4} /></g>}
        <You x={1000} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood={F > 590 ? "happy" : "neutral"} look={F > 510 ? [14, -2] : [8, 14]}
          armR={down ? 15 : 60} elbowR={down ? 0 : -80} holdR={down ? undefined : PhoneSmall} />
        <Carer x={1550} y={GROUND} s={1.5} facing={-1} blink={blinkAt(F, 4)} mood={lit > 0.5 ? "happy" : "surprised"} look={[-14, -2]} armR={lit > 0.5 ? 60 : 15} />
        <Talk x={1250} y={420} k={pop(F, 594, 12)} kind="heart" />
        <Glint x={1550} y={GROUND - 640} t={ramp(F, 604, 622)} r={70} />
      </g>
    );
  } },
  // 8 · so… who do you owe a thank-you? Close-up: you look at the viewer, palm open
  { from: 631, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 631;
    const up = eout(ramp(F, 660, 676));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.5} cx={1000} cy={760}><Home f={F} warm={1} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.2} />
        <You x={1280} y={1660} s={2.6} facing={1} blink={blinkAt(F, 1)} mood={F < 660 ? "neutral" : "happy"} look={[0, 0]} armR={lerp(10, 75, up)} elbowR={lerp(0, -25, up)} />
      </g>
    );
  } },
];

export const GraciasFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#3a3048" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/gracias/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="warmPool"><stop offset="0" stopColor={WARM} stopOpacity="0.35" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
          <radialGradient id="screenPool"><stop offset="0" stopColor={SCREEN} stopOpacity="0.3" /><stop offset="1" stopColor={SCREEN} stopOpacity="0" /></radialGradient>
          <linearGradient id="sunCone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe4b0" stopOpacity="0.4" /><stop offset="1" stopColor="#ffe4b0" stopOpacity="0.04" /></linearGradient>
          <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#05070d" stopOpacity="0" /><stop offset="1" stopColor="#05070d" stopOpacity="0.6" /></radialGradient>
        </defs>
      </svg>
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};

export { Talk };
