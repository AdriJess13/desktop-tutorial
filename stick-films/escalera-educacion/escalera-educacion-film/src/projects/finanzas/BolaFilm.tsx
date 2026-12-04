import React from "react";
import { blinkAt, eio, eout, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Sfx, VH, VW } from "./kit";
import { Badge, Card, Coin, GOLD, GROUND, hand, Motes, Pct, RED, Scaled, ShortFrame, You } from "./common";
import { CHUNKS, VOICE_END, WORDS } from "./words-bola-de-nieve";

// "La bola de nieve" (9:16, Spanish): credit-card debt. A small card purchase becomes a tiny snowball; paying only the
// minimum lets the interest (little % flakes) stick to it every month until it is bigger than you. Paying more than the
// minimum shrinks it; tackle the ball with the biggest % first. Story only; symbols, no words in the scene.
// Key frames: "tarjeta" f41 · "Pequeña" f68 · "Fácil" f97 · "Pagas" f125 · "mínimo" f140 · "olvidas" f171 · "Pero" f202 ·
// "intereses" f243 · "crecer" f272 · "bola" f315 · "Otra compra" f356–368 · "Otro mínimo" f392–401 · "Hasta" f432 ·
// "bola" f478 · "tú" f512 · "frenarla" f543 · "paga más" f567–579 · "mínimo" f593 · "empieza" f621 · "deuda" f644 ·
// "intereses" f668 · "cobra" f692 · "¿Cuánto" f717 · end f773.
export const BOLA_FRAMES = VOICE_END + 95;

const SFX: Sfx[] = [
  [44, "sfx_cash", 0.35], [68, "sfx_reveal_hit", 0.18], [146, "sfx_coin", 0.5], [171, "sfx_whoosh", 0.12],
  [212, "sfx_page", 0.4], [238, "sfx_page", 0.4], [262, "sfx_page", 0.4], [300, "sfx_whoosh", 0.25],
  [368, "sfx_cash", 0.35], [401, "sfx_coin", 0.5], [478, "sfx_reveal_hit", 0.35], [492, "sfx_breath", 0.3],
  [567, "sfx_coin", 0.45], [579, "sfx_coin", 0.45], [589, "sfx_coin", 0.45], [599, "sfx_coin", 0.45],
  [653, "sfx_coin", 0.45], [668, "sfx_coin", 0.45], [684, "sfx_coin", 0.45], [694, "sfx_heart_chime", 0.3], [735, "sfx_heart_chime", 0.25],
];

// a winter street at night, snow falling; `warm` brings in a hopeful glow
const Street: React.FC<{ f: number; warm?: number }> = ({ f, warm = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#1d2540", "#4a3550", warm)} />
    {warm > 0 && <circle cx={VW / 2} cy={GROUND - 300} r={1100} fill="url(#warmPool)" opacity={warm} style={{ mixBlendMode: "screen" }} />}
    {Array.from({ length: 10 }, (_, k) => {
      const w = 120 + rnd("bw" + k) * 120, h = 380 + rnd("bh" + k) * 520, x = k * 150 - 40;
      return <g key={k}><rect x={x} y={GROUND - h} width={w} height={h} fill={mix("#283255", "#3b2e48", warm)} />
        <rect x={x - 6} y={GROUND - h - 14} width={w + 12} height={22} rx={10} fill="#e9f0f7" opacity={0.85} />
        {Array.from({ length: 3 }, (_, j) => rnd("win" + k + j) > 0.5 ? <rect key={j} x={x + 24 + j * 34} y={GROUND - h + 60 + j * 70} width={20} height={28} fill={GOLD} opacity={0.35} /> : null)}
      </g>;
    })}
    <rect y={GROUND} width={VW} height={VH - GROUND} fill={mix("#141a2e", "#241c2c", warm)} />
    <rect y={GROUND - 8} width={VW} height={22} fill="#e9f0f7" opacity={0.9} />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <Motes f={f} n={34} y={0} h={GROUND} color="#ffffff" seed="snow" fall />
  </g>
);
// the snowball of debt: grows with r; % flakes stuck in it (more as it grows); `roll` spins the flakes
const Ball: React.FC<{ x: number; y: number; r: number; roll?: number; hot?: boolean; pctS?: number }> = ({ x, y, r, roll = 0, hot, pctS = 1 }) => {
  const n = Math.min(9, Math.floor(r / 55));
  return (
    <g transform={`translate(${x} ${y - r})`}>
      <ellipse cx={0} cy={r - 4} rx={r * 0.95} ry={r * 0.14} fill="#000" opacity={0.25} />
      <circle r={r} fill="#eef4fb" stroke={INK} strokeWidth={Math.max(6, r * 0.035)} />
      <path d={`M ${-r * 0.7},${r * 0.35} A ${r},${r} 0 0 0 ${r * 0.75},${r * 0.3}`} fill="none" stroke="#b9c9de" strokeWidth={r * 0.12} strokeLinecap="round" opacity={0.7} />
      <g transform={`rotate(${roll})`}>
        {Array.from({ length: n }, (_, k) => {
          const a = rnd("pa" + k) * Math.PI * 2, d = r * (0.25 + rnd("pd" + k) * 0.5);
          return <Pct key={k} x={Math.cos(a) * d} y={Math.sin(a) * d} s={(0.7 + r / 500) * pctS} />;
        })}
        {n === 0 && <Pct x={0} y={0} s={0.55 * pctS} />}
      </g>
      {hot && <circle r={r + 18} fill="none" stroke={RED} strokeWidth={10} opacity={0.6} />}
    </g>
  );
};
const Terminal: React.FC<{ x: number; lit?: number }> = ({ x, lit = 0 }) => (
  <g>
    <path d={`M ${x},${GROUND} L ${x},${GROUND - 560}`} stroke={INK} strokeWidth={14} />
    <rect x={x - 80} y={GROUND - 720} width={160} height={190} rx={20} fill="#3a3f52" stroke={INK} strokeWidth={8} />
    <rect x={x - 56} y={GROUND - 694} width={112} height={70} rx={8} fill={mix("#20263a", "#5fe0a8", lit)} stroke={INK} strokeWidth={5} />
  </g>
);
// a bank slot box: you drop the minimum payment in
const Slot: React.FC<{ x: number }> = ({ x }) => (
  <g>
    <rect x={x - 120} y={GROUND - 520} width={240} height={520} rx={18} fill="#5a6275" stroke={INK} strokeWidth={8} />
    <rect x={x - 70} y={GROUND - 440} width={140} height={20} rx={8} fill={INK} />
    <Pct x={x} y={GROUND - 250} s={1.6} color={GOLD} />
  </g>
);
const Calendar: React.FC<{ x: number; y: number; F: number; flips: number[] }> = ({ x, y, F, flips }) => {
  const done = flips.filter((t) => F >= t + 8).length;
  const flipping = flips.find((t) => F >= t && F < t + 8);
  const ft = flipping !== undefined ? ramp(F, flipping, flipping + 8) : 0;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-150} y={-130} width={300} height={280} rx={18} fill="#fbfbf8" stroke={INK} strokeWidth={8} />
      <rect x={-150} y={-130} width={300} height={70} rx={18} fill={RED} stroke={INK} strokeWidth={8} />
      {[-80, 80].map((cx) => <circle key={cx} cx={cx} cy={-130} r={14} fill={INK} />)}
      <text x={0} y={95} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={130} fill={INK}>{done + 1}</text>
      {flipping !== undefined && <rect x={-150} y={-60} width={300} height={210 * (1 - ft)} fill="#fbfbf8" stroke={INK} strokeWidth={6} />}
    </g>
  );
};

const SHOTS: ShotDef[] = [
  // 1 · a card purchase. Small. Easy: you tap your card; a tiny snowball pops out at your feet
  { from: 0, to: 122, z0: 1.02, z1: 1.08, fx: 720, fy: 1300, render: (f) => {
    const tap = eio(ramp(f, 22, 40));
    const small = pop(f, 66, 12);
    return (
      <g transform={hand(f)}>
        <Street f={f} />
        <Terminal x={1000} lit={ramp(f, 40, 46) * (1 - ramp(f, 70, 90))} />
        <You x={600} y={GROUND} s={1.9} facing={1} blink={blinkAt(f, 1)} mood={f > 92 ? "happy" : "neutral"} look={[10, -2]}
          armR={lerp(10, 95, tap) - (f > 60 ? lerp(0, 85, ramp(f, 60, 74)) : 0)} elbowR={-10}
          holdR={<Card x={14} y={8} s={0.9} r={-20} />} />
        {small > 0 && <Ball x={820} y={GROUND} r={34 * small} />}
        <Glint x={820} y={GROUND - 110} t={ramp(f, 70, 88)} r={34} />
      </g>
    );
  } },
  // 2 · you pay the minimum (one coin)… and forget: you stroll away; the little ball stays
  { from: 122, to: 200, z0: 1.02, z1: 1.07, fx: 720, fy: 1300, render: (f) => {
    const F = f + 122;
    const drop = ramp(F, 136, 148);
    const leave = ramp(F, 160, 200);
    const x = lerp(760, 300, eio(leave));
    return (
      <g transform={hand(F)}>
        <Street f={F} />
        <Slot x={1060} />
        <Ball x={1060} y={GROUND} r={42} />
        <You x={x} y={GROUND} s={1.9} facing={leave > 0 ? -1 : 1} walk={leave > 0 ? F * 0.28 : 0} blink={blinkAt(F, 1)} mood="happy" look={leave > 0 ? [-10, -4] : [10, 0]}
          armR={leave > 0 ? 10 : lerp(20, 100, eio(ramp(F, 124, 136)))} />
        {drop > 0 && drop < 1 && <Coin x={lerp(960, 1060, drop)} y={lerp(GROUND - 560, GROUND - 440, drop)} s={1} spin={F * 0.4} />}
      </g>
    );
  } },
  // 3 · but each month the interest makes it grow: the calendar flips, % flakes fly in and stick
  { from: 200, to: 298, z0: 1.0, z1: 1.07, fx: 720, fy: 1200, render: (f) => {
    const F = f + 200;
    const r = keys(F, [[200, 50], [214, 70], [240, 110], [264, 150], [290, 175]]);
    return (
      <g transform={hand(F)}>
        <Street f={F} />
        <Calendar x={720} y={520} F={F} flips={[212, 238, 262]} />
        <Ball x={720} y={GROUND} r={r} />
        {[0, 1, 2, 3, 4, 5].map((k) => {
          const t = ramp(F, 236 + k * 8, 252 + k * 8);
          if (t <= 0 || t >= 1) return null;
          const sx = k % 2 ? 80 : VW - 80, sy = 800 + k * 90;
          return <Pct key={k} x={lerp(sx, 720, eio(t))} y={lerp(sy, GROUND - r, eio(t))} s={1.2} />;
        })}
      </g>
    );
  } },
  // 4 · like a snowball: it rolls down a hill, getting bigger
  { from: 298, to: 355, z0: 1.0, z1: 1.05, fx: 720, fy: 1300, render: (f) => {
    const F = f + 298;
    const t = ramp(F, 298, 355);
    const x = lerp(160, 1080, t), y = 1150 + (x + 40) * 0.4605, r = lerp(130, 300, t);
    return (
      <g transform={hand(F, 8)}>
        <rect width={VW} height={VH} fill="#1d2540" />
        <Motes f={F} n={40} y={0} h={GROUND} color="#ffffff" seed="snow2" fall />
        <path d={`M -40,1150 L ${VW + 40},1850 L ${VW + 40},${VH} L -40,${VH} Z`} fill="#141a2e" />
        <path d={`M -40,1150 L ${VW + 40},1850`} stroke="#e9f0f7" strokeWidth={26} />
        <path d={`M ${x - r * 1.4},${y - r * 0.9} L ${x - r * 3},${y - r * 1.7}`} stroke="#e9f0f7" strokeWidth={r * 0.5} opacity={0.25} strokeLinecap="round" />
        <Ball x={x} y={y + 6} r={r} roll={F * 9} />
      </g>
    );
  } },
  // 5 · another purchase, another minimum: the card beeps, a coin drops; the ball puffs bigger each time
  { from: 355, to: 430, z0: 1.02, z1: 1.07, fx: 720, fy: 1300, render: (f) => {
    const F = f + 355;
    const r = 300 + 50 * pop(F, 370, 10) + 50 * pop(F, 403, 10);
    const tap = eio(ramp(F, 358, 368)) * (1 - ramp(F, 380, 390));
    return (
      <g transform={hand(F)}>
        <Street f={F} />
        <Terminal x={540} lit={ramp(F, 366, 372) * (1 - ramp(F, 390, 400))} />
        <You x={250} y={GROUND} s={1.7} facing={1} blink={blinkAt(F, 1)} mood="neutral" look={[10, 0]} armR={lerp(10, 95, tap)} elbowR={-10}
          holdR={F < 390 ? <Card x={14} y={8} s={0.9} r={-20} /> : undefined} />
        {F >= 392 && F < 404 && <Coin x={420} y={lerp(GROUND - 700, GROUND - 400, ramp(F, 392, 404))} spin={F * 0.4} />}
        <Ball x={1020} y={GROUND} r={r} />
      </g>
    );
  } },
  // 6 · until one day the ball is bigger than you: you turn and a giant ball looms over you
  { from: 430, to: 535, z0: 1.0, z1: 1.1, fx: 720, fy: 1150, render: (f) => {
    const F = f + 430;
    const turned = F > 472;
    const rollIn = eout(ramp(F, 440, 490));
    const back = eio(ramp(F, 478, 500));
    return (
      <g transform={hand(F, turned ? 10 : 6)}>
        <Street f={F} />
        <Ball x={lerp(-700, 520, rollIn)} y={GROUND} r={640} roll={lerp(-200, 0, rollIn)} />
        <You x={lerp(1000, 1160, back)} y={GROUND} s={1.6} facing={turned ? -1 : 1} walk={turned ? 0 : F * 0.25} blink={blinkAt(F, 1)}
          mood={turned ? "surprised" : "neutral"} sweat={turned ? 1 : 0} look={turned ? [-6, -14] : [10, 0]} armL={turned ? -40 : -10} armR={turned ? 60 : 10} elbowR={turned ? -60 : 0} />
      </g>
    );
  } },
  // 7 · to stop it, pay more than the minimum: you push coin after coin into the ball and it shrinks
  { from: 535, to: 615, z0: 1.02, z1: 1.08, fx: 720, fy: 1250, render: (f) => {
    const F = f + 535;
    const hits = [567, 579, 589, 599];
    const done = hits.filter((h) => F >= h + 8).length;
    const r = 640 - done * 80 - (hits.find((h) => F >= h && F < h + 8) ? 30 : 0);
    return (
      <g transform={hand(F)}>
        <Street f={F} warm={ramp(F, 560, 615) * 0.4} />
        <Ball x={520} y={GROUND} r={r} />
        <You x={1160} y={GROUND} s={1.6} facing={-1} blink={blinkAt(F, 1)} mood={done > 1 ? "happy" : "worried"} look={[10, -4]} armR={keys(F, [[540, 20], [560, 100], [600, 100]])} elbowR={-10} />
        {Array.from({ length: 4 }, (_, k) => <Coin key={k} x={1300} y={GROUND - 40 - k * 40} s={0.9} />).slice(done)}
        {hits.map((h, k) => {
          const t = ramp(F, h - 8, h + 2);
          if (t <= 0 || t >= 1) return null;
          return <Coin key={k} x={lerp(1030, 520 + r * 0.6, t)} y={lerp(GROUND - 380, GROUND - r, t) - Math.sin(t * Math.PI) * 120} spin={F * 0.5} />;
        })}
      </g>
    );
  } },
  // 8 · and start with the debt that charges the most interest: three balls, one with a big red %; you shrink that one first
  { from: 615, to: 715, z0: 1.02, z1: 1.07, fx: 720, fy: 1300, render: (f) => {
    const F = f + 615;
    const hits = [653, 668, 684];
    const done = hits.filter((h) => F >= h + 8).length;
    const rHot = Math.max(0, 260 - done * 75) * (F >= 694 ? 1 - eio(ramp(F, 694, 706)) : 1);
    return (
      <g transform={hand(F)}>
        <Street f={F} warm={0.4 + ramp(F, 680, 715) * 0.3} />
        <Ball x={210} y={GROUND} r={130} pctS={0.7} />
        {rHot > 4 && <Ball x={580} y={GROUND} r={rHot} hot={F > 625} pctS={1.6} />}
        <Ball x={960} y={GROUND} r={160} pctS={0.8} />
        {F >= 694 && <Glint x={580} y={GROUND - 120} t={ramp(F, 694, 714)} r={70} />}
        <g transform={`translate(0 ${-40})`}>
          <You x={1260} y={GROUND + 40} s={1.3} facing={-1} blink={blinkAt(F, 1)} mood={done ? "happy" : "neutral"} look={[10, -4]}
            armR={keys(F, [[615, 10], [628, 95], [645, 95], [650, 60], [700, 60]])} elbowR={-6} />
        </g>
        {hits.map((h, k) => {
          const t = ramp(F, h - 8, h + 2);
          if (t <= 0 || t >= 1) return null;
          return <Coin key={k} x={lerp(1160, 580, t)} y={lerp(GROUND - 560, GROUND - rHot, t) - Math.sin(t * Math.PI) * 100} spin={F * 0.5} />;
        })}
      </g>
    );
  } },
  // 9 · close-up: you hold a tiny snowball and look at the viewer. How big is your snowball today?
  { from: 715, to: BOLA_FRAMES, z0: 1.02, z1: 1.08, fx: 720, fy: 1100, render: (f) => {
    const F = f + 715;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.5} cx={720} cy={1300}><Street f={F} warm={0.8} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.2} />
        <You x={720} y={2350} s={3.2} facing={-1} blink={blinkAt(F, 1)} mood={F < 740 ? "neutral" : "sly"} look={F < 735 ? [14, 10] : [0, 0]}
          armR={70} elbowR={-40} holdR={<g transform="translate(0 -40)"><circle r={46} fill="#eef4fb" stroke={INK} strokeWidth={7} /><Pct x={0} y={0} s={0.5} /></g>} />
        <Glint x={1060} y={760} t={ramp(F, 745, 765)} r={50} />
      </g>
    );
  } },
];

export const BolaFilm: React.FC = () => (
  <ShortFrame slug="bola-de-nieve" total={BOLA_FRAMES} voiceEnd={VOICE_END} shots={SHOTS} sfx={SFX} bg="#1d2540" amb="amb_city_night" words={WORDS} chunks={CHUNKS} />
);
