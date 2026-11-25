import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { blinkAt, Captions, clamp01, eio, eout, Figure, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW } from "./kit";
import { Calendar, Classroom, Clock, Defs, GROUND, hand, ORANGE, PAPER, Pencil, Pile, Room, Scaled, Sheet, SideDesk, You } from "./common";
import { CHUNKS, VOICE_END, W, WORDS } from "./words";

// "La montaña" (16:9, Spanish): leaving the work for the last night vs splitting it into pieces. Cast: you (teal + tuft), the teacher (purple, glasses, bun).
// Monday: due Friday, plenty of time. Tue/Wed/Thu cross off. Thursday night the assignment is a paper mountain; no sleep, you hand in half.
// Next time you split the mountain into five pieces; one per afternoon, ticks on the calendar; on Friday the mountain is gone.
// Mountains are climbed step by step, not in one jump. You end holding out a small first piece to the viewer. No in-scene text.
export const COMP_FRAMES = VOICE_END + 100;
const T = (i: number) => W(i) - 4; // cut a hair before the word
const TEACH = "#8a6bb5";
const Teacher: React.FC<{ x: number; mood: "happy" | "worried" | "neutral"; F: number; armR?: number; holdR?: React.ReactNode }> = ({ x, mood, F, armR = 10, holdR }) => (
  <Figure x={x} y={GROUND} s={1.2} facing={-1} coat={TEACH} glasses hair="bun" hairColor="#5a4a3a" mood={mood} blink={blinkAt(F, 3)} look={[-10, 4]} armR={armR} elbowR={armR > 20 ? -20 : 0} holdR={holdR} />
);
const Phone = <g transform="translate(6 -24)"><rect x={-20} y={-36} width={40} height={70} rx={8} fill="#1c1d26" stroke={INK} strokeWidth={4} /><rect x={-14} y={-28} width={28} height={52} rx={4} fill="#6fa8ff" /></g>;

// the paper mountain: a jagged peak made of stacked sheets. split 0..1 pulls it apart into five vertical pieces
const MPATH = (w: number, h: number) => `M ${-w / 2},0 L ${-w * 0.3},${-h * 0.45} L ${-w * 0.2},${-h * 0.4} L ${-w * 0.05},${-h * 0.92} L 0,${-h} L ${w * 0.08},${-h * 0.86} L ${w * 0.18},${-h * 0.62} L ${w * 0.27},${-h * 0.68} L ${w / 2},0 Z`;
const Mountain: React.FC<{ x: number; y: number; w: number; h: number; id: string; split?: number; cut?: number; opacity?: number }> = ({ x, y, w, h, id, split = 0, cut = 0, opacity = 1 }) => {
  const body = (
    <g>
      <path d={MPATH(w, h)} fill={PAPER} />
      {Array.from({ length: Math.ceil(h / 26) }, (_, k) => <line key={k} x1={-w / 2} x2={w / 2} y1={-k * 26} y2={-k * 26} stroke="#c9c1ae" strokeWidth={5} />)}
      {Array.from({ length: Math.ceil(h / 52) }, (_, k) => <line key={"s" + k} x1={-w / 2 + rnd(id + k) * w} x2={-w / 2 + rnd(id + k) * w + 60} y1={-k * 52 - 13} y2={-k * 52 - 13} stroke="#9e9686" strokeWidth={4} />)}
      <path d={`M 0,${-h} L ${w * 0.08},${-h * 0.86} L ${w * 0.18},${-h * 0.62} L ${w * 0.27},${-h * 0.68} L ${w / 2},0 L 0,0 Z`} fill="#000" opacity={0.12} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y})`} opacity={opacity}>
      <defs><clipPath id={id}><path d={MPATH(w, h)} /></clipPath></defs>
      {Array.from({ length: 5 }, (_, i) => {
        const x0 = -w / 2 + (i * w) / 5;
        const dx = (i - 2) * split * 110, dy = split > 0 ? -Math.sin(split * Math.PI) * 30 : 0;
        return (
          <g key={i} transform={`translate(${dx} ${dy})`}>
            <clipPath id={`${id}s${i}`}><rect x={x0} y={-h - 10} width={w / 5 + 0.5} height={h + 20} /></clipPath>
            <g clipPath={`url(#${id}s${i})`}><g clipPath={`url(#${id})`}>{body}
              {split > 0.02 && <path d={`M ${x0},${-h} L ${x0},0 M ${x0 + w / 5},${-h} L ${x0 + w / 5},0`} stroke={INK} strokeWidth={14} />}</g><path d={MPATH(w, h)} fill="none" stroke={INK} strokeWidth={9} strokeLinejoin="round" /></g>
          </g>
        );
      })}
      {cut > 0 && Array.from({ length: 4 }, (_, i) => <line key={i} x1={-w / 2 + ((i + 1) * w) / 5} x2={-w / 2 + ((i + 1) * w) / 5} y1={0} y2={-h * clamp01(cut * 1.4 - i * 0.12)} stroke={ORANGE} strokeWidth={8} strokeDasharray="26 18" opacity={1 - split} />)}
    </g>
  );
};

const SFX: Sfx[] = [
  [W(5), "sfx_pencil", 0.3], [W(9), "sfx_whoosh", 0.1],
  [W(11) + 6, "sfx_pencil", 0.4], [W(12) + 6, "sfx_pencil", 0.4], [W(13) + 6, "sfx_pencil", 0.4],
  [W(18), "sfx_paper", 0.4], [W(22), "sfx_reveal_hit", 0.3], [T(23), "sfx_clock_fast", 0.3], [W(27), "sfx_crumple", 0.3],
  [W(34), "sfx_zip", 0.3], [W(36), "sfx_whoosh", 0.2], [W(40), "sfx_pencil", 0.4], [W(43), "sfx_pencil", 0.4],
  [W(49), "sfx_page", 0.4], [W(53), "sfx_paper", 0.3], [W(56), "sfx_heart_chime", 0.35],
  [W(62), "sfx_whoosh", 0.15], [W(64) + 8, "sfx_hand", 0.3], [W(67), "sfx_book", 0.2], [W(69), "sfx_book", 0.2],
  [W(71), "sfx_paper", 0.3], [W(75), "sfx_heart_chime", 0.3],
];

const SHOTS: ShotDef[] = [
  // 1 · Monday afternoon: Friday ringed on the calendar, a thin pile on the desk; phone in hand; "plenty of time" — a shrug
  { from: 0, to: T(11), z0: 1.02, z1: 1.08, fx: 1100, fy: 700, render: (f) => {
    const F = f, shrug = F > W(9) ? Math.sin(Math.PI * clamp01((F - W(9)) / 40)) : 0;
    return (
      <g transform={hand(F)}>
        <Room f={F} night={0.15} arc={0.4}>
          <Calendar x={1300} y={360} s={0.7} marks={[]} ring={eio(ramp(F, W(5) - 4, W(5) + 14))} />
          <Pile x={1350} y={880} n={3} seed="m1" />
        </Room>
        <You x={760} y={GROUND} s={1.25} facing={1} blink={blinkAt(F, 1)} mood={F < W(9) ? "neutral" : "happy"} look={F < W(5) + 20 ? [12, -8] : [4, 4]}
          armL={lerp(-10, -45, shrug)} elbowL={lerp(0, -100, shrug)} armR={lerp(70, 45, shrug)} elbowR={lerp(-60, 100, shrug)} holdR={shrug < 0.3 ? Phone : undefined} />
      </g>
    );
  } },
  // 2 · Tuesday, Wednesday, Thursday: each day gets crossed off
  { from: T(11), to: T(14), z0: 1.0, z1: 1.08, fx: 1280, fy: 700, render: (f) => {
    const F = f + T(11);
    const mk = (i: number) => (F < W(11 + i) ? 0 : eout(ramp(F, W(11 + i) + 2, W(11 + i) + 14)));
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={2.05} cx={1300} cy={380}><Room f={F} night={lerp(0.2, 0.7, ramp(F, T(11), T(14)))} desk={false} win={false}><Calendar x={1300} y={360} s={0.7} marks={[mk(0), mk(1), mk(2)]} /></Room></Scaled>
      </g>
    );
  } },
  // 3 · Thursday night: the assignment has become a paper mountain over the desk
  { from: T(14), to: T(23), z0: 1.1, z1: 1.0, fx: 1100, fy: 650, render: (f) => {
    const F = f + T(14);
    const g = eio(ramp(F, W(18), W(22) + 8));
    return (
      <g transform={hand(F)}>
        <Room f={F} night={1} arc={0.6} lamp={1}>
          <Mountain x={1450} y={880} w={lerp(260, 1100, g)} h={lerp(60, 820, g)} id="m3" />
        </Room>
        <You x={900} y={GROUND} s={1.25} facing={1} blink={blinkAt(F, 1)} mood={F < W(20) ? "neutral" : "worried"} look={[10, lerp(-4, -16, g)]} sweat={ramp(F, W(22), W(22) + 20)} headTilt={-g * 8} />
      </g>
    );
  } },
  // 4a · no sleep: the clock races, eyes half shut
  { from: T(23), to: T(25), z0: 1.04, z1: 1.1, fx: 1200, fy: 650, render: (f) => {
    const F = f + T(23);
    return (
      <g transform={hand(F)}>
        <Room f={F} night={1} lamp={1}>
          <Clock x={1150} y={330} hour={1 + ramp(F, T(23), T(25)) * 5} />
          <Mountain x={1500} y={880} w={900} h={640} id="m4" />
        </Room>
        <You x={1000} y={GROUND} s={1.25} facing={1} blink={0.45} mood="sad" look={[10, 12]} armR={64 + Math.sin(F * 0.9) * 6} elbowR={-50} holdR={Pencil} headTilt={Math.max(0, Math.sin(F * 0.1)) * 10} />
      </g>
    );
  } },
  // 4b · the hand-in: you hold out half a torn page; the teacher's face falls
  { from: T(25), to: T(30), z0: 1.03, z1: 1.09, fx: 1280, fy: 700, render: (f) => {
    const F = f + T(25);
    const reach = eout(ramp(F, W(27), W(27) + 14));
    return (
      <g transform={hand(F)}>
        <Classroom f={F} />
        <Teacher x={1600} mood={F < W(29) ? "neutral" : "worried"} F={F} />
        <You x={1050} y={GROUND} s={1.2} facing={1} blink={0.6} mood="sad" look={[10, 6]} armR={lerp(10, 80, reach)} elbowR={0}
          holdR={reach > 0.1 ? <g transform="translate(20 -30) scale(0.8)"><Sheet torn /></g> : undefined} />
      </g>
    );
  } },
  // 5 · next time: Monday again, the mountain is still coming — so you cut it into five pieces
  { from: T(30), to: T(37), z0: 1.02, z1: 1.07, fx: 1280, fy: 700, render: (f) => {
    const F = f + T(30);
    return (
      <g transform={hand(F)}>
        <Room f={F} night={0.15} arc={0.4} desk={false}>
          <Calendar x={1300} y={300} s={0.55} marks={[]} />
          <Mountain x={1500} y={GROUND} w={1100} h={760} id="m5" opacity={lerp(0.35, 1, ramp(F, T(30), W(32)))} cut={ramp(F, W(34), W(36))} split={eout(ramp(F, W(36), W(36) + 18))} />
        </Room>
        <You x={600} y={GROUND} s={1.25} facing={1} blink={blinkAt(F, 1)} mood={F < W(34) ? "neutral" : "sly"} look={[10, -6]}
          armR={F > W(33) && F < W(36) + 10 ? 120 : 10} elbowR={F > W(33) && F < W(36) + 10 ? -10 : 0} />
        <Glint x={1500} y={600} t={ramp(F, W(36) + 4, W(36) + 24)} r={60} />
      </g>
    );
  } },
  // 6 · one piece on Monday, another on Tuesday: ticks on the calendar, the pieces on the floor go down one by one
  { from: T(37), to: T(44), z0: 1.02, z1: 1.07, fx: 1200, fy: 760, render: (f) => {
    const F = f + T(37);
    const t1 = ramp(F, W(40), W(40) + 14), t2 = ramp(F, W(43), W(43) + 14);
    const left = 5 - (F > W(39) ? 1 : 0) - (F > W(42) ? 1 : 0);
    return (
      <g transform={hand(F)}>
        <Room f={F} night={F < W(41) ? 0.2 : 0.3} arc={0.5}>
          <Calendar x={1300} y={330} s={0.6} marks={[t1 > 0 ? 2 + t1 : 0, t2 > 0 ? 2 + t2 : 0]} ring={1} />
          <Pile x={1450} y={880} n={(F > W(39) ? 4 : 0) + (F > W(42) ? 4 : 0)} tidy seed="d6" />
          {Array.from({ length: left }, (_, i) => <Pile key={i} x={260 + i * 150} y={GROUND} n={4} w={120} tidy />)}
        </Room>
        <You x={1100} y={GROUND} s={1.25} facing={1} blink={blinkAt(F, 1)} mood="neutral" look={[10, 12]} armR={64 + Math.sin(F * 0.9) * 5} elbowR={-50} holdR={Pencil} />
      </g>
    );
  } },
  // 7 · each piece fits in one afternoon: the sun crosses the window while you write, then the piece goes onto the done pile
  { from: T(44), to: T(50), z0: 1.0, z1: 1.06, fx: 1100, fy: 700, render: (f) => {
    const F = f + T(44);
    const p = ramp(F, T(44), W(49));
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.25} cx={1100} cy={700}>
          <Room f={F} night={lerp(0.05, 0.55, p)} arc={lerp(0.15, 0.95, p)}>
            <Pile x={1450} y={880} n={8 + (F > W(49) ? 4 * eout(ramp(F, W(49), W(49) + 10)) : 0)} tidy seed="d7" />
          </Room>
          <You x={1100} y={GROUND} s={1.25} facing={1} blink={blinkAt(F, 1)} mood={F < W(48) ? "neutral" : "happy"} look={[10, 12]} armR={64 + Math.sin(F * 0.9) * 5} elbowR={-50} holdR={Pencil} />
        </Scaled>
      </g>
    );
  } },
  // 8 · Friday: you hand in the full tidy stack; behind you the ghost of the mountain fades away
  { from: T(50), to: T(57), z0: 1.03, z1: 1.09, fx: 1280, fy: 700, render: (f) => {
    const F = f + T(50);
    const reach = eout(ramp(F, W(51), W(51) + 16)), gone = ramp(F, W(53), W(56) + 6);
    return (
      <g transform={hand(F)}>
        <Classroom f={F} />
        <Mountain x={500} y={GROUND} w={lerp(800, 500, gone)} h={lerp(700, 300, gone)} id="m8" opacity={0.35 * (1 - gone)} />
        <Teacher x={1600} mood={F < W(53) ? "neutral" : "happy"} F={F} />
        <You x={1050} y={GROUND} s={1.2} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[10, 6]} armR={lerp(10, 80, reach)} elbowR={0}
          holdR={reach > 0.1 ? <g transform="translate(40 -20) scale(0.6)"><Pile x={0} y={40} n={8} tidy /></g> : undefined} />
        <Glint x={1330} y={640} t={ramp(F, W(56), W(56) + 20)} r={60} />
      </g>
    );
  } },
  // 9 · mountains aren't climbed in one jump (you jump and fall back) — they're climbed step by step (steps appear, you walk up)
  { from: T(57), to: T(70), z0: 1.02, z1: 1.08, fx: 1100, fy: 760, render: (f) => {
    const F = f + T(57);
    const jump = F > W(61) && F < W(64) + 12 ? Math.sin(Math.PI * clamp01((F - W(61)) / (W(64) + 12 - W(61)))) * 220 : 0;
    const steps = Array.from({ length: 9 }, (_, i) => ({ x: 640 + i * 120, y: GROUND - 40 - i * 80, t: pop(F, W(65) + i * 9, 10) }));
    const climbing = ramp(F, W(66), W(69) + 30) * 5;
    const k = Math.floor(climbing), u = climbing - k;
    const sx = k >= 0 && F > W(66) ? lerp(steps[k].x, steps[Math.min(8, k + 1)].x, u) : 520;
    const sy = F > W(66) ? lerp(steps[k].y, steps[Math.min(8, k + 1)].y, eio(u)) - Math.sin(u * Math.PI) * 30 : GROUND;
    return (
      <g transform={hand(F)}>
        <rect width={VW} height={VH} fill="#2b2d4a" />
        <circle cx={2100} cy={300} r={60} fill="#ffd6a0" opacity={0.9} />
        <path d={`M 200,${GROUND} L 900,700 L 1150,820 L 1700,260 L 1900,420 L 2500,${GROUND} Z`} fill="#3f4a6e" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
        <path d="M 1700,260 L 1580,380 L 1640,370 L 1700,420 L 1760,370 L 1820,390 Z" fill="#e9eef7" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1d2036" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
        {steps.map((s, i) => s.t > 0.01 && <rect key={i} x={s.x - 60} y={s.y} width={130} height={40} rx={6} fill="#b7a58a" stroke={INK} strokeWidth={6} transform={`translate(${s.x} ${s.y}) scale(${s.t}) translate(${-s.x} ${-s.y})`} />)}
        <You x={F > W(66) ? sx : 520} y={F > W(66) ? sy : GROUND - jump} s={0.9} facing={1} blink={blinkAt(F, 1)} walk={F > W(66) && u > 0.05 && u < 0.95 ? F * 0.4 : 0}
          mood={F < W(64) + 10 ? "neutral" : F < W(66) ? "sad" : "happy"} look={[10, -10]} armL={jump > 20 ? 150 : -10} armR={jump > 20 ? 160 : 10} />
      </g>
    );
  } },
  // 10 · close-up: you hold out one small piece to the viewer — what's your first step today?
  { from: T(70), to: COMP_FRAMES, z0: 1.02, z1: 1.08, fx: 1250, fy: 620, render: (f) => {
    const F = f + T(70);
    const up = eout(ramp(F, W(71), W(71) + 16));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.6} cx={1300} cy={600}><Room f={F} night={0.45} arc={0.8}><Calendar x={1300} y={360} s={0.7} marks={[]} ring={1} /><Pile x={1350} y={880} n={3} /></Room></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.25} />
        <You x={1500} y={1640} s={2.6} facing={-1} blink={blinkAt(F, 1)} mood={F < W(72) ? "neutral" : "happy"} look={F < W(71) ? [10, -4] : [0, 0]}
          armR={lerp(20, 92, up)} elbowR={lerp(0, -30, up)} holdR={up > 0.05 ? <g transform={`translate(0 -20) scale(${0.55 * up})`}><Pile x={0} y={60} n={5} w={180} tidy /></g> : undefined} />
        <Glint x={1060} y={540} t={ramp(F, W(75), W(75) + 20)} r={60} />
      </g>
    );
  } },
];

export const MontanaFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, COMP_FRAMES - 18, COMP_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#191624" }}>
      <Soundtrack total={COMP_FRAMES} voice={staticFile("projects/la-montana/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={COMP_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <Defs />
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};
export { mix, keys, lerp, rnd };
export const MountainThumb: React.FC = () => <Mountain x={1550} y={1230} w={1500} h={1000} id="mt" />;
