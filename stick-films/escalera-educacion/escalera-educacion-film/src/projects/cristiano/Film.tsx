import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { blinkAt, Captions, clamp01, eio, eout, Figure, FigureProps, Glint, INK, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW } from "./kit";
import { Defs, GOLD, GROUND, hand, Motes, PAPER, Room, Scaled, Thought, Window } from "./common";
import { CHUNKS, VOICE_END, W, WORDS } from "./words";

// "Cristiano" (16:9, Spanish): the boyhood of Cristiano Ronaldo, told as a stick-figure film. Cast: the boy / player (red shirt; a 7 once he is grown),
// his mother (purple, bun), two kids who laugh, a doctor. Public, widely reported facts only (see BRIEF.md): at 12 he left Madeira alone for Lisbon;
// teased for his accent, homesick, cried at night; at 15 a racing heart and an operation; came back training harder than anyone — first in, last out.
// Five Ballon d'Or awards, more than 900 official goals. No club crests or logos. Ends with him holding the ball out to the viewer.
export const COMP_FRAMES = VOICE_END + 100;
const T = (i: number) => W(i) - 4;
const RED = "#c8323a", MUM = "#6b5a8a", FIELD = "#3f7d4a";
const Cris: React.FC<Omit<FigureProps, "coat"> & { seven?: boolean }> = ({ seven, ...p }) => {
  const s = p.s ?? 1;
  return (
    <g>
      <Figure {...p} coat={RED} hair="tuft" />
      {seven && <text x={p.x} y={p.y - (198 + (p.bob ?? 0)) * s} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={70 * s} fill="#f6f1e6">7</text>}
    </g>
  );
};
const Suitcase = <g transform="translate(-6 30)"><rect x={-46} y={0} width={92} height={70} rx={10} fill="#8a5a3a" stroke={INK} strokeWidth={6} /><path d="M -16,0 L -16,-12 L 16,-12 L 16,0" fill="none" stroke={INK} strokeWidth={6} /><line x1={-46} y1={30} x2={46} y2={30} stroke={INK} strokeWidth={4} /></g>;
const Ball: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 30, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <circle r={r} fill="#fbfbf8" stroke={INK} strokeWidth={5} />
    <path d={`M 0,${-r * 0.35} l ${r * 0.33},${r * 0.24} l ${-r * 0.13},${r * 0.38} l ${-r * 0.4},0 l ${-r * 0.13},${-r * 0.38} z`} fill={INK} />
    <path d={`M 0,${-r * 0.35} L 0,${-r} M ${r * 0.33},${-r * 0.11} L ${r * 0.95},${-r * 0.3} M ${-r * 0.33},${-r * 0.11} L ${-r * 0.95},${-r * 0.3} M ${r * 0.2},${r * 0.27} L ${r * 0.55},${r * 0.8} M ${-r * 0.2},${r * 0.27} L ${-r * 0.55},${r * 0.8}`} stroke={INK} strokeWidth={3} />
  </g>
);
const Tear: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => t <= 0 || t >= 1 ? null : (
  <path d={`M ${x},${y + t * 90} q -10,16 0,22 q 10,-6 0,-22 z`} fill="#8fd0ff" stroke={INK} strokeWidth={3} opacity={1 - Math.max(0, t - 0.8) * 5} />
);
const Heart: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={110} fill="url(#redGlow)" style={{ mixBlendMode: "screen" }} />
    <path d="M 0,40 C -70,-10 -50,-70 0,-36 C 50,-70 70,-10 0,40 Z" fill="#e5454f" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
);
const Monitor: React.FC<{ x: number; y: number; F: number; fast: number }> = ({ x, y, F, fast }) => {
  const per = lerp(60, 22, fast);
  const pts = Array.from({ length: 80 }, (_, i) => { const ph = ((i * 8 + F * 6) % per) / per; const v = ph < 0.1 ? -Math.sin(ph * 10 * Math.PI) * 60 : ph < 0.16 ? Math.sin((ph - 0.1) * 16 * Math.PI) * 25 : 0; return `${i * 8},${v}`; });
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-30} y={-110} width={700} height={220} rx={16} fill="#11161f" stroke={INK} strokeWidth={8} />
      <path d={`M ${pts.join(" L ")}`} fill="none" stroke="#5ff28a" strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};
const Island: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect width={VW} height={VH} fill="#f2b27c" />
    <rect y={0} width={VW} height={500} fill="#9cc8ff" opacity={0.7} />
    <circle cx={1900} cy={520} r={90} fill="#ffe08a" />
    <rect y={760} width={VW} height={VH - 760} fill="#2f6f9a" />
    {Array.from({ length: 12 }, (_, k) => <path key={k} d={`M ${((k * 230 + f * 2) % 2800) - 200},${820 + (k % 4) * 90} q 30,-14 60,0`} stroke="#9fd2f0" strokeWidth={5} fill="none" opacity={0.6} />)}
    <path d="M 0,900 Q 300,560 700,620 Q 1000,660 1200,1000 L 1200,1440 L 0,1440 Z" fill="#5f8a4a" stroke={INK} strokeWidth={9} />
    <path d="M 0,1060 L 1350,1060 L 1350,1440 L 0,1440 Z" fill="#c9a874" />
    <g transform="translate(420 720)"><rect x={-90} y={-130} width={180} height={130} fill={PAPER} stroke={INK} strokeWidth={7} /><path d="M -110,-130 L 0,-210 L 110,-130 Z" fill="#c8473c" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><rect x={-24} y={-70} width={48} height={70} fill="#6b5442" stroke={INK} strokeWidth={5} /></g>
    <path d="M 1350,1060 L 2560,1060" stroke={INK} strokeWidth={8} />
    <rect x={1350} y={1060} width={1210} height={30} fill="#7a5a3e" stroke={INK} strokeWidth={6} />
  </g>
);
const City: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect width={VW} height={VH} fill="#151a33" />
    {Array.from({ length: 40 }, (_, k) => <circle key={"s" + k} cx={rnd("st" + k) * VW} cy={rnd("sy" + k) * 400} r={2 + rnd("sr" + k) * 2} fill="#dfe6ff" opacity={0.5} />)}
    {Array.from({ length: 14 }, (_, k) => { const h = 450 + rnd("cb" + k) * 500; const x = k * 190 - 30; return <g key={k}><rect x={x} y={GROUND - h} width={180} height={h} fill={mix("#262c4f", "#1d2240", rnd("cc" + k))} stroke={INK} strokeWidth={6} />{Array.from({ length: Math.floor(h / 90) }, (_, j) => [0, 1, 2].map((c) => rnd(`w${k}-${j}-${c}`) > 0.55 && <rect key={j + "-" + c} x={x + 22 + c * 54} y={GROUND - h + 30 + j * 90} width={30} height={40} fill="#ffcf7a" opacity={0.75} />))}</g>; })}
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#14172a" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <Motes f={f} x={0} y={300} w={VW} h={800} seed="city" n={14} />
  </g>
);
// training ground: sky from dawn (0) to night (1), goal on the right, floodlight on when night
const Pitch: React.FC<{ f: number; night: number; goal?: boolean; lights?: number }> = ({ f, night, goal = true, lights = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={night < 0.5 ? mix("#f5b98a", "#9cc8ff", 1 - night * 2) : mix("#9cc8ff", "#10142a", (night - 0.5) * 2)} />
    {night < 0.5 ? <circle cx={300} cy={lerp(560, 300, 1 - night * 2)} r={70} fill="#ffe08a" opacity={0.9} /> : <circle cx={2200} cy={260} r={50} fill="#cfd8ff" opacity={(night - 0.5) * 2} />}
    <rect y={620} width={VW} height={200} fill={mix("#3a5a6a", "#151a2e", night)} />
    {Array.from({ length: 60 }, (_, k) => <rect key={k} x={k * 44} y={660} width={34} height={20} fill={mix("#567a8a", "#1d2338", night)} />)}
    <rect y={820} width={VW} height={VH - 820} fill={mix(FIELD, "#1f3a26", night * 0.7)} />
    {Array.from({ length: 6 }, (_, k) => <rect key={k} x={k * 460} y={820} width={230} height={VH - 820} fill="#000" opacity={0.05} />)}
    <path d={`M 0,${GROUND - 40} L ${VW},${GROUND - 40}`} stroke="#f6f1e6" strokeWidth={6} opacity={0.4} />
    {goal && <g>
      <path d={`M 2080,${GROUND} L 2080,${GROUND - 340} L 2460,${GROUND - 340} L 2460,${GROUND}`} fill="none" stroke="#f6f1e6" strokeWidth={14} />
      {Array.from({ length: 8 }, (_, k) => <line key={k} x1={2080 + k * 54} y1={GROUND - 340} x2={2080 + k * 54} y2={GROUND} stroke="#f6f1e6" strokeWidth={3} opacity={0.5} />)}
      {Array.from({ length: 7 }, (_, k) => <line key={"h" + k} x1={2080} y1={GROUND - 340 + k * 50} x2={2460} y2={GROUND - 340 + k * 50} stroke="#f6f1e6" strokeWidth={3} opacity={0.5} />)}
    </g>}
    {lights > 0.01 && <g>
      <rect x={160} y={140} width={24} height={680} fill="#3a3f52" stroke={INK} strokeWidth={6} /><rect x={100} y={100} width={150} height={70} rx={8} fill="#fffbe6" stroke={INK} strokeWidth={6} />
      <g style={{ mixBlendMode: "screen" }} opacity={lights}><path d={`M 120,170 L 230,170 L 1700,${GROUND} L 300,${GROUND} Z`} fill="url(#lightCone)" /></g>
    </g>}
    <Motes f={f} x={0} y={200} w={VW} h={900} seed="pitch" n={12} />
  </g>
);
const Stadium: React.FC<{ f: number; flash?: number }> = ({ f, flash = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill="#0d1124" />
    {[0, 1, 2].map((r) => <path key={r} d={`M 0,${300 + r * 170} Q 1280,${200 + r * 170} 2560,${300 + r * 170} L 2560,${470 + r * 170} Q 1280,${370 + r * 170} 0,${470 + r * 170} Z`} fill={mix("#1c2242", "#262d55", r / 2)} />)}
    {Array.from({ length: 260 }, (_, k) => { const x = rnd("cx" + k) * VW, r = Math.floor(rnd("cr" + k) * 3); const y = 330 + r * 170 + rnd("cy" + k) * 110 - Math.sin((x / VW) * Math.PI) * 100; return <circle key={k} cx={x} cy={y} r={7} fill={["#c8323a", "#2f7a4a", "#f6f1e6", "#ffcf5a"][k % 4]} opacity={0.65} />; })}
    {Array.from({ length: 18 }, (_, k) => { const on = (Math.floor(f / 4) + k * 7) % 11 === 0 || flash > rnd("fl" + k); return on ? <circle key={"f" + k} cx={rnd("fx" + k) * VW} cy={360 + rnd("fy" + k) * 420} r={14} fill="#ffffff" /> : null; })}
    {[300, 2260].map((x) => <g key={x} style={{ mixBlendMode: "screen" }}><circle cx={x} cy={120} r={260} fill="url(#goldGlow)" opacity={0.6} /><rect x={x - 90} y={90} width={180} height={60} rx={8} fill="#fffbe6" /></g>)}
    <rect y={820} width={VW} height={VH - 820} fill="#2f6b3c" />
    {Array.from({ length: 6 }, (_, k) => <rect key={k} x={k * 460} y={820} width={230} height={VH - 820} fill="#000" opacity={0.06} />)}
    <Motes f={f} x={0} y={100} w={VW} h={1000} seed="stad" n={20} color="#ffffff" />
  </g>
);
// kick: ball leaves the foot at t0 and flies into the goal (lands in the net); returns [x, y, rot, visible]
const kickBall = (F: number, t0: number, fromX: number): [number, number, number] => {
  const u = clamp01((F - t0) / 20);
  if (F < t0) return [fromX + 70, GROUND - 30, 0];
  const tx = 2300, ty = GROUND - 170 - ((t0 * 37) % 120);
  if (u < 1) return [lerp(fromX + 70, tx, u), lerp(GROUND - 30, ty, u) - 260 * 4 * u * (1 - u), u * 720];
  const v = clamp01((F - t0 - 20) / 10);
  return [tx + v * 50, lerp(ty, GROUND - 30, v), 720];
};
const kickLeg = (F: number, t0: number) => (F > t0 - 10 && F < t0 + 8 ? lerp(-Math.PI / 2, Math.PI / 2, eio(ramp(F, t0 - 10, t0 + 2))) : 0);

const SFX: Sfx[] = [
  [W(1), "sfx_whoosh", 0.1], [W(5), "sfx_zip", 0.3], [W(14), "sfx_whoosh", 0.12],
  [W(20), "sfx_giggle", 0.45], [W(24), "sfx_whoosh", 0.12], [W(28), "sfx_breath", 0.3],
  [W(36), "sfx_heart_chime", 0.0], [W(37), "sfx_clock_fast", 0.3], [W(41), "sfx_reveal_hit", 0.25],
  [W(49), "sfx_whoosh", 0.15], [W(51) + 10, "sfx_hand", 0.35], [W(53) + 10, "sfx_hand", 0.35],
  [W(56), "sfx_hand", 0.3], [W(59) + 6, "sfx_hand", 0.3], [W(61) + 6, "sfx_hand", 0.3],
  [W(64), "sfx_whoosh", 0.15], [W(66), "sfx_reveal_hit", 0.35], [W(67), "sfx_heart_chime", 0.3],
  [W(68), "sfx_coin", 0.3], [W(69), "sfx_coin", 0.3], [W(71), "sfx_coin", 0.3], [W(74), "sfx_flutter", 0.35],
  [W(79), "sfx_whoosh", 0.12], [W(81), "sfx_hand", 0.3], [W(83), "sfx_hand", 0.3],
  [W(85), "sfx_whoosh", 0.12], [W(88), "sfx_heart_chime", 0.3],
];

const SHOTS: ShotDef[] = [
  // 1 · twelve years old, a small island, a suitcase: the boy on the quay, his mother waving from the house
  { from: 0, to: T(8), z0: 1.02, z1: 1.1, fx: 1500, fy: 800, render: (f) => (
    <g transform={hand(f)}>
      <Island f={f} />
      <Figure x={560} y={720} s={0.45} facing={1} coat={MUM} hair="bun" hairColor="#3a2a22" mood="sad" blink={blinkAt(f, 3)} armR={f > W(5) ? 150 + Math.sin(f * 0.3) * 20 : 10} />
      <Cris x={1700} y={1060} s={0.85} facing={-1} blink={blinkAt(f, 1)} mood="neutral" look={[10, -6]} armR={20} holdR={f > W(5) - 4 ? <g transform={`scale(${pop(f, W(5) - 4, 10)})`}>{Suitcase}</g> : undefined} />
    </g>
  ) },
  // 2 · he goes alone to the big city, to play football: small among the towers, suitcase and ball
  { from: T(8), to: T(19), z0: 1.0, z1: 1.06, fx: 1280, fy: 800, render: (f) => {
    const F = f + T(8);
    return (
      <g transform={hand(F)}>
        <City f={F} />
        <Cris x={lerp(300, 1600, ramp(F, T(8), T(19)))} y={GROUND} s={0.85} facing={1} walk={F * 0.3} blink={blinkAt(F, 1)} mood={F < W(15) ? "worried" : "neutral"} look={F > W(13) && F < W(16) ? [6, -16] : [10, 0]} armR={20} holdR={Suitcase} />
        <Ball x={lerp(300, 1600, ramp(F, T(8), T(19))) - 50} y={GROUND - 260} r={26} />
      </g>
    );
  } },
  // 3 · they laugh at his accent; he misses his family (the island in a thought cloud)
  { from: T(19), to: T(28), z0: 1.03, z1: 1.09, fx: 1200, fy: 760, render: (f) => {
    const F = f + T(19);
    const laugh = F > W(20) && F < W(24) ? Math.abs(Math.sin(F * 0.5)) * 8 : 0;
    return (
      <g transform={hand(F)}>
        <Pitch f={F} night={0.3} goal={false} />
        {[[1550, "#4b6a8a"], [1800, "#8a7a4b"]].map(([x, c], k) => (
          <Figure key={k} x={x as number} y={GROUND} s={0.9} facing={-1} coat={c as string} hair={k ? "none" : "tuft"} mood={F < W(24) + 10 ? "happy" : "neutral"} blink={blinkAt(F, 5 + k)} bob={laugh} look={[-10, 0]}
            armR={k === 0 && F > W(20) && F < W(24) ? 85 : 10} />
        ))}
        <Cris x={900} y={GROUND} s={0.85} facing={1} blink={blinkAt(F, 1)} mood="sad" look={F < W(24) ? [10, 4] : [-4, 14]} headTilt={F > W(24) ? 8 : 0} />
        <Thought x={600} y={420} k={pop(F, W(24), 12) * 1.5} flip>
          <g transform="scale(0.55) translate(-420 -690)"><path d="M 140,900 Q 300,560 700,620 Q 900,640 1000,900 Z" fill="#5f8a4a" stroke={INK} strokeWidth={9} /><g transform="translate(560 720)"><rect x={-90} y={-130} width={180} height={130} fill={PAPER} stroke={INK} strokeWidth={9} /><path d="M -110,-130 L 0,-210 L 110,-130 Z" fill="#c8473c" stroke={INK} strokeWidth={9} /></g><rect x={100} y={880} width={1000} height={50} fill="#2f6f9a" /></g>
        </Thought>
      </g>
    );
  } },
  // 4 · he cries at night: a small room, the moon, a tear
  { from: T(28), to: T(32), z0: 1.5, z1: 1.62, fx: 1110, fy: 700, render: (f) => {
    const F = f + T(28);
    return (
      <g transform={hand(F, 4)}>
        <Room f={F} night={1} desk={false} />
        <rect x={700} y={990} width={900} height={110} rx={14} fill="#4a3b5a" stroke={INK} strokeWidth={8} /><path d="M 700,1100 L 700,1230 M 1600,1100 L 1600,1230" stroke={INK} strokeWidth={12} />
        <Cris x={1120} y={1000} s={0.85} facing={-1} blink={0.6} mood="sad" look={[6, 14]} headTilt={10} bob={-110} />
        <path d="M 760,940 Q 1150,880 1580,950 L 1580,1010 L 760,1010 Z" fill="#6f8fb5" stroke={INK} strokeWidth={7} />
        <Tear x={1120 - 21 * 0.85 - 6} y={1000 - (352 - 110) * 0.85 + 6} t={ramp(F, W(28), W(28) + 40)} />
        <Tear x={1120 - 21 * 0.85 - 6} y={1000 - (352 - 110) * 0.85 + 6} t={ramp(F, W(30), W(30) + 40)} />
      </g>
    );
  } },
  // 5 · at fifteen, his heart beats too fast: close-up, a racing heart, the monitor line jumping
  { from: T(32), to: T(40), z0: 1.02, z1: 1.1, fx: 1280, fy: 700, render: (f) => {
    const F = f + T(32), fast = ramp(F, W(36), W(38));
    const beat = 1 + Math.max(0, Math.sin(F * lerp(0.2, 0.75, fast))) * lerp(0.06, 0.18, fast);
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.5} cx={1280} cy={760}><Pitch f={F} night={0.4} goal={false} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.35} />
        <Monitor x={1560} y={300} F={F} fast={fast} />
        <Cris x={1000} y={1750} s={2.4} facing={1} blink={blinkAt(F, 1)} mood={F < W(36) ? "neutral" : "worried"} sweat={fast} look={[0, 10]} />
        <Heart x={1060} y={1180} s={beat * 1.3} />
      </g>
    );
  } },
  // 6 · an operation; nobody knows if he'll play again: hospital bed, the doctor, his mother; the line calms
  { from: T(40), to: T(49), z0: 1.02, z1: 1.07, fx: 1200, fy: 760, render: (f) => {
    const F = f + T(40);
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#cfe0e8" />
        {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke="#c2d4de" strokeWidth={10} />)}
        <rect y={GROUND} width={VW} height={VH - GROUND} fill="#9fb3bf" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
        <Monitor x={1500} y={400} F={F} fast={1 - ramp(F, W(41), W(41) + 40)} />
        <rect x={600} y={960} width={900} height={110} rx={14} fill="#f6f6f2" stroke={INK} strokeWidth={8} /><path d="M 600,1070 L 600,1230 M 1500,1070 L 1500,1230" stroke={INK} strokeWidth={12} />
        <Cris x={1000} y={970} s={0.85} facing={-1} blink={F < W(42) ? 0.1 : blinkAt(F, 1)} mood="neutral" look={[6, -10]} bob={-110} />
        <path d="M 660,910 Q 1050,850 1480,920 L 1480,980 L 660,980 Z" fill="#a8c8e8" stroke={INK} strokeWidth={7} />
        <Figure x={1750} y={GROUND} s={1.1} facing={-1} coat="#ffffff" labCoat hair="none" glasses mood={F < W(43) ? "neutral" : "worried"} blink={blinkAt(F, 4)} look={[-10, 6]}
          armL={F > W(44) ? -45 : -10} elbowL={F > W(44) ? -100 : 0} armR={F > W(44) ? 45 : 10} elbowR={F > W(44) ? 100 : 0} />
        <Figure x={400} y={GROUND} s={1.0} facing={1} coat={MUM} hair="bun" hairColor="#3a2a22" mood="worried" blink={blinkAt(F, 3)} look={[10, 8]} />
      </g>
    );
  } },
  // 7 · he comes back, and trains more than anyone: kick after kick into the net
  { from: T(49), to: T(55), z0: 1.02, z1: 1.08, fx: 1500, fy: 800, render: (f) => {
    const F = f + T(49);
    const t0 = [W(50), W(51) + 10, W(53) + 10].filter((t) => F >= t - 12).pop() ?? W(50);
    const [bx, by, br] = kickBall(F, t0, 900);
    return (
      <g transform={hand(F)}>
        <Pitch f={F} night={0.25} />
        <Cris x={900} y={GROUND} s={1.0} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[12, 4]} walk={kickLeg(F, t0)} armL={-40} armR={30} />
        <Ball x={bx} y={by} rot={br} />
        {Array.from({ length: Math.min(6, Math.floor((F - T(49)) / 22)) }, (_, k) => <Ball key={k} x={2140 + (k % 3) * 90} y={GROUND - 30 - Math.floor(k / 3) * 50} r={26} />)}
      </g>
    );
  } },
  // 8 · first to arrive (dawn, empty pitch, he walks in) … last to leave (night, the others go, he keeps kicking under the floodlight)
  { from: T(55), to: T(63), z0: 1.02, z1: 1.07, fx: 1280, fy: 800, render: (f) => {
    const F = f + T(55), night = F < W(59) - 4 ? 0 : 1;
    const t0 = [W(59) + 6, W(61) + 6].filter((t) => F >= t - 12).pop() ?? W(59) + 6;
    const [bx, by, br] = kickBall(F, t0, 1000);
    return (
      <g transform={hand(F)}>
        <Pitch f={F} night={night} lights={night} />
        {night === 0 ? <Cris x={lerp(-100, 1000, eout(ramp(F, T(55), W(58))))} y={GROUND} s={1.0} facing={1} walk={F < W(58) ? F * 0.3 : 0} blink={blinkAt(F, 1)} mood="happy" look={[10, 0]} armR={20} holdR={<g transform="translate(0 20)"><Ball x={0} y={0} r={28} /></g>} />
          : <g>
            {[0, 1, 2].map((k) => <Figure key={k} x={lerp(600 - k * 160, -300 - k * 160, ramp(F, W(59), W(62) + 10))} y={GROUND} s={0.85} facing={-1} coat={["#4b6a8a", "#8a7a4b", "#5d7d5a"][k]} hair={k === 1 ? "none" : "tuft"} walk={F * 0.3 + k} mood="neutral" blink={blinkAt(F, 6 + k)} />)}
            <Cris x={1000} y={GROUND} s={1.0} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[12, 4]} walk={kickLeg(F, t0)} armL={-40} armR={30} />
            <Ball x={bx} y={by} rot={br} />
          </g>}
      </g>
    );
  } },
  // 9 · that boy… is Cristiano Ronaldo: a packed stadium, flashes, the grown player jumps, spins and lands arms wide
  { from: T(63), to: T(68), z0: 1.0, z1: 1.1, fx: 1280, fy: 760, render: (f) => {
    const F = f + T(63), j = ramp(F, W(65), W(66) + 6);
    const up = Math.sin(Math.PI * j) * 160, land = F > W(66) + 6;
    return (
      <g transform={hand(F)}>
        <Stadium f={F} flash={land ? 0.6 : 0} />
        <g transform={`translate(1280 ${GROUND}) scale(${j > 0 && j < 1 ? Math.cos(j * Math.PI * 2) : 1} 1) translate(-1280 ${-GROUND})`}>
          <Cris x={1280} y={GROUND - up} s={1.3} facing={-1} seven blink={blinkAt(F, 1)} mood={land ? "happy" : "neutral"} look={[0, 0]}
            armL={land ? -75 : -10} elbowL={0} armR={land ? 75 : 10} elbowR={0} />
        </g>
        <Glint x={1100} y={500} t={ramp(F, W(66) + 6, W(66) + 26)} r={80} />
      </g>
    );
  } },
  // 10 · five Ballon d'Or (five golden balls on a shelf) — more than nine hundred goals (the net fills up)
  { from: T(68), to: T(76), z0: 1.02, z1: 1.08, fx: 1280, fy: 700, render: (f) => {
    const F = f + T(68), n = Math.floor(lerp(0, 60, eio(ramp(F, W(72), W(75) + 20))));
    return (
      <g transform={hand(F)}>
        <Stadium f={F} />
        <rect x={420} y={520} width={980} height={30} rx={6} fill="#6b5442" stroke={INK} strokeWidth={7} />
        {Array.from({ length: 5 }, (_, k) => { const t = pop(F, W(68) + k * 6, 10); return t > 0.01 && <g key={k} transform={`translate(${520 + k * 195} 470) scale(${t})`}><circle r={150} fill="url(#goldGlow)" opacity={0.5} style={{ mixBlendMode: "screen" }} /><circle r={50} fill={GOLD} stroke={INK} strokeWidth={6} /><path d="M -30,-20 Q 0,-40 30,-20 M -46,8 Q 0,-8 46,8 M -30,34 Q 0,22 30,34" stroke="#c99a2a" strokeWidth={5} fill="none" /></g>; })}
        <path d={`M 1550,${GROUND} L 1550,780 L 2400,780 L 2400,${GROUND}`} fill="none" stroke="#f6f1e6" strokeWidth={16} />
        {Array.from({ length: 16 }, (_, k) => <line key={k} x1={1550 + k * 57} y1={780} x2={1550 + k * 57} y2={GROUND} stroke="#f6f1e6" strokeWidth={3} opacity={0.45} />)}
        {Array.from({ length: n }, (_, k) => <Ball key={k} x={1600 + (k % 13) * 60 + (Math.floor(k / 13) % 2) * 30} y={GROUND - 30 - Math.floor(k / 13) * 52} r={28} rot={k * 40} />)}
      </g>
    );
  } },
  // 11 · not just talent — practice, every day: the same kick as day and night flicker past
  { from: T(76), to: T(84), z0: 1.02, z1: 1.08, fx: 1280, fy: 800, render: (f) => {
    const F = f + T(76), cyc = Math.max(0, F - W(80)), period = 26;
    const night = F < W(80) ? 0.3 : (Math.floor(cyc / period) % 2 ? 0.95 : 0.15);
    const t0 = F < W(80) ? W(78) : W(80) + Math.floor(cyc / period) * period + 12;
    const [bx, by, br] = kickBall(F, t0, 1000);
    return (
      <g transform={hand(F)}>
        <Pitch f={F} night={night} lights={night > 0.5 ? 1 : 0} />
        <Cris x={1000} y={GROUND} s={1.1} facing={1} seven blink={blinkAt(F, 1)} mood="neutral" look={[12, 4]} walk={kickLeg(F, t0)} armL={-40} armR={30} />
        <Ball x={bx} y={by} rot={br} />
        {F > W(77) && F < W(80) && <Glint x={1000} y={GROUND - 520} t={ramp(F, W(78), W(79) + 10)} r={60} />}
      </g>
    );
  } },
  // 12 · close-up: he holds the ball out to the viewer — what will you practise today?
  { from: T(84), to: COMP_FRAMES, z0: 1.02, z1: 1.08, fx: 1250, fy: 620, render: (f) => {
    const F = f + T(84), up = eout(ramp(F, W(85), W(85) + 16));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.4} cx={1280} cy={600}><Stadium f={F} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.3} />
        <Cris x={1500} y={1640} s={2.6} facing={-1} seven blink={blinkAt(F, 1)} mood={F < W(86) ? "neutral" : "happy"} look={F < W(85) ? [10, -4] : [0, 0]}
          armR={lerp(20, 92, up)} elbowR={lerp(0, -30, up)} holdR={up > 0.05 ? <g transform={`translate(0 -30) scale(${up})`}><Ball x={0} y={0} r={36} /></g> : undefined} />
        <Glint x={1060} y={460} t={ramp(F, W(88), W(88) + 20)} r={60} />
      </g>
    );
  } },
];

export const CristianoFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, COMP_FRAMES - 18, COMP_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#191624" }}>
      <Soundtrack total={COMP_FRAMES} voice={staticFile("projects/cristiano/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={COMP_FRAMES} amb="amb_room_tone" ambVol={0.45} sfx={SFX.filter(([, , v]) => (v ?? 1) > 0)} />
      <Defs />
      <svg width={0} height={0} style={{ position: "absolute" }}><defs>
        <radialGradient id="redGlow"><stop offset="0" stopColor="#ff5a6a" stopOpacity="0.6" /><stop offset="1" stopColor="#ff5a6a" stopOpacity="0" /></radialGradient>
        <linearGradient id="lightCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffbe6" stopOpacity="0.45" /><stop offset="1" stopColor="#fffbe6" stopOpacity="0.05" /></linearGradient>
      </defs></svg>
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};
export const StadiumThumb: React.FC = () => <Stadium f={0} />;
export { Window, Cris, Ball };
