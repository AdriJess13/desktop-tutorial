import React from "react";
import { blinkAt, eio, eout, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Sfx, VH, VW } from "./kit";
import { Badge, Coin, GOLD, GROUND, hand, Motes, RED, Scaled, ShortFrame, TEAL, You } from "./common";
import { CHUNKS, VOICE_END, WORDS } from "./words-gastos-hormiga";

// "Gastos hormiga" (9:16, Spanish): small daily spending. Payday fills your bucket with coins; a coffee, a delivery, a
// forgotten subscription each punch a little hole, and coins drip out unseen. At month's end the bucket is empty: it had
// holes. Write down a week of spending, then patch the holes that don't make you happy. Story only; symbols, no words.
// Key frames: "Cobras" f20 · "mes" f56 · "cubo" f89 · "lleno" f111 · "café" f140 · "envío" f172 · "suscripción" f203 ·
// "Gotas" f267 · "no ves" f327–332 · "final de mes" f361–377 · "¿dónde" f397 · "dinero" f413 · "El cubo" f445 · "vacío" f473 ·
// "agujeros" f512 · "Apunta" f545 · "semana" f586 · "Solo una" f613–622 · "tapa" f644 · "agujeros" f658 · "feliz" f697 ·
// "¿Cuántos" f725 · end f778.
export const HORMIGA_FRAMES = VOICE_END + 95;

const SFX: Sfx[] = [
  [24, "sfx_coin", 0.35], [40, "sfx_coin", 0.35], [58, "sfx_coin", 0.35], [76, "sfx_coin", 0.35], [92, "sfx_cash", 0.3],
  [140, "sfx_hand", 0.35], [172, "sfx_hand", 0.35], [203, "sfx_phone_buzz", 0.3],
  [272, "sfx_coin", 0.2], [292, "sfx_coin", 0.2], [314, "sfx_coin", 0.2], [334, "sfx_coin", 0.2],
  [356, "sfx_page", 0.4], [400, "sfx_whoosh", 0.2], [502, "sfx_reveal_hit", 0.35],
  [550, "sfx_pencil", 0.4], [575, "sfx_pencil", 0.4], [600, "sfx_pencil", 0.4],
  [646, "sfx_paper", 0.4], [660, "sfx_paper", 0.4], [700, "sfx_heart_chime", 0.3], [740, "sfx_heart_chime", 0.25],
];

const HOLES: [number, number][] = [[-70, 150], [10, 168], [80, 150]];
// the money bucket. Local origin = bottom centre. level 0..1 = coins inside; holes 0..3 punched; patched = which holes are taped
const Bucket: React.FC<{ x: number; y: number; s?: number; level: number; holes?: number; patched?: number[]; rot?: number; light?: number }> = ({ x, y, s = 1, level, holes = 0, patched = [], rot = 0, light = 0 }) => {
  const topY = -380, botY = 0, topW = 210, botW = 150;
  const lv = Math.max(0, Math.min(1, level));
  const ly = lerp(botY - 20, topY + 30, lv), lw = lerp(botW, topW, lv);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot} 0 -190) scale(${s})`}>
      <path d={`M ${-topW},${topY} L ${topW},${topY} L ${botW},${botY} L ${-botW},${botY} Z`} fill="#7d8aa6" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      {lv > 0.02 && <g>
        <path d={`M ${-lw + 8},${ly} L ${lw - 8},${ly} L ${botW - 8},${botY - 8} L ${-botW + 8},${botY - 8} Z`} fill="#d9a531" opacity={0.25} />
        <ellipse cx={0} cy={ly} rx={lw - 10} ry={34} fill={GOLD} stroke={INK} strokeWidth={6} />
        {Array.from({ length: 5 }, (_, k) => <circle key={k} cx={-lw * 0.6 + k * lw * 0.3} cy={ly - 6 + (k % 2) * 10} r={16} fill="#ffe08a" stroke="#d9a531" strokeWidth={3} />)}
      </g>}
      <ellipse cx={0} cy={topY} rx={topW} ry={36} fill="none" stroke={INK} strokeWidth={9} />
      <path d={`M ${-topW + 20},${topY} Q 0,${topY - 260} ${topW - 20},${topY}`} fill="none" stroke={INK} strokeWidth={8} />
      {HOLES.slice(0, holes).map(([hx, hy], k) => patched.includes(k)
        ? <g key={k} transform={`translate(${hx * 1.35} ${-hy + 40})`}><path d="M -26,-22 L 26,22 M 26,-22 L -26,22" stroke="#f2e3b0" strokeWidth={18} strokeLinecap="round" /><path d="M -26,-22 L 26,22 M 26,-22 L -26,22" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.4} /></g>
        : <g key={k}><circle cx={hx * 1.35} cy={-hy + 40} r={13} fill={light > 0 ? mix(INK, "#fff6c8", light) : INK} />
          {light > 0 && <circle cx={hx * 1.35} cy={-hy + 40} r={60 * light} fill="#fff6c8" opacity={0.35 * light} />}</g>)}
    </g>
  );
};
// little spending icons
const CoffeeIcon = () => <g><path d="M -40,-30 L 40,-30 L 30,45 L -30,45 Z" fill="#fbfbf8" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><rect x={-46} y={-44} width={92} height={18} rx={6} fill="#7a4a2a" stroke={INK} strokeWidth={6} /><path d="M -8,-60 q -10,-12 0,-24 M 12,-60 q -10,-12 0,-24" stroke="#cfd6e4" strokeWidth={5} fill="none" strokeLinecap="round" /></g>;
const BoxIcon = () => <g><rect x={-52} y={-42} width={104} height={84} rx={6} fill="#c9935a" stroke={INK} strokeWidth={7} /><path d="M -52,-10 L 52,-10 M 0,-42 L 0,42" stroke="#8a5a2a" strokeWidth={8} /></g>;
const PhoneIcon = () => <g><rect x={-36} y={-60} width={72} height={120} rx={14} fill="#2b3044" stroke={INK} strokeWidth={7} /><path d="M -10,-18 L 18,0 L -10,18 Z" fill={RED} /></g>;
const Room: React.FC<{ f: number; warm?: number }> = ({ f, warm = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#2b2f45", "#4a3a4a", warm)} />
    <rect x={160} y={360} width={420} height={520} rx={12} fill={mix("#1b2036", "#ffcf7a", warm * 0.5)} stroke={INK} strokeWidth={10} />
    <path d="M 370,360 L 370,880 M 160,620 L 580,620" stroke={INK} strokeWidth={8} />
    {warm > 0 && <circle cx={VW / 2} cy={GROUND - 300} r={1000} fill="url(#warmPool)" opacity={warm} style={{ mixBlendMode: "screen" }} />}
    <rect y={GROUND} width={VW} height={VH - GROUND} fill={mix("#1a1d2c", "#2a2030", warm)} />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <Motes f={f} n={14} y={200} h={1400} seed="room" />
  </g>
);
const Drips: React.FC<{ F: number; x: number; y: number; s: number; holes: number; every?: number; from?: number }> = ({ F, x, y, s, holes, every = 22, from = 0 }) => (
  <g>{HOLES.slice(0, holes).map(([hx, hy], k) => {
    const start = from + k * 7;
    if (F < start) return null;
    const t = ((F - start) % every) / every;
    return <Coin key={k} x={x + hx * 1.35 * s} y={y + (-hy + 40) * s + eio(t) * 260 * s} s={0.45 * s} spin={F * 0.3 + k} />;
  })}</g>
);

const SHOTS: ShotDef[] = [
  // 1 · payday: coins rain into your bucket until it's full; you smile
  { from: 0, to: 130, z0: 1.02, z1: 1.08, fx: 720, fy: 1300, render: (f) => {
    const level = eio(ramp(f, 18, 108));
    return (
      <g transform={hand(f)}>
        <Room f={f} />
        <Bucket x={820} y={GROUND} s={1.25} level={level} />
        {f < 104 && Array.from({ length: 8 }, (_, k) => {
          const t = ((f + k * 11) % 26) / 26;
          return <Coin key={k} x={820 + (rnd("cx" + k) - 0.5) * 260} y={lerp(-60, GROUND - 520, eio(t))} spin={f * 0.3 + k} />;
        })}
        <You x={360} y={GROUND} s={1.8} facing={1} blink={blinkAt(f, 1)} mood={f > 100 ? "happy" : "neutral"} look={[12, -8]} armR={f > 100 ? 120 : 20} elbowR={-20} />
        <Glint x={820} y={GROUND - 560} t={ramp(f, 108, 126)} r={50} />
      </g>
    );
  } },
  // 2 · a coffee, a delivery, a subscription you don't use: each pops above your head and punches a hole
  { from: 130, to: 265, z0: 1.02, z1: 1.07, fx: 720, fy: 1200, render: (f) => {
    const F = f + 130;
    const at = [140, 172, 203];
    const holes = at.filter((a) => F >= a + 4).length;
    const level = 1 - 0.25 * ramp(F, 150, 265);
    return (
      <g transform={hand(F)}>
        <Room f={F} />
        <Bucket x={900} y={GROUND} s={1.2} level={level} holes={holes} />
        <Drips F={F} x={900} y={GROUND} s={1.2} holes={holes} from={146} every={30} />
        <You x={380} y={GROUND} s={1.8} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[0, -10]} />
        <Badge x={260} y={620} t={pop(F, 136, 10)}><CoffeeIcon /></Badge>
        <Badge x={560} y={440} t={pop(F, 168, 10)}><BoxIcon /></Badge>
        <Badge x={860} y={620} t={pop(F, 199, 10)}><PhoneIcon /></Badge>
      </g>
    );
  } },
  // 3 · close-up on the bucket's bottom: small drops you barely see
  { from: 265, to: 350, z0: 1.0, z1: 1.1, fx: 720, fy: 1400, render: (f) => {
    const F = f + 265;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={2.2} cx={720} cy={1600}>
          <Room f={F} />
          <Bucket x={720} y={GROUND} s={1.2} level={0.6} holes={3} />
          <Drips F={F} x={720} y={GROUND} s={1.2} holes={3} from={266} every={20} />
        </Scaled>
      </g>
    );
  } },
  // 4 · end of month: the calendar says 30; you look in the bucket, tip it over: nothing. Where did the money go?
  { from: 350, to: 440, z0: 1.02, z1: 1.08, fx: 720, fy: 1200, render: (f) => {
    const F = f + 350;
    const tip = eio(ramp(F, 392, 410));
    return (
      <g transform={hand(F)}>
        <Room f={F} />
        <g transform="translate(1080 480)">
          <rect x={-150} y={-130} width={300} height={280} rx={18} fill="#fbfbf8" stroke={INK} strokeWidth={8} />
          <rect x={-150} y={-130} width={300} height={70} rx={18} fill={RED} stroke={INK} strokeWidth={8} />
          <text x={0} y={95} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={130} fill={INK}>30</text>
        </g>
        <Bucket x={lerp(840, 760, tip)} y={lerp(GROUND, GROUND - 260, tip)} s={1.0} level={0} holes={3} rot={lerp(0, 150, tip)} />
        <You x={420} y={GROUND} s={1.8} facing={1} blink={blinkAt(F, 1)} mood={F > 395 ? "surprised" : "worried"} sweat={ramp(F, 380, 400)}
          look={F > 395 ? [0, 0] : [12, 10]} armR={lerp(20, 110, tip)} armL={F > 412 ? -70 : -10} elbowR={-20} />
      </g>
    );
  } },
  // 5 · the bucket wasn't empty: it had holes. Held up to the light, beams shine through them
  { from: 440, to: 540, z0: 1.0, z1: 1.09, fx: 720, fy: 1000, render: (f) => {
    const F = f + 440;
    const lift = eio(ramp(F, 445, 480));
    const light = ramp(F, 498, 512);
    return (
      <g transform={hand(F)}>
        <Room f={F} warm={light * 0.4} />
        <Bucket x={720} y={lerp(GROUND - 300, 1180, lift)} s={1.4} level={0} holes={3} light={light} />
        {light > 0 && HOLES.map(([hx, hy], k) => <path key={k} d={`M ${720 + hx * 1.35 * 1.4},${1180 + (-hy + 40) * 1.4} L ${720 + hx * 4 - 120},${GROUND + 40} L ${720 + hx * 4 + 120},${GROUND + 40} Z`} fill="#fff6c8" opacity={0.15 * light} />)}
        <You x={720} y={GROUND + 120} s={1.6} facing={1} blink={blinkAt(F, 1)} mood={light > 0.5 ? "surprised" : "worried"} look={[0, -20]} armL={lerp(-10, -170, lift)} armR={lerp(10, 170, lift)} />
      </g>
    );
  } },
  // 6 · write down your spending for a week, just one: a notebook, seven boxes ticked
  { from: 540, to: 635, z0: 1.02, z1: 1.08, fx: 720, fy: 1100, render: (f) => {
    const F = f + 540;
    const ticks = Math.floor(lerp(0, 7, ramp(F, 548, 612)));
    return (
      <g transform={hand(F)}>
        <Room f={F} warm={0.3} />
        <g transform="translate(720 820)">
          <rect x={-380} y={-260} width={760} height={520} rx={22} fill="#fbfbf8" stroke={INK} strokeWidth={10} />
          {Array.from({ length: 7 }, (_, k) => {
            const cx = -300 + (k % 4) * 200, cy = -110 + Math.floor(k / 4) * 220;
            return <g key={k}><rect x={cx - 60} y={cy - 60} width={120} height={120} rx={14} fill="none" stroke={INK} strokeWidth={7} />
              {k < ticks && <path d={`M ${cx - 32},${cy} L ${cx - 6},${cy + 28} L ${cx + 36},${cy - 30}`} stroke={TEAL} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />}</g>;
          })}
        </g>
        <You x={720} y={GROUND} s={1.6} facing={1} blink={blinkAt(F, 1)} mood={F > 610 ? "happy" : "neutral"} look={[0, -14]} armR={F > 612 ? 170 : 120} elbowR={F > 612 ? 0 : -30}
          holdR={F <= 612 ? <path d="M 0,0 L 0,-70" stroke="#e8b54a" strokeWidth={14} strokeLinecap="round" /> : undefined} />
      </g>
    );
  } },
  // 7 · patch the holes that don't make you happy: tape on two, the coffee one stays; coins fill up again
  { from: 635, to: 720, z0: 1.02, z1: 1.07, fx: 720, fy: 1250, render: (f) => {
    const F = f + 635;
    const patched = [F >= 646 ? 1 : -1, F >= 660 ? 2 : -1].filter((k) => k >= 0);
    const level = lerp(0.1, 0.85, eio(ramp(F, 670, 718)));
    return (
      <g transform={hand(F)}>
        <Room f={F} warm={0.4 + ramp(F, 680, 720) * 0.4} />
        <Bucket x={860} y={GROUND} s={1.25} level={level} holes={3} patched={patched} />
        {F > 668 && Array.from({ length: 5 }, (_, k) => {
          const t = ((F + k * 9) % 22) / 22;
          return <Coin key={k} x={860 + (rnd("c2" + k) - 0.5) * 240} y={lerp(-60, GROUND - 520, eio(t))} spin={F * 0.3 + k} />;
        })}
        <Badge x={430} y={700} t={F > 690 ? 1 : 0} fill="#ffe9ec"><g transform="scale(0.8)"><CoffeeIcon /></g><path d="M 60,-70 c -10,-22 -44,-10 -30,14 l 30,26 l 30,-26 c 14,-24 -20,-36 -30,-14 z" fill={RED} stroke={INK} strokeWidth={5} /></Badge>
        <You x={380} y={GROUND} s={1.8} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[12, 4]} armR={keys(F, [[635, 20], [646, 90], [655, 60], [660, 90], [672, 30]])} />
        <Glint x={860} y={GROUND - 560} t={ramp(F, 700, 718)} r={50} />
      </g>
    );
  } },
  // 8 · close-up: you hold the bucket out to the viewer. How many holes does your bucket have?
  { from: 720, to: HORMIGA_FRAMES, z0: 1.02, z1: 1.08, fx: 720, fy: 1100, render: (f) => {
    const F = f + 720;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.4} cx={720} cy={1300}><Room f={F} warm={0.8} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.2} />
        <You x={520} y={2350} s={3.0} facing={1} blink={blinkAt(F, 1)} mood={F < 745 ? "neutral" : "sly"} look={F < 740 ? [12, 6] : [0, 0]} armR={100} elbowR={-10}
          holdR={<Bucket x={0} y={(380 + 130) * 0.3} s={0.3} level={0.7} holes={3} patched={[1, 2]} />} />
        <Glint x={1100} y={900} t={ramp(F, 750, 770)} r={50} />
      </g>
    );
  } },
];

export const HormigaFilm: React.FC = () => (
  <ShortFrame slug="gastos-hormiga" total={HORMIGA_FRAMES} voiceEnd={VOICE_END} shots={SHOTS} sfx={SFX} bg="#2b2f45" words={WORDS} chunks={CHUNKS} />
);
