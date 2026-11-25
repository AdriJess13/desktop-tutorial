import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { blinkAt, Captions, clamp01, eio, eout, Glint, INK, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW } from "./kit";
import { Defs, GROUND, hand, Motes, RED, Scaled, Thought, WARM, You } from "./common";
import { CHUNKS, VOICE_END, W, WORDS } from "./words";

// "Todavía" (16:9, Spanish): "I can't do it" vs "I can't do it… yet". Cast: you (teal + tuft) on an outdoor basketball court at dusk.
// You miss a free throw: "I'm no good at this". You say it so often you believe it (dark clouds pile up) and a brick wall rises between you and the hoop:
// you walk away. But one word changes everything: a warm crack of light in the wall, which opens into a door — "yet". You try again, and again
// (closer each time), and one day it goes in. It's not that you can't; it's that you can't yet. You end holding the ball out. No in-scene text.
export const COMP_FRAMES = VOICE_END + 100;
const T = (i: number) => W(i) - 4;
const YX = 820, YS = 1.2;
const HAND: [number, number] = [YX + 60, GROUND - 600];
const RIM: [number, number] = [2050, 610];

const Court: React.FC<{ f: number; dusk?: number }> = ({ f, dusk = 0.5 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#f0a36a", "#1b1f3a", dusk)} />
    <rect width={VW} height={700} fill={mix("#9cc8ff", "#141830", dusk)} opacity={0.6} />
    <circle cx={500} cy={lerp(420, 640, dusk)} r={70} fill="#ffd6a0" opacity={1 - dusk * 0.6} />
    {Array.from({ length: 16 }, (_, k) => { const h = 180 + rnd("b" + k) * 260; return <rect key={k} x={k * 165 - 20} y={GROUND - 260 - h} width={150} height={h + 260} fill={mix("#4b4f78", "#11142a", dusk)} />; })}
    {Array.from({ length: 30 }, (_, k) => rnd("w" + k) > 0.5 && <rect key={k} x={(k % 15) * 165 + 40 + (k > 14 ? 60 : 0)} y={GROUND - 340 - rnd("wy" + k) * 200} width={22} height={30} fill={WARM} opacity={dusk * 0.7} />)}
    <rect y={GROUND - 260} width={VW} height={260} fill={mix("#7a5a52", "#3a2f45", dusk)} />
    <path d={`M 0,${GROUND - 120} L ${VW},${GROUND - 120}`} stroke="#f6f1e6" strokeWidth={6} opacity={0.35} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill={mix("#5a4040", "#241c2e", dusk)} />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <Motes f={f} x={200} y={200} w={2200} h={900} seed="court" color="#ffe8c8" n={16} />
  </g>
);
const Hoop: React.FC<{ swish?: number }> = ({ swish = 0 }) => {
  const sh = Math.sin(swish * Math.PI * 4) * 12 * (1 - swish);
  return (
    <g>
      <rect x={2190} y={380} width={26} height={GROUND - 380} fill="#5b6070" stroke={INK} strokeWidth={7} />
      <rect x={2120} y={400} width={40} height={300} rx={6} fill="#f2f2ee" stroke={INK} strokeWidth={8} />
      <path d={`M ${RIM[0] - 66},${RIM[1] + 6} L ${RIM[0] - 46 + sh},${RIM[1] + 110} L ${RIM[0] + 46 + sh},${RIM[1] + 110} L ${RIM[0] + 66},${RIM[1] + 6} M ${RIM[0] - 30},${RIM[1] + 8} L ${RIM[0] - 14 + sh},${RIM[1] + 110} M ${RIM[0] + 30},${RIM[1] + 8} L ${RIM[0] + 14 + sh},${RIM[1] + 110} M ${RIM[0] - 56 + sh * 0.5},${RIM[1] + 56} L ${RIM[0] + 56 + sh * 0.5},${RIM[1] + 56}`} fill="none" stroke="#f2f2ee" strokeWidth={5} />
      <path d={`M ${RIM[0] + 70},${RIM[1]} L 2120,${RIM[1]}`} stroke={INK} strokeWidth={10} />
      <ellipse cx={RIM[0]} cy={RIM[1]} rx={72} ry={14} fill="none" stroke="#e5562a" strokeWidth={10} />
    </g>
  );
};
const Ball: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 36, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <circle r={r} fill="#ee7a2a" stroke={INK} strokeWidth={6} />
    <path d={`M ${-r},0 L ${r},0 M 0,${-r} L 0,${r} M ${-r * 0.7},${-r * 0.7} Q 0,0 ${-r * 0.7},${r * 0.7} M ${r * 0.7},${-r * 0.7} Q 0,0 ${r * 0.7},${r * 0.7}`} fill="none" stroke={INK} strokeWidth={4} />
  </g>
);
// a throw released at t0: kind "in" drops through the net; "miss" bounces off the rim (by = how far short / off)
const throwAt = (F: number, t0: number, kind: "in" | "miss", off = 60): [number, number, number] => {
  const u = (F - t0) / 24;
  const end: [number, number] = kind === "in" ? RIM : [RIM[0] - off, RIM[1] - 6];
  if (u <= 1) return [lerp(HAND[0], end[0], u), lerp(HAND[1], end[1], u) - 420 * 4 * u * (1 - u), u * 400];
  const v = clamp01((F - t0 - 24) / 22);
  if (kind === "in") return [RIM[0], lerp(RIM[1], GROUND - 36, v * v), 400 + v * 100];
  return [lerp(end[0], end[0] - 380, v), lerp(end[1], GROUND - 36, v) - 220 * 4 * v * (1 - v) * 0.6, 400 - v * 300];
};
// arm pose for a throw at t0: wind up, release, follow through
const armAt = (F: number, t0: number) => {
  const a = ramp(F, t0 - 14, t0), b = ramp(F, t0, t0 + 6), c = ramp(F, t0 + 20, t0 + 36);
  return { armR: lerp(lerp(lerp(30, 130, eio(a)), 170, b), 30, c), elbowR: lerp(lerp(lerp(0, -70, a), 0, b), 0, c) };
};
const Wall: React.FC<{ h: number; crack?: number; open?: number }> = ({ h, crack = 0, open = 0 }) => {
  if (h <= 1) return null;
  const x0 = 1330, w = 440, dx = 1470, dw = 170, dh = 420;
  return (
    <g>
      <clipPath id="wallc"><rect x={x0} y={GROUND - h} width={w} height={h} /></clipPath>
      <g clipPath="url(#wallc)">
        <rect x={x0} y={GROUND - 900} width={w} height={900} fill="#6b3f3a" />
        {Array.from({ length: 20 }, (_, r) => Array.from({ length: 5 }, (_, c) => <rect key={r + "-" + c} x={x0 + c * 100 - (r % 2) * 50} y={GROUND - (r + 1) * 45} width={100} height={45} fill={mix("#7a4a42", "#5c3530", rnd("br" + r + c))} stroke={INK} strokeWidth={4} />))}
        {open > 0.01 && <g>
          <rect x={dx} y={GROUND - dh} width={dw} height={dh} fill="#ffe7a8" />
          <path d={`M ${dx},${GROUND - dh} L ${dx + dw * (1 - open * 0.85)},${GROUND - dh + 20 * open} L ${dx + dw * (1 - open * 0.85)},${GROUND - 10 * open} L ${dx},${GROUND} Z`} fill="#4a3b5a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        </g>}
        {crack > 0.01 && open < 0.05 && <path d={`M ${dx + dw},${GROUND} L ${dx + dw},${GROUND - dh * clamp01(crack * 1.4)}`} stroke="#ffe7a8" strokeWidth={6 + crack * 6} />}
      </g>
      <rect x={x0} y={GROUND - h} width={w} height={h} fill="none" stroke={INK} strokeWidth={8} />
      {(crack > 0.01 || open > 0.01) && <circle cx={dx + dw} cy={GROUND - dh / 2} r={200 + open * 300} fill="url(#goldGlow)" opacity={Math.max(crack * 0.6, open)} style={{ mixBlendMode: "screen" }} />}
    </g>
  );
};
const MissMark = <g><circle cx={-20} cy={10} r={48} fill="#ee7a2a" stroke={INK} strokeWidth={5} /><path d="M 30,-30 L 90,30 M 90,-30 L 30,30" stroke={RED} strokeWidth={12} strokeLinecap="round" /></g>;

const SFX: Sfx[] = [
  [8 + 24, "sfx_hand", 0.35], [W(5), "sfx_breath", 0.25],
  [W(8), "sfx_whoosh", 0.1], [W(10), "sfx_whoosh", 0.1], [W(11), "sfx_whoosh", 0.1], [W(15), "sfx_reveal_hit", 0.25],
  [W(18), "sfx_book", 0.3], [W(19) + 8, "sfx_book", 0.3], [W(21), "sfx_book", 0.3],
  [W(27), "sfx_heart_chime", 0.3], [W(32), "sfx_unfold", 0.35], [W(36), "sfx_reveal_hit", 0.3],
  [W(38) + 24, "sfx_hand", 0.35], [W(42) + 24, "sfx_hand", 0.35],
  [W(44) + 24, "sfx_flutter", 0.4], [W(46), "sfx_heart_chime", 0.45],
  [W(48), "sfx_hand", 0.2], [W(51), "sfx_hand", 0.2], [W(54), "sfx_flutter", 0.3],
  [W(57), "sfx_whoosh", 0.12], [W(60), "sfx_heart_chime", 0.3],
];

const SHOTS: ShotDef[] = [
  // 1 · a free throw clangs off the rim: "I can't do it. I'm no good at this." Head drops.
  { from: 0, to: T(8), z0: 1.02, z1: 1.07, fx: 1400, fy: 700, render: (f) => {
    const F = f, [bx, by, br] = throwAt(F, 8, "miss", 70), down = eio(ramp(F, W(3), W(5)));
    return (
      <g transform={hand(F)}>
        <Court f={F} />
        <Hoop />
        <You x={YX} y={GROUND} s={YS} facing={1} blink={blinkAt(F, 1)} mood={F < 30 ? "neutral" : "sad"} look={F < 40 ? [12, -14] : [8, 16]} headTilt={down * 12} {...armAt(F, 8)} />
        <Ball x={bx} y={by} rot={br} />
      </g>
    );
  } },
  // 2 · you say it so often you believe it: grey thought clouds stack up, then merge into one dark cloud over you
  { from: T(8), to: T(16), z0: 1.03, z1: 1.1, fx: 900, fy: 600, render: (f) => {
    const F = f + T(8), merge = eio(ramp(F, W(14), W(15) + 6));
    const clouds: [number, number, number][] = [[1250, 380, W(8)], [1600, 250, W(10)], [1900, 420, W(11)]];
    return (
      <g transform={hand(F)}>
        <Court f={F} dusk={0.6} />
        <Hoop />
        <You x={YX} y={GROUND} s={YS} facing={1} blink={blinkAt(F, 1)} mood="sad" look={[8, 16]} headTilt={12} />
        <Ball x={1500} y={GROUND - 36} />
        {clouds.map(([x, y, t], k) => <Thought key={k} x={lerp(x, 1200, merge)} y={lerp(y, 360, merge)} k={pop(F, t, 10) * lerp(1.1, 1.9, merge)} fill={mix("#c9c9d4", "#5a5a6e", merge)}>{MissMark}</Thought>)}
      </g>
    );
  } },
  // 3 · and if you believe it, you stop trying: a wall rises between you and the hoop; you walk away
  { from: T(16), to: T(24), z0: 1.0, z1: 1.06, fx: 1280, fy: 700, render: (f) => {
    const F = f + T(16), h = 900 * eout(ramp(F, W(17), W(21)));
    const walk = ramp(F, W(21), W(23) + 30);
    return (
      <g transform={hand(F)}>
        <Court f={F} dusk={0.7} />
        <Hoop />
        <Ball x={1150} y={GROUND - 36} />
        <Wall h={h} />
        <You x={lerp(YX, 200, walk)} y={GROUND} s={YS} facing={F < W(21) ? 1 : -1} walk={walk > 0 && walk < 1 ? F * 0.3 : 0} blink={blinkAt(F, 1)} mood="sad" look={[8, 16]} headTilt={10} />
      </g>
    );
  } },
  // 4 · but there's one word that changes everything: you stop, look back; a warm crack of light in the wall
  { from: T(24), to: T(32), z0: 1.06, z1: 1.0, fx: 1200, fy: 700, render: (f) => {
    const F = f + T(24);
    return (
      <g transform={hand(F)}>
        <Court f={F} dusk={0.85} />
        <Wall h={900} crack={eio(ramp(F, W(27), W(31) + 10))} />
        <You x={600} y={GROUND} s={YS} facing={F < W(25) ? -1 : 1} blink={blinkAt(F, 1)} mood={F < W(28) ? "sad" : "surprised"} look={[12, -4]} />
      </g>
    );
  } },
  // 5 · "yet." — the crack opens into a door; on the last "yet" it swings wide and the hoop is there
  { from: T(32), to: T(37), z0: 1.0, z1: 1.08, fx: 1450, fy: 760, render: (f) => {
    const F = f + T(32), open = lerp(eout(ramp(F, W(32), W(32) + 14)) * 0.35, 1, eio(ramp(F, W(36), W(36) + 16)));
    return (
      <g transform={hand(F)}>
        <Court f={F} dusk={0.85} />
        <Hoop />
        <Wall h={900 * (1 - eio(ramp(F, W(36) + 20, W(36) + 40)))} open={open} />
        <You x={lerp(600, 900, ramp(F, W(33), W(36)))} y={GROUND} s={YS} facing={1} walk={F > W(33) && F < W(36) ? F * 0.3 : 0} blink={blinkAt(F, 1)} mood={F < W(35) ? "neutral" : "happy"} look={[12, -4]} />
        <Glint x={1640} y={820} t={ramp(F, W(32), W(32) + 20)} r={50} />
      </g>
    );
  } },
  // 6 · you try again (rim, out) — and again (closer, it rolls round the rim and out)
  { from: T(37), to: T(43), z0: 1.02, z1: 1.07, fx: 1400, fy: 700, render: (f) => {
    const F = f + T(37), t0 = F < W(41) ? W(38) : W(42);
    const [bx, by, br] = throwAt(F, t0, "miss", F < W(41) ? 50 : 26);
    return (
      <g transform={hand(F)}>
        <Court f={F} dusk={0.4} />
        <Hoop />
        <You x={YX} y={GROUND} s={YS} facing={1} blink={blinkAt(F, 1)} mood={F > t0 + 26 ? "worried" : "neutral"} look={[12, -14]} sweat={ramp(F, W(40), W(41))} {...armAt(F, t0)} />
        <Ball x={bx} y={by} rot={br} />
      </g>
    );
  } },
  // 7 · and one day… it goes in. Net swish, you jump
  { from: T(43), to: T(47), z0: 1.02, z1: 1.1, fx: 1600, fy: 650, render: (f) => {
    const F = f + T(43), t0 = W(44);
    const [bx, by, br] = throwAt(F, t0, "in");
    const jump = F > W(46) ? Math.sin(Math.PI * clamp01((F - W(46)) / 18)) * 90 : 0;
    return (
      <g transform={hand(F)}>
        <Court f={F} dusk={0.2} />
        <Hoop swish={ramp(F, t0 + 24, t0 + 44)} />
        <You x={YX} y={GROUND - jump} s={YS} facing={1} blink={blinkAt(F, 1)} mood={F < W(46) ? "neutral" : "happy"} look={[12, -14]} {...(F < W(46) ? armAt(F, t0) : { armR: 165, elbowR: 0, armL: -160 })} />
        <Ball x={bx} y={by} rot={br} />
        <Glint x={RIM[0] + 40} y={RIM[1] - 60} t={ramp(F, t0 + 24, t0 + 44)} r={70} />
      </g>
    );
  } },
  // 8 · it's not that you can't — it's that you can't yet: you keep shooting, swish after swish; the wall's bricks sit stacked at the side
  { from: T(47), to: T(56), z0: 1.02, z1: 1.07, fx: 1280, fy: 700, render: (f) => {
    const F = f + T(47), t0 = F < W(52) ? W(47) : W(53);
    const [bx, by, br] = throwAt(F, t0, "in");
    return (
      <g transform={hand(F)}>
        <Court f={F} dusk={0.3} />
        <Hoop swish={ramp(F, t0 + 24, t0 + 44)} />
        {Array.from({ length: 4 }, (_, r) => Array.from({ length: 3 - (r > 1 ? 1 : 0) }, (_, c) => <rect key={r + "-" + c} x={240 + c * 100 + (r % 2) * 50} y={GROUND - (r + 1) * 45} width={100} height={45} fill="#7a4a42" stroke={INK} strokeWidth={4} opacity={0.85} />))}
        <You x={YX} y={GROUND} s={YS} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[12, -14]} {...armAt(F, t0)} />
        <Ball x={bx} y={by} rot={br} />
      </g>
    );
  } },
  // 9 · close-up: you hold the ball out to the viewer — what are you going to try again?
  { from: T(56), to: COMP_FRAMES, z0: 1.02, z1: 1.08, fx: 1250, fy: 620, render: (f) => {
    const F = f + T(56), up = eout(ramp(F, W(57), W(57) + 16));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.5} cx={1500} cy={700}><Court f={F} dusk={0.45} /><Hoop /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.25} />
        <You x={1500} y={1640} s={2.6} facing={-1} blink={blinkAt(F, 1)} mood={F < W(58) ? "neutral" : "happy"} look={F < W(57) ? [10, -4] : [0, 0]}
          armR={lerp(20, 92, up)} elbowR={lerp(0, -30, up)} holdR={up > 0.05 ? <g transform={`translate(0 -30) scale(${0.9 * up})`}><Ball x={0} y={0} r={40} /></g> : undefined} />
        <Glint x={1060} y={460} t={ramp(F, W(60), W(60) + 20)} r={60} />
      </g>
    );
  } },
];

export const TodaviaFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, COMP_FRAMES - 18, COMP_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#191624" }}>
      <Soundtrack total={COMP_FRAMES} voice={staticFile("projects/todavia/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={COMP_FRAMES} amb="amb_city_night" ambVol={0.35} sfx={SFX} />
      <Defs />
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};
export const CourtThumb: React.FC = () => (<g><Court f={0} dusk={0.85} /><Hoop /><Wall h={900} open={0.45} /><rect width={VW} height={VH} fill="#05070d" opacity={0.2} /></g>);
