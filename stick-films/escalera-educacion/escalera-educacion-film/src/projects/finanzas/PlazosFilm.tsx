import React from "react";
import { blinkAt, eio, eout, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Sfx, VH, VW } from "./kit";
import { Badge, Coin, GOLD, GROUND, hand, Motes, RED, Scaled, ShortFrame, You } from "./common";
import { CHUNKS, VOICE_END, WORDS } from "./words-plazos";

// "Paga en plazos" (9:16, Spanish): buy now, pay later. A price (a big gold disc) splits into four little wedges that slot
// into the months on a wall calendar. Trainers, a phone, headphones: each adds wedges, the months fill up. One day they all
// come together, and payday's coins fly off to the months before they reach you. Add up what you already owe before
// splitting a price; if you can't pay it today, maybe you can't afford it. Story only; symbols, no words.
// Key frames: "Cómpralo" f17 · "Págalo" f53 · "cuatro plazos" f69–77 · "poco" f116 · "trocito" f147 · "zapatillas" f198 ·
// "móvil" f231 · "cascos" f260 · "Cada compra" f290 · "plazo más" f327 · "un día" f363 · "juntan" f421 · "sueldo" f454 ·
// "repartido" f497 · "dividir" f548 · "suma" f589 · "debes" f608 · "pagarlo" f656 · "permitírtelo" f713 · "¿Cuántos" f749 · end f797.
export const PLAZOS_FRAMES = VOICE_END + 95;

const SFX: Sfx[] = [
  [20, "sfx_cash", 0.35], [70, "sfx_chalk", 0.35], [150, "sfx_coin", 0.3], [158, "sfx_coin", 0.3], [166, "sfx_coin", 0.3], [174, "sfx_coin", 0.3],
  [198, "sfx_hand", 0.3], [231, "sfx_hand", 0.3], [260, "sfx_hand", 0.3], [300, "sfx_coin", 0.3], [320, "sfx_coin", 0.3], [340, "sfx_coin", 0.3],
  [380, "sfx_whoosh", 0.3], [421, "sfx_reveal_hit", 0.35], [456, "sfx_coin", 0.35], [470, "sfx_whoosh", 0.25], [497, "sfx_breath", 0.3],
  [560, "sfx_chalk", 0.3], [592, "sfx_reveal_hit", 0.25], [690, "sfx_zip", 0.35], [720, "sfx_heart_chime", 0.3], [760, "sfx_heart_chime", 0.2],
];

const wedgePath = (r: number, a0: number, a1: number) => {
  const p = (a: number) => [Math.sin((a * Math.PI) / 180) * r, -Math.cos((a * Math.PI) / 180) * r];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M 0,0 L ${x0},${y0} A ${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1},${y1} Z`;
};
// one quarter of a price
const Wedge: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d={wedgePath(60, -45, 45)} transform="translate(0 30)" fill={GOLD} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
  </g>
);
// the price disc, split apart by `split` 0..1
const PriceDisc: React.FC<{ x: number; y: number; r: number; split: number }> = ({ x, y, r, split }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 90, 180, 270].map((a) => {
      const d = split * r * 0.4, rad = ((a + 45) * Math.PI) / 180;
      return <g key={a} transform={`translate(${Math.sin(rad) * d} ${-Math.cos(rad) * d})`}>
        <path d={wedgePath(r, a, a + 90)} fill={GOLD} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      </g>;
    })}
    {split < 0.1 && <text x={0} y={r * 0.25} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={r * 0.8} fill="#8a5a12">€</text>}
  </g>
);
// the wall calendar: n month boxes, each with a stack of `load[k]` wedges
const MONTH_X = (k: number) => 260 + (k % 4) * 307;
const MONTH_Y = (k: number) => 360 + Math.floor(k / 4) * 300;
const Months: React.FC<{ load: number[]; shake?: number }> = ({ load, shake = 0 }) => (
  <g>
    {load.map((n, k) => (
      <g key={k} transform={`translate(${MONTH_X(k) + Math.sin(k * 3 + shake) * shake * 6} ${MONTH_Y(k)})`}>
        <rect x={-130} y={-120} width={260} height={250} rx={16} fill="#fbfbf8" stroke={INK} strokeWidth={8} />
        <rect x={-130} y={-120} width={260} height={50} rx={16} fill={RED} stroke={INK} strokeWidth={8} />
        {Array.from({ length: Math.floor(n) }, (_, j) => <Wedge key={j} x={-60 + (j % 3) * 60} y={70 - Math.floor(j / 3) * 50} s={0.6} />)}
      </g>
    ))}
  </g>
);
const Shop: React.FC<{ f: number; warm?: number }> = ({ f, warm = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#3b3f66", "#5a4560", warm)} />
    {warm > 0 && <circle cx={VW / 2} cy={GROUND - 300} r={1000} fill="url(#warmPool)" opacity={warm} style={{ mixBlendMode: "screen" }} />}
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1a1d2c" />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <Motes f={f} n={14} y={200} h={1400} seed="shop" />
  </g>
);
const Sneaker = () => <g><path d="M -70,20 L -70,-20 Q -40,-30 -10,-10 L 40,0 Q 74,6 74,24 L 74,34 L -70,34 Z" fill="#fbfbf8" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><path d="M -70,24 L 74,24" stroke={RED} strokeWidth={8} /></g>;
const PhoneI = () => <g><rect x={-36} y={-60} width={72} height={120} rx={14} fill="#2b3044" stroke={INK} strokeWidth={7} /><rect x={-26} y={-46} width={52} height={88} rx={6} fill="#8fd0ff" /></g>;
const Cascos = () => <g><path d="M -54,20 Q -54,-60 0,-60 Q 54,-60 54,20" fill="none" stroke={INK} strokeWidth={12} /><rect x={-74} y={4} width={36} height={56} rx={14} fill={RED} stroke={INK} strokeWidth={7} /><rect x={38} y={4} width={36} height={56} rx={14} fill={RED} stroke={INK} strokeWidth={7} /></g>;

const SHOTS: ShotDef[] = [
  // 1 · buy it now, pay in four: a price disc appears and splits into four wedges
  { from: 0, to: 100, z0: 1.02, z1: 1.07, fx: 720, fy: 1100, render: (f) => (
    <g transform={hand(f)}>
      <Shop f={f} />
      <PriceDisc x={720} y={640} r={260 * pop(f, 16, 12)} split={eio(ramp(f, 62, 82))} />
      <You x={720} y={GROUND} s={1.8} facing={1} blink={blinkAt(f, 1)} mood={f > 80 ? "happy" : "surprised"} look={[0, -14]} />
    </g>
  ) },
  // 2 · seems small, just a little piece each month: one wedge slides into each of four months
  { from: 100, to: 185, z0: 1.02, z1: 1.06, fx: 720, fy: 1100, render: (f) => {
    const F = f + 100;
    const load = [0, 1, 2, 3].map((k) => (F >= 150 + k * 8 + 6 ? 1 : 0));
    return (
      <g transform={hand(F)}>
        <Shop f={F} />
        <Months load={[...load, 0, 0, 0, 0]} />
        {[0, 1, 2, 3].map((k) => { const t = ramp(F, 144 + k * 8, 150 + k * 8 + 6); return t > 0 && t < 1 ? <Wedge key={k} x={lerp(720, MONTH_X(k), eio(t))} y={lerp(1300, MONTH_Y(k) + 70, eio(t))} s={lerp(1.4, 0.6, t)} /> : null; })}
        {F < 150 && [0, 1, 2, 3].map((k) => <Wedge key={k} x={600 + k * 80} y={1300} s={1.4} />)}
        <You x={720} y={GROUND} s={1.8} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[0, -14]} />
      </g>
    );
  } },
  // 3 · trainers, a phone, headphones: each purchase pops and sends four more wedges into the months
  { from: 185, to: 288, z0: 1.02, z1: 1.06, fx: 720, fy: 1100, render: (f) => {
    const F = f + 185;
    const buys = [198, 231, 260];
    const done = buys.filter((b) => F >= b + 18).length;
    const load = Array.from({ length: 8 }, (_, k) => (k < 4 ? 1 : 0) + buys.filter((b, i) => F >= b + 18 && k >= i + 1 && k < i + 5).length);
    return (
      <g transform={hand(F)}>
        <Shop f={F} />
        <Months load={load} />
        <Badge x={300} y={1100} t={pop(F, 196, 10)}><Sneaker /></Badge>
        <Badge x={720} y={1100} t={pop(F, 229, 10)}><PhoneI /></Badge>
        <Badge x={1140} y={1100} t={pop(F, 258, 10)}><Cascos /></Badge>
        <You x={720} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[0, -10]} />
        {done >= 0 && null}
      </g>
    );
  } },
  // 4 · every purchase, one more instalment: the stacks keep growing
  { from: 288, to: 356, z0: 1.02, z1: 1.07, fx: 720, fy: 900, render: (f) => {
    const F = f + 288;
    const extra = Math.floor(lerp(0, 3, ramp(F, 295, 345)));
    const base = [1, 2, 3, 4, 3, 2, 1, 0];
    return (
      <g transform={hand(F)}>
        <Shop f={F} />
        <Months load={base.map((n, k) => n + (k < 6 ? extra : 0))} />
        <You x={720} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood="neutral" look={[0, -12]} />
      </g>
    );
  } },
  // 5 · one day all the little pieces come together: wedges fly out of the months onto a heavy pile beside you
  { from: 356, to: 444, z0: 1.0, z1: 1.08, fx: 720, fy: 1300, render: (f) => {
    const F = f + 356;
    const t = eio(ramp(F, 372, 418));
    const pile = Math.floor(lerp(0, 18, t));
    return (
      <g transform={hand(F, F > 418 && F < 432 ? 12 : 6)}>
        <Shop f={F} />
        <Months load={[4, 5, 6, 7, 6, 5, 4, 3].map((n) => n * (1 - t))} shake={F > 362 && F < 380 ? F : 0} />
        {Array.from({ length: pile }, (_, k) => <Wedge key={k} x={900 + (k % 5) * 70 - Math.floor(k / 5) * 20} y={GROUND - 40 - Math.floor(k / 5) * 60} s={0.9} rot={rnd("pr" + k) * 40 - 20} />)}
        {t > 0 && t < 1 && Array.from({ length: 6 }, (_, k) => <Wedge key={k} x={lerp(MONTH_X(k), 1000, (t * 3 + k * 0.15) % 1)} y={lerp(MONTH_Y(k), GROUND - 100, (t * 3 + k * 0.15) % 1)} s={0.8} />)}
        <You x={480} y={GROUND} s={1.8} facing={1} blink={blinkAt(F, 1)} mood={F > 418 ? "surprised" : "worried"} sweat={ramp(F, 400, 420)} look={[12, 6]} />
      </g>
    );
  } },
  // 6 · and your pay arrives… already shared out: coins fall towards you and veer off into the months
  { from: 444, to: 532, z0: 1.02, z1: 1.07, fx: 720, fy: 1100, render: (f) => {
    const F = f + 444;
    return (
      <g transform={hand(F)}>
        <Shop f={F} />
        <Months load={[3, 3, 3, 3, 2, 2, 2, 2]} />
        {Array.from({ length: 10 }, (_, k) => {
          const t = ((F - 452 + k * 7) % 40) / 40;
          if (F < 452) return null;
          const tx = MONTH_X(k % 8), ty = MONTH_Y(k % 8);
          const fall = Math.min(1, t * 2), veer = Math.max(0, t * 2 - 1);
          return <Coin key={k} x={lerp(lerp(720, 760, fall), tx, eio(veer))} y={lerp(lerp(1000, 1350, fall), ty, eio(veer))} s={0.8} spin={F * 0.3 + k} />;
        })}
        <You x={720} y={GROUND} s={1.8} facing={1} blink={blinkAt(F, 1)} mood={F > 490 ? "sad" : "happy"} look={[0, -14]} armL={-130} armR={130} />
      </g>
    );
  } },
  // 7 · before you split a price, add up what you already owe: the wedges rejoin into whole discs, a big + badge
  { from: 532, to: 630, z0: 1.02, z1: 1.07, fx: 720, fy: 1100, render: (f) => {
    const F = f + 532;
    const join = eio(ramp(F, 545, 575));
    const stack = Math.floor(lerp(0, 4, ramp(F, 580, 610)));
    return (
      <g transform={hand(F)}>
        <Shop f={F} warm={0.2} />
        <PriceDisc x={720} y={800} r={200} split={1 - join} />
        <Badge x={1150} y={520} t={pop(F, 586, 10)} fill="#fff4d6"><path d="M -50,0 L 50,0 M 0,-50 L 0,50" stroke={INK} strokeWidth={22} strokeLinecap="round" /></Badge>
        {Array.from({ length: stack }, (_, k) => <g key={k} transform={`translate(1150 ${GROUND - 50 - k * 70})`}><ellipse rx={130} ry={40} fill={GOLD} stroke={INK} strokeWidth={8} /></g>)}
        <You x={400} y={GROUND} s={1.8} facing={1} blink={blinkAt(F, 1)} mood="neutral" look={[12, -10]} armR={keys(F, [[540, 10], [556, 100], [600, 100], [620, 20]])} />
      </g>
    );
  } },
  // 8 · if you can't pay it today… maybe you can't afford it: you check your wallet, put the trainers back, walk off lighter
  { from: 630, to: 746, z0: 1.02, z1: 1.07, fx: 720, fy: 1250, render: (f) => {
    const F = f + 630;
    const back = eio(ramp(F, 684, 704));
    const leave = ramp(F, 712, 746);
    return (
      <g transform={hand(F)}>
        <Shop f={F} warm={ramp(F, 690, 746) * 0.5} />
        <rect x={860} y={GROUND - 460} width={460} height={30} rx={8} fill="#6b5442" stroke={INK} strokeWidth={7} />
        <path d={`M 900,${GROUND - 430} L 900,${GROUND} M 1280,${GROUND - 430} L 1280,${GROUND}`} stroke={INK} strokeWidth={12} />
        <g transform={`translate(${lerp(820, 1090, back)} ${lerp(GROUND - 560, GROUND - 500, back)}) scale(1.3)`}><Sneaker /></g>
        <You x={lerp(620, 300, eio(leave))} y={GROUND} s={1.8} facing={leave > 0 ? -1 : 1} walk={leave > 0 ? F * 0.28 : 0} blink={blinkAt(F, 1)}
          mood={F > 700 ? "happy" : "worried"} look={leave > 0 ? [-10, -4] : [12, 8]} armR={F < 680 ? 70 : 10} elbowR={-40}
          holdR={F < 680 ? <g><rect x={-40} y={-30} width={80} height={56} rx={8} fill="#7a5236" stroke={INK} strokeWidth={6} /><Coin x={0} y={-36} s={0.5} /></g> : undefined} />
      </g>
    );
  } },
  // 9 · close-up: you hold up one wedge. How many instalments are you carrying?
  { from: 746, to: PLAZOS_FRAMES, z0: 1.02, z1: 1.08, fx: 720, fy: 1100, render: (f) => {
    const F = f + 746;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.4} cx={720} cy={1300}><Shop f={F} warm={0.8} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.15} />
        <You x={720} y={2350} s={3.2} facing={-1} blink={blinkAt(F, 1)} mood={F < 770 ? "neutral" : "sly"} look={F < 766 ? [10, -10] : [0, 0]}
          armR={110} elbowR={-20} holdR={<Wedge x={0} y={-50} s={1.1} />} />
        <Glint x={420} y={800} t={ramp(F, 772, 792)} r={50} />
      </g>
    );
  } },
];

export const PlazosFilm: React.FC = () => (
  <ShortFrame slug="plazos" total={PLAZOS_FRAMES} voiceEnd={VOICE_END} shots={SHOTS} sfx={SFX} bg="#3b3f66" words={WORDS} chunks={CHUNKS} />
);
