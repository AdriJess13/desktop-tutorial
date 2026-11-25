import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { blinkAt, Captions, clamp01, eio, eout, Figure, FigureProps, Glint, INK, lerp, pop, ramp, ShotDef, Shots, Sfx, Soundtrack, VH, VW } from "./kit";
import { BOOKC, Bulb, Classroom, Defs, GOLD, GROUND, hand, ORANGE, PAPER, Pencil, Scaled, Sheet, SideDesk, Thought, You } from "./common";
import { CHUNKS, VOICE_END, W, WORDS } from "./words";

// "Dos veces" (16:9, Spanish): explaining something to a classmate makes you understand it better. Cast: you (teal + tuft), your classmate (orange + yellow scarf).
// Your classmate is stuck (a tangle in their head) and about to give up. You could keep to yourself — but you sit with them and explain.
// To explain it you have to sort it in your head (blocks click into a grid). Another example, another way (a pie, then a bar, on the board).
// A bulb lights over them — and then a bigger one over you. Next day you both know it. Teaching is learning twice. You end holding out a lit bulb.
// Idea source in BRIEF.md (learning by teaching, e.g. Fiorella & Mayer 2013). No in-scene text.
export const COMP_FRAMES = VOICE_END + 100;
const T = (i: number) => W(i) - 4;
const Friend: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={ORANGE} hair="none" scarf="#f5c331" />;
const Tangle: React.FC<{ f: number; k?: number }> = ({ f, k = 1 }) => {
  const pts = Array.from({ length: 60 }, (_, i) => { const a = i * 0.9 + f * 0.04; return `${Math.cos(a * 1.7) * 110 * k + Math.sin(a * 0.6) * 30},${Math.sin(a * 2.3) * 60 * k + 15}`; });
  return <path d={`M ${pts.join(" L ")}`} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" opacity={0.85} />;
};
const DeskPaper = <g transform="translate(190 -206)"><rect x={-60} y={-7} width={120} height={14} rx={3} fill={PAPER} stroke={INK} strokeWidth={4} /></g>;

const SFX: Sfx[] = [
  [W(3), "sfx_pencil", 0.25], [W(10), "sfx_phone_down", 0.3], [W(15), "sfx_page", 0.25],
  [W(18), "sfx_hand", 0.3], [W(25), "sfx_paper", 0.3],
  [W(30), "sfx_whoosh", 0.15], [W(33), "sfx_heart_chime", 0.25],
  [W(35), "sfx_chalk", 0.4], [W(38), "sfx_chalk", 0.4],
  [W(43), "sfx_reveal_hit", 0.25], [W(47), "sfx_heart_chime", 0.4],
  [W(51), "sfx_pencil", 0.3], [W(55), "sfx_heart_chime", 0.3], [W(58), "sfx_hand", 0.45], [W(60), "sfx_giggle", 0.2],
  [W(62), "sfx_whoosh", 0.12], [W(66), "sfx_heart_chime", 0.3],
];

const SHOTS: ShotDef[] = [
  // 1 · your classmate doesn't get the homework: a tangle in their head; about to give up (head drops, pencil down)
  { from: 0, to: T(11), z0: 1.03, z1: 1.1, fx: 1000, fy: 700, render: (f) => {
    const F = f, give = eio(ramp(F, W(10), W(10) + 20));
    return (
      <g transform={hand(F)}>
        <Classroom f={F} />
        <Friend x={760} y={GROUND} s={1.2} facing={1} blink={blinkAt(F, 2)} mood={F < W(6) ? "worried" : "sad"} look={[10, lerp(10, 18, give)]} sweat={ramp(F, W(3), W(5))}
          headTilt={give * 14} armR={lerp(60, 15, give)} elbowR={lerp(-40, 0, give)} holdR={give < 0.5 ? Pencil : undefined} />
        <SideDesk x={760} y={GROUND} s={1.2} top={DeskPaper} />
        <Thought x={1300} y={420} k={pop(F, W(1), 12) * 1.8}><Tangle f={F} k={lerp(0.8, 1.05, ramp(F, 0, W(10)))} /></Thought>
      </g>
    );
  } },
  // 2 · you could keep to yourself… you write at your own desk, then glance back at them
  { from: T(11), to: T(16), z0: 1.02, z1: 1.08, fx: 1500, fy: 760, render: (f) => {
    const F = f + T(11);
    return (
      <g transform={hand(F)}>
        <Classroom f={F} />
        <Friend x={420} y={GROUND} s={0.95} facing={1} blink={blinkAt(F, 2)} mood="sad" look={[8, 18]} headTilt={14} armR={15} />
        <SideDesk x={420} y={GROUND} s={0.95} top={DeskPaper} />
        <You x={1500} y={GROUND} s={1.25} facing={1} blink={blinkAt(F, 1)} mood="neutral" look={F < W(13) ? [10, 12] : [-14, 2]} armR={60 + (F < W(13) ? Math.sin(F * 0.9) * 6 : 0)} elbowR={-40} holdR={Pencil} />
        <SideDesk x={1500} y={GROUND} s={1.25} top={DeskPaper} />
      </g>
    );
  } },
  // 3 · but you sit beside them, and explain it: you walk over and point at their page
  { from: T(16), to: T(26), z0: 1.02, z1: 1.08, fx: 1150, fy: 760, render: (f) => {
    const F = f + T(16);
    const x = lerp(2100, 1360, eio(ramp(F, W(16), W(20))));
    const talk = F > W(22) ? Math.sin(F * 0.35) * 14 : 0;
    return (
      <g transform={hand(F)}>
        <Classroom f={F} />
        <Friend x={820} y={GROUND} s={1.2} facing={1} blink={blinkAt(F, 2)} mood={F < W(23) ? "sad" : "neutral"} look={F < W(19) ? [8, 18] : [14, -2]} headTilt={F < W(19) ? 14 : 0} armR={15} />
        <SideDesk x={820} y={GROUND} s={1.2} top={DeskPaper} />
        <You x={x} y={GROUND} s={1.2} facing={-1} walk={F < W(20) ? F * 0.3 : 0} blink={blinkAt(F, 1)} mood="happy" look={F > W(22) ? [10, 12] : [10, 0]}
          armR={F > W(22) ? 75 + talk : 10} elbowR={F > W(22) ? -20 : 0} />
      </g>
    );
  } },
  // 4 · to explain it you have to sort it in your head: loose blocks click into a neat grid
  { from: T(26), to: T(34), z0: 1.0, z1: 1.06, fx: 1280, fy: 620, render: (f) => {
    const F = f + T(26);
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.5} cx={1150} cy={800}><Classroom f={F} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.2} />
        <You x={760} y={1700} s={2.3} facing={1} blink={blinkAt(F, 1)} mood={F < W(33) ? "neutral" : "happy"} look={[12, -14]} />
        <Thought x={1640} y={520} k={pop(F, T(26) + 4, 12) * 2.3}>
          {Array.from({ length: 9 }, (_, i) => {
            const t = eout(ramp(F, W(30) + i * 3, W(30) + i * 3 + 14));
            const gx = -70 + (i % 3) * 52, gy = -40 + Math.floor(i / 3) * 44;
            const rx = Math.cos(i * 2.4) * 120, ry = Math.sin(i * 1.7) * 60 + 10;
            return <rect key={i} x={lerp(rx, gx, t) - 22} y={lerp(ry, gy, t) - 18} width={44} height={36} rx={5} fill={BOOKC[i % 7]} stroke={INK} strokeWidth={3}
              transform={`rotate(${(1 - t) * (i * 37 % 60 - 30)} ${lerp(rx, gx, t)} ${lerp(ry, gy, t)})`} />;
          })}
        </Thought>
        <Glint x={1640} y={420} t={ramp(F, W(33), W(33) + 18)} r={50} />
      </g>
    );
  } },
  // 5 · another example (a pie cut in four), another way of saying it (a bar in four) — chalk on the board
  { from: T(34), to: T(41), z0: 1.02, z1: 1.07, fx: 1600, fy: 650, render: (f) => {
    const F = f + T(34);
    const pie = ramp(F, W(34), W(36) + 6), bar = ramp(F, W(37), W(40) + 6);
    const chalk = "#eef3ee";
    const board = (
      <g fill="none" stroke={chalk} strokeWidth={8} strokeLinecap="round">
        <circle cx={1760} cy={510} r={150} strokeDasharray={950} strokeDashoffset={950 * (1 - clamp01(pie * 1.6))} />
        {pie > 0.62 && <path d="M 1760,360 L 1760,660 M 1610,510 L 1910,510" />}
        {pie > 0.8 && <path d="M 1760,510 L 1760,360 A 150,150 0 0 1 1910,510 Z" fill={GOLD} opacity={0.75} />}
        <rect x={1990} y={450} width={320} height={110} strokeDasharray={880} strokeDashoffset={880 * (1 - clamp01(bar * 1.6))} />
        {bar > 0.62 && <path d="M 2070,450 L 2070,560 M 2150,450 L 2150,560 M 2230,450 L 2230,560" />}
        {bar > 0.8 && <rect x={1990} y={450} width={80} height={110} fill={GOLD} opacity={0.75} />}
      </g>
    );
    const drawing = (F > W(34) && F < W(36) + 6) || (F > W(37) && F < W(40) + 6);
    return (
      <g transform={hand(F)}>
        <Classroom f={F} board={board} />
        <Friend x={900} y={GROUND} s={1.15} facing={1} blink={blinkAt(F, 2)} mood="neutral" look={[14, -10]} armR={15} />
        <You x={1450} y={GROUND} s={1.15} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[12, -10]} armR={drawing ? 120 + Math.sin(F * 0.6) * 12 : 30} elbowR={drawing ? -10 : 0} />
      </g>
    );
  } },
  // 6 · and suddenly… a bulb lights over them — then a bigger one over you: you understand it better too
  { from: T(41), to: T(49), z0: 1.02, z1: 1.08, fx: 1280, fy: 650, render: (f) => {
    const F = f + T(41);
    const b1 = ramp(F, W(43), W(43) + 10), b2 = ramp(F, W(47), W(47) + 10);
    return (
      <g transform={hand(F)}>
        <Classroom f={F} />
        <Friend x={1000} y={GROUND} s={1.2} facing={1} blink={blinkAt(F, 2)} mood={b1 > 0 ? "happy" : "neutral"} look={[14, -4]} armR={15} />
        <You x={1600} y={GROUND} s={1.2} facing={-1} blink={blinkAt(F, 1)} mood={F < W(44) ? "happy" : F < W(47) ? "surprised" : "happy"} look={F < W(44) ? [10, 0] : [0, -14]} armR={10} />
        <Bulb x={1000} y={lerp(560, 520, eout(b1))} on={b1} s={pop(F, W(42), 10) * 0.9} />
        <Bulb x={1600} y={lerp(540, 480, eout(b2))} on={b2} s={pop(F, W(45), 10) * 1.2} />
        <Glint x={1650} y={420} t={ramp(F, W(47) + 2, W(47) + 22)} r={60} />
      </g>
    );
  } },
  // 7 · the next day: an exam, side by side, both writing calmly
  { from: T(49), to: T(56), z0: 1.03, z1: 1.09, fx: 1200, fy: 760, render: (f) => {
    const F = f + T(49);
    return (
      <g transform={hand(F)}>
        <Classroom f={F} />
        {[[600, "f"], [1350, "y"]].map(([x, who]) => {
          const P = { x: x as number, y: GROUND, s: 1.15, facing: 1 as const, blink: blinkAt(F, who === "f" ? 2 : 1), mood: (F > W(52) ? "happy" : "neutral") as "happy", look: [10, 12] as [number, number], armR: 60 + Math.sin(F * 0.9 + (who === "f" ? 1 : 0)) * 6, elbowR: -40, holdR: Pencil };
          return <g key={who as string}>{who === "f" ? <Friend {...P} /> : <You {...P} />}<SideDesk x={x as number} y={GROUND} s={1.15} top={DeskPaper} /></g>;
        })}
        <Glint x={1000} y={560} t={ramp(F, W(55), W(55) + 18)} r={50} />
        <Glint x={1750} y={560} t={ramp(F, W(55) + 6, W(55) + 24)} r={50} />
      </g>
    );
  } },
  // 8 · teaching is learning twice: a high five under two glowing bulbs
  { from: T(56), to: T(61), z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + T(56);
    const hi = eout(ramp(F, W(57), W(58)));
    return (
      <g transform={hand(F)}>
        <Classroom f={F} />
        <Friend x={lerp(1000, 1200, hi)} y={GROUND} s={1.2} facing={1} blink={blinkAt(F, 2)} mood="happy" look={[10, -6]} armR={lerp(10, 150, hi)} elbowR={0} />
        <You x={lerp(1560, 1360, hi)} y={GROUND} s={1.2} facing={-1} blink={blinkAt(F, 1)} mood="happy" look={[10, -6]} armR={lerp(10, 150, hi)} elbowR={0} />
        <Bulb x={lerp(1000, 1200, hi) - 150} y={520} on={1} s={0.9} />
        <Bulb x={lerp(1560, 1360, hi) + 150} y={520} on={1} s={0.9} />
        <Glint x={1280} y={640} t={ramp(F, W(58), W(58) + 16)} r={70} />
      </g>
    );
  } },
  // 9 · close-up: you hold out a lit bulb to the viewer — who are you going to help tomorrow?
  { from: T(61), to: COMP_FRAMES, z0: 1.02, z1: 1.08, fx: 1250, fy: 620, render: (f) => {
    const F = f + T(61);
    const up = eout(ramp(F, W(62), W(62) + 16));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.6} cx={1200} cy={600}><Classroom f={F} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.25} />
        <You x={1500} y={1640} s={2.6} facing={-1} blink={blinkAt(F, 1)} mood={F < W(63) ? "neutral" : "happy"} look={F < W(62) ? [10, -4] : [0, 0]}
          armR={lerp(20, 92, up)} elbowR={lerp(0, -30, up)} holdR={up > 0.05 ? <g transform={`translate(0 -40) scale(${0.6 * up})`}><Bulb x={0} y={-40} on={ramp(F, W(66), W(66) + 10) * 0.7 + 0.3} /></g> : undefined} />
        <Glint x={1040} y={420} t={ramp(F, W(66), W(66) + 20)} r={60} />
      </g>
    );
  } },
];

export const DosVecesFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, COMP_FRAMES - 18, COMP_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#191624" }}>
      <Soundtrack total={COMP_FRAMES} voice={staticFile("projects/dos-veces/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={COMP_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <Defs />
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};
export { Sheet };
