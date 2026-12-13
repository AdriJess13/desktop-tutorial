import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "./kit";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Enero" (16:9, Spanish): New Year's resolutions that pile up and fall, acted out. Same cast: you (teal + tuft).
// January 1st, fireworks outside: you write a long list — icons pop onto a big sheet: a dumbbell, two speech bubbles (a language),
// a book, a moon over a pillow. Week one: four little panels, all lit with ticks. Week two: half go grey. February: the list goes into a
// drawer that slides shut; you slump with your phone. It wasn't you — the list was too big: you try to carry all four icons, a wobbling
// tower that topples. Pick just one, small, every day: you keep the book; days flash as you read a page and a little plant grows
// beside you. You end holding the small book out to the viewer. Story only; no in-scene text.
// Narration: ElevenLabs eleven_v4, voice Brian, +15 frames.
// Key frames: "Uno de enero" f17–27 · "propósitos" f63 · "gimnasio" f95 · "inglés" f127 · "leer" f152 · "dormir pronto" f177–188 ·
// "primera semana" f221–231 · "todo" f267 · "segunda" f296 · "mitad" f326 · "febrero" f358 · "cajón" f411 · "No fallaste tú" f442–464 ·
// "demasiado grande" f502–518 · "Elige una sola cosa" f545–577 · "Pequeña" f601 · "Cada día" f632–641 · "Entonces" f674 · "único propósito" f721–731.
export const FILM_FRAMES = VOICE_END + 100;

const SFX: Sfx[] = [
  [17, "sfx_reveal_hit", 0.2], [63, "sfx_pencil", 0.35], [95, "sfx_pencil", 0.3], [127, "sfx_pencil", 0.3], [152, "sfx_pencil", 0.3],
  [177, "sfx_pencil", 0.3], [267, "sfx_heart_chime", 0.25], [326, "sfx_paper", 0.3], [388, "sfx_paper", 0.3], [411, "sfx_phone_down", 0.4],
  [518, "sfx_crumple", 0.4], [577, "sfx_hand", 0.3], [601, "sfx_page", 0.35], [632, "sfx_page", 0.3], [641, "sfx_page", 0.3], [731, "sfx_heart_chime", 0.3],
];

const TEAL = "#1fae9c", WARM = "#ffcf7a", PAPER = "#f6f1e6", GREEN = "#5fc27a", GOLD = "#ffcf5a";
const GROUND = 1230;
const ICONC = ["#e5674a", "#a6c8ff", "#ffd166", "#c7a6ff"];

const hand = (F: number, a = 7) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3}) rotate(${Math.sin(F * 0.031) * 0.25} ${VW / 2} ${VH / 2})`;
const Scaled: React.FC<{ k: number; cx: number; cy: number; children: React.ReactNode }> = ({ k, cx, cy, children }) => (
  <g transform={`translate(${VW / 2} ${VH / 2}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>
);
const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;

// ---------- props ----------
// resolution icons: 0 dumbbell (gym), 1 two speech bubbles (a language), 2 book (reading), 3 moon over a pillow (sleep early)
export const Icon: React.FC<{ kind: number; x: number; y: number; s?: number; grey?: number }> = ({ kind, x, y, s = 1, grey = 0 }) => {
  const c = mix(ICONC[kind], "#6a6672", grey);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {kind === 0 && <g><rect x={-50} y={-8} width={100} height={16} rx={6} fill="#5a5f6e" stroke={INK} strokeWidth={4} />{[-1, 1].map((d) => <rect key={d} x={d * 50 - 14} y={-34} width={28} height={68} rx={8} fill={c} stroke={INK} strokeWidth={5} />)}</g>}
      {kind === 1 && <g><rect x={-60} y={-44} width={70} height={50} rx={14} fill={c} stroke={INK} strokeWidth={5} /><rect x={-6} y={-10} width={70} height={50} rx={14} fill={mix(c, "#ffffff", 0.4)} stroke={INK} strokeWidth={5} /><path d="M -40,6 L -50,24 L -26,6 Z M 40,40 L 52,58 L 26,40 Z" fill={INK} /></g>}
      {kind === 2 && <g><path d="M 0,-30 L -60,-40 L -60,36 L 0,46 L 60,36 L 60,-40 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M 0,-30 L 0,46" stroke={INK} strokeWidth={5} /><path d="M -46,-20 L -12,-14 M -46,0 L -12,6 M 12,-14 L 46,-20 M 12,6 L 46,0" stroke={mix(INK, c, 0.5)} strokeWidth={4} /></g>}
      {kind === 3 && <g><rect x={-60} y={6} width={120} height={36} rx={14} fill={PAPER} stroke={INK} strokeWidth={5} /><path d="M 10,-46 a 30,30 0 1 0 26,40 a 24,24 0 1 1 -26,-40 z" fill={c} stroke={INK} strokeWidth={5} /></g>}
    </g>
  );
};
const Tick: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => k <= 0.01 ? null : (
  <path transform={`translate(${x} ${y}) scale(${k})`} d="M -30,0 L -8,22 L 34,-26" fill="none" stroke={GREEN} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
);
const Plant: React.FC<{ x: number; y: number; g: number }> = ({ x, y, g }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -60,0 L -46,-90 L 46,-90 L 60,0 Z" fill="#c98a5a" stroke={INK} strokeWidth={6} />
    <path d={`M 0,-90 L 0,${-90 - g * 260}`} stroke="#4f8a5a" strokeWidth={10} strokeLinecap="round" />
    {Array.from({ length: Math.floor(g * 6) }, (_, i) => <ellipse key={i} cx={(i % 2 ? 1 : -1) * 34} cy={-120 - i * 40} rx={34} ry={16} fill="#5fbf6a" stroke={INK} strokeWidth={5} transform={`rotate(${(i % 2 ? -1 : 1) * 25} ${(i % 2 ? 1 : -1) * 34} ${-120 - i * 40})`} />)}
  </g>
);
const Room: React.FC<{ f: number; night?: number; fireworks?: number; warm?: number }> = ({ f, night = 0.3, fireworks = 0, warm = 0.4 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#3a3048", "#1d1a28", night)} />
    {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke={mix("#342b40", "#1a1724", night)} strokeWidth={10} />)}
    <rect x={160} y={220} width={520} height={400} fill={mix("#9ec3ea", "#10142a", night)} stroke={INK} strokeWidth={12} />
    {fireworks > 0 && [0, 1, 2].map((k) => {
      const t = ((f * 0.03 + k / 3) % 1), cx = 260 + k * 160, cy = 330 + (k % 2) * 80;
      return <g key={k} opacity={(1 - t) * fireworks}>{Array.from({ length: 10 }, (_, i) => <line key={i} x1={cx} y1={cy} x2={cx + Math.cos(i * 0.63) * 70 * t} y2={cy + Math.sin(i * 0.63) * 70 * t} stroke={ICONC[(i + k) % 4]} strokeWidth={6} strokeLinecap="round" />)}</g>;
    })}
    <path d="M 420,220 L 420,620 M 160,420 L 680,420" stroke={INK} strokeWidth={9} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1b1621" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <circle cx={1300} cy={700} r={1000} fill="url(#warmPool)" opacity={warm} style={{ mixBlendMode: "screen" }} />
  </g>
);
// the big resolutions sheet with icons appearing at given frames
const LIST_AT = [95, 127, 152, 177];
const ListSheet: React.FC<{ x: number; y: number; s?: number; F: number }> = ({ x, y, s = 1, F }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-260} y={-420} width={520} height={840} rx={10} fill={PAPER} stroke={INK} strokeWidth={8} />
    {LIST_AT.map((at, i) => F > at && (
      <g key={i}>
        <Icon kind={i} x={-130} y={-290 + i * 190} s={pop(F, at, 10) * 1.3} />
        <rect x={-40} y={-300 + i * 190} width={Math.min(220, (F - at) * 16)} height={18} rx={9} fill="#9aa3b8" />
      </g>
    ))}
  </g>
);
// a small panel showing you doing one resolution
const Panel: React.FC<{ x: number; y: number; kind: number; F: number; grey?: number; tick?: number }> = ({ x, y, kind, F, grey = 0, tick = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-240} y={-260} width={480} height={520} rx={16} fill={mix("#4a4060", "#2a2733", grey)} stroke={INK} strokeWidth={8} />
    <g opacity={1 - grey * 0.6}><You x={-40} y={230} s={0.95} facing={1} blink={blinkAt(F, kind)} mood={grey > 0.5 ? "sad" : "happy"} look={[10, 6]} armR={kind === 0 ? 60 + Math.sin(F * 0.4) * 30 : 60} elbowR={-60}
      holdR={<g transform="translate(0 -20) scale(0.6)"><Icon kind={kind} x={0} y={0} grey={grey} /></g>} /></g>
    <Tick x={150} y={-180} k={tick} />
  </g>
);

const SHOTS: ShotDef[] = [
  // 1 · January the first, a list of resolutions: fireworks in the window, you with a pen and a fresh sheet
  { from: 0, to: 90, z0: 1.02, z1: 1.07, fx: 1300, fy: 720, render: (f) => (
    <g transform={hand(f)}>
      <Room f={f} night={1} fireworks={ramp(f, 10, 25)} />
      <ListSheet x={1650} y={720} s={0.8} F={f} />
      <You x={1100} y={GROUND} s={1.45} facing={1} blink={blinkAt(f, 1)} mood="happy" look={[14, -4]} armR={f > 55 ? 80 + Math.sin(f * 0.6) * 6 : 20} elbowR={-30} />
    </g>
  ) },
  // 2 · gym, English, reading, early nights: icons pop onto the sheet one by one; you nod, excited
  { from: 90, to: 212, z0: 1.04, z1: 1.08, fx: 1450, fy: 700, render: (f) => {
    const F = f + 90;
    return (
      <g transform={hand(F, 4)}>
        <Room f={F} night={1} fireworks={1} />
        <ListSheet x={1650} y={720} s={1.1} F={F} />
        <You x={900} y={GROUND} s={1.45} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[14, -4]} armR={80 + Math.sin(F * 0.6) * 6} elbowR={-30} bob={Math.abs(Math.sin(F * 0.2)) * 6} />
      </g>
    );
  } },
  // 3 · the first week, you do it all: four little panels, all lit, ticks popping
  { from: 212, to: 290, z0: 1.0, z1: 1.04, fx: 1280, fy: 720, render: (f) => {
    const F = f + 212;
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#2a2433" />
        <circle cx={1280} cy={720} r={1100} fill="url(#warmPool)" opacity={0.6} style={{ mixBlendMode: "screen" }} />
        {[0, 1, 2, 3].map((k) => <Panel key={k} x={380 + k * 600} y={700} kind={k} F={F} tick={pop(F, 230 + k * 10, 8)} />)}
      </g>
    );
  } },
  // 4 · the second, half: two of the panels go grey and dark
  { from: 290, to: 350, z0: 1.0, z1: 1.04, fx: 1280, fy: 720, render: (f) => {
    const F = f + 290;
    const g = ramp(F, 305, 326);
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#2a2433" />
        <circle cx={1280} cy={720} r={1100} fill="url(#warmPool)" opacity={0.6 - g * 0.3} style={{ mixBlendMode: "screen" }} />
        {[0, 1, 2, 3].map((k) => <Panel key={k} x={380 + k * 600} y={700} kind={k} F={F} grey={k % 2 ? g : 0} tick={k % 2 ? 1 - g : 1} />)}
      </g>
    );
  } },
  // 5 · in February… the list is in a drawer: the sheet slides into a drawer that shuts; you slump with your phone
  { from: 350, to: 440, z0: 1.02, z1: 1.07, fx: 1400, fy: 760, render: (f) => {
    const F = f + 350;
    const into = eio(ramp(F, 385, 405));
    const shut = eout(ramp(F, 404, 414));
    return (
      <g transform={hand(F)}>
        <Room f={F} night={0.5} warm={0.2} />
        <rect x={1500} y={760} width={700} height={GROUND - 760} fill="#6b5442" stroke={INK} strokeWidth={8} />
        <g transform={`translate(${lerp(260, 0, shut)} 0)`}>
          <rect x={1540} y={800} width={620} height={160} fill="#7d644f" stroke={INK} strokeWidth={7} />
          <rect x={1800} y={860} width={100} height={20} rx={8} fill="#3e2a1c" />
        </g>
        {into < 1 && <g transform={`translate(${lerp(1650, 1850, into)} ${lerp(500, 880, into)}) scale(${lerp(0.5, 0.25, into)})`}><ListSheet x={0} y={0} F={999} /></g>}
        <You x={900} y={GROUND} s={1.45} facing={1} blink={blinkAt(F, 1)} mood={F > 411 ? "sad" : "neutral"} look={F > 411 ? [6, 16] : [14, 4]} headTilt={F > 411 ? 8 : 0}
          armR={F > 411 ? 60 : keys(F, [[370, 10], [385, 90], [405, 90], [411, 10]])} elbowR={F > 411 ? -80 : -10}
          holdR={F > 411 ? <g transform="translate(0 -40) scale(0.45)"><rect x={-60} y={-110} width={120} height={220} rx={18} fill="#1c1d26" stroke={INK} strokeWidth={7} /><rect x={-48} y={-94} width={96} height={188} rx={8} fill="#bfe3ff" /></g> : undefined} />
      </g>
    );
  } },
  // 6 · you didn't fail. The list was too big: you try to carry all four, a wobbling tower that topples
  { from: 440, to: 542, z0: 1.02, z1: 1.07, fx: 1280, fy: 700, render: (f) => {
    const F = f + 440;
    const wob = Math.sin(F * 0.25) * ramp(F, 460, 500) * 12;
    const fall = eio(ramp(F, 505, 525));
    return (
      <g transform={hand(F)}>
        <Room f={F} night={0.3} />
        <You x={1280} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood={F > 505 ? "surprised" : "worried"} sweat={ramp(F, 470, 500)} look={[0, -14]} armR={150} armL={-150} elbowR={0} elbowL={0} />
        {[0, 1, 2, 3].map((k) => {
          const bx = 1280 + wob * (k + 1) + fall * (k % 2 ? 1 : -1) * (200 + k * 120), by = GROUND - 760 - k * 170 + fall * (GROUND - 60 - (GROUND - 760 - k * 170));
          return <Icon key={k} kind={k} x={bx} y={by} s={1.7} />;
        })}
      </g>
    );
  } },
  // 7 · pick one thing. Small. Every day: you keep the book; days flash as you read a page and a little plant grows beside you
  { from: 542, to: 674, z0: 1.02, z1: 1.07, fx: 1300, fy: 720, render: (f) => {
    const F = f + 542;
    const pick = eout(ramp(F, 560, 578));
    const days = ramp(F, 610, 670);
    const flash = F > 632 ? Math.max(0, Math.sin((F - 632) * 0.5)) * 0.15 : 0;
    return (
      <g transform={hand(F)}>
        <Room f={F} night={Math.abs(Math.sin(F * 0.12)) * days * 0.6} warm={0.4 + days * 0.4} />
        {[0, 1, 3].map((k, i) => <g key={k} opacity={1 - pick}><Icon kind={k} x={900 + i * 600} y={GROUND - 60} s={1.5} grey={pick} /></g>)}
        <Plant x={1800} y={GROUND} g={days} />
        <You x={1200} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[10, 8]} armR={lerp(20, 60, pick)} elbowR={-60}
          holdR={<g transform={`translate(0 -20) scale(${lerp(1.4, 0.8, eout(ramp(F, 595, 610)))})`}><Icon kind={2} x={0} y={0} /></g>} />
        {F < 578 && <g opacity={1 - pick}><Icon kind={2} x={lerp(1500, 1300, pick)} y={GROUND - 60} s={1.5} /></g>}
        <rect width={VW} height={VH} fill="#ffffff" opacity={flash} />
      </g>
    );
  } },
  // 8 · so… what's your one resolution? Close-up: you hold the small book out, the grown plant beside you
  { from: 674, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 674;
    const up = eout(ramp(F, 705, 720));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.5} cx={1300} cy={760}><Room f={F} night={0.2} warm={1} /></Scaled>
        <g transform="translate(2050 1500) scale(1.6)"><Plant x={0} y={0} g={1} /></g>
        <You x={1200} y={1660} s={2.6} facing={1} blink={blinkAt(F, 1)} mood={F < 705 ? "neutral" : "happy"} look={[0, 0]}
          armR={lerp(20, 80, up)} elbowR={lerp(-40, -20, up)} holdR={<g transform={`translate(0 -40) scale(${0.8 + up * 0.5})`}><Icon kind={2} x={0} y={0} /></g>} />
        <Glint x={1560} y={860} t={ramp(F, 725, 742)} r={70} />
      </g>
    );
  } },
];

export const EneroFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#2a2433" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/enero/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="warmPool"><stop offset="0" stopColor={WARM} stopOpacity="0.35" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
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
