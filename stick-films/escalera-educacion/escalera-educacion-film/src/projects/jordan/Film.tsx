import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { blinkAt, CAPTION_FONT, Captions, clamp01, eio, eout, Figure, FigureProps, Glint, INK, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW } from "./kit";
import { Defs, GOLD, GROUND, hand, PAPER, Room, Scaled, Thought } from "./common";
import { armAt, Ball, Court, Hoop, RIM, throwAt, YX } from "./basket";
import { CHUNKS, VOICE_END, W, WORDS } from "./words";

// "Jordan" (16:9, Spanish): being left off the list. Cast: the teenager / player (red; a 23 once grown). Widely reported (BRIEF.md): at fifteen,
// in his second year of high school, Michael Jordan looked for his name on the varsity list and it wasn't there; he went home and cried; he trained
// harder, thinking of that list whenever he was tired; a year later he made the team. Six NBA championships. In a well-known line he said he missed
// more than 9,000 shots — and that is why he succeeded. No team logos. Ends with him holding the ball out.
export const COMP_FRAMES = VOICE_END + 100;
const T = (i: number) => W(i) - 4;
const RED = "#b8282f";
const MJ: React.FC<Omit<FigureProps, "coat"> & { num?: boolean }> = ({ num, ...p }) => {
  const s = p.s ?? 1;
  return <g><Figure {...p} coat={RED} coatDark="#5a1216" hair="none" />{num && <text x={p.x} y={p.y - (198 + (p.bob ?? 0)) * s} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={64 * s} fill="#ffffff" stroke={INK} strokeWidth={3 * s} paintOrder="stroke">23</text>}</g>;
};
const Tear: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => t <= 0 || t >= 1 ? null : (
  <path d={`M ${x},${y + t * 90} q -10,16 0,22 q 10,-6 0,-22 z`} fill="#8fd0ff" stroke={INK} strokeWidth={3} opacity={1 - Math.max(0, t - 0.8) * 5} />
);
// the team list pinned on a cork board: 12 name lines; `mine` (0..1) lights one line gold
const ListPaper: React.FC<{ mine?: number }> = ({ mine = 0 }) => (
  <g>
    <rect x={-170} y={-240} width={340} height={480} fill={PAPER} stroke={INK} strokeWidth={6} />
    <rect x={-120} y={-210} width={240} height={26} rx={6} fill="#3a3f52" />
    {Array.from({ length: 12 }, (_, k) => <g key={k}>
      {k === 7 && mine > 0 && <rect x={-150} y={-150 + k * 32 - 14} width={300} height={28} rx={6} fill={GOLD} opacity={mine} />}
      <line x1={-130} x2={-20 + rnd("ln" + k) * 120} y1={-150 + k * 32} y2={-150 + k * 32} stroke="#6b6f7a" strokeWidth={8} strokeLinecap="round" />
    </g>)}
    <circle cx={0} cy={-232} r={12} fill={RED} stroke={INK} strokeWidth={4} />
  </g>
);
const Hall: React.FC<{ f: number; mine?: number }> = ({ f, mine }) => (
  <g>
    <rect width={VW} height={VH} fill="#c9d3dc" />
    {Array.from({ length: 12 }, (_, k) => <g key={k}><rect x={k * 220 - (k > 4 ? -500 : 0)} y={420} width={200} height={GROUND - 420} fill="#4f78a8" stroke={INK} strokeWidth={6} /><path d={`M ${k * 220 - (k > 4 ? -500 : 0) + 30},${480} l 140,0 M ${k * 220 - (k > 4 ? -500 : 0) + 30},${500} l 140,0`} stroke="#2f4f78" strokeWidth={5} /></g>).filter((_, k) => k < 4 || k > 6)}
    <rect x={1010} y={240} width={720} height={600} rx={12} fill="#c49a6c" stroke={INK} strokeWidth={9} />
    {Array.from({ length: 40 }, (_, k) => <circle key={k} cx={1040 + rnd("ck" + k) * 660} cy={270 + rnd("cy" + k) * 540} r={3} fill="#9e7a52" />)}
    <g transform="translate(1370 540)"><ListPaper mine={mine} /></g>
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#8a96a3" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <rect width={VW} height={VH} fill="#000" opacity={0.08} />
  </g>
);

const SFX: Sfx[] = [
  [W(2), "sfx_paper", 0.3], [W(10), "sfx_reveal_hit", 0.3], [W(13), "sfx_phone_down", 0.3], [W(18), "sfx_breath", 0.3],
  [W(22) + 24, "sfx_hand", 0.3], [W(22) + 58, "sfx_hand", 0.3], [W(26) + 20, "sfx_hand", 0.3], [W(28), "sfx_breath", 0.3],
  [W(36), "sfx_paper", 0.3], [W(39) + 24, "sfx_flutter", 0.3],
  [W(44), "sfx_heart_chime", 0.4], [W(45), "sfx_hand", 0.3],
  [W(49) + 10, "sfx_whoosh", 0.2], [W(50), "sfx_reveal_hit", 0.4], [W(51), "sfx_coin", 0.3], [W(53), "sfx_coin", 0.3], [W(55), "sfx_coin", 0.3],
  ...Array.from({ length: 8 }, (_, k) => [W(57) + k * 14, "sfx_hand", 0.22] as Sfx),
  [W(69), "sfx_whoosh", 0.15], [W(70), "sfx_flutter", 0.4], [W(70) + 4, "sfx_heart_chime", 0.4],
  [W(72), "sfx_whoosh", 0.12], [W(77), "sfx_heart_chime", 0.3],
];

const SHOTS: ShotDef[] = [
  // 1 · fifteen: he looks for his name on the team list pinned to the board, finger running down the lines
  { from: 0, to: T(10), z0: 1.02, z1: 1.1, fx: 1250, fy: 640, render: (f) => {
    const scan = ramp(f, W(2), W(9) + 10);
    return (
      <g transform={hand(f)}>
        <Hall f={f} />
        <MJ x={900} y={GROUND} s={1.15} facing={1} blink={blinkAt(f, 1)} mood={f < W(7) ? "neutral" : "worried"} look={[12, lerp(-14, 6, scan)]}
          armR={f > W(2) - 6 ? lerp(115, 95, scan) : 10} elbowR={f > W(2) - 6 ? lerp(-20, 10, scan) : 0} />
      </g>
    );
  } },
  // 2 · it isn't there: close on the list, the mitten reaches the bottom line
  { from: T(10), to: T(12), z0: 1.6, z1: 1.75, fx: 1370, fy: 560, render: (f) => {
    const F = f + T(10);
    return (
      <g transform={hand(F, 3)}>
        <Hall f={F} />
        <circle cx={1300} cy={lerp(700, 760, ramp(F, T(10), W(11)))} r={22} fill="#fbfbf8" stroke={INK} strokeWidth={6} />
        <path d={`M 1300,${lerp(700, 760, ramp(F, T(10), W(11)))} L 1060,${lerp(820, 880, ramp(F, T(10), W(11)))}`} stroke={INK} strokeWidth={10} />
      </g>
    );
  } },
  // 3 · he shuts himself in his room… and cries
  { from: T(12), to: T(19), z0: 1.3, z1: 1.45, fx: 1150, fy: 720, render: (f) => {
    const F = f + T(12), door = eio(ramp(F, W(13), W(13) + 12));
    const hx = 1150, hy = GROUND - (352 - 20) * 1.1;
    return (
      <g transform={hand(F, 4)}>
        <Room f={F} night={0.9} lamp={0.4} desk={false} />
        <rect x={1700} y={500} width={300} height={730} fill="#ffe7a8" /><rect x={1700} y={500} width={lerp(40, 300, door)} height={730} fill="#5a4636" stroke={INK} strokeWidth={8} />
        <MJ x={hx} y={GROUND} s={1.1} facing={1} blink={F > W(17) ? 0.4 : blinkAt(F, 1)} mood="sad" look={[6, 16]} headTilt={14} bob={-20} armL={20} armR={-10} />
        <Tear x={hx + 21 * 1.1 + 10} y={hy - 20} t={ramp(F, W(18) - 4, W(18) + 36)} />
        <Tear x={hx - 21 * 1.1 + 18} y={hy - 18} t={ramp(F, W(18) + 10, W(18) + 50)} />
      </g>
    );
  } },
  // 4 · the next day he goes back to the court and trains harder than ever: shot after shot at dawn
  { from: T(19), to: T(31), z0: 1.02, z1: 1.08, fx: 1400, fy: 700, render: (f) => {
    const F = f + T(19);
    const shots = [W(22), W(22) + 34, W(26), W(26) + 34, W(29) + 8];
    const t0 = shots.filter((t) => F >= t - 14).pop() ?? shots[0];
    const k = shots.indexOf(t0);
    const [bx, by, br] = throwAt(F, t0, k % 2 ? "miss" : "in", 50);
    return (
      <g transform={hand(F)}>
        <Court f={F} dusk={0.1} />
        <Hoop swish={k % 2 ? 0 : ramp(F, t0 + 24, t0 + 44)} />
        <MJ x={YX} y={GROUND} s={1.2} facing={1} blink={blinkAt(F, 1)} mood="neutral" look={[12, -14]} sweat={ramp(F, W(27), W(30))} {...armAt(F, t0)} />
        <Ball x={bx} y={by} rot={br} />
      </g>
    );
  } },
  // 5 · every time he's tired he thinks of that list: hands on knees, the list floats up in a thought — he straightens and shoots
  { from: T(31), to: T(40), z0: 1.03, z1: 1.1, fx: 1100, fy: 700, render: (f) => {
    const F = f + T(31), tired = F < W(39) - 6, t0 = W(39) + 4;
    const [bx, by, br] = throwAt(F, t0, "in");
    return (
      <g transform={hand(F)}>
        <Court f={F} dusk={0.55} />
        <Hoop swish={ramp(F, t0 + 24, t0 + 44)} />
        <MJ x={YX} y={GROUND} s={1.2} facing={1} blink={blinkAt(F, 1)} mood={tired ? "sad" : "sly"} look={tired ? [8, 18] : [12, -14]} sweat={tired ? 1 : 0.4}
          headTilt={tired ? 20 : 0} bob={tired ? -30 : 0} {...(tired ? { armL: 25, armR: 25, elbowL: 0, elbowR: 0 } : armAt(F, t0))} />
        {F < t0 && <Ball x={tired ? 600 : bx} y={tired ? GROUND - 36 : by} rot={br} />}
        {F >= t0 && <Ball x={bx} y={by} rot={br} />}
        <Thought x={1300} y={380} k={F > W(36) && F < W(39) + 10 ? pop(F, W(36), 12) * 1.4 : 0}><g transform="scale(0.32)"><ListPaper /></g></Thought>
      </g>
    );
  } },
  // 6 · a year later… his name is there: the list again, one line lights up gold; he jumps
  { from: T(40), to: T(46), z0: 1.02, z1: 1.08, fx: 1250, fy: 640, render: (f) => {
    const F = f + T(40), mine = ramp(F, W(44), W(44) + 8), jump = F > W(45) ? Math.sin(Math.PI * clamp01((F - W(45)) / 18)) * 90 : 0;
    return (
      <g transform={hand(F)}>
        <Hall f={F} mine={mine} />
        <MJ x={900} y={GROUND - jump} s={1.2} facing={1} blink={blinkAt(F, 1)} mood={mine > 0.3 ? "happy" : "neutral"} look={[12, -4]} armR={F > W(45) ? 165 : F > W(42) ? 100 : 10} armL={F > W(45) ? -160 : -10} />
        <Glint x={1370} y={600} t={ramp(F, W(44), W(44) + 20)} r={60} />
      </g>
    );
  } },
  // 7 · that kid is Michael Jordan: grown, the 23, he flies to the rim and dunks — then six championship rings pop above
  { from: T(46), to: T(56), z0: 1.02, z1: 1.08, fx: 1400, fy: 640, render: (f) => {
    const F = f + T(46), j = ramp(F, W(48), W(50) + 4);
    const x = lerp(900, 1870, eio(j)), y = GROUND - Math.sin(Math.PI * Math.min(1, j * 1.1)) * 340;
    const dunk = F > W(50) - 2;
    return (
      <g transform={hand(F)}>
        <Court f={F} dusk={0.95} />
        <rect width={VW} height={VH} fill="#05070d" opacity={0.2} />
        <Hoop swish={ramp(F, W(50) - 2, W(50) + 18)} />
        <MJ x={F > W(50) + 10 ? 1700 : x} y={F > W(50) + 10 ? GROUND : y} s={1.25} facing={1} num blink={blinkAt(F, 1)} mood={dunk ? "happy" : "neutral"} look={[12, -14]} armR={j > 0.1 ? 170 : 20} armL={-30} walk={j > 0 && j < 1 ? 1.2 : 0} />
        {j < 1 && j > 0 && <Ball x={x + 60} y={y - 640} />}
        {Array.from({ length: 6 }, (_, k) => { const t = pop(F, W(51) + k * 6, 10); return t > 0.01 && <g key={k} transform={`translate(${520 + k * 250} 250) scale(${t})`}><circle r={110} fill="url(#goldGlow)" opacity={0.5} style={{ mixBlendMode: "screen" }} /><circle r={52} fill="none" stroke={INK} strokeWidth={28} /><circle r={52} fill="none" stroke={GOLD} strokeWidth={18} /><rect x={-26} y={-82} width={52} height={36} rx={8} fill={GOLD} stroke={INK} strokeWidth={5} /></g>; })}
      </g>
    );
  } },
  // 8 · he says he missed more than nine thousand shots: miss after miss, the balls pile up on the floor
  { from: T(56), to: T(66), z0: 1.0, z1: 1.08, fx: 1500, fy: 700, render: (f) => {
    const F = f + T(56), period = 14;
    const n = Math.max(0, Math.floor((F - W(57)) / period));
    const t0 = W(57) + n * period;
    const [bx, by, br] = throwAt(F, t0, "miss", 40 + (n % 3) * 20);
    const pile = Math.min(60, n * 5);
    return (
      <g transform={hand(F)}>
        <Court f={F} dusk={0.8} />
        <Hoop />
        {Array.from({ length: pile }, (_, k) => { const row = Math.floor(Math.sqrt(k * 2)); return <Ball key={k} x={1250 + (k * 53 % 900) - 450 + 500} y={GROUND - 30 - Math.floor(k / 14) * 50 - (rnd("pb" + k) * 10)} r={30} rot={k * 37 + row} />; })}
        <MJ x={YX} y={GROUND} s={1.2} facing={1} num blink={blinkAt(F, 1)} mood={F > W(63) ? "worried" : "neutral"} look={[12, -14]} {...armAt(F, t0)} />
        {F >= W(57) && <Ball x={bx} y={by} rot={br} />}
      </g>
    );
  } },
  // 9 · and that's why he won: the pile of missed shots becomes the hill he climbs — from the top, he dunks
  { from: T(66), to: T(71), z0: 1.02, z1: 1.1, fx: 1600, fy: 640, render: (f) => {
    const F = f + T(66), climb = eio(ramp(F, W(66), W(69) + 6)), dunk = F > W(70) - 4;
    const hillTop = GROUND - 330;
    return (
      <g transform={hand(F)}>
        <Court f={F} dusk={0.8} />
        <Hoop swish={ramp(F, W(70) - 4, W(70) + 16)} />
        {Array.from({ length: 70 }, (_, k) => { const row = Math.floor(k / 14), col = k % 14; const w = 14 - row * 2.6; if (col >= w) return null; return <Ball key={k} x={1450 + (col - w / 2) * 62} y={GROUND - 30 - row * 56} r={31} rot={k * 37} />; })}
        <MJ x={lerp(800, 1500, climb) + (dunk ? 300 * ramp(F, W(70) - 4, W(70)) : 0)} y={lerp(GROUND, hillTop, climb) - (dunk ? 140 : 0)} s={1.2} facing={1} num walk={climb > 0 && climb < 1 ? F * 0.4 : 0}
          blink={blinkAt(F, 1)} mood={dunk ? "happy" : "sly"} look={[12, -14]} armR={climb > 0.6 ? 170 : 20} armL={-30} />
        {!dunk && <Ball x={lerp(800, 1500, climb) + 60} y={lerp(GROUND, hillTop, climb) - 700} />}
        <Glint x={RIM[0]} y={RIM[1] - 60} t={ramp(F, W(70), W(70) + 20)} r={80} />
      </g>
    );
  } },
  // 10 · close-up: he holds the ball out — which list did they leave you off?
  { from: T(71), to: COMP_FRAMES, z0: 1.02, z1: 1.08, fx: 1250, fy: 620, render: (f) => {
    const F = f + T(71), up = eout(ramp(F, W(72), W(72) + 16));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.5} cx={1500} cy={700}><Court f={F} dusk={0.85} /><Hoop /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.3} />
        <MJ x={1500} y={1640} s={2.6} facing={-1} num blink={blinkAt(F, 1)} mood={F < W(74) ? "neutral" : "sly"} look={F < W(72) ? [10, -4] : [0, 0]}
          armR={lerp(20, 92, up)} elbowR={lerp(0, -30, up)} holdR={up > 0.05 ? <g transform={`translate(0 -30) scale(${0.9 * up})`}><Ball x={0} y={0} r={40} /></g> : undefined} />
        <Glint x={1060} y={460} t={ramp(F, W(77), W(77) + 20)} r={60} />
      </g>
    );
  } },
];

export const JordanFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, COMP_FRAMES - 18, COMP_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#0d1124" }}>
      <Soundtrack total={COMP_FRAMES} voice={staticFile("projects/jordan/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={COMP_FRAMES} amb="amb_city_night" ambVol={0.3} sfx={SFX} />
      <Defs />
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};
export { MJ, Hall, ListPaper, mix, lerp };
