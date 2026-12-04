import React from "react";
import { blinkAt, eio, eout, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Sfx, VH, VW } from "./kit";
import { Badge, Coin, GOLD, GROUND, hand, Motes, Pct, RED, Scaled, ShortFrame, You } from "./common";
import { CHUNKS, VOICE_END, WORDS } from "./words-el-colchon";

// "El colchón" (9:16, Spanish): the emergency fund. All is well until something breaks: the phone, the car, a surprise
// bill. With no savings you borrow, and a ball-and-chain of debt clamps to your ankle again. But if you put a little
// aside each month, a cushion grows; the next fall lands on it. It's not for spending, it's for breathing. Story only.
// Key frames: "bien" f29 · "rompe" f88 · "móvil" f118 · "coche" f147 · "factura" f178 · "ahorros" f241 · "prestado" f296 ·
// "deuda" f329 · "otra vez" f353–361 · "Pero" f387 · "apartas" f416 · "poco" f434 · "muy poco" f473–481 · "caída" f524 ·
// "colchón" f562 · "gastar" f602 · "respirar" f639 · "¿Cuánto" f672 · end f718.
export const COLCHON_FRAMES = VOICE_END + 95;

const SFX: Sfx[] = [
  [86, "sfx_crumple", 0.5], [116, "sfx_hand", 0.3], [145, "sfx_hand", 0.3], [176, "sfx_paper", 0.45],
  [236, "sfx_whoosh", 0.15], [280, "sfx_coin", 0.4], [298, "sfx_reveal_hit", 0.3], [330, "sfx_breath", 0.3],
  [412, "sfx_coin", 0.45], [434, "sfx_coin", 0.45], [457, "sfx_coin", 0.45], [478, "sfx_coin", 0.45],
  [516, "sfx_whoosh", 0.3], [552, "sfx_unfold", 0.4], [562, "sfx_heart_chime", 0.3], [636, "sfx_breath", 0.4], [690, "sfx_heart_chime", 0.25],
];

const Park: React.FC<{ f: number; warm?: number; dark?: number }> = ({ f, warm = 0, dark = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix(mix("#33476b", "#1c2338", dark), "#5a4560", warm)} />
    <circle cx={1080} cy={460} r={120} fill={mix("#f5e6b8", "#ffcf7a", warm)} opacity={0.9 - dark * 0.6} />
    {warm > 0 && <circle cx={VW / 2} cy={GROUND - 300} r={1100} fill="url(#warmPool)" opacity={warm} style={{ mixBlendMode: "screen" }} />}
    {Array.from({ length: 6 }, (_, k) => <ellipse key={k} cx={k * 280 + 40} cy={GROUND - 40} rx={220} ry={140 + rnd("hl" + k) * 80} fill={mix(mix("#2b5a4f", "#18263a", dark), "#4a4a40", warm)} />)}
    <rect y={GROUND} width={VW} height={VH - GROUND} fill={mix(mix("#1a2a2c", "#10151f", dark), "#2a2030", warm)} />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <Motes f={f} n={16} y={200} h={1500} seed="park" />
  </g>
);
// the savings cushion: thickness h grows as coins go in
const Cushion: React.FC<{ x: number; w: number; h: number; squash?: number }> = ({ x, w, h, squash = 0 }) => {
  const hh = h * (1 - squash * 0.35), ww = w * (1 + squash * 0.08);
  return (
    <g transform={`translate(${x} ${GROUND})`}>
      <rect x={-ww / 2} y={-hh} width={ww} height={hh} rx={Math.min(60, hh / 2)} fill="#9b7fd1" stroke={INK} strokeWidth={9} />
      <path d={`M ${-ww / 2 + 30},${-hh * 0.55} Q 0,${-hh * 0.45} ${ww / 2 - 30},${-hh * 0.55}`} fill="none" stroke="#7a5fb0" strokeWidth={6} opacity={0.7} />
      {[-0.3, 0, 0.3].map((k) => <circle key={k} cx={k * ww} cy={-hh * 0.55} r={9} fill="#6b4fa0" stroke={INK} strokeWidth={4} />)}
    </g>
  );
};
const PhoneCracked = () => <g><rect x={-36} y={-60} width={72} height={120} rx={14} fill="#2b3044" stroke={INK} strokeWidth={7} /><path d="M -20,-40 L 4,-6 L -10,8 L 18,44" stroke="#cfe0ff" strokeWidth={5} fill="none" /></g>;
const CarIcon: React.FC<{ F: number }> = ({ F }) => (
  <g><path d="M -64,20 L -64,-6 L -40,-34 L 36,-34 L 60,-6 L 64,20 Z" fill={RED} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {[-36, 36].map((cx) => <circle key={cx} cx={cx} cy={24} r={16} fill={INK} />)}
    {[0, 1, 2].map((k) => <circle key={k} cx={50 + k * 8} cy={-50 - ((F * 2 + k * 14) % 40)} r={10 + k * 3} fill="#9aa2b4" opacity={0.7} />)}</g>
);
const BillIcon = () => <g><path d="M -44,-64 L 44,-64 L 44,64 L -44,64 Z" fill="#fbfbf8" stroke={INK} strokeWidth={7} />{[-36, -14, 8].map((y) => <path key={y} d={`M -26,${y} L 26,${y}`} stroke="#9aa2b4" strokeWidth={6} />)}<text x={0} y={52} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={40} fill={RED}>€€€</text></g>;
// a ball and chain of debt at the ankle
const Chain: React.FC<{ fx: number; bx: number; t: number }> = ({ fx, bx, t }) => t <= 0 ? null : (
  <g opacity={Math.min(1, t * 2)}>
    <path d={`M ${fx},${GROUND - 24} Q ${(fx + bx) / 2},${GROUND + 10} ${bx},${GROUND - 70}`} fill="none" stroke="#5a6070" strokeWidth={10} strokeDasharray="22 10" />
    <circle cx={bx} cy={GROUND - 80} r={80} fill="#3a3f52" stroke={INK} strokeWidth={8} />
    <Pct x={bx} y={GROUND - 80} s={1.1} />
  </g>
);

const SHOTS: ShotDef[] = [
  // 1 · all is well… until something breaks: you stroll with your phone; it slips and cracks
  { from: 0, to: 112, z0: 1.02, z1: 1.08, fx: 720, fy: 1300, render: (f) => {
    const fall = ramp(f, 72, 88);
    const x = lerp(420, 760, ramp(f, 0, 80));
    return (
      <g transform={hand(f, f > 88 ? 9 : 6)}>
        <Park f={f} />
        <You x={x} y={GROUND} s={1.9} facing={1} walk={f < 80 ? f * 0.28 : 0} blink={blinkAt(f, 1)} mood={f > 88 ? "surprised" : "happy"} look={f > 88 ? [12, 14] : [10, -2]}
          armR={f < 72 ? 70 : 20} elbowR={-40} holdR={f < 72 ? <g transform="rotate(-10) scale(0.8)"><PhoneCracked /></g> : undefined} />
        {f >= 72 && <g transform={`translate(${x + 170} ${lerp(GROUND - 380, GROUND - 40, eio(fall))}) rotate(${fall * 80}) scale(0.9)`}>
          <rect x={-36} y={-60} width={72} height={120} rx={14} fill="#2b3044" stroke={INK} strokeWidth={7} />
          {f >= 88 && <path d="M -20,-40 L 4,-6 L -10,8 L 18,44" stroke="#cfe0ff" strokeWidth={5} fill="none" />}
        </g>}
      </g>
    );
  } },
  // 2 · the phone. The car. A bill you didn't expect: each pops above you; the bill lands at your feet
  { from: 112, to: 230, z0: 1.02, z1: 1.07, fx: 720, fy: 1200, render: (f) => {
    const F = f + 112;
    return (
      <g transform={hand(F)}>
        <Park f={F} dark={ramp(F, 112, 230) * 0.5} />
        <You x={720} y={GROUND} s={1.9} facing={1} blink={blinkAt(F, 1)} mood={F > 175 ? "sad" : "worried"} sweat={ramp(F, 150, 190)} look={[0, -12]} headTilt={F > 200 ? 8 : 0} />
        <Badge x={300} y={640} t={pop(F, 114, 10)}><PhoneCracked /></Badge>
        <Badge x={720} y={460} t={pop(F, 143, 10)}><CarIcon F={F} /></Badge>
        <Badge x={1140} y={640} t={pop(F, 174, 10)}><BillIcon /></Badge>
      </g>
    );
  } },
  // 3 · with no savings, all that's left is to borrow: empty pockets; a hand offers coins; a chain clamps your ankle
  { from: 230, to: 322, z0: 1.02, z1: 1.08, fx: 720, fy: 1300, render: (f) => {
    const F = f + 230;
    const offer = eout(ramp(F, 262, 284));
    const clamp = ramp(F, 296, 312);
    return (
      <g transform={hand(F)}>
        <Park f={F} dark={0.6} />
        <Chain fx={600} bx={lerp(1500, 920, eout(clamp))} t={clamp} />
        <You x={600} y={GROUND} s={1.9} facing={1} blink={blinkAt(F, 1)} mood={F > 298 ? "surprised" : "sad"} look={[12, 0]}
          armL={F < 262 ? -25 : -10} armR={F < 262 ? 25 : lerp(10, 80, offer)} />
        {F < 262 && [-1, 1].map((sd) => <path key={sd} d={`M ${600 + sd * 64},${GROUND - 270} q ${sd * 30},10 ${sd * 10},50 q ${-sd * 30},-6 ${-sd * 10},-50 z`} fill="#fbfbf8" stroke={INK} strokeWidth={5} opacity={ramp(F, 232, 240)} />)}
        <g transform={`translate(${lerp(1600, 1060, offer)} ${GROUND - 420})`}>
          <path d="M 400,30 L 0,0" stroke="#3a3f52" strokeWidth={60} strokeLinecap="round" />
          <circle cx={0} cy={0} r={34} fill="#9aa2b4" stroke={INK} strokeWidth={6} />
          {F < 290 && [0, 1, 2].map((k) => <Coin key={k} x={-10 + k * 6} y={-40 - k * 26} s={0.8} />)}
        </g>
      </g>
    );
  } },
  // 4 · and the debt starts again: you trudge, dragging the ball; a loop arrow circles above
  { from: 322, to: 385, z0: 1.02, z1: 1.06, fx: 720, fy: 1250, render: (f) => {
    const F = f + 322;
    const x = lerp(560, 860, ramp(F, 322, 385));
    return (
      <g transform={hand(F)}>
        <Park f={F} dark={0.8} />
        <Chain fx={x - 40} bx={x - 360} t={1} />
        <You x={x} y={GROUND} s={1.8} facing={1} walk={F * 0.14} blink={blinkAt(F, 1)} mood="sad" sweat={1} look={[6, 14]} headTilt={18} bob={-20} />
        <g transform={`translate(720 560) rotate(${F * 4})`}>
          <path d="M 0,-150 A 150,150 0 1 1 -140,-50" fill="none" stroke={RED} strokeWidth={22} strokeLinecap="round" />
          <path d="M -170,-90 L -140,-30 L -100,-80 Z" fill={RED} />
        </g>
      </g>
    );
  } },
  // 5 · but if each month you put a little aside, even very little: coins sink into a cushion that grows thicker
  { from: 385, to: 500, z0: 1.02, z1: 1.08, fx: 720, fy: 1350, render: (f) => {
    const F = f + 385;
    const drops = [404, 426, 449, 470];
    const done = drops.filter((d) => F >= d + 8).length;
    const h = 60 + done * 45 + (drops.find((d) => F >= d + 8 && F < d + 16) ? 12 : 0);
    const month = done;
    return (
      <g transform={hand(F)}>
        <Park f={F} warm={ramp(F, 385, 500) * 0.4} />
        <g transform="translate(1100 520) scale(0.8)">
          <rect x={-150} y={-130} width={300} height={280} rx={18} fill="#fbfbf8" stroke={INK} strokeWidth={8} />
          <rect x={-150} y={-130} width={300} height={70} rx={18} fill={RED} stroke={INK} strokeWidth={8} />
          <text x={0} y={95} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={130} fill={INK}>{month + 1}</text>
        </g>
        <Cushion x={920} w={520} h={h} />
        <You x={420} y={GROUND} s={1.8} facing={1} blink={blinkAt(F, 1)} mood="neutral" look={[12, 8]} armR={keys(F, [[385, 10], [398, 70], [480, 70], [495, 10]])} elbowR={-10} />
        {drops.map((d, k) => {
          const t = ramp(F, d - 10, d + 8);
          if (t <= 0 || t >= 1) return null;
          return <Coin key={k} x={lerp(600, 920, t)} y={lerp(GROUND - 520, GROUND - h, t) - Math.sin(t * Math.PI) * 120} spin={F * 0.4} />;
        })}
      </g>
    );
  } },
  // 6 · the next fall… is stopped by your cushion: you trip and land softly, bounce, smile
  { from: 500, to: 585, z0: 1.0, z1: 1.07, fx: 720, fy: 1300, render: (f) => {
    const F = f + 500;
    const fall = eio(ramp(F, 516, 548));
    const squash = Math.max(0, Math.sin(ramp(F, 548, 566) * Math.PI));
    const bounce = Math.sin(ramp(F, 556, 572) * Math.PI) * 50;
    const h = 240;
    return (
      <g transform={hand(F, F > 545 && F < 560 ? 12 : 6)}>
        <Park f={F} warm={0.5} />
        <Cushion x={820} w={620} h={h} squash={squash} />
        <circle cx={500} cy={GROUND - 20} r={30} fill="#5a6070" stroke={INK} strokeWidth={6} />
        <g transform={`rotate(${80 * fall} ${lerp(180, 540, ramp(F, 500, 516))} ${GROUND - h * 0.85 * fall * (1 - squash * 0.3) - bounce})`}>
          <You x={lerp(180, 540, ramp(F, 500, 516))} y={GROUND - h * 0.85 * fall * (1 - squash * 0.3) - bounce} s={1.7} facing={1}
            walk={F < 516 ? F * 0.3 : 0} blink={blinkAt(F, 1)} mood={F < 516 ? "neutral" : F < 556 ? "surprised" : "happy"} look={[10, -4]}
            armL={F > 516 && F < 556 ? -120 : -10} armR={F > 516 && F < 556 ? 120 : 10} />
        </g>
        <Glint x={820} y={GROUND - 420} t={ramp(F, 560, 580)} r={60} />
      </g>
    );
  } },
  // 7 · it's not for spending, it's for breathing: you sit on the cushion and take a slow, deep breath
  { from: 585, to: 668, z0: 1.02, z1: 1.1, fx: 720, fy: 1200, render: (f) => {
    const F = f + 585;
    const breath = Math.sin(ramp(F, 630, 664) * Math.PI);
    return (
      <g transform={hand(F, 4)}>
        <Park f={F} warm={0.8} />
        <Cushion x={720} w={640} h={240} />
        <You x={720} y={GROUND - 228 - breath * 14} s={1.8} facing={1} blink={F > 630 && F < 662 ? 0.1 : blinkAt(F, 1)} mood="happy" look={[0, -6]}
          armL={lerp(-30, -70, breath)} armR={lerp(30, 70, breath)} headTilt={-breath * 6} />
        {breath > 0.1 && [0, 1, 2].map((k) => <path key={k} d={`M ${820 + k * 30},${1000 - k * 40} q 40,-30 80,0`} fill="none" stroke="#fff6c8" strokeWidth={8} strokeLinecap="round" opacity={breath * 0.7} />)}
      </g>
    );
  } },
  // 8 · close-up: you hold one coin up to the viewer. How much will you save this month?
  { from: 668, to: COLCHON_FRAMES, z0: 1.02, z1: 1.08, fx: 720, fy: 1100, render: (f) => {
    const F = f + 668;
    const up = eout(ramp(F, 676, 692));
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.4} cx={720} cy={1300}><Park f={F} warm={1} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.2} />
        <You x={720} y={2350} s={3.2} facing={-1} blink={blinkAt(F, 1)} mood={F < 690 ? "neutral" : "happy"} look={F < 686 ? [10, -10] : [0, 0]}
          armR={lerp(10, 120, up)} elbowR={-20} holdR={<Coin x={0} y={-40} s={1.1} spin={0} />} />
        <Glint x={420} y={800} t={ramp(F, 692, 712)} r={50} />
      </g>
    );
  } },
];

export const ColchonFilm: React.FC = () => (
  <ShortFrame slug="el-colchon" total={COLCHON_FRAMES} voiceEnd={VOICE_END} shots={SHOTS} sfx={SFX} bg="#33476b" amb="amb_city_night" words={WORDS} chunks={CHUNKS} />
);
