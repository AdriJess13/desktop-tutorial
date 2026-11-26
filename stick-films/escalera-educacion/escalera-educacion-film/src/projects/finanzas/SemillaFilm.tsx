import React from "react";
import { blinkAt, eio, eout, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Sfx, VH, VW } from "./kit";
import { Badge, Coin, Friend, GOLD, GROUND, hand, Motes, RED, Scaled, ShortFrame, You } from "./common";
import { CHUNKS, VOICE_END, WORDS } from "./words-la-semilla";

// "La semilla" (9:16, Spanish): compound interest. Your friend starts saving at twenty, a little each month: she plants a
// coin and it grows into a tree whose coins sprout more coins. You wait until thirty and put in the same, but her tree has
// ten years' head start. The secret isn't how much, it's when. Story only; numbers only as badges.
// Key frames: "amigos" f27 · "sueldo" f68 · "empieza" f104 · "veinte" f135 · "poco cada mes" f164–181 · "espera" f215 ·
// "adelante" f263 · "crece" f322 · "intereses…intereses" f356–405 · "semilla" f449 · "árbol" f490 · "treinta" f545 ·
// "Pone lo mismo" f574–605 · "diez años" f661–673 · "sola" f715 · "cuánto" f771 · "cuándo" f805 · "plantar" f874 · end f908.
export const SEMILLA_FRAMES = VOICE_END + 95;

const SFX: Sfx[] = [
  [68, "sfx_coin", 0.4], [106, "sfx_hand", 0.35], [135, "sfx_reveal_hit", 0.2], [164, "sfx_coin", 0.35], [173, "sfx_coin", 0.35], [182, "sfx_coin", 0.35],
  [215, "sfx_clock_tick", 0.35], [300, "sfx_unfold", 0.3], [360, "sfx_coin", 0.3], [380, "sfx_coin", 0.3], [400, "sfx_coin", 0.3],
  [450, "sfx_whoosh", 0.2], [490, "sfx_heart_chime", 0.3], [528, "sfx_hand", 0.35], [576, "sfx_coin", 0.35], [590, "sfx_coin", 0.35], [604, "sfx_coin", 0.35],
  [661, "sfx_clock_fast", 0.3], [771, "sfx_coin", 0.3], [805, "sfx_reveal_hit", 0.3], [880, "sfx_heart_chime", 0.25],
];

const Garden: React.FC<{ f: number; warm?: number }> = ({ f, warm = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#4f7fb8", "#e8a06a", warm)} />
    <circle cx={1150} cy={440} r={110} fill="#fff2c4" opacity={0.9} />
    {warm > 0 && <circle cx={VW / 2} cy={GROUND - 300} r={1100} fill="url(#warmPool)" opacity={warm} style={{ mixBlendMode: "screen" }} />}
    {Array.from({ length: 6 }, (_, k) => <ellipse key={k} cx={k * 280 + 40} cy={GROUND - 30} rx={220} ry={120 + rnd("gh" + k) * 80} fill={mix("#3f7a5a", "#5a6a40", warm)} />)}
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#2a2420" />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <Motes f={f} n={14} y={200} h={1400} seed="garden" />
  </g>
);
// a coin tree. g 0..1 = growth (0 sprout, 1 full tree). fruits = coins on branches; extra = baby coins sprouting from fruits
const Tree: React.FC<{ x: number; g: number; fruits?: number; extra?: number; s?: number }> = ({ x, g, fruits = 0, extra = 0, s = 1 }) => {
  if (g <= 0) return null;
  const h = lerp(60, 900, g) * s, w = lerp(10, 70, g) * s, crown = lerp(30, 430, eout(g)) * s;
  const spots = Array.from({ length: 14 }, (_, k) => [x + (rnd("tx" + k) - 0.5) * crown * 1.5, GROUND - h - (rnd("ty" + k) - 0.4) * crown * 1.1] as const);
  return (
    <g>
      <path d={`M ${x - w},${GROUND} Q ${x - w * 0.6},${GROUND - h * 0.6} ${x},${GROUND - h} Q ${x + w * 0.6},${GROUND - h * 0.6} ${x + w},${GROUND} Z`} fill="#7a5236" stroke={INK} strokeWidth={8} />
      {g < 0.2 ? <g><ellipse cx={x - 24 * s} cy={GROUND - h} rx={30 * s} ry={14 * s} fill="#5fd08a" stroke={INK} strokeWidth={5} transform={`rotate(-30 ${x} ${GROUND - h})`} />
        <ellipse cx={x + 24 * s} cy={GROUND - h} rx={30 * s} ry={14 * s} fill="#5fd08a" stroke={INK} strokeWidth={5} transform={`rotate(30 ${x} ${GROUND - h})`} /></g>
        : <g>{[[-0.5, 0.1], [0.5, 0.1], [0, -0.35], [-0.3, -0.2], [0.3, -0.2]].map(([dx, dy], k) => <circle key={k} cx={x + dx * crown} cy={GROUND - h + dy * crown} r={crown * 0.55} fill={k % 2 ? "#4fb06a" : "#3f9a5c"} stroke={INK} strokeWidth={8} />)}</g>}
      {spots.slice(0, Math.floor(fruits)).map(([cx, cy], k) => <Coin key={k} x={cx} y={cy} s={0.8 * s} />)}
      {spots.slice(0, Math.floor(extra)).map(([cx, cy], k) => <Coin key={"e" + k} x={cx + 40 * s} y={cy - 36 * s} s={0.5 * s} />)}
    </g>
  );
};
const Pot: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <path d={`M ${x - 90 * s},${GROUND - 120 * s} L ${x + 90 * s},${GROUND - 120 * s} L ${x + 70 * s},${GROUND} L ${x - 70 * s},${GROUND} Z`} fill="#c06a44" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
);
const AgeBadge: React.FC<{ x: number; y: number; t: number; n: number }> = ({ x, y, t, n }) => (
  <Badge x={x} y={y} t={t} fill="#fff4d6"><text x={0} y={36} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={100} fill={INK}>{n}</text></Badge>
);
const Clock: React.FC<{ F: number }> = ({ F }) => <g><circle r={70} fill="#fbfbf8" stroke={INK} strokeWidth={8} /><path d={`M 0,0 L ${Math.sin(F * 0.2) * 48},${-Math.cos(F * 0.2) * 48} M 0,0 L 0,-32`} stroke={INK} strokeWidth={8} strokeLinecap="round" /></g>;

const SHOTS: ShotDef[] = [
  // 1 · two friends, the same pay: each gets a coin
  { from: 0, to: 92, z0: 1.02, z1: 1.07, fx: 720, fy: 1200, render: (f) => (
    <g transform={hand(f)}>
      <Garden f={f} />
      <You x={460} y={GROUND} s={1.9} facing={1} blink={blinkAt(f, 1)} mood="happy" look={[10, -4]} armR={f > 64 ? 70 : 10} elbowR={-30} holdR={f > 64 ? <Coin x={0} y={-30} /> : undefined} />
      <Friend x={980} y={GROUND} s={1.9} facing={-1} blink={blinkAt(f, 3)} mood="happy" look={[10, -4]} armR={f > 64 ? 70 : 10} elbowR={-30} holdR={f > 64 ? <Coin x={0} y={-30} /> : undefined} />
      <Glint x={720} y={900} t={ramp(f, 66, 84)} r={50} />
    </g>
  ) },
  // 2 · she starts saving at twenty, a little each month: plants the coin, then drops coins in
  { from: 92, to: 200, z0: 1.02, z1: 1.07, fx: 720, fy: 1250, render: (f) => {
    const F = f + 92;
    const plant = ramp(F, 100, 112);
    const drops = [160, 169, 178];
    return (
      <g transform={hand(F)}>
        <Garden f={F} />
        <Pot x={860} />
        <Tree x={860} g={F > 120 ? lerp(0.02, 0.12, ramp(F, 120, 200)) : 0} />
        {plant > 0 && plant < 1 && <Coin x={lerp(700, 860, plant)} y={lerp(GROUND - 400, GROUND - 120, plant)} spin={F * 0.4} />}
        {drops.map((d, k) => { const t = ramp(F, d - 8, d + 2); return t > 0 && t < 1 ? <Coin key={k} x={lerp(700, 860, t)} y={lerp(GROUND - 400, GROUND - 130, t)} s={0.7} spin={F * 0.4} /> : null; })}
        <Friend x={520} y={GROUND} s={1.9} facing={1} blink={blinkAt(F, 3)} mood="happy" look={[12, 8]} armR={keys(F, [[92, 10], [100, 80], [115, 30], [155, 80], [185, 80], [198, 20]])} elbowR={-10} />
        <AgeBadge x={520} y={560} t={pop(F, 132, 10)} n={20} />
      </g>
    );
  } },
  // 3 · he waits: "I'll do it later". You lounge with your phone, an empty pot, a clock ticks
  { from: 200, to: 290, z0: 1.02, z1: 1.07, fx: 720, fy: 1250, render: (f) => {
    const F = f + 200;
    return (
      <g transform={hand(F)}>
        <Garden f={F} />
        <Pot x={1000} />
        <You x={560} y={GROUND} s={1.9} facing={1} blink={blinkAt(F, 1)} mood="sly" look={[8, -6]} armL={-10} armR={F > 240 ? 120 : 30} elbowR={F > 240 ? -40 : 0} />
        <g transform={`translate(1000 620) scale(${pop(F, 212, 10)})`}><Clock F={F} /></g>
      </g>
    );
  } },
  // 4 · her money grows… and its interest earns interest: the plant grows coins, and coins sprout baby coins
  { from: 290, to: 430, z0: 1.0, z1: 1.08, fx: 720, fy: 1100, render: (f) => {
    const F = f + 290;
    const g = lerp(0.15, 0.6, eio(ramp(F, 295, 345)));
    return (
      <g transform={hand(F)}>
        <Garden f={F} warm={ramp(F, 290, 430) * 0.2} />
        <Tree x={720} g={g} fruits={lerp(0, 8, ramp(F, 310, 350))} extra={lerp(0, 8, ramp(F, 356, 410))} />
        <Friend x={1160} y={GROUND} s={1.6} facing={-1} blink={blinkAt(F, 3)} mood="happy" look={[0, -14]} />
      </g>
    );
  } },
  // 5 · like a seed that becomes a tree: wide, a big tree full of coins
  { from: 430, to: 518, z0: 1.0, z1: 1.06, fx: 720, fy: 1000, render: (f) => {
    const F = f + 430;
    return (
      <g transform={hand(F)}>
        <Garden f={F} warm={0.3} />
        <Tree x={720} g={lerp(0.6, 1, eio(ramp(F, 440, 495)))} fruits={14} extra={lerp(8, 14, ramp(F, 450, 500))} />
        <Friend x={1180} y={GROUND} s={1.4} facing={-1} blink={blinkAt(F, 3)} mood="happy" look={[0, -14]} />
        <Glint x={880} y={720} t={ramp(F, 488, 508)} r={70} />
      </g>
    );
  } },
  // 6 · he starts at thirty and puts in the same each month: your sprout, tiny
  { from: 518, to: 630, z0: 1.02, z1: 1.07, fx: 720, fy: 1250, render: (f) => {
    const F = f + 518;
    const drops = [574, 588, 602];
    return (
      <g transform={hand(F)}>
        <Garden f={F} />
        <Pot x={860} />
        <Tree x={860} g={F > 535 ? lerp(0.02, 0.12, ramp(F, 535, 630)) : 0} />
        {[526, ...drops].map((d, k) => { const t = ramp(F, d - 8, d + 2); return t > 0 && t < 1 ? <Coin key={k} x={lerp(700, 860, t)} y={lerp(GROUND - 400, GROUND - 130, t)} s={k ? 0.7 : 1} spin={F * 0.4} /> : null; })}
        <You x={520} y={GROUND} s={1.9} facing={1} blink={blinkAt(F, 1)} mood="neutral" look={[12, 8]} armR={keys(F, [[518, 10], [524, 80], [540, 30], [568, 80], [610, 80], [628, 20]])} elbowR={-10} />
        <AgeBadge x={520} y={560} t={pop(F, 542, 10)} n={30} />
      </g>
    );
  } },
  // 7 · but she has ten years' head start: her big tree beside your sapling; a ten-step bar fills
  { from: 630, to: 740, z0: 1.0, z1: 1.06, fx: 720, fy: 1150, render: (f) => {
    const F = f + 630;
    const lit = Math.floor(lerp(0, 10, ramp(F, 655, 715)));
    return (
      <g transform={hand(F)}>
        <Garden f={F} warm={0.3} />
        <Tree x={420} g={1} fruits={14} extra={14} s={0.75} />
        <Tree x={1100} g={0.3} fruits={2} s={0.75} />
        <g transform="translate(720 300)">
          {Array.from({ length: 10 }, (_, k) => <rect key={k} x={-500 + k * 100} y={-40} width={84} height={80} rx={12} fill={k < lit ? GOLD : "#fbfbf8"} stroke={INK} strokeWidth={7} />)}
        </g>
      </g>
    );
  } },
  // 8 · the secret isn't how much… it's when: a coin stack badge dims, a clock badge lights up
  { from: 740, to: 835, z0: 1.02, z1: 1.07, fx: 720, fy: 1100, render: (f) => {
    const F = f + 740;
    const dim = ramp(F, 785, 800);
    return (
      <g transform={hand(F)}>
        <Garden f={F} warm={0.5} />
        <g opacity={1 - dim * 0.6}><Badge x={420} y={900} t={pop(F, 766, 10)}>{[0, 1, 2].map((k) => <Coin key={k} x={0} y={30 - k * 30} />)}</Badge></g>
        {dim > 0.5 && <path d="M 340,820 L 500,980" stroke={RED} strokeWidth={18} strokeLinecap="round" />}
        <g transform={`translate(1020 900) scale(${1 + 0.15 * pop(F, 803, 10)})`}><Badge x={0} y={0} t={pop(F, 800, 10)} fill="#fff4d6"><Clock F={F} /></Badge></g>
        <Glint x={1120} y={780} t={ramp(F, 806, 826)} r={60} />
        <You x={720} y={GROUND} s={1.6} facing={1} blink={blinkAt(F, 1)} mood={F > 805 ? "surprised" : "neutral"} look={F > 800 ? [14, -10] : [-14, -10]} />
      </g>
    );
  } },
  // 9 · close-up: you hold a coin seed out to the viewer. When will you plant yours?
  { from: 835, to: SEMILLA_FRAMES, z0: 1.02, z1: 1.08, fx: 720, fy: 1100, render: (f) => {
    const F = f + 835;
    const up = eout(ramp(F, 842, 858));
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.4} cx={720} cy={1300}><Garden f={F} warm={0.8} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.15} />
        <You x={720} y={2350} s={3.2} facing={-1} blink={blinkAt(F, 1)} mood={F < 860 ? "neutral" : "happy"} look={F < 856 ? [10, -10] : [0, 0]}
          armR={lerp(10, 120, up)} elbowR={-20} holdR={<g transform="translate(0 -40)"><Coin x={0} y={0} s={1.1} /><path d="M 0,-34 q -6,-30 -30,-36 M 0,-34 q 8,-28 30,-30" stroke="#3f9a5c" strokeWidth={8} fill="none" strokeLinecap="round" /></g>} />
        <Glint x={420} y={800} t={ramp(F, 870, 890)} r={50} />
      </g>
    );
  } },
];

export const SemillaFilm: React.FC = () => (
  <ShortFrame slug="la-semilla" total={SEMILLA_FRAMES} voiceEnd={VOICE_END} shots={SHOTS} sfx={SFX} bg="#4f7fb8" words={WORDS} chunks={CHUNKS} />
);
