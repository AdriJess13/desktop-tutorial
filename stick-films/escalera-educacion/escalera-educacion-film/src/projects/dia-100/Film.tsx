import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "./kit";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Día 100" (16:9, Spanish): day 1 vs day 100 learning the guitar, acted out. Same cast: you (teal + tuft).
// Tally marks on your wall count the days. Day 1: you pick up a guitar; crooked grey notes; your fingertips sting. Day 10: still
// crooked; you lean the guitar against the wall and slump. Day 30: one slow song, coloured notes in a gentle line. Day 100: friends
// round you in warm light, notes everywhere, someone asks for another. Nobody sees the ugly days: a spotlight on the wall of grey
// tallies. Without them there's no day 100: a path of day-stones lights up under your feet to a bright stage. You end holding the
// guitar out to the viewer, a single gold tally behind you — your day one. Story only; no in-scene text.
// Narration: ElevenLabs eleven_v4, voice Brian, +15 frames.
// Key frames: "Día uno" f20–29 · "guitarra" f68 · "fatal" f148 · "dedos" f191 · "Día diez" f224–231 · "mal" f289 · "dejarlo" f317 ·
// "Día treinta" f353–361 · "canción" f399 · "Lenta" f433 · "entera" f474 · "Día cien" f502–514 · "piden otra" f565–574 ·
// "Nadie ve" f601–610 · "feos" f629 · "Pero sin ellos" f653–668 · "día cien" f711–716 · "Entonces" f747 · "día uno" f829–836.
export const FILM_FRAMES = VOICE_END + 100;

const SFX: Sfx[] = [
  [20, "sfx_chalk", 0.35], [68, "sfx_hand", 0.3], [130, "sfx_reveal_hit", 0.12], [173, "sfx_hand", 0.3], [224, "sfx_chalk", 0.35],
  [317, "sfx_phone_down", 0.3], [353, "sfx_chalk", 0.35], [474, "sfx_heart_chime", 0.3], [502, "sfx_chalk", 0.35], [565, "sfx_giggle", 0.3],
  [574, "sfx_hand", 0.35], [601, "sfx_whoosh", 0.12], [711, "sfx_heart_chime", 0.35], [829, "sfx_heart_chime", 0.25],
];

const TEAL = "#1fae9c", WARM = "#ffcf7a", PAPER = "#f6f1e6", GOLD = "#ffcf5a";
const GROUND = 1230;
const NOTES = ["#ffd166", "#f4a6c0", "#7fd6c8", "#a6c8ff", "#c7a6ff"];
const COATS = ["#6f8fb5", "#9a6b8a", "#5d8c74", "#ee8a2a"];

const hand = (F: number, a = 7) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3}) rotate(${Math.sin(F * 0.031) * 0.25} ${VW / 2} ${VH / 2})`;
const Scaled: React.FC<{ k: number; cx: number; cy: number; children: React.ReactNode }> = ({ k, cx, cy, children }) => (
  <g transform={`translate(${VW / 2} ${VH / 2}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>
);
const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;

// ---------- props ----------
export const Guitar: React.FC<{ s?: number; r?: number }> = ({ s = 1, r = -35 }) => (
  <g transform={`rotate(${r}) scale(${s})`}>
    <rect x={-10} y={-260} width={20} height={200} rx={4} fill="#5a3b26" stroke={INK} strokeWidth={5} />
    <rect x={-16} y={-300} width={32} height={46} rx={6} fill="#3e2a1c" stroke={INK} strokeWidth={5} />
    <path d="M 0,-70 C -60,-70 -66,-20 -40,0 C -80,20 -76,90 0,90 C 76,90 80,20 40,0 C 66,-20 60,-70 0,-70 Z" fill="#d9954a" stroke={INK} strokeWidth={6} />
    <circle cx={0} cy={0} r={18} fill="#3e2a1c" stroke={INK} strokeWidth={4} />
    <rect x={-22} y={44} width={44} height={10} rx={3} fill="#3e2a1c" />
  </g>
);
// a music note; `ugly` 0..1 makes it grey and crooked
export const Note: React.FC<{ x: number; y: number; c: number; ugly?: number; s?: number; r?: number }> = ({ x, y, c, ugly = 0, s = 1, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r + ugly * 25 * Math.sin(c * 2.3)}) scale(${s})`}>
    <ellipse cx={0} cy={20} rx={20} ry={14} fill={mix(NOTES[c % NOTES.length], "#7a7680", ugly)} stroke={INK} strokeWidth={5} transform="rotate(-20 0 20)" />
    <path d={ugly > 0.5 ? "M 18,14 L 18,-20 L 8,-34 L 22,-50" : "M 18,14 L 18,-50 Q 36,-40 40,-22"} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
// tally marks in groups of five; `lit` colours the last mark gold; `grey` dims all
const Tallies: React.FC<{ x: number; y: number; n: number; cols?: number; s?: number; grey?: number; gold?: number }> = ({ x, y, n, cols = 10, s = 1, grey = 0, gold = -1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({ length: Math.ceil(n / 5) }, (_, g) => {
      const gx = (g % cols) * 70, gy = Math.floor(g / cols) * 80, m = Math.min(5, n - g * 5);
      return (
        <g key={g} transform={`translate(${gx} ${gy})`}>
          {Array.from({ length: Math.min(4, m) }, (_, k) => {
            const idx = g * 5 + k;
            return <line key={k} x1={k * 12} y1={0} x2={k * 12 + 2} y2={50} stroke={idx === gold ? GOLD : mix(PAPER, "#6a6672", grey)} strokeWidth={idx === gold ? 9 : 6} strokeLinecap="round" />;
          })}
          {m === 5 && <line x1={-8} y1={40} x2={46} y2={8} stroke={mix(PAPER, "#6a6672", grey)} strokeWidth={6} strokeLinecap="round" />}
        </g>
      );
    })}
  </g>
);
// your room: tallies on the wall (n), window (night), bed
const Room: React.FC<{ f: number; n: number; night?: number; warm?: number; gold?: number }> = ({ f, n, night = 0.3, warm = 0, gold = -1 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix(mix("#3a3048", "#1d1a28", night), "#4a3a32", warm)} />
    {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke={mix("#342b40", "#1a1724", night)} strokeWidth={10} />)}
    <rect x={160} y={240} width={460} height={360} fill={mix("#9ec3ea", "#141830", night)} stroke={INK} strokeWidth={12} />
    <path d="M 390,240 L 390,600 M 160,420 L 620,420" stroke={INK} strokeWidth={9} />
    <Tallies x={1250} y={180} n={n} gold={gold} s={1.6} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1b1621" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <rect x={1900} y={GROUND - 200} width={600} height={200} rx={12} fill="#6c5a7a" stroke={INK} strokeWidth={8} />
    <rect x={1920} y={GROUND - 250} width={180} height={70} rx={20} fill={PAPER} stroke={INK} strokeWidth={6} />
    <circle cx={1000} cy={600} r={900} fill="url(#warmPool)" opacity={0.5 + warm * 0.5} style={{ mixBlendMode: "screen" }} />
    {Array.from({ length: 14 }, (_, k) => <circle key={k} cx={200 + ((rnd("m" + k) * 2100 + f * 0.6) % 2100)} cy={260 + ((rnd("n" + k) * 800 - f * 0.4 + 8000) % 800)} r={3} fill="#fff3d6" opacity={0.3} />)}
  </g>
);
// notes rising from (x, y): ugly → crooked grey and stuttering; nice → coloured, flowing in a gentle line
const NoteStream: React.FC<{ f: number; x: number; y: number; ugly: number; n?: number; speed?: number; spread?: number }> = ({ f, x, y, ugly, n = 6, speed = 1, spread = 500 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const t = ((f * 0.012 * speed + i / n) % 1);
      const jit = ugly * Math.sin(f * 0.9 + i * 3) * 30;
      return <Note key={i} x={x + t * spread + jit} y={y - t * 360 + Math.sin(t * 6 + i) * (40 - ugly * 20) + jit * 0.5} c={i} ugly={ugly} s={1.1} r={Math.sin(t * 5) * 10} />;
    }).map((el, i) => <g key={i} opacity={Math.sin((((f * 0.012 * speed + i / n) % 1)) * Math.PI)}>{el}</g>)}
  </g>
);
const strum = (F: number, on: boolean) => (on ? 30 + Math.abs(Math.sin(F * 0.5)) * 25 : 30);
const GUITAR = <g transform="translate(-30 -10)"><Guitar s={0.9} r={-60} /></g>;

const SHOTS: ShotDef[] = [
  // 1 · day one: a single tally on the wall; you pick up the guitar for the first time
  { from: 0, to: 125, z0: 1.02, z1: 1.08, fx: 1300, fy: 720, render: (f) => (
    <g transform={hand(f)}>
      <Room f={f} n={f > 20 ? 1 : 0} />
      <You x={1150} y={GROUND} s={1.4} facing={1} blink={blinkAt(f, 1)} mood={f < 60 ? "neutral" : "worried"} look={f < 40 ? [14, -10] : [6, 12]}
        armR={f > 55 ? strum(f, f > 70) : 15} elbowR={-60} armL={f > 55 ? 70 : -10} elbowL={-30} holdR={f > 55 ? GUITAR : undefined} />
      {f > 70 && <NoteStream f={f} x={1260} y={GROUND - 500} ugly={1} n={4} />}
    </g>
  ) },
  // 2 · it sounds awful; your fingertips hurt: close-up, crooked notes, you wince, red stings on your fretting hand
  { from: 125, to: 222, z0: 1.04, z1: 1.1, fx: 1280, fy: 700, render: (f) => {
    const F = f + 125;
    return (
      <g transform={hand(F, 6)}>
        <Scaled k={1.6} cx={1200} cy={760}><Room f={F} n={1} /></Scaled>
        <You x={1100} y={1700} s={2.6} facing={1} blink={blinkAt(F, 1)} mood={F > 170 ? "sad" : "worried"} sweat={F > 140 ? 0.7 : 0} look={[6, 14]}
          armR={strum(F, F < 175)} elbowR={-60} armL={70} elbowL={-30} holdR={GUITAR} />
        <NoteStream f={F} x={1350} y={900} ugly={1} n={5} spread={700} />
        {F > 173 && [0, 1, 2].map((k) => { const t = ((F - 173) * 0.05 + k / 3) % 1; return <path key={k} transform={`translate(${1500 + k * 40} ${720 - t * 60}) scale(${1 - t})`} d="M 0,-20 L 6,-6 L 20,0 L 6,6 L 0,20 L -6,6 L -20,0 L -6,-6 Z" fill="#e5674a" stroke={INK} strokeWidth={3} />; })}
      </g>
    );
  } },
  // 3 · day ten: ten tallies; still crooked; you want to quit — you lean the guitar on the wall and slump
  { from: 222, to: 350, z0: 1.0, z1: 1.06, fx: 1300, fy: 720, render: (f) => {
    const F = f + 222;
    const quit = F > 307;
    const lean = eout(ramp(F, 307, 322));
    return (
      <g transform={hand(F)}>
        <Room f={F} n={F > 224 ? 10 : 1} night={0.8} />
        {quit && <g transform={`translate(${lerp(1260, 1750, lean)} ${lerp(GROUND - 420, GROUND - 110, lean)})`}><Guitar s={1.2} r={lerp(-60, -12, lean)} /></g>}
        <You x={1150} y={GROUND} s={1.4} facing={1} blink={blinkAt(F, 1)} mood={quit ? "sad" : "worried"} look={quit ? [-4, 14] : [6, 12]} headTilt={quit ? -10 : 0}
          armR={quit ? 10 : strum(F, true)} elbowR={quit ? 0 : -60} armL={quit ? -10 : 70} elbowL={quit ? 0 : -30} holdR={quit ? undefined : GUITAR} />
        {!quit && <NoteStream f={F} x={1260} y={GROUND - 500} ugly={0.8} n={4} />}
      </g>
    );
  } },
  // 4 · day thirty: one song. Slow… but whole: coloured notes drift in a gentle line; a soft glow when it's finished
  { from: 350, to: 500, z0: 1.02, z1: 1.08, fx: 1300, fy: 700, render: (f) => {
    const F = f + 350;
    return (
      <g transform={hand(F, 5)}>
        <Room f={F} n={F > 353 ? 30 : 10} night={0.5} warm={ramp(F, 380, 480) * 0.5} />
        <You x={1150} y={GROUND} s={1.4} facing={1} blink={blinkAt(F, 1)} mood={F > 470 ? "happy" : "neutral"} look={[6, 12]}
          armR={30 + Math.abs(Math.sin(F * 0.15)) * 20} elbowR={-60} armL={70} elbowL={-30} holdR={GUITAR} />
        <NoteStream f={F} x={1260} y={GROUND - 500} ugly={0} n={6} speed={0.6} />
        <Glint x={1500} y={480} t={ramp(F, 474, 494)} r={70} />
      </g>
    );
  } },
  // 5 · day one hundred: friends gathered round in warm light, notes everywhere; one claps, one asks for another
  { from: 500, to: 598, z0: 1.0, z1: 1.06, fx: 1280, fy: 720, render: (f) => {
    const F = f + 500;
    return (
      <g transform={hand(F)}>
        <Room f={F} n={F > 502 ? 100 : 30} night={0.6} warm={1} />
        <You x={1150} y={GROUND} s={1.4} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[6, 6]} bob={Math.abs(Math.sin(F * 0.25)) * 6}
          armR={30 + Math.abs(Math.sin(F * 0.45)) * 30} elbowR={-60} armL={70} elbowL={-30} holdR={GUITAR} />
        <NoteStream f={F} x={1000} y={GROUND - 520} ugly={0} n={10} speed={1.4} spread={900} />
        {COATS.map((c, i) => {
          const x = [500, 750, 1600, 1850][i];
          const ask = i === 2 && F > 560;
          return <Figure key={i} x={x} y={GROUND} s={1.2} facing={i < 2 ? 1 : -1} coat={c} hair={i % 2 ? "bun" : "tuft"} hairColor="#3b2a22" mood="happy" blink={blinkAt(F, i)}
            look={[i < 2 ? 10 : -10, 0]} bob={Math.abs(Math.sin(F * 0.25 + i)) * 8} armR={ask ? 160 : i === 1 && F > 570 ? 70 + Math.sin(F * 0.8) * 20 : 15} elbowR={ask ? 10 : -40} />;
        })}
      </g>
    );
  } },
  // 6 · nobody sees the ugly days: a spotlight sweeps the wall of grey tallies, faint ghosts of you practising alone
  { from: 598, to: 650, z0: 1.05, z1: 1.12, fx: 1700, fy: 500, render: (f) => {
    const F = f + 598;
    const sx = lerp(1350, 2250, ramp(F, 600, 645));
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#12101a" />
        <Tallies x={1250} y={180} n={100} grey={0.7} s={1.6} />
        <circle cx={sx} cy={330} r={300} fill="url(#spot)" style={{ mixBlendMode: "screen" }} />
        {[0, 1, 2].map((k) => <g key={k} opacity={0.18}><You x={700 + k * 300} y={GROUND} s={1.2} facing={1} blink={1} mood="worried" look={[6, 12]} armR={40} elbowR={-60} armL={70} elbowL={-30} holdR={GUITAR} /></g>)}
      </g>
    );
  } },
  // 7 · but without them there's no day one hundred: a path of day-stones lights up under your feet up to a bright stage
  { from: 650, to: 747, z0: 1.0, z1: 1.06, fx: 1280, fy: 760, render: (f) => {
    const F = f + 650;
    const w = eio(ramp(F, 655, 712));
    const N = 9;
    const stone = (i: number) => ({ x: 300 + i * 200, y: GROUND - i * 40 });
    const pos = w * (N - 1);
    const p0 = stone(Math.floor(pos)), p1 = stone(Math.min(N - 1, Math.floor(pos) + 1)), fr = pos - Math.floor(pos);
    return (
      <g transform={hand(F)}>
        <rect width={VW} height={VH} fill={mix("#1e2236", "#3a2f40", ramp(F, 700, 730))} />
        <circle cx={2150} cy={GROUND - 500} r={700} fill="url(#warmPool)" opacity={0.4 + ramp(F, 705, 725) * 0.6} style={{ mixBlendMode: "screen" }} />
        <rect y={GROUND + 40} width={VW} height={VH} fill="#12101a" />
        {Array.from({ length: N }, (_, i) => { const s = stone(i); const lit = pos >= i - 0.3; return <ellipse key={i} cx={s.x} cy={s.y + 20} rx={80} ry={24} fill={lit ? mix("#6a6672", GOLD, 0.8) : "#4a4652"} stroke={INK} strokeWidth={6} />; })}
        <rect x={2000} y={GROUND - 340} width={400} height={60} rx={10} fill={mix("#6b5442", GOLD, ramp(F, 705, 725))} stroke={INK} strokeWidth={8} />
        <You x={lerp(p0.x, p1.x, fr)} y={lerp(p0.y, p1.y, fr) + 20} s={1.2} facing={1} walk={w > 0 && w < 1 ? F * 0.35 : 0} blink={blinkAt(F, 1)} mood="happy" look={[12, -4]}
          armR={30} elbowR={-60} armL={70} elbowL={-30} holdR={GUITAR} />
        <Glint x={2200} y={GROUND - 420} t={ramp(F, 711, 730)} r={80} />
      </g>
    );
  } },
  // 8 · close-up: you hold the guitar out to the viewer; behind you, one gold tally. What will you start today, on your day one?
  { from: 747, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 747;
    const up = eout(ramp(F, 775, 792));
    return (
      <g transform={hand(F, 5)}>
        <rect width={VW} height={VH} fill="#2a2433" />
        <circle cx={1280} cy={600} r={1000} fill="url(#warmPool)" opacity={0.8} style={{ mixBlendMode: "screen" }} />
        <g transform="translate(560 260) scale(2.6)"><Tallies x={0} y={0} n={1} gold={F > 826 ? 0 : -1} /></g>
        {F > 826 && <Glint x={565} y={325} t={ramp(F, 828, 846)} r={70} />}
        <You x={1250} y={1660} s={2.6} facing={1} blink={blinkAt(F, 1)} mood={F < 775 ? "neutral" : "happy"} look={[0, 0]}
          armR={lerp(30, 80, up)} elbowR={lerp(-60, -20, up)} holdR={<g transform={`translate(${up * 20} ${-10 - up * 40})`}><Guitar s={0.9} r={lerp(-60, -20, up)} /></g>} />
      </g>
    );
  } },
];

export const Dia100Film: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#2a2433" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/dia-100/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="warmPool"><stop offset="0" stopColor={WARM} stopOpacity="0.35" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
          <radialGradient id="spot"><stop offset="0" stopColor="#fff1cf" stopOpacity="0.45" /><stop offset="1" stopColor="#fff1cf" stopOpacity="0" /></radialGradient>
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
