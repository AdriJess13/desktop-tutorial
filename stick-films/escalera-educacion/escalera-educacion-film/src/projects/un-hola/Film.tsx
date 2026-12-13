import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "./kit";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Un hola" (16:9, Spanish): saying hello to the new kid, acted out. Same cast: you (teal + tuft); the new kid (orange).
// A new kid stands in the classroom door; nobody talks to them; at break they eat alone on a bench while groups laugh across
// the yard. You see them and look away. Tomorrow the same, and the day after (the sky turns, leaves fall). One day you sit next
// to them and wave: a speech bubble with a waving hand. Their face lights up; the term changes: friends gather round the bench,
// warm light. You end waving at the viewer. Story only; no in-scene text. Narration: ElevenLabs eleven_v4, voice Brian, +15 frames.
// Key frames: "nuevo" f37 · "clase" f53 · "Nadie" f85 · "recreo" f137 · "solo" f169 · "Tú lo ves" f200–213 · "miras" f233 ·
// "Mañana" f284 · "pasado" f341 · "Hasta que un día" f377–394 · "sientas" f418 · "lado" f437 · "dices" f472 · "hola" f495 ·
// "ese hola" f526–536 · "cambia" f565 · "entero" f592 · "Entonces" f626 · "hola mañana" f684–689.
export const FILM_FRAMES = VOICE_END + 100;

const SFX: Sfx[] = [
  [53, "sfx_whoosh", 0.15], [85, "sfx_giggle", 0.25], [233, "sfx_whoosh", 0.12], [284, "sfx_page", 0.35], [337, "sfx_page", 0.35],
  [418, "sfx_whoosh", 0.15], [495, "sfx_hand", 0.5], [500, "sfx_heart_chime", 0.35], [565, "sfx_giggle", 0.3], [592, "sfx_reveal_hit", 0.2],
  [684, "sfx_heart_chime", 0.3],
];

const TEAL = "#1fae9c", NEW = "#ee8a2a", WARM = "#ffcf7a", PAPER = "#f6f1e6", DAY = "#dbe8ff";
const GROUND = 1230;
const COATS = ["#6f8fb5", "#8a7a5c", "#5d8c74", "#9a6b8a", "#a58a5a", "#7c7c88"];

const hand = (F: number, a = 7) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3}) rotate(${Math.sin(F * 0.031) * 0.25} ${VW / 2} ${VH / 2})`;
const Scaled: React.FC<{ k: number; cx: number; cy: number; children: React.ReactNode }> = ({ k, cx, cy, children }) => (
  <g transform={`translate(${VW / 2} ${VH / 2}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>
);
const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;
const Kid: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={NEW} hair="tuft" hairColor="#3b2a22" />;

// ---------- sets ----------
const Classroom: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect width={VW} height={VH} fill="#252c42" />
    {Array.from({ length: 27 }, (_, k) => <line key={k} x1={k * 96 + 12} y1={0} x2={k * 96 + 12} y2={GROUND} stroke="#2a3149" strokeWidth={6} />)}
    <rect x={1900} y={300} width={420} height={GROUND - 300} fill="#fff1cf" stroke={INK} strokeWidth={12} />
    <g style={{ mixBlendMode: "screen" }}><path d={`M 1900,300 L 2320,300 L 2320,${GROUND} L 1200,${GROUND + 60} Z`} fill="url(#doorCone)" /></g>
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1a1f30" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <Motes f={f} seed="cls" />
  </g>
);
// the school yard: sky (sun position by `sun` 0..1, `warm` = golden light), a tree, a wall
const Yard: React.FC<{ f: number; sun?: number; warm?: number; leaves?: number }> = ({ f, sun = 0.4, warm = 0, leaves = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix(mix("#6f8fb8", "#3b4a6e", Math.abs(sun - 0.5) * 1.4), "#e7a96a", warm * 0.5)} />
    <circle cx={300 + sun * 1960} cy={380 - Math.sin(sun * Math.PI) * 180} r={90} fill={mix("#fff1c4", "#ffd08a", warm)} />
    <circle cx={300 + sun * 1960} cy={380 - Math.sin(sun * Math.PI) * 180} r={300} fill="url(#sunGlow)" style={{ mixBlendMode: "screen" }} />
    <rect y={760} width={VW} height={GROUND - 760} fill={mix("#a08a74", "#b98f6a", warm)} stroke={INK} strokeWidth={8} />
    {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190} y1={760} x2={k * 190} y2={GROUND} stroke={mix("#8c7663", "#a27b58", warm)} strokeWidth={6} />)}
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#4a4a52" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <path d={`M 2180,${GROUND} L 2200,640 L 2260,640 L 2280,${GROUND} Z`} fill="#6b5442" stroke={INK} strokeWidth={8} />
    <circle cx={2230} cy={560} r={230} fill={mix("#4f8a5a", "#c98a3a", leaves)} stroke={INK} strokeWidth={8} />
    {leaves > 0 && Array.from({ length: 10 }, (_, k) => {
      const t = ((f * 0.008 + rnd("lf" + k)) % 1);
      return <ellipse key={k} cx={2000 + rnd("lx" + k) * 500 - t * 300 + Math.sin(f * 0.1 + k) * 30} cy={600 + t * 650} rx={14} ry={8} fill="#d88a3a" stroke={INK} strokeWidth={3} opacity={leaves} />;
    })}
    {warm > 0 && <circle cx={1280} cy={700} r={1100} fill="url(#warmPool)" opacity={warm} style={{ mixBlendMode: "screen" }} />}
  </g>
);
const Motes: React.FC<{ f: number; seed: string }> = ({ f, seed }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: 20 }, (_, k) => {
      const px = 200 + ((rnd(seed + k) * 2000 + f * 0.8) % 2000), py = 260 + ((rnd(seed + "y" + k) * 900 - f * 0.5 + 9000) % 900);
      return <circle key={k} cx={px} cy={py} r={2 + rnd(seed + "r" + k) * 3} fill="#fff3d6" opacity={0.25 + 0.3 * Math.abs(Math.sin(f * 0.05 + k))} />;
    })}
  </g>
);
// a bench whose front panel hides the legs of anyone "sitting" on it (figures drawn before it with y = SEAT_Y)
const BENCH_TOP = GROUND - 130, SEAT_Y = GROUND + 20;
const BenchBack: React.FC<{ x: number; w: number }> = ({ x, w }) => (
  <g>
    <path d={`M ${x + 40},${BENCH_TOP} L ${x + 40},${BENCH_TOP - 150} M ${x + w - 40},${BENCH_TOP} L ${x + w - 40},${BENCH_TOP - 150}`} stroke={INK} strokeWidth={12} />
    <rect x={x} y={BENCH_TOP - 170} width={w} height={26} rx={6} fill="#7a5a40" stroke={INK} strokeWidth={7} />
    <rect x={x} y={BENCH_TOP - 110} width={w} height={26} rx={6} fill="#7a5a40" stroke={INK} strokeWidth={7} />
  </g>
);
const BenchFront: React.FC<{ x: number; w: number }> = ({ x, w }) => (
  <g>
    <rect x={x} y={BENCH_TOP} width={w} height={34} rx={6} fill="#8a6a4c" stroke={INK} strokeWidth={7} />
    <rect x={x + 10} y={BENCH_TOP + 34} width={w - 20} height={GROUND - BENCH_TOP - 34} fill="#3f3f47" />
    <path d={`M ${x + 40},${BENCH_TOP + 34} L ${x + 40},${GROUND} M ${x + w - 40},${BENCH_TOP + 34} L ${x + w - 40},${GROUND}`} stroke={INK} strokeWidth={14} />
    <rect x={x - 80} y={GROUND - 6} width={w + 160} height={130} fill="#4a4a52" /><line x1={x - 80} y1={GROUND} x2={x + w + 80} y2={GROUND} stroke={INK} strokeWidth={8} />
  </g>
);
const Sandwich = <g transform="translate(0 -20)"><path d="M -40,10 L 40,10 L 0,-34 Z" fill="#f2d49b" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M -30,4 L 30,4" stroke="#7fbf6a" strokeWidth={6} /></g>;
// a group of classmates chatting (bobbing, laughing)
const Group: React.FC<{ f: number; x: number; n?: number; s?: number; dim?: number; seed?: number }> = ({ f, x, n = 3, s = 1.1, dim = 0, seed = 0 }) => (
  <g opacity={1 - dim}>
    {Array.from({ length: n }, (_, i) => <Figure key={i} x={x + i * 150} y={GROUND} s={s} facing={i < n / 2 ? 1 : -1} coat={COATS[(i + seed) % COATS.length]} hair={i % 2 ? "bun" : "tuft"} hairColor="#3b2a22"
      mood="happy" blink={blinkAt(f, i + seed)} bob={Math.abs(Math.sin(f * 0.25 + i)) * 8} look={[i < n / 2 ? 8 : -8, 0]} armR={20 + Math.sin(f * 0.2 + i) * 20} />)}
  </g>
);
const CLOUD = "M -170,40 a 80,80 0 0 1 90,-110 a 90,90 0 0 1 160,-10 a 80,80 0 0 1 90,110 a 70,70 0 0 1 -40,120 a 90,90 0 0 1 -150,30 a 90,90 0 0 1 -140,-30 a 70,70 0 0 1 -10,-110 z";
const WaveBubble: React.FC<{ x: number; y: number; k: number; f: number }> = ({ x, y, k, f }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k * 0.75})`}>
    <path d="M -60,90 L -120,150 L -20,100 Z" fill={PAPER} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d={CLOUD} fill={PAPER} stroke={INK} strokeWidth={5} />
    <g transform={`rotate(${Math.sin(f * 0.4) * 18} 0 60)`}>
      <rect x={-34} y={-30} width={68} height={80} rx={22} fill="#ffe2c4" stroke={INK} strokeWidth={5} />
      {[-24, -8, 8, 24].map((dx, i) => <rect key={i} x={dx - 7} y={-70 + Math.abs(dx) * 0.6} width={14} height={50} rx={7} fill="#ffe2c4" stroke={INK} strokeWidth={4} />)}
    </g>
  </g>
);
const Heart: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M 0,24 C -40,0 -30,-30 0,-12 C 30,-30 40,0 0,24 Z" fill="#e5674a" stroke={INK} strokeWidth={4} />
);

const SHOTS: ShotDef[] = [
  // 1 · someone new in your class: the kid stands in the bright doorway; heads turn
  { from: 0, to: 80, z0: 1.02, z1: 1.08, fx: 1500, fy: 760, render: (f) => (
    <g transform={hand(f)}>
      <Classroom f={f} />
      <Kid x={2110} y={GROUND} s={1.3} facing={-1} blink={blinkAt(f, 3)} mood="worried" look={[-10, 4]} armR={15} armL={-15} />
      {Array.from({ length: 4 }, (_, i) => <Figure key={i} x={370 + i * 380} y={GROUND} s={1.1} facing={1} coat={COATS[i]} hair={i % 2 ? "bun" : "tuft"} hairColor="#3b2a22" mood="neutral" blink={blinkAt(f, i)} look={f > 40 ? [12, -2] : [0, 0]} />)}
      <You x={1400} y={GROUND} s={1.15} facing={1} blink={blinkAt(f, 1)} mood="neutral" look={f > 45 ? [12, -2] : [0, 0]} />
    </g>
  ) },
  // 2 · nobody talks to them; at break they eat alone on a bench while groups laugh across the yard
  { from: 80, to: 198, z0: 1.0, z1: 1.07, fx: 1280, fy: 800, render: (f) => {
    const F = f + 80;
    return (
      <g transform={hand(F)}>
        <Yard f={F} sun={0.45} />
        <Group f={F} x={260} n={3} />
        <Group f={F} x={900} n={2} seed={3} />
        <BenchBack x={1700} w={460} />
        <Kid x={1930} y={SEAT_Y} s={1.2} facing={-1} blink={blinkAt(F, 3)} mood="sad" look={[0, 12]} armR={F > 150 ? 70 : 20} elbowR={-70} holdR={F > 150 ? Sandwich : undefined} />
        <BenchFront x={1700} w={460} />
      </g>
    );
  } },
  // 3 · you see them… and look away (you, in the group, glance over then turn back)
  { from: 198, to: 280, z0: 1.05, z1: 1.1, fx: 900, fy: 700, render: (f) => {
    const F = f + 198;
    const away = F > 233;
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.4} cx={1100} cy={820}>
          <Yard f={F} sun={0.47} />
          <Figure x={650} y={GROUND} s={1.1} facing={1} coat={COATS[0]} hair="bun" hairColor="#3b2a22" mood="happy" blink={blinkAt(F, 0)} bob={Math.abs(Math.sin(F * 0.25)) * 8} look={[8, 0]} />
          <You x={850} y={GROUND} s={1.15} facing={away ? -1 : 1} blink={blinkAt(F, 1)} mood={away ? "sad" : "neutral"} look={away ? [-6, 8] : [14, 0]} />
          <BenchBack x={1500} w={460} />
          <Kid x={1730} y={SEAT_Y} s={1.2} facing={-1} blink={blinkAt(F, 3)} mood="sad" look={away ? [-12, -4] : [0, 12]} />
          <BenchFront x={1500} w={460} />
        </Scaled>
      </g>
    );
  } },
  // 4 · tomorrow, the same. And the day after: the sun races across the sky twice, leaves start to fall; the kid is still alone
  { from: 280, to: 372, z0: 1.0, z1: 1.04, fx: 1280, fy: 760, render: (f) => {
    const F = f + 280;
    const day = F < 337 ? ramp(F, 280, 337) : ramp(F, 337, 372);
    const flash = Math.max(1 - ramp(F, 282, 292), F >= 337 ? 1 - ramp(F, 337, 347) : 0);
    return (
      <g transform={hand(F, 4)}>
        <Yard f={F} sun={day} leaves={ramp(F, 300, 372)} />
        <Group f={F} x={300} n={3} seed={F < 337 ? 1 : 2} />
        <BenchBack x={1500} w={460} />
        <Kid x={1730} y={SEAT_Y} s={1.2} facing={-1} blink={blinkAt(F, 3)} mood="sad" look={[0, 12]} armR={70} elbowR={-70} holdR={Sandwich} />
        <BenchFront x={1500} w={460} />
        <rect width={VW} height={VH} fill="#ffffff" opacity={flash * 0.35} />
      </g>
    );
  } },
  // 5 · until one day, you sit down beside them: you walk across the yard and sit
  { from: 372, to: 460, z0: 1.02, z1: 1.1, fx: 1600, fy: 820, render: (f) => {
    const F = f + 372;
    const w = eio(ramp(F, 385, 425));
    const sit = eout(ramp(F, 425, 440));
    const x = lerp(500, 1580, w);
    return (
      <g transform={hand(F)}>
        <Yard f={F} sun={0.4} leaves={1} />
        <BenchBack x={1450} w={460} />
        <Kid x={1780} y={SEAT_Y} s={1.2} facing={-1} blink={blinkAt(F, 3)} mood={F < 440 ? "sad" : "surprised"} look={F < 420 ? [0, 12] : [-12, -2]} />
        <You x={x} y={lerp(GROUND, SEAT_Y, sit)} s={1.2} facing={1} walk={w > 0 && w < 1 ? F * 0.35 : 0} blink={blinkAt(F, 1)} mood="neutral" look={[12, 0]} />
        <BenchFront x={1450} w={460} />
      </g>
    );
  } },
  // 6 · you just say: hello. Close-up: you wave, a speech bubble with a waving hand; their face lights up
  { from: 460, to: 521, z0: 1.04, z1: 1.1, fx: 1280, fy: 640, render: (f) => {
    const F = f + 460;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.5} cx={1680} cy={880}>
          <Yard f={F} sun={0.4} leaves={1} />
          <BenchBack x={1450} w={460} />
          <You x={1580} y={SEAT_Y} s={1.2} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[12, 0]} armR={keys(F, [[470, 10], [488, 150]])} elbowR={F > 488 ? 20 * Math.sin(F * 0.5) : 0} />
          <Kid x={1780} y={SEAT_Y} s={1.2} facing={-1} blink={blinkAt(F, 3)} mood={F < 503 ? "surprised" : "happy"} look={[-12, -2]} />
          <BenchFront x={1450} w={460} />
          <WaveBubble x={1400} y={600} k={pop(F, 492, 12)} f={F} />
        </Scaled>
        <Glint x={860} y={390} t={ramp(F, 500, 518)} r={70} />
      </g>
    );
  } },
  // 7 · and that hello changes their whole year: golden light, more friends gather round the bench, laughing
  { from: 521, to: 626, z0: 1.0, z1: 1.06, fx: 1500, fy: 760, render: (f) => {
    const F = f + 521;
    const join = eout(ramp(F, 555, 590));
    return (
      <g transform={hand(F)}>
        <Yard f={F} sun={0.55} warm={ramp(F, 525, 600)} leaves={0.4} />
        <BenchBack x={1250} w={560} />
        <You x={1420} y={SEAT_Y} s={1.2} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[12, 0]} bob={Math.abs(Math.sin(F * 0.25)) * 6} />
        <Kid x={1640} y={SEAT_Y} s={1.2} facing={-1} blink={blinkAt(F, 3)} mood="happy" look={[-12, 0]} bob={Math.abs(Math.sin(F * 0.25 + 1)) * 6} />
        <BenchFront x={1250} w={560} />
        <Figure x={lerp(400, 1080, join)} y={GROUND} s={1.15} facing={1} coat={COATS[0]} hair="bun" hairColor="#3b2a22" mood="happy" blink={blinkAt(F, 0)} walk={join < 1 ? F * 0.35 : 0} look={[10, 0]} />
        <Figure x={lerp(2500, 1980, join)} y={GROUND} s={1.15} facing={-1} coat={COATS[2]} hair="tuft" hairColor="#3b2a22" mood="happy" blink={blinkAt(F, 2)} walk={join < 1 ? F * 0.35 : 0} look={[-10, 0]} />
        {F > 592 && <Heart x={1530} y={GROUND - 560} s={1.8 * pop(F, 592, 10)} />}
        <Glint x={1530} y={GROUND - 560} t={ramp(F, 594, 612)} r={70} />
      </g>
    );
  } },
  // 8 · close-up: you wave at the viewer. So… who needs your hello tomorrow?
  { from: 626, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 626;
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.6} cx={1280} cy={760}><Yard f={F} sun={0.6} warm={1} leaves={0.3} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.15} />
        <You x={1280} y={1660} s={2.6} facing={1} blink={blinkAt(F, 1)} mood={F < 660 ? "neutral" : "happy"} look={[0, 0]}
          armR={keys(F, [[660, 10], [680, 150]])} elbowR={F > 680 ? 22 * Math.sin(F * 0.45) : 0} />
      </g>
    );
  } },
];

export const UnHolaFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#252c42" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/un-hola/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.4} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="doorCone" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff1cf" stopOpacity="0.45" /><stop offset="1" stopColor="#fff1cf" stopOpacity="0.03" /></linearGradient>
          <radialGradient id="sunGlow"><stop offset="0" stopColor="#fff1c4" stopOpacity="0.6" /><stop offset="1" stopColor="#fff1c4" stopOpacity="0" /></radialGradient>
          <radialGradient id="warmPool"><stop offset="0" stopColor={WARM} stopOpacity="0.35" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
          <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#05070d" stopOpacity="0" /><stop offset="1" stopColor="#05070d" stopOpacity="0.55" /></radialGradient>
        </defs>
      </svg>
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};
