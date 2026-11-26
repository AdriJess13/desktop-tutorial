import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "./kit";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Decir que no" (16:9, Spanish): peer pressure, acted out. Same cast: you (teal + tuft), your friend (orange + bun).
// The group heads out the school door to skip class; you fear being left alone (a thought bubble: you, alone in an empty room).
// You say yes, once, twice (you follow them out). One day you say no (palm up): most of them leave, but your friend stays.
// The ones who stay are your real friends; you study together, warm light. You end with an open palm to the viewer. Story only; no text.
// Narration: ElevenLabs eleven_v4, voice Brian (paid plan), muxed at +15 frames.
// Key frames: "saltarte la clase" f39–56 · "Todos van" f82–92 · "no" f135 · "solo" f167 · "sí" f207 · "vez" f233 · "otra" f262 ·
// "Pero" f291 · "no" f344 · "descubres" f370 · "No todos se van" f413–433 · "quedan" f472 · "amigos de verdad" f505–517 ·
// "Decir que no" f545–563 · "sí" f598 · "mismo" f625 · "Entonces" f657 · "cuesta" f697 · "no" f723 · end f733.
export const FILM_FRAMES = VOICE_END + 100;

const SFX: Sfx[] = [
  [88, "sfx_whoosh", 0.2], [150, "sfx_whoosh", 0.12], [207, "sfx_whoosh", 0.2], [262, "sfx_whoosh", 0.2],
  [291, "sfx_reveal_hit", 0.35], [344, "sfx_hand", 0.5], [413, "sfx_whoosh", 0.2], [472, "sfx_heart_chime", 0.3],
  [560, "sfx_page", 0.35], [600, "sfx_pencil", 0.3], [625, "sfx_heart_chime", 0.3], [723, "sfx_hand", 0.3],
];

const TEAL = "#1fae9c", ORANGE = "#ee8a2a", WARM = "#ffcf7a", DAY = "#dbe8ff", PAPER = "#f6f1e6";
const GROUND = 1230;
const GANG = [{ c: "#6f8fb5", h: "tuft" }, { c: "#9a6b8a", h: "bun" }, { c: "#5d8c74", h: "tuft" }, { c: ORANGE, h: "bun" }] as const;

const hand = (F: number, a = 7) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3}) rotate(${Math.sin(F * 0.031) * 0.25} ${VW / 2} ${VH / 2})`;
const Scaled: React.FC<{ k: number; cx: number; cy: number; children: React.ReactNode }> = ({ k, cx, cy, children }) => (
  <g transform={`translate(${VW / 2} ${VH / 2}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>
);
const Motes: React.FC<{ f: number; n?: number; x: number; y: number; w: number; h: number; color?: string; seed?: string }> = ({ f, n = 22, x, y, w, h, color = "#eaf2ff", seed = "m" }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: n }, (_, k) => {
      const px = x + ((rnd(seed + k) * w + f * (0.6 + rnd(seed + "v" + k) * 0.8)) % w);
      const py = y + ((rnd(seed + "y" + k) * h - f * (0.4 + rnd(seed + "u" + k) * 0.7) + h * 10) % h);
      return <circle key={k} cx={px} cy={py} r={2 + rnd(seed + "r" + k) * 3.5} fill={color} opacity={0.25 + 0.35 * Math.abs(Math.sin(f * 0.05 + k))} />;
    })}
  </g>
);
const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;
const Kid: React.FC<Omit<FigureProps, "coat"> & { i: number }> = ({ i, ...p }) => <Figure {...p} coat={GANG[i].c} hair={GANG[i].h} hairColor="#3b2a22" />;
const STOP = { armR: 90, elbowR: -95 };

// a school corridor with an open door to the bright outside on the right
const Corridor: React.FC<{ f: number; door?: number; warm?: number }> = ({ f, door = 1, warm = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#252c42", "#3a2f40", warm)} />
    {Array.from({ length: 27 }, (_, k) => <line key={k} x1={k * 96 + 12} y1={0} x2={k * 96 + 12} y2={GROUND} stroke={mix("#2a3149", "#43364a", warm)} strokeWidth={6} />)}
    {[300, 700, 1100].map((x, k) => <g key={k}><rect x={x} y={560} width={220} height={560} rx={6} fill="#3a4a6a" stroke={INK} strokeWidth={7} /><rect x={x + 30} y={600} width={160} height={200} fill="#2e3a55" stroke={INK} strokeWidth={5} /></g>)}
    <rect x={1900} y={420} width={420} height={GROUND - 420} fill={mix("#1a1f30", "#fff1cf", door)} stroke={INK} strokeWidth={12} />
    <path d={`M 1900,420 L ${1900 - 140 * door},470 L ${1900 - 140 * door},${GROUND - 40} L 1900,${GROUND}`} fill="#5a4a6a" stroke={INK} strokeWidth={8} />
    <g style={{ mixBlendMode: "screen" }} opacity={door}><path d={`M 1900,${GROUND} L 2320,${GROUND} L 2000,${VH} L 1300,${VH} Z`} fill="url(#doorSpill)" /></g>
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1a1f30" />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    {warm > 0 && <circle cx={900} cy={760} r={900} fill="url(#warmPool)" opacity={warm} style={{ mixBlendMode: "screen" }} />}
    <Motes f={f} x={0} y={300} w={VW} h={900} n={18} seed="hall" />
  </g>
);
const CLOUD = "M -170,40 a 80,80 0 0 1 90,-110 a 90,90 0 0 1 160,-10 a 80,80 0 0 1 90,110 a 70,70 0 0 1 -40,120 a 90,90 0 0 1 -150,30 a 90,90 0 0 1 -140,-30 a 70,70 0 0 1 -10,-110 z";
// the gang walking to the door; positions shift with `t` (0 at the lockers, 1 through the door)
const gangX = (i: number, t: number) => lerp(1100 + i * 170, 2300 + i * 120, t);

const SHOTS: ShotDef[] = [
  // 1 · they invite you to skip class; everyone heads for the bright door
  { from: 0, to: 112, z0: 1.02, z1: 1.07, fx: 1400, fy: 820, render: (f) => {
    const t = ramp(f, 82, 112) * 0.6;
    return (
      <g transform={hand(f)}>
        <Corridor f={f} />
        {GANG.map((_, i) => <Kid key={i} i={i} x={gangX(i, t)} y={GROUND} s={1.05} facing={f < 70 ? -1 : 1} walk={t > 0 ? f * 0.3 + i : 0} blink={blinkAt(f, i + 2)} mood="sly" look={[10, 0]}
          armR={i === 0 && f > 30 && f < 80 ? 150 + Math.sin(f * 0.5) * 20 : 10} elbowR={i === 0 ? 20 : 0} />)}
        <You x={620} y={GROUND} s={1.1} facing={1} blink={blinkAt(f, 1)} mood={f < 60 ? "neutral" : "worried"} look={[12, 0]} />
      </g>
    );
  } },
  // 2 · if you say no… will you end up alone? A thought bubble: you, alone in an empty room
  { from: 112, to: 192, z0: 1.03, z1: 1.09, fx: 1250, fy: 600, render: (f) => {
    const F = f + 112;
    const b = pop(F, 150, 12);
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.6} cx={900} cy={760}><Corridor f={F} /></Scaled>
        <You x={1000} y={1640} s={2.6} facing={1} blink={blinkAt(F, 1)} mood="worried" sweat={0.6} look={[-8, -14]} />
        {b > 0.01 && (
          <g transform={`translate(1800 440) scale(${b * 2})`}>
            <circle cx={-190} cy={140} r={16} fill={PAPER} stroke={INK} strokeWidth={4} /><circle cx={-230} cy={185} r={10} fill={PAPER} stroke={INK} strokeWidth={4} />
            <path d={CLOUD} fill={PAPER} stroke={INK} strokeWidth={5} />
            <rect x={-120} y={-40} width={240} height={140} fill="#3a4060" />
            <Figure x={0} y={90} s={0.28} facing={1} coat={TEAL} hair="tuft" mood="sad" blink={1} />
          </g>
        )}
      </g>
    );
  } },
  // 3 · you say yes. Once. And again: you follow them out, twice
  { from: 192, to: 288, z0: 1.02, z1: 1.07, fx: 1500, fy: 820, render: (f) => {
    const F = f + 192;
    const loop = F < 257 ? ramp(F, 205, 250) : ramp(F, 258, 288);
    return (
      <g transform={hand(F)}>
        <Corridor f={F} />
        {GANG.map((_, i) => <Kid key={i} i={i} x={gangX(i, loop * 0.9)} y={GROUND} s={1.05} facing={1} walk={F * 0.3 + i} blink={blinkAt(F, i + 2)} mood="happy" look={[10, 0]} />)}
        <You x={lerp(800, 2100, loop)} y={GROUND} s={1.1} facing={1} walk={F * 0.3} blink={blinkAt(F, 1)} mood="neutral" look={[10, 4]} />
        <rect width={VW} height={VH} fill="#000" opacity={F > 252 && F < 258 ? 1 : 0} />
      </g>
    );
  } },
  // 4 · but one day you say no: you stop, palm up; the group turns, surprised
  { from: 288, to: 366, z0: 1.03, z1: 1.09, fx: 1100, fy: 760, render: (f) => {
    const F = f + 288;
    const stop = eout(ramp(F, 336, 346));
    return (
      <g transform={hand(F)}>
        <Corridor f={F} />
        {GANG.map((_, i) => <Kid key={i} i={i} x={gangX(i, 0.2)} y={GROUND} s={1.05} facing={F > 348 ? -1 : 1} blink={blinkAt(F, i + 2)} mood={F > 348 ? "surprised" : "sly"} look={[10, 0]}
          armR={i === 0 && F < 330 ? 150 + Math.sin(F * 0.5) * 20 : 10} elbowR={i === 0 ? 20 : 0} />)}
        <You x={760} y={GROUND} s={1.2} facing={1} blink={blinkAt(F, 1)} mood={F < 336 ? "worried" : "neutral"} look={[12, -2]} armR={lerp(10, STOP.armR, stop)} elbowR={lerp(0, STOP.elbowR, stop)} />
        <Glint x={980} y={GROUND - 520} t={ramp(F, 344, 362)} r={50} />
      </g>
    );
  } },
  // 5 · and you discover something: not everyone leaves — the others go through the door, your friend stays
  { from: 366, to: 457, z0: 1.0, z1: 1.05, fx: 1300, fy: 820, render: (f) => {
    const F = f + 366;
    const t = lerp(0.2, 1.1, eio(ramp(F, 380, 440)));
    return (
      <g transform={hand(F)}>
        <Corridor f={F} />
        {GANG.map((_, i) => i === 3
          ? <Kid key={i} i={i} x={keys(F, [[366, gangX(3, 0.2)], [415, gangX(3, 0.2)], [440, 1200]])} y={GROUND} s={1.05} facing={-1} walk={F > 415 && F < 440 ? F * 0.3 : 0} blink={blinkAt(F, 5)} mood={F > 425 ? "happy" : "neutral"} look={[10, 0]} />
          : <Kid key={i} i={i} x={gangX(i, t)} y={GROUND} s={1.05} facing={1} walk={F > 380 ? F * 0.3 + i : 0} blink={blinkAt(F, i + 2)} mood="neutral" look={[10, 0]} />)}
        <You x={760} y={GROUND} s={1.2} facing={1} blink={blinkAt(F, 1)} mood={F < 425 ? "neutral" : "surprised"} look={[12, -2]} />
      </g>
    );
  } },
  // 6 · the ones who stay are your real friends: your friend beside you, warm light
  { from: 457, to: 542, z0: 1.03, z1: 1.09, fx: 1000, fy: 700, render: (f) => {
    const F = f + 457;
    return (
      <g transform={hand(F)}>
        <Corridor f={F} door={0.2} warm={ramp(F, 457, 520)} />
        <You x={800} y={GROUND} s={1.4} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[12, -2]} />
        <Figure x={1180} y={GROUND} s={1.4} facing={-1} coat={ORANGE} hair="bun" hairColor="#3b2a22" blink={blinkAt(F, 5)} mood="happy" look={[10, -2]} armR={keys(F, [[470, 10], [490, 70]])} elbowR={-20} />
        <Glint x={990} y={GROUND - 640} t={ramp(F, 505, 525)} r={60} />
      </g>
    );
  } },
  // 7 · saying no is also saying yes… to yourself: you study together in an empty classroom, a glow around you
  { from: 542, to: 655, z0: 1.02, z1: 1.07, fx: 1100, fy: 820, render: (f) => {
    const F = f + 542;
    return (
      <g transform={hand(F)}>
        <rect width={VW} height={VH} fill="#2e2a3a" />
        {Array.from({ length: 27 }, (_, k) => <line key={k} x1={k * 96 + 12} y1={0} x2={k * 96 + 12} y2={GROUND} stroke="#3a3348" strokeWidth={6} />)}
        <rect x={100} y={220} width={420} height={520} rx={8} fill={DAY} stroke={INK} strokeWidth={10} /><path d="M 310,220 L 310,740 M 100,480 L 520,480" stroke={INK} strokeWidth={8} />
        <g style={{ mixBlendMode: "screen" }}><path d={`M 100,220 L 520,220 L 1500,${GROUND + 40} L 500,${GROUND + 40} Z`} fill="url(#warmCone)" /></g>
        <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1e1a26" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
        {[860, 1420].map((x, k) => <g key={k}><rect x={x + 40} y={1000} width={240} height={18} rx={4} fill="#6b5442" stroke={INK} strokeWidth={6} /><path d={`M ${x + 60},1018 L ${x + 60},${GROUND} M ${x + 260},1018 L ${x + 260},${GROUND}`} stroke={INK} strokeWidth={9} /><rect x={x + 110} y={986} width={110} height={14} rx={3} fill={PAPER} stroke={INK} strokeWidth={4} /></g>)}
        <circle cx={860} cy={GROUND - 300} r={300 * ramp(F, 610, 630)} fill="url(#warmPool)" style={{ mixBlendMode: "screen" }} />
        <You x={860} y={GROUND} s={1.2} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[12, 12]} armR={64 + Math.sin(F * 0.9) * 6} elbowR={-30} />
        <Figure x={1420} y={GROUND} s={1.2} facing={1} coat={ORANGE} hair="bun" hairColor="#3b2a22" blink={blinkAt(F, 5)} mood="happy" look={[12, 12]} armR={64 + Math.sin(F * 0.8 + 1) * 6} elbowR={-30} />
        <Glint x={860} y={GROUND - 560} t={ramp(F, 622, 642)} r={60} />
      </g>
    );
  } },
  // 8 · close-up: you show your open palm to the viewer and smile. What's hard for you to say no to?
  { from: 655, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1250, fy: 620, render: (f) => {
    const F = f + 655;
    const up = eout(ramp(F, 690, 704));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.6} cx={900} cy={760}><Corridor f={F} door={0.3} warm={0.6} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.2} />
        <You x={1450} y={1640} s={2.6} facing={-1} blink={blinkAt(F, 1)} mood={F < 690 ? "neutral" : "happy"} look={F < 684 ? [10, -4] : [0, 0]}
          armR={lerp(10, STOP.armR, up)} elbowR={lerp(0, STOP.elbowR, up)} />
        <Glint x={1060} y={640} t={ramp(F, 706, 726)} r={50} />
      </g>
    );
  } },
];

export const NoFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#252c42" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/decir-que-no/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="doorSpill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff1cf" stopOpacity="0.45" /><stop offset="1" stopColor="#fff1cf" stopOpacity="0" /></linearGradient>
          <linearGradient id="warmCone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={WARM} stopOpacity="0.45" /><stop offset="1" stopColor={WARM} stopOpacity="0.06" /></linearGradient>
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
