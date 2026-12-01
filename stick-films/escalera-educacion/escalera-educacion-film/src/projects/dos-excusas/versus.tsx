import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, Mood, pop, ramp, rnd, Sfx, Soundtrack, VH, VW, blinkAt } from "./kit";

// "Dos caminos" engine: a split-screen comparison film. Left = the one who puts it off (orange), right = the one who does it (teal).
// Each stage shows both halves acting out a named "act"; a staircase under each side counts real progress. An intro shows the two side
// by side, identical; an outro shows the result — the worker on top of the stairs reaching a hand down — and the question to the viewer.
// Used by the "dos-*" projects; each film is just a config of stages keyed to narration frames.

export const LAZY = "#ee8a2a", WORKER = "#1fae9c";
const WARM = "#ffcf7a", PAPER = "#f6f1e6", SCREEN = "#bfe3ff", GOLD = "#ffcf5a", RED = "#e5674a", GREEN = "#5fc27a";
const GROUND = 1230, PW = 1280, FX = 480, FS = 1.35;

export type Act =
  | "stand" | "phone" | "sleep" | "sleepCalm" | "study" | "game" | "run" | "gym" | "pushup" | "spend" | "save" | "junk" | "piggy"
  | "borrow" | "rich" | "words" | "tv" | "tvLearn" | "travel" | "rush" | "calm" | "snooze" | "rise" | "wait" | "stairsUp"
  | "win" | "sad" | "examBad" | "examGood" | "panic" | "think";
export type Stage = {
  from: number; to: number; L: Act; R: Act;
  Lmood?: Mood; Rmood?: Mood;
  night?: [number, number]; // 0 day … 1 night, per side
  stairs?: [number, number]; // steps under each side
  focus?: 0 | 1 | 2; // dim the other side: 1 = focus left, 2 = focus right
  flash?: boolean; // white flash at stage start (time jump)
};
export type VersusConfig = {
  slug: string; voiceEnd: number; words: [number, number, string][]; chunks: [number, number][]; sfx: Sfx[];
  introTo: number; stages: Stage[]; outroFrom: number; finalStairs: number;
};

const hand = (F: number, a = 6) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3})`;
type P = Omit<FigureProps, "coat" | "hair">;
const Person: React.FC<P & { side: 0 | 1 }> = ({ side, ...p }) =>
  <Figure {...p} coat={side === 0 ? LAZY : WORKER} hair="tuft" hairColor={side === 0 ? "#3b2a22" : undefined} />;

// ---------- props ----------
export const PhoneS = <g transform="translate(0 -40) scale(0.45)"><rect x={-60} y={-110} width={120} height={220} rx={18} fill="#1c1d26" stroke={INK} strokeWidth={7} /><rect x={-48} y={-94} width={96} height={188} rx={8} fill={SCREEN} /></g>;
const Pad = <g transform="translate(0 -10) scale(0.8)"><path d="M -60,-20 C -80,-20 -90,30 -70,40 C -55,48 -40,20 -20,20 L 20,20 C 40,20 55,48 70,40 C 90,30 80,-20 60,-20 Z" fill="#2a2f3c" stroke={INK} strokeWidth={6} /><circle cx={-35} cy={0} r={8} fill="#7fd6c8" /><circle cx={38} cy={-4} r={7} fill={RED} /></g>;
const Dumb = <g transform="translate(0 -10) rotate(90) scale(0.7)"><rect x={-50} y={-8} width={100} height={16} rx={6} fill="#5a5f6e" stroke={INK} strokeWidth={4} />{[-1, 1].map((d) => <rect key={d} x={d * 50 - 14} y={-34} width={28} height={68} rx={8} fill={RED} stroke={INK} strokeWidth={5} />)}</g>;
const CupH = <g transform="translate(0 -30) scale(0.6)"><path d="M -40,-70 L 40,-70 L 32,0 L -32,0 Z" fill="#e8b04a" stroke={INK} strokeWidth={6} /><path d="M 38,-56 q 28,0 24,22 q -4,16 -28,12" fill="none" stroke={INK} strokeWidth={6} /></g>;
const Glass = <g transform="translate(0 -30) scale(0.6)"><path d="M -30,-80 L 30,-80 L 24,0 L -24,0 Z" fill="#bfe3ff" stroke={INK} strokeWidth={6} /><rect x={-26} y={-50} width={52} height={8} fill="#8fc6ff" /></g>;
export const Coin: React.FC<{ x: number; y: number; s?: number; spin?: number }> = ({ x, y, s = 1, spin = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * Math.max(0.2, Math.abs(Math.cos(spin)))} ${s})`}><circle r={26} fill={GOLD} stroke={INK} strokeWidth={5} /><circle r={15} fill="none" stroke="#d9a83a" strokeWidth={4} /></g>
);
export const Piggy: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={-80} rx={140} ry={100} fill="#f4a6c0" stroke={INK} strokeWidth={7} />
    <ellipse cx={128} cy={-90} rx={34} ry={30} fill="#f8c4d6" stroke={INK} strokeWidth={6} /><circle cx={120} cy={-94} r={5} fill={INK} /><circle cx={138} cy={-86} r={5} fill={INK} />
    <circle cx={80} cy={-120} r={8} fill={INK} /><path d="M 60,-170 L 80,-210 L 100,-165 Z" fill="#f4a6c0" stroke={INK} strokeWidth={6} />
    <rect x={-40} y={-184} width={70} height={14} rx={6} fill={INK} />
    {[-90, -40, 40, 90].map((lx, i) => <rect key={i} x={lx - 16} y={-10} width={32} height={30} rx={8} fill="#f4a6c0" stroke={INK} strokeWidth={6} />)}
  </g>
);
const Bed: React.FC<{ x: number }> = ({ x }) => (
  <g><rect x={x - 330} y={GROUND - 200} width={660} height={200} rx={14} fill="#5a4a6a" stroke={INK} strokeWidth={8} /><rect x={x - 310} y={GROUND - 250} width={170} height={70} rx={22} fill={PAPER} stroke={INK} strokeWidth={6} /></g>
);
const Desk: React.FC<{ x: number; lamp?: number }> = ({ x, lamp = 0 }) => (
  <g>
    <rect x={x - 260} y={GROUND - 340} width={520} height={26} rx={6} fill="#6b5442" stroke={INK} strokeWidth={7} />
    <path d={`M ${x - 230},${GROUND - 314} L ${x - 230},${GROUND} M ${x + 230},${GROUND - 314} L ${x + 230},${GROUND}`} stroke={INK} strokeWidth={10} />
    {lamp > 0 && <circle cx={x} cy={GROUND - 380} r={360} fill="url(#vWarm)" opacity={lamp} style={{ mixBlendMode: "screen" }} />}
  </g>
);
const Book: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#ffd166" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M 0,-24 L -60,-34 L -60,30 L 0,40 L 60,30 L 60,-34 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M 0,-24 L 0,40" stroke={INK} strokeWidth={5} /></g>
);
const Sheet: React.FC<{ x: number; y: number; good: boolean; k: number }> = ({ x, y, good, k }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <rect x={-80} y={-105} width={160} height={210} rx={6} fill={PAPER} stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-55} y={-80 + i * 30} width={100 - (i % 2) * 30} height={9} rx={4} fill="#9aa3b8" />)}
    {good ? <path d="M -30,50 L -6,74 L 40,24" fill="none" stroke={GREEN} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      : <path d="M -26,30 L 30,80 M 30,30 L -26,80" stroke={RED} strokeWidth={14} strokeLinecap="round" />}
  </g>
);
const Bubble: React.FC<{ x: number; y: number; c: string; s?: number }> = ({ x, y, c, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-40} y={-28} width={80} height={56} rx={16} fill={c} stroke={INK} strokeWidth={5} /><path d="M -20,26 L -30,46 L -6,26 Z" fill={INK} /></g>
);
const Clock: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={60} fill={PAPER} stroke={INK} strokeWidth={7} />
    <line x1={0} y1={0} x2={0} y2={-28} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${t * 30})`} />
    <line x1={0} y1={0} x2={0} y2={-42} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${t * 360})`} /><circle r={6} fill={INK} />
  </g>
);
const Alarm: React.FC<{ x: number; y: number; ring: boolean; F: number }> = ({ x, y, ring, F }) => (
  <g transform={`translate(${x + (ring ? Math.sin(F * 2.5) * 6 : 0)} ${y})`}>
    <circle cx={-34} cy={-56} r={16} fill={GOLD} stroke={INK} strokeWidth={5} /><circle cx={34} cy={-56} r={16} fill={GOLD} stroke={INK} strokeWidth={5} />
    <Clock x={0} y={0} t={6} s={0.8} />
    {ring && <path d="M -80,-30 q -20,30 0,60 M 80,-30 q 20,30 0,60" fill="none" stroke={GOLD} strokeWidth={6} />}
  </g>
);
const Bag: React.FC<{ x: number; y: number; c: string; s?: number }> = ({ x, y, c, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-50} y={-70} width={100} height={110} rx={8} fill={c} stroke={INK} strokeWidth={6} /><path d="M -24,-70 q 0,-40 24,-40 q 24,0 24,40" fill="none" stroke={INK} strokeWidth={6} /></g>
);
const Cal: React.FC<{ x: number; y: number; flip: number }> = ({ x, y, flip }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-90} y={-100} width={180} height={200} rx={8} fill={PAPER} stroke={INK} strokeWidth={6} />
    <rect x={-90} y={-100} width={180} height={44} rx={8} fill={RED} stroke={INK} strokeWidth={6} />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-70 + (i % 4) * 38} y={-40 + Math.floor(i / 4) * 40} width={24} height={24} rx={4} fill={i === 0 ? GOLD : "#d9d4c8"} />)}
    {flip > 0 && flip < 1 && <rect x={-90} y={-100} width={180} height={200 * (1 - flip)} rx={8} fill={PAPER} stroke={INK} strokeWidth={6} transform={`skewX(${flip * 20})`} />}
  </g>
);
const Bus: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-260} y={-300} width={520} height={260} rx={24} fill="#c8323a" stroke={INK} strokeWidth={8} />
    <rect x={-260} y={-170} width={520} height={14} fill="#8f1f26" />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={-230 + i * 120} y={-270} width={90} height={70} rx={8} fill={SCREEN} stroke={INK} strokeWidth={5} />)}
    {[-150, 150].map((wx, i) => <circle key={i} cx={wx} cy={-40} r={40} fill="#2a2a32" stroke={INK} strokeWidth={6} />)}
  </g>
);
const Stairs: React.FC<{ n: number; x?: number }> = ({ n, x = 860 }) => (
  <g>{Array.from({ length: Math.max(0, Math.round(n)) }, (_, i) => <rect key={i} x={x + i * 70} y={GROUND - (i + 1) * 60} width={PW - (x + i * 70) + 40} height={60} fill={mix("#6b5442", "#a07a54", i / 6)} stroke={INK} strokeWidth={5} />)}</g>
);
// a half-panel background: wall, window (night), floor
const Bg: React.FC<{ F: number; night: number; side: 0 | 1; warm?: number; grey?: number }> = ({ F, night, side, warm = 0, grey = 0 }) => (
  <g>
    <rect width={PW} height={VH} fill={mix(mix("#3a3048", "#1d1a28", night), "#2c2a30", grey)} />
    {Array.from({ length: 7 }, (_, k) => <line key={k} x1={k * 190 + 60} y1={0} x2={k * 190 + 60} y2={VH} stroke={mix("#342b40", "#1a1724", night)} strokeWidth={10} />)}
    <rect x={side === 0 ? 120 : 760} y={200} width={340} height={300} fill={mix("#9ec3ea", "#10142a", night)} stroke={INK} strokeWidth={10} />
    <path d={`M ${side === 0 ? 290 : 930},200 L ${side === 0 ? 290 : 930},500 M ${side === 0 ? 120 : 760},350 L ${side === 0 ? 460 : 1100},350`} stroke={INK} strokeWidth={8} />
    <rect y={GROUND} width={PW} height={VH - GROUND} fill="#1b1621" /><line x1={0} y1={GROUND} x2={PW} y2={GROUND} stroke={INK} strokeWidth={8} />
    {warm > 0 && <circle cx={640} cy={700} r={800} fill="url(#vWarm)" opacity={warm} style={{ mixBlendMode: "screen" }} />}
  </g>
);

// ---------- acts ----------
const ActView: React.FC<{ act: Act; F: number; side: 0 | 1; mood?: Mood; t: number }> = ({ act, F, side, mood, t }) => {
  const b = blinkAt(F, side * 3 + 1);
  const P = (p: Partial<P>) => <Person side={side} x={FX} y={GROUND} s={FS} facing={1} blink={b} look={[10, 0]} mood={mood ?? "neutral"} {...p} />;
  const strum = Math.sin(F * 0.5);
  switch (act) {
    case "stand": return P({ mood: mood ?? "neutral", look: [side ? -10 : 10, 0], facing: side ? -1 : 1 });
    case "think": return <g>{P({ mood: mood ?? "neutral", look: [8, -14], armR: 150, elbowR: 30 })}</g>;
    case "phone": return <g><circle cx={FX + 60} cy={GROUND - 420} r={260} fill="url(#vScreen)" style={{ mixBlendMode: "screen" }} />{P({ mood: mood ?? "neutral", look: [8, 16], armR: 60, elbowR: -80, holdR: PhoneS, headTilt: 6 })}</g>;
    case "game": return <g><rect x={760} y={GROUND - 640} width={380} height={240} rx={10} fill="#2b4c74" stroke={INK} strokeWidth={8} /><circle cx={950} cy={GROUND - 520} r={300} fill="url(#vScreen)" style={{ mixBlendMode: "screen" }} />
      <rect x={780} y={GROUND - 620} width={340} height={200} fill={(Math.floor(F / 12) % 2) ? "#3d5aa8" : "#5a3da8"} />{P({ mood: mood ?? "happy", look: [14, -8], armR: 60, elbowR: -60, holdR: Pad })}</g>;
    case "tv": return <g><rect x={760} y={GROUND - 640} width={420} height={260} rx={10} fill="#16161d" stroke={INK} strokeWidth={8} /><rect x={780} y={GROUND - 620} width={380} height={220} fill="#3d5aa8" />
      <circle cx={970} cy={GROUND - 510} r={300} fill="url(#vScreen)" style={{ mixBlendMode: "screen" }} />{P({ mood: mood ?? "neutral", look: [14, -6], headTilt: 6 })}</g>;
    case "tvLearn": return <g><rect x={760} y={GROUND - 640} width={420} height={260} rx={10} fill="#16161d" stroke={INK} strokeWidth={8} /><rect x={780} y={GROUND - 620} width={380} height={220} fill="#3d5aa8" />
      {[0, 1, 2].map((i) => { const tt = ((F * 0.015 + i / 3) % 1); return <Bubble key={i} x={lerp(900, FX + 60, tt)} y={GROUND - 560 - tt * 120} c={["#a6c8ff", "#ffd166", "#f4a6c0"][i]} s={0.9} />; })}
      {P({ mood: mood ?? "happy", look: [14, -6] })}</g>;
    case "sleep": case "sleepCalm": case "snooze": return (
      <g>
        <Bed x={680} />
        <g transform={`translate(700 ${GROUND - 250}) rotate(-90)`}><Person side={side} x={0} y={0} s={1.2} facing={1} blink={act === "snooze" && t < 0.3 ? b : 0.1} mood={act === "sleepCalm" ? "happy" : mood ?? "neutral"} look={[0, 0]}
          armR={act === "snooze" && t < 0.4 ? 120 : 10} /></g>
        <rect x={560} y={GROUND - 245} width={450} height={50} rx={20} fill="#7a6a8a" stroke={INK} strokeWidth={6} />
        {act === "snooze" && <Alarm x={1130} y={GROUND - 330} ring={t < 0.25} F={F} />}
        {[0, 1, 2].map((i) => { const tt = ((F * 0.02 + i / 3) % 1); return <circle key={i} cx={420 + tt * 120} cy={GROUND - 380 - tt * 160} r={8 + tt * 14} fill="none" stroke={PAPER} strokeWidth={4} opacity={1 - tt} />; })}
      </g>
    );
    case "study": return <g><Desk x={760} lamp={0.8} /><Book x={760} y={GROUND - 380} s={1.2} />{P({ mood: mood ?? "neutral", look: [14, 12], armR: 65 + strum * 6, elbowR: -50 })}</g>;
    case "panic": return <g><Desk x={760} lamp={0.4} />{[0, 1, 2, 3].map((i) => <Book key={i} x={760 + (i % 2) * 30} y={GROUND - 380 - i * 50} s={1.1} c={["#ffd166", "#a6c8ff", "#f4a6c0", "#c7a6ff"][i]} />)}
      {P({ mood: "worried", sweat: 1, look: [14, -10], armL: -150, elbowL: -40, armR: 150, elbowR: 40 })}<Clock x={1050} y={330} t={3 + F * 0.05} s={0.9} /></g>;
    case "run": return <g>{[0, 1, 2].map((i) => <line key={i} x1={FX - 120 - i * 40} y1={GROUND - 300 + i * 60} x2={FX - 240 - i * 40} y2={GROUND - 300 + i * 60} stroke={PAPER} strokeWidth={6} strokeLinecap="round" opacity={0.5} />)}
      {P({ mood: mood ?? "happy", walk: F * 0.6, look: [14, 0], sweat: 0.5, armR: Math.sin(F * 0.6) * 50, armL: -Math.sin(F * 0.6) * 50 })}</g>;
    case "rush": return <g><Clock x={1000} y={330} t={8 + F * 0.03} s={0.9} />{[0, 1].map((i) => <line key={i} x1={FX - 140} y1={GROUND - 260 + i * 80} x2={FX - 280} y2={GROUND - 260 + i * 80} stroke={PAPER} strokeWidth={6} opacity={0.5} />)}
      {P({ mood: "worried", walk: F * 0.7, sweat: 1, look: [14, 0], armR: Math.sin(F * 0.7) * 60, armL: -Math.sin(F * 0.7) * 60 })}</g>;
    case "calm": return <g><circle cx={1000} cy={300} r={70} fill="#fff1c4" /><circle cx={1000} cy={300} r={260} fill="url(#vWarm)" style={{ mixBlendMode: "screen" }} />
      {P({ mood: "happy", walk: F * 0.25, look: [14, -4], armR: 60, elbowR: -70, holdR: CupH })}</g>;
    case "rise": return <g><Alarm x={1060} y={GROUND - 260} ring={t < 0.15} F={F} /><rect x={980} y={GROUND - 200} width={160} height={200} fill="#6b5442" stroke={INK} strokeWidth={6} />
      {P({ mood: "happy", look: [0, -8], armL: t < 0.5 ? -170 : -10, elbowL: 0, armR: t < 0.5 ? 170 : 70, elbowR: t < 0.5 ? 0 : -70, holdR: t >= 0.5 ? Glass : undefined })}</g>;
    case "gym": return <g>{P({ mood: mood ?? "happy", sweat: 0.6, look: [8, -4], armR: 40 + Math.max(0, Math.sin(F * 0.3)) * 100, elbowR: -90 - Math.max(0, Math.sin(F * 0.3)) * 40, holdR: Dumb })}</g>;
    case "pushup": {
      const up = Math.abs(Math.sin(F * 0.25));
      return <g transform={`translate(${FX - 220} ${GROUND - 34}) rotate(${80 - up * 14})`}><Person side={side} x={0} y={0} s={1.2} facing={1} blink={b} mood={mood ?? "happy"} sweat={0.7} look={[6, 0]} armR={100 - up * 14} elbowR={0} armL={100 - up * 14} elbowL={0} /></g>;
    }
    case "stairsUp": {
      const k = ramp(t, 0, 1);
      return <g>{Array.from({ length: 5 }, (_, i) => <rect key={i} x={300 + i * 140} y={GROUND - (i + 1) * 70} width={PW} height={70} fill="#8a7a6a" stroke={INK} strokeWidth={5} />)}
        <Person side={side} x={lerp(240, 960, k)} y={GROUND - Math.max(0, Math.floor((lerp(240, 960, k) - 240) / 140)) * 70} s={FS} facing={1} blink={b} mood="happy" walk={F * 0.4} look={[14, -6]} /></g>;
    }
    case "spend": return <g>{[0, 1, 2].map((i) => <Bag key={i} x={760 + i * 130} y={GROUND - 10} c={["#f4a6c0", "#a6c8ff", "#ffd166"][i]} s={pop(F, 0, 1) * (0.9 + (i % 2) * 0.2)} />)}
      {[0, 1, 2].map((i) => { const tt = ((F * 0.02 + i / 3) % 1); return <Coin key={i} x={FX + 100 + tt * 500} y={GROUND - 500 - tt * 400} s={0.9} spin={F * 0.3 + i} />; })}
      {P({ mood: mood ?? "happy", look: [14, 0], armR: 80, elbowR: -20 })}</g>;
    case "save": { const tt = (F * 0.03) % 1; return <g><Desk x={800} /><Piggy x={820} y={GROUND - 340} s={0.7} /><Coin x={790} y={GROUND - 560 + tt * 110} s={0.8} spin={F * 0.3} />{P({ mood: mood ?? "happy", look: [14, 6], armR: 80, elbowR: -30 })}</g>; }
    case "junk": return <g>{[0, 1, 2, 3].map((i) => <Bag key={i} x={760 + (i % 2) * 140} y={GROUND - Math.floor(i / 2) * 110} c="#6a6672" s={0.9} />)}{P({ mood: mood ?? "sad", look: [14, 10] })}</g>;
    case "piggy": return <g><Piggy x={850} y={GROUND} s={1.4} /><Glint x={850} y={GROUND - 340} t={(F * 0.02) % 1} r={50} />{P({ mood: mood ?? "happy", look: [14, 0], armR: 70, elbowR: -10 })}</g>;
    case "borrow": return <g>{P({ mood: "sad", look: [14, -4], armR: 85, elbowR: -10 })}{[-1, 1].map((d) => <path key={d} transform={`translate(${FX + d * 95} ${GROUND - 240}) scale(${d} 1)`} d="M 0,0 L 50,0 L 50,80 Q 25,96 5,80 Z" fill={PAPER} stroke={INK} strokeWidth={5} />)}</g>;
    case "rich": return <g>{Array.from({ length: 4 }, (_, k) => <g key={k}>{Array.from({ length: 6 - k }, (_, i) => <Coin key={i} x={800 + k * 90} y={GROUND - 20 - i * 26} s={1} spin={0} />)}</g>)}
      <circle cx={900} cy={GROUND - 200} r={300} fill="url(#vWarm)" style={{ mixBlendMode: "screen" }} />{P({ mood: "happy", look: [14, 0], armR: 110, elbowR: -20 })}</g>;
    case "words": return <g><rect x={0} y={GROUND - 520} width={PW} height={360} fill="#2a3550" opacity={0.6} />{[0, 1, 2, 3].map((i) => <rect key={i} x={100 + i * 300} y={GROUND - 480} width={220} height={150} rx={10} fill="#9ec3ea" stroke={INK} strokeWidth={5} transform={`translate(${-(F * 3) % 300} 0)`} />)}
      {[0, 1, 2].map((i) => { const tt = ((F * 0.02 + i / 3) % 1); return <Bubble key={i} x={FX + 120 + tt * 200} y={GROUND - 560 - tt * 200} c={["#a6c8ff", "#ffd166", "#f4a6c0"][i]} s={0.8 + tt * 0.3} />; })}
      {P({ mood: "happy", look: [8, 16], armR: 60, elbowR: -80, holdR: PhoneS })}</g>;
    case "travel": return <g><Bus x={980} y={GROUND} />{P({ mood: "happy", look: [14, -4], armR: 70, elbowR: -70, holdR: CupH })}<Bubble x={FX + 120} y={GROUND - 640} c="#a6c8ff" s={1.2} /></g>;
    case "wait": return <g><Cal x={950} y={420} flip={(F * 0.04) % 1} />{P({ mood: "neutral", look: [14, -12], headTilt: 8, armR: 10 })}</g>;
    case "win": return <g><circle cx={FX} cy={GROUND - 400} r={500} fill="url(#vWarm)" style={{ mixBlendMode: "screen" }} />{P({ mood: "happy", look: [0, -6], armR: 160, armL: -160, bob: Math.abs(Math.sin(F * 0.25)) * 10 })}
      <Glint x={FX} y={GROUND - 640} t={(F * 0.03) % 1} r={60} /></g>;
    case "sad": return <g>{P({ mood: "sad", look: [0, 14], headTilt: 8 })}<g transform={`translate(${FX} ${GROUND - 720 + Math.sin(F * 0.05) * 8})`}><path d="M -120,30 a 60,60 0 0 1 70,-80 a 70,70 0 0 1 120,-6 a 60,60 0 0 1 60,86 z" fill="#5d6272" stroke={INK} strokeWidth={6} /></g></g>;
    case "examBad": return <g><Sheet x={900} y={GROUND - 520} good={false} k={pop(F, 0, 1) * 1.6} />{P({ mood: "sad", look: [14, -6], sweat: 1 })}</g>;
    case "examGood": return <g><Sheet x={900} y={GROUND - 520} good k={1.6} /><circle cx={900} cy={GROUND - 520} r={300} fill="url(#vWarm)" style={{ mixBlendMode: "screen" }} />{P({ mood: "happy", look: [14, -6], armL: -150 })}</g>;
  }
  return null;
};

const Half: React.FC<{ side: 0 | 1; children: React.ReactNode }> = ({ side, children }) => (
  <g transform={`translate(${side * PW} 0)`}>
    <clipPath id={`vh${side}`}><rect x={0} y={0} width={PW} height={VH} /></clipPath>
    <g clipPath={`url(#vh${side})`}>{children}</g>
  </g>
);

export const VersusFilm: React.FC<{ cfg: VersusConfig; total: number }> = ({ cfg, total }) => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, total - 18, total - 1));
  const stage = cfg.stages.find((s) => f >= s.from && f < s.to);
  let body: React.ReactNode;
  if (f < cfg.introTo) {
    // intro: the two side by side, identical; the split line draws itself down the middle at the end
    const split = ramp(f, cfg.introTo - 20, cfg.introTo);
    body = (
      <g transform={hand(f)}>
        <rect width={VW} height={VH} fill="#3a3048" />
        {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke="#342b40" strokeWidth={10} />)}
        <circle cx={1280} cy={700} r={1100} fill="url(#vWarm)" opacity={0.5} style={{ mixBlendMode: "screen" }} />
        <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1b1621" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
        <Person side={0} x={lerp(-200, 900, eio(ramp(f, 5, 45)))} y={GROUND} s={1.6} facing={1} walk={f < 45 ? f * 0.35 : 0} blink={blinkAt(f, 1)} mood="neutral" look={[10, 0]} />
        <Person side={1} x={lerp(2760, 1660, eio(ramp(f, 5, 45)))} y={GROUND} s={1.6} facing={-1} walk={f < 45 ? f * 0.35 : 0} blink={blinkAt(f, 4)} mood="neutral" look={[-10, 0]} />
        <rect x={1270} y={0} width={20} height={VH * split} fill={INK} />
      </g>
    );
  } else if (stage) {
    const t = ramp(f, stage.from, stage.to);
    const [nl, nr] = stage.night ?? [0.3, 0.3];
    const [sl, sr] = stage.stairs ?? [0, 0];
    const flash = stage.flash ? 1 - ramp(f, stage.from, stage.from + 10) : 0;
    body = (
      <g transform={hand(f, 4)}>
        {([0, 1] as const).map((side) => (
          <Half key={side} side={side}>
            <Bg F={f} night={side ? nr : nl} side={side} warm={side ? 0.25 + sr * 0.08 : 0.15} grey={side ? 0 : Math.min(0.6, sr * 0.1)} />
            <Stairs n={side ? sr : sl} />
            <ActView act={side ? stage.R : stage.L} F={f - stage.from} side={side} mood={side ? stage.Rmood : stage.Lmood} t={t} />
            {stage.focus && stage.focus !== side + 1 && <rect width={PW} height={VH} fill="#05070d" opacity={0.45} />}
          </Half>
        ))}
        <rect x={1270} y={0} width={20} height={VH} fill={INK} />
        <rect width={VW} height={VH} fill="#ffffff" opacity={flash * 0.35} />
      </g>
    );
  } else {
    // outro: one scene — the worker on top of the stairs reaching a hand down to the one at the bottom, who looks at you
    const F = f - cfg.outroFrom;
    const reach = eout(ramp(F, 20, 40));
    const n = cfg.finalStairs, top = GROUND - n * 70;
    body = (
      <g transform={hand(f, 5)}>
        <rect width={VW} height={VH} fill="#2a2433" />
        <circle cx={1700} cy={top - 300} r={900} fill="url(#vWarm)" opacity={0.9} style={{ mixBlendMode: "screen" }} />
        <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1b1621" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
        {Array.from({ length: n }, (_, i) => <rect key={i} x={1000 + i * 110} y={GROUND - (i + 1) * 70} width={VW} height={70} fill={mix("#6b5442", "#a07a54", i / n)} stroke={INK} strokeWidth={6} />)}
        <Person side={1} x={1000 + n * 110 - 60} y={top} s={1.5} facing={-1} blink={blinkAt(f, 4)} mood="happy" look={[-14, 10]} armR={lerp(10, 110, reach)} elbowR={-10} />
        <Person side={0} x={700} y={GROUND} s={1.5} facing={1} blink={blinkAt(f, 1)} mood={F < 50 ? "neutral" : "surprised"} look={F < 50 ? [14, -14] : [0, 0]} />
      </g>
    );
  }
  return (
    <AbsoluteFill style={{ backgroundColor: "#2a2433" }}>
      <Soundtrack total={total} voice={staticFile(`projects/${cfg.slug}/narration.wav`)} voiceEnd={cfg.voiceEnd}
        music="music_hope" musicLen={total} amb="amb_room_tone" ambVol={0.5} sfx={cfg.sfx} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="vWarm"><stop offset="0" stopColor={WARM} stopOpacity="0.35" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
          <radialGradient id="vScreen"><stop offset="0" stopColor={SCREEN} stopOpacity="0.35" /><stop offset="1" stopColor={SCREEN} stopOpacity="0" /></radialGradient>
          <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#05070d" stopOpacity="0" /><stop offset="1" stopColor="#05070d" stopOpacity="0.55" /></radialGradient>
        </defs>
      </svg>
      <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`} style={{ position: "absolute", inset: 0 }}>{body}<rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={cfg.words} chunks={cfg.chunks} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};

// thumbnail: left side sad/grey act, right side glowing win act, big two-part title
export const VersusThumb: React.FC<{ L: Act; R: Act; left: string; right: string; title?: string; CAPTION_FONT: string }> = ({ L, R, left, right, title, CAPTION_FONT }) => {
  const Outline: React.FC<{ x: number; y: number; size: number; fill: string; children: string }> = ({ x, y, size, fill, children }) => (
    <text x={x} y={y} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={size} transform={`rotate(-2 ${x} ${y})`}
      fill={fill} stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round" style={{ letterSpacing: -2 }}>{children}</text>
  );
  return (
    <AbsoluteFill style={{ backgroundColor: "#2a2433" }}>
      <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
        <defs><radialGradient id="vWarm"><stop offset="0" stopColor={WARM} stopOpacity="0.45" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
          <radialGradient id="vScreen"><stop offset="0" stopColor={SCREEN} stopOpacity="0.35" /><stop offset="1" stopColor={SCREEN} stopOpacity="0" /></radialGradient></defs>
        <Half side={0}><g transform="translate(0 110)"><Bg F={0} night={0.8} side={0} grey={0.5} /><ActView act={L} F={7} side={0} t={0.1} /></g></Half>
        <Half side={1}><g transform="translate(0 110)"><Bg F={0} night={0} side={1} warm={0.8} /><Stairs n={4} /><ActView act={R} F={7} side={1} t={0.6} /></g></Half>
        <rect x={1270} y={0} width={20} height={VH} fill={INK} />
        <Outline x={640} y={230} size={200} fill="#ffffff">{left}</Outline>
        <Outline x={1920} y={230} size={200} fill={GOLD}>{right}</Outline>
        {title && <Outline x={1280} y={1380} size={120} fill={GOLD}>{title}</Outline>}
      </svg>
    </AbsoluteFill>
  );
};
