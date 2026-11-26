import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { blinkAt, CAPTION_FONT, Captions, clamp01, eio, eout, Figure, FigureProps, Glint, INK, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW } from "./kit";
import { Defs, GROUND, hand, Motes, Scaled } from "./common";
import { Ball, Pitch, Stadium } from "./football";
import { CHUNKS, VOICE_END, W, WORDS } from "./words";

// "Real Madrid" (16:9, Spanish): never give up before the end. Cast: players in plain white (no crest, no logos), rivals in dark red (unnamed).
// 1902: a group of friends and a ball found a small club, no stadium, no famous name. Years later: the first five European Cups, in a row.
// What defines them isn't the trophies: Lisbon 2014, Champions League final, losing 1–0; minute 93, everyone looks at the clock; a corner, a leap,
// goal (Ramos, 92:48 — not named on screen). They draw and go on to win the final. A match isn't over until the last second.
// Facts in BRIEF.md. On-screen text: only the scoreboard digits.
export const COMP_FRAMES = VOICE_END + 100;
const T = (i: number) => W(i) - 4;
const WHITE = "#f4f4f2", RIVAL = "#7a1f2b", SEPIA = "#d9c39a";
const Blanco: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure coatDark="#b9b9c4" {...p} coat={WHITE} />;
const Rival: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={RIVAL} />;
const Cup: React.FC<{ x: number; y: number; s?: number; k?: number; glow?: number }> = ({ x, y, s = 1, k = 1, glow = 0.5 }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * k})`}>
    {glow > 0 && <circle cy={-110} r={170} fill="url(#silverGlow)" opacity={glow} style={{ mixBlendMode: "screen" }} />}
    <path d="M -60,-200 Q -130,-210 -120,-140 Q -110,-90 -50,-100 M 60,-200 Q 130,-210 120,-140 Q 110,-90 50,-100" fill="none" stroke={INK} strokeWidth={22} />
    <path d="M -60,-200 Q -130,-210 -120,-140 Q -110,-90 -50,-100 M 60,-200 Q 130,-210 120,-140 Q 110,-90 50,-100" fill="none" stroke="#d6dbe4" strokeWidth={12} />
    <path d="M -70,-220 L 70,-220 Q 70,-110 14,-80 L 14,-40 L 50,-20 L 50,0 L -50,0 L -50,-20 L -14,-40 L -14,-80 Q -70,-110 -70,-220 Z" fill="#d6dbe4" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -40,-200 Q -38,-130 -10,-100" fill="none" stroke="#ffffff" strokeWidth={8} opacity={0.8} />
  </g>
);
const Score: React.FC<{ a: number; b: number; time?: string; y?: number }> = ({ a, b, time, y = 120 }) => (
  <g transform={`translate(${VW / 2} ${y})`}>
    <rect x={-300} y={-80} width={600} height={160} rx={18} fill="#0b0e18" stroke={INK} strokeWidth={8} />
    <rect x={-270} y={-50} width={60} height={60} rx={8} fill={WHITE} stroke={INK} strokeWidth={4} />
    <rect x={210} y={-50} width={60} height={60} rx={8} fill={RIVAL} stroke={INK} strokeWidth={4} />
    <text x={0} y={time ? 0 : 30} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={time ? 80 : 100} fill="#ffcf5a">{`${a} - ${b}`}</text>
    {time && <text x={0} y={62} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={48} fill="#f6f1e6">{time}</text>}
  </g>
);
const Old1902: React.FC<{ f: number; goals?: boolean; people?: number }> = ({ f, goals, people = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill="#e9d8b4" />
    {Array.from({ length: 9 }, (_, k) => { const h = 260 + rnd("ob" + k) * 200; const x = k * 300 - 40; return <g key={k}><rect x={x} y={760 - h} width={260} height={h} fill={mix("#b99a72", "#a5865f", rnd("oc" + k))} stroke={INK} strokeWidth={6} />{[0, 1].map((c) => <rect key={c} x={x + 50 + c * 110} y={760 - h + 50} width={50} height={80} fill="#6b5442" stroke={INK} strokeWidth={4} />)}<path d={`M ${x - 10},${760 - h} L ${x + 130},${700 - h} L ${x + 270},${760 - h} Z`} fill="#8a4b3a" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g>; })}
    <rect y={760} width={VW} height={VH - 760} fill="#c9a874" />
    {Array.from({ length: 30 }, (_, k) => <ellipse key={k} cx={rnd("pe" + k) * VW} cy={800 + rnd("pf" + k) * 600} rx={10 + rnd("pg" + k) * 18} ry={5} fill="#a9895a" />)}
    {goals && [[260, 1], [2300, -1]].map(([x, d]) => <path key={x} d={`M ${x},${GROUND} L ${x},${GROUND - 300} L ${x + d * 240},${GROUND - 300} L ${x + d * 240},${GROUND}`} fill="none" stroke="#6b5442" strokeWidth={16} />)}
    {Array.from({ length: Math.round(people) }, (_, k) => <Figure key={k} x={500 + k * 330} y={760} s={0.4} facing={k % 2 ? 1 : -1} coat={["#6b5a8a", "#4b6a8a", "#8a7a4b", "#5d7d5a"][k % 4]} hair={k % 2 ? "bun" : "tuft"} hairColor="#4a3a2a" mood="neutral" blink={blinkAt(f, k)} />)}
    <rect width={VW} height={VH} fill={SEPIA} opacity={0.18} style={{ mixBlendMode: "multiply" }} />
    <Motes f={f} x={0} y={200} w={VW} h={900} seed="old" n={16} color="#fff3d6" />
  </g>
);
const Flag: React.FC<{ x: number; y: number; k: number; f: number }> = ({ x, y, k, f }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(1 ${k})`}>
    <rect x={-8} y={-520} width={16} height={520} fill="#6b5442" stroke={INK} strokeWidth={5} />
    <path d={`M 8,-510 Q 90,${-530 + Math.sin(f * 0.15) * 14} 180,-505 L 180,-385 Q 90,${-405 + Math.sin(f * 0.15 + 1) * 14} 8,-390 Z`} fill={WHITE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
);
const Confetti: React.FC<{ f: number; t: number }> = ({ f, t }) => t <= 0 ? null : (
  <g>{Array.from({ length: 90 }, (_, k) => { const x = rnd("cf" + k) * VW + Math.sin(f * 0.05 + k) * 40; const y = ((rnd("cg" + k) * VH + (f - 0) * (3 + rnd("ch" + k) * 4)) % (VH + 100)) - 50; return <rect key={k} x={x} y={y} width={18} height={30} fill={["#ffffff", "#ffcf5a", "#d6dbe4"][k % 3]} transform={`rotate(${f * 4 + k * 30} ${x} ${y})`} opacity={t} />; })}</g>
);
const time = (F: number, a: number, b: number, s0: number, s1: number) => { const s = Math.floor(lerp(s0, s1, clamp01((F - a) / (b - a)))); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

const SFX: Sfx[] = [
  [W(1), "sfx_page", 0.3], [W(10), "sfx_hand", 0.3], [W(12), "sfx_unfold", 0.35], [W(15), "sfx_whoosh", 0.1],
  [W(22), "sfx_coin", 0.3], [W(24), "sfx_coin", 0.3], [W(25), "sfx_coin", 0.3], [W(26), "sfx_coin", 0.3], [W(28), "sfx_coin", 0.3], [W(29), "sfx_heart_chime", 0.3],
  [W(36), "sfx_whoosh", 0.12], [W(40), "sfx_reveal_hit", 0.25], [W(50), "sfx_reveal_hit", 0.25],
  [W(53), "sfx_clock_tick", 0.4], [W(57), "sfx_clock_fast", 0.3],
  [W(62), "sfx_hand", 0.35], [W(64), "sfx_whoosh", 0.2], [W(64) + 22, "sfx_hand", 0.45], [W(65), "sfx_reveal_hit", 0.45],
  [W(66), "sfx_flutter", 0.35], [W(68), "sfx_heart_chime", 0.35], [W(77), "sfx_clock_fast", 0.25],
  [W(83), "sfx_whoosh", 0.12], [W(87), "sfx_heart_chime", 0.3],
];

const SHOTS: ShotDef[] = [
  // 1 · Madrid, 1902: a group of friends on a dirt lot… and a ball
  { from: 0, to: T(11), z0: 1.02, z1: 1.08, fx: 1280, fy: 800, render: (f) => {
    const b = pop(f, W(10), 10), bounce = f > W(10) + 10 ? Math.abs(Math.sin((f - W(10)) * 0.18)) * 160 : 0;
    return (
      <g transform={hand(f)}>
        <Old1902 f={f} />
        {[700, 1000, 1560, 1860].map((x, k) => <Blanco key={k} x={x} y={GROUND} s={0.95} facing={x < 1280 ? 1 : -1} blink={blinkAt(f, k)} mood={f > W(10) ? "happy" : "neutral"} look={f > W(10) ? [x < 1280 ? 12 : -12, -6] : [x < 1280 ? 10 : -10, 4]} hair={k === 2 ? "none" : "tuft"} />)}
        {b > 0.01 && <g transform={`translate(1280 ${GROUND - 30 - bounce}) scale(${b})`}><Ball x={0} y={0} r={34} rot={f * 6} /></g>}
      </g>
    );
  } },
  // 2 · they found a small club (a plain white flag goes up) — no stadium (two wooden goals on dirt) — no famous name (nobody looks)
  { from: T(11), to: T(20), z0: 1.0, z1: 1.06, fx: 1280, fy: 760, render: (f) => {
    const F = f + T(11);
    return (
      <g transform={hand(F)}>
        <Old1902 f={F} goals people={F > W(17) ? 3 : 0} />
        <Flag x={1280} y={GROUND} k={eout(ramp(F, W(12), W(13) + 6))} f={F} />
        {[880, 1080, 1480, 1680].map((x, k) => <Blanco key={k} x={x} y={GROUND} s={0.8} facing={x < 1280 ? 1 : -1} blink={blinkAt(F, k)} mood="happy" look={[x < 1280 ? 8 : -8, -14]} hair={k === 2 ? "none" : "tuft"} armR={k === 1 && F > W(12) && F < W(15) ? 150 : 10} />)}
      </g>
    );
  } },
  // 3 · years later: the first five European Cups, in a row — five silver cups pop onto a shelf
  { from: T(20), to: T(30), z0: 1.02, z1: 1.08, fx: 1280, fy: 700, render: (f) => {
    const F = f + T(20);
    const at = [W(22), W(24), W(25), W(26), W(28)];
    return (
      <g transform={hand(F)}>
        <Stadium f={F} />
        <rect width={VW} height={VH} fill="#05070d" opacity={0.3} />
        <rect x={330} y={900} width={1900} height={36} rx={8} fill="#6b5442" stroke={INK} strokeWidth={8} />
        {at.map((t, k) => <Cup key={k} x={500 + k * 390} y={900} s={1.25} k={pop(F, t, 12)} glow={0.5} />)}
        <Glint x={1280} y={560} t={ramp(F, W(29), W(29) + 20)} r={80} />
      </g>
    );
  } },
  // 4 · but what defines them isn't the trophies: the cups fade into the dark, one player stands alone under the light
  { from: T(30), to: T(40), z0: 1.0, z1: 1.1, fx: 1280, fy: 760, render: (f) => {
    const F = f + T(30), fade = ramp(F, W(36), W(39) + 10);
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#0b0e1c" />
        <g opacity={1 - fade}>{[0, 1, 2, 3, 4].map((k) => <Cup key={k} x={500 + k * 390} y={700} s={0.9} glow={0.3} />)}</g>
        <g style={{ mixBlendMode: "screen" }}><path d={`M 1180,0 L 1380,0 L 1700,${GROUND} L 860,${GROUND} Z`} fill="url(#spot)" /></g>
        <rect y={GROUND} width={VW} height={VH - GROUND} fill="#141a2a" />
        <Blanco x={1280} y={GROUND} s={1.3} facing={1} blink={blinkAt(F, 1)} mood="neutral" look={F < W(36) ? [-10, -10] : [0, 0]} />
      </g>
    );
  } },
  // 5 · Lisbon 2014, Champions League final, losing 1–0: rivals celebrate, white shirts heads down; scoreboard 0 - 1
  { from: T(40), to: T(53), z0: 1.02, z1: 1.08, fx: 1280, fy: 760, render: (f) => {
    const F = f + T(40);
    return (
      <g transform={hand(F)}>
        <Stadium f={F} flash={F > W(48) ? 0.3 : 0} />
        {F > W(44) && <Score a={0} b={1} />}
        {[700, 1000].map((x, k) => <Blanco key={k} x={x} y={GROUND} s={1.0} facing={1} blink={blinkAt(F, k)} mood={F > W(48) ? "sad" : "neutral"} headTilt={F > W(49) ? 12 : 0} look={[10, F > W(49) ? 16 : 0]} hair={k ? "none" : "tuft"} />)}
        {[1650, 1900, 2150].map((x, k) => { const j = F > W(48) ? Math.abs(Math.sin(F * 0.25 + k)) * 60 : 0; return <Rival key={k} x={x} y={GROUND - j} s={1.0} facing={-1} blink={blinkAt(F, 4 + k)} mood={F > W(48) ? "happy" : "neutral"} armL={F > W(48) ? -160 : -10} armR={F > W(48) ? 160 : 10} hair={k === 1 ? "none" : "tuft"} />; })}
      </g>
    );
  } },
  // 6 · minute 93: everyone looks at the clock — the scoreboard timer creeps to 92:48
  { from: T(53), to: T(61), z0: 1.0, z1: 1.12, fx: 1280, fy: 500, render: (f) => {
    const F = f + T(53);
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.3} cx={1280} cy={800}><Stadium f={F} /></Scaled>
        <Score a={0} b={1} time={time(F, T(53), W(60) + 10, 92 * 60 + 20, 92 * 60 + 48)} y={260} />
        {[600, 1950].map((x, k) => <Blanco key={k} x={x} y={1640} s={2.0} facing={k ? -1 : 1} blink={blinkAt(F, k)} mood="worried" sweat={ramp(F, W(57), W(59))} look={[k ? -8 : 8, -16]} headTilt={k ? 8 : -8} hair={k ? "none" : "tuft"} />)}
      </g>
    );
  } },
  // 7 · a corner, a leap… goal! The ball curls in from the flag, a white shirt rises above everyone and heads it into the net
  { from: T(61), to: T(66), z0: 1.0, z1: 1.06, fx: 1600, fy: 760, render: (f) => {
    const F = f + T(61);
    const k0 = W(62), hitT = W(64) + 22, inT = W(65) - 1;
    const head: [number, number] = [1690, GROUND - 660];
    let bx = 120, by = GROUND - 30;
    if (F >= k0 && F < hitT) { const u = (F - k0) / (hitT - k0); bx = lerp(120, head[0], u); by = lerp(GROUND - 30, head[1], u) - 380 * 4 * u * (1 - u); }
    else if (F >= hitT) { const u = clamp01((F - hitT) / (inT - hitT)); bx = lerp(head[0], 2330, u); by = lerp(head[1], GROUND - 160, u); }
    const jump = Math.sin(Math.PI * clamp01((F - (W(64) - 6)) / (hitT + 10 - (W(64) - 6)))) * 300;
    const goal = F >= inT;
    return (
      <g transform={hand(F)}>
        <Stadium f={F} flash={goal ? 0.8 : 0} />
        <path d={`M 2140,${GROUND} L 2140,${GROUND - 360} L 2520,${GROUND - 360} L 2520,${GROUND}`} fill="none" stroke="#f6f1e6" strokeWidth={16} />
        {Array.from({ length: 8 }, (_, i) => <line key={i} x1={2140 + i * 54 + (goal ? Math.sin(F) * 8 : 0)} y1={GROUND - 360} x2={2140 + i * 54} y2={GROUND} stroke="#f6f1e6" strokeWidth={3} opacity={0.5} />)}
        <path d={`M 80,${GROUND} L 80,${GROUND - 200}`} stroke={INK} strokeWidth={8} /><path d={`M 80,${GROUND - 200} L 160,${GROUND - 175} L 80,${GROUND - 150} Z`} fill="#ffcf5a" stroke={INK} strokeWidth={5} />
        <Figure x={170} y={GROUND} s={0.8} facing={1} coat={WHITE} coatDark="#b9b9c4" blink={blinkAt(F, 3)} mood="neutral" walk={F > k0 - 10 && F < k0 + 6 ? lerp(-1.5, 1.5, ramp(F, k0 - 10, k0 + 2)) : 0} armL={-30} armR={30} />
        <Rival x={1460} y={GROUND - jump * 0.45} s={1.0} facing={1} blink={blinkAt(F, 5)} mood="worried" look={[10, -16]} armR={150} armL={-150} />
        <Blanco x={1640} y={GROUND - jump} s={1.0} facing={1} blink={blinkAt(F, 1)} mood={goal ? "happy" : "neutral"} look={[10, -16]} armL={goal ? -160 : -60} armR={goal ? 160 : 60} hair="none" />
        <Rival x={1900} y={GROUND} s={1.0} facing={-1} blink={blinkAt(F, 6)} mood={goal ? "surprised" : "worried"} look={[-10, -16]} />
        <Ball x={bx} y={by} r={30} rot={F * 12} />
        <Glint x={2330} y={GROUND - 200} t={ramp(F, inT, inT + 16)} r={90} />
      </g>
    );
  } },
  // 8 · they draw (1 - 1) … and go on to win the final: the white shirts lift a silver cup in a rain of confetti
  { from: T(66), to: T(72), z0: 1.02, z1: 1.08, fx: 1280, fy: 700, render: (f) => {
    const F = f + T(66), lift = eout(ramp(F, W(68), W(69) + 6));
    return (
      <g transform={hand(F)}>
        <Stadium f={F} flash={0.5} />
        <Score a={F < W(68) ? 1 : 4} b={1} />
        {[880, 1120, 1440, 1680].map((x, k) => <Blanco key={k} x={x} y={GROUND - (lift > 0.5 ? Math.abs(Math.sin(F * 0.25 + k)) * 40 : 0)} s={1.0} facing={x < 1280 ? 1 : -1} blink={blinkAt(F, k)} mood="happy" look={[x < 1280 ? 10 : -10, -14]} armR={lerp(10, 160, lift)} armL={k === 1 || k === 2 ? lerp(-10, -160, lift) : -10} hair={k % 2 ? "none" : "tuft"} />)}
        <Cup x={1280} y={lerp(GROUND - 200, GROUND - 560, lift)} s={1.2} k={lift > 0.02 ? 1 : 0} glow={0.6} />
        <Confetti f={F} t={lift} />
      </g>
    );
  } },
  // 9 · a match isn't over until the last second: under the floodlight a white shirt keeps sprinting while the clock runs out
  { from: T(72), to: T(82), z0: 1.02, z1: 1.08, fx: 1280, fy: 760, render: (f) => {
    const F = f + T(72), x = lerp(300, 1500, ramp(F, T(72), T(82)));
    return (
      <g transform={hand(F)}>
        <Pitch f={F} night={1} lights={1} goal />
        <Score a={1} b={1} time={time(F, T(72), W(81) + 10, 93 * 60 + 30, 93 * 60 + 59)} />
        <Blanco x={x} y={GROUND} s={1.1} facing={1} walk={F * 0.55} blink={blinkAt(F, 1)} mood="neutral" look={[12, -4]} sweat={0.7} armL={-40 + Math.sin(F * 0.55) * 40} armR={40 - Math.sin(F * 0.55) * 40} elbowL={-60} elbowR={60} />
        <Ball x={x + 110} y={GROUND - 30} r={30} rot={F * 14} />
      </g>
    );
  } },
  // 10 · close-up: he holds the ball out to the viewer — do you give up before the end?
  { from: T(82), to: COMP_FRAMES, z0: 1.02, z1: 1.08, fx: 1250, fy: 620, render: (f) => {
    const F = f + T(82), up = eout(ramp(F, W(83), W(83) + 16));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.4} cx={1280} cy={600}><Stadium f={F} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.3} />
        <Blanco x={1500} y={1640} s={2.6} facing={-1} blink={blinkAt(F, 1)} mood={F < W(85) ? "neutral" : "sly"} look={F < W(83) ? [10, -4] : [0, 0]}
          armR={lerp(20, 92, up)} elbowR={lerp(0, -30, up)} holdR={up > 0.05 ? <g transform={`translate(0 -30) scale(${up})`}><Ball x={0} y={0} r={36} /></g> : undefined} />
        <Glint x={1060} y={460} t={ramp(F, W(87), W(87) + 20)} r={60} />
      </g>
    );
  } },
];

export const RealMadridFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, COMP_FRAMES - 18, COMP_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#0d1124" }}>
      <Soundtrack total={COMP_FRAMES} voice={staticFile("projects/real-madrid/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={COMP_FRAMES} amb="amb_room_tone" ambVol={0.45} sfx={SFX} />
      <Defs />
      <svg width={0} height={0} style={{ position: "absolute" }}><defs>
        <radialGradient id="silverGlow"><stop offset="0" stopColor="#eef3ff" stopOpacity="0.8" /><stop offset="1" stopColor="#eef3ff" stopOpacity="0" /></radialGradient>
        <linearGradient id="spot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffbe6" stopOpacity="0.5" /><stop offset="1" stopColor="#fffbe6" stopOpacity="0.08" /></linearGradient>
        <linearGradient id="lightCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffbe6" stopOpacity="0.45" /><stop offset="1" stopColor="#fffbe6" stopOpacity="0.05" /></linearGradient>
      </defs></svg>
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};
export { Blanco, Cup, Score, Confetti, Stadium, eio };
