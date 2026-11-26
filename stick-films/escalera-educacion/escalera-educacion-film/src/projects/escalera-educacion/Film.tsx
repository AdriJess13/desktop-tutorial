import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, CAPTION_FONT, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, clamp01 } from "./kit";
import { CHUNKS, VOICE_END, WORDS, OLD_VOICE_END } from "./words";
import { unwarp, warp } from "./warp";

// "La escalera" (16:9, Spanish): la importancia de la educación, acted out.
// You (teal hoodie + backpack) and your friend (orange jacket + bun). The friend leaves school and counts bills on flat ground;
// you keep studying with empty pockets. Each year of study is a book that becomes a step; each step brings a coin (≈ +9 % pay
// per extra year: Psacharopoulos & Patrinos 2018, World Bank WPS 8402, global average private return). Year after year the
// staircase grows from night to sunrise; a thief can take your backpack, not the light in your head. You end offering a book.
// Only in-scene text: "+9%" on a pay slip in your hand, timed to "nueve".
// Narration: ElevenLabs eleven_v4, voice Brian (nPczCjzI2devNBz1zQrb), take A (28.9 s), muxed at +15 frames.
// Key frames: "años" f41 · "decisión" f80 · "amigo" f121 · "escuela" f140 · "Hoy" f169 · "dinero" f193 · "estudiando" f239 ·
// "bolsillos" f277 · "vacíos" f295 · "Parece" f325 · "perdiendo" f349 · "Pero" f382 · "año" f399 · "estudio" f411 ·
// "escalón" f437 · "promedio" f471 · "cada año extra" f497–514 · "sube" f526 · "sueldo" f538 · "nueve" f580 ·
// "Año tras año" f627–646 · "escalera" f670 · "crece" f685 · "aprendes" f721 · "nadie" f753 · "quitar" f773 ·
// "Entonces" f806 · "qué escalón" f837–843 · "subir" f860 · "hoy" f869 · voice ends f881.
export const FILM_FRAMES = OLD_VOICE_END + 100; // shot time (the ElevenLabs timing)
export const COMP_FRAMES = VOICE_END + 100; // composition length with the current narration

const SFX: Sfx[] = [
  [74, "sfx_whoosh", 0.18],
  [140, "sfx_whoosh", 0.22], [178, "sfx_cash", 0.45],
  [282, "sfx_whoosh", 0.14],
  [366, "sfx_cash", 0.3], [380, "sfx_reveal_hit", 0.5],
  [437, "sfx_book", 0.55],
  [478, "sfx_book", 0.45], [490, "sfx_coin", 0.3], [505, "sfx_book", 0.45], [517, "sfx_coin", 0.32], [520, "sfx_book", 0.45], [532, "sfx_coin", 0.34], [534, "sfx_book", 0.45], [546, "sfx_coin", 0.36],
  [578, "sfx_whoosh", 0.2], [582, "sfx_coin", 0.4],
  [636, "sfx_book", 0.3], [656, "sfx_book", 0.3], [676, "sfx_book", 0.3], [690, "sfx_heart_chime", 0.35],
  [718, "sfx_heart_chime", 0.3], [758, "sfx_whoosh", 0.25], [776, "sfx_reveal_hit", 0.25],
  [844, "sfx_whoosh", 0.18], [850, "sfx_heart_chime", 0.4],
];

// palette: night-to-dawn street, desaturated slate; your teal hoodie is the hero hue, the friend's orange the second
const TEAL = "#1fae9c", ORANGE = "#ee8a2a", THIEF = "#4c5262", PACK = "#5b4a3b";
const WARM = "#ffcf7a", SUN = "#ffb867", GOLD = "#f2c14e", BILL = "#86a873";
const GROUND = 1230;
const BOOKS = ["#8a4b4b", "#4b6a8a", "#5d7d5a", "#8a7a4b", "#6b5a8a", "#4b8a82", "#7d5f4a"];
const BW = 200, BH = 52;

// ---------- camera life ----------
const hand = (F: number, a = 7) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3}) rotate(${Math.sin(F * 0.031) * 0.25} ${VW / 2} ${VH / 2})`;
const Scaled: React.FC<{ k: number; cx: number; cy: number; children: React.ReactNode }> = ({ k, cx, cy, children }) => (
  <g transform={`translate(${VW / 2} ${VH / 2}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>
);

// ---------- set: a street with a school, a lamp and a skyline; `dawn` 0 (night) → 1 (sunrise) ----------
const Motes: React.FC<{ f: number; n?: number; x: number; y: number; w: number; h: number; color?: string; seed?: string }> = ({ f, n = 26, x, y, w, h, color = "#fff3d6", seed = "m" }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: n }, (_, k) => {
      const px = x + ((rnd(seed + k) * w + f * (0.6 + rnd(seed + "v" + k) * 0.8)) % w);
      const py = y + ((rnd(seed + "y" + k) * h - f * (0.4 + rnd(seed + "u" + k) * 0.7) + h * 10) % h);
      return <circle key={k} cx={px} cy={py} r={2 + rnd(seed + "r" + k) * 3.5} fill={color} opacity={0.25 + 0.35 * Math.abs(Math.sin(f * 0.05 + k))} />;
    })}
  </g>
);
const Sky: React.FC<{ dawn: number }> = ({ dawn }) => (
  <g>
    <defs>
      <linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="-600" x2="0" y2={GROUND}>
        <stop offset="0" stopColor={mix("#0d1226", "#2b2f5c", dawn)} />
        <stop offset="0.62" stopColor={mix("#161c38", "#8a5a72", dawn)} />
        <stop offset="1" stopColor={mix("#1d2444", "#f2a35e", dawn)} />
      </linearGradient>
    </defs>
    <rect x={-3000} y={-2000} width={VW + 6000} height={VH + 2000} fill="url(#sky)" />
    {dawn > 0.05 && <circle cx={1700} cy={lerp(1150, 760, dawn)} r={150} fill={SUN} opacity={0.85 * dawn} filter="url(#glow)" />}
    {dawn > 0.05 && <circle cx={1700} cy={lerp(1150, 760, dawn)} r={92} fill="#ffe2a8" opacity={dawn} />}
    {Array.from({ length: 40 }, (_, k) => <circle key={k} cx={rnd("st" + k) * VW} cy={rnd("sy" + k) * 600} r={2.2} fill="#dfe6ff" opacity={(1 - dawn) * (0.3 + 0.5 * rnd("so" + k))} />)}
  </g>
);
const Skyline: React.FC<{ dawn: number }> = ({ dawn }) => {
  const base = mix("#0b0f1e", "#3b2d40", dawn);
  return (
    <g>
      {Array.from({ length: 52 }, (_, k) => {
        const w = 90 + rnd("bw" + k) * 120, h = 160 + rnd("bh" + k) * 300, x = k * 122 - 1870;
        return (
          <g key={k}>
            <rect x={x} y={GROUND - 40 - h} width={w} height={h + 40} fill={base} />
            {Array.from({ length: 6 }, (_, j) => rnd("lw" + k + "_" + j) > 0.72 ? <rect key={j} x={x + 16 + (j % 3) * 28} y={GROUND - h + 10 + Math.floor(j / 3) * 46} width={12} height={18} fill={WARM} opacity={0.55 * (1 - dawn * 0.7)} /> : null)}
          </g>
        );
      })}
    </g>
  );
};
const School: React.FC<{ glow?: number }> = ({ glow = 1 }) => (
  <g>
    <path d="M 120,1230 L 120,640 L 440,470 L 760,640 L 760,1230 Z" fill="#232843" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={400} y={392} width={80} height={110} fill="#232843" stroke={INK} strokeWidth={6} />
    <path d="M 386,396 L 440,342 L 494,396 Z" fill="#1b1f36" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <circle cx={440} cy={600} r={40} fill="#1b1f36" stroke={INK} strokeWidth={6} />
    <path d="M 440,600 L 440,574 M 440,600 L 458,610" stroke="#8b90a8" strokeWidth={5} strokeLinecap="round" />
    {[[190, 720], [600, 720], [190, 900], [600, 900]].map(([x, y], k) => (
      <g key={k}><rect x={x} y={y} width={90} height={110} fill={mix("#2b3150", WARM, 0.75 * glow)} stroke={INK} strokeWidth={6} /><path d={`M ${x + 45},${y} L ${x + 45},${y + 110} M ${x},${y + 55} L ${x + 90},${y + 55}`} stroke={INK} strokeWidth={4} /></g>
    ))}
    <rect x={370} y={960} width={140} height={270} rx={8} fill={mix("#2b3150", WARM, glow)} stroke={INK} strokeWidth={7} />
    <g style={{ mixBlendMode: "screen" }} opacity={0.55 * glow}><path d="M 370,1230 L 510,1230 L 760,1330 L 120,1330 Z" fill="url(#doorPool)" /></g>
  </g>
);
const Lamp: React.FC<{ x: number; on?: number }> = ({ x, on = 1 }) => (
  <g>
    <path d={`M ${x},${GROUND} L ${x},560 Q ${x},520 ${x - 40},520 L ${x - 90},520`} fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" />
    <path d={`M ${x - 140},520 L ${x - 40},520 L ${x - 60},556 L ${x - 120},556 Z`} fill="#2a2f48" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <ellipse cx={x - 90} cy={560} rx={30} ry={8} fill={WARM} opacity={on} />
    <g style={{ mixBlendMode: "screen" }} opacity={on}>
      <path d={`M ${x - 120},560 L ${x - 60},560 L ${x + 260},${GROUND + 20} L ${x - 440},${GROUND + 20} Z`} fill="url(#lampCone)" />
      <ellipse cx={x - 90} cy={GROUND + 10} rx={380} ry={50} fill="url(#lampPool)" />
    </g>
  </g>
);
const Ground: React.FC<{ dawn: number }> = ({ dawn }) => (
  <g>
    <rect y={GROUND} width={VW} height={VH - GROUND} fill={mix("#0d111f", "#2a2230", dawn)} />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    {[1290, 1360].map((y, k) => <line key={k} x1={0} y1={y} x2={VW} y2={y} stroke={mix("#141a2e", "#35293a", dawn)} strokeWidth={4} />)}
  </g>
);
const Street: React.FC<{ f: number; dawn?: number; lamp?: number; school?: boolean; blur?: number; extra?: React.ReactNode }> = ({ f, dawn = 0, lamp = 1, school = true, blur = 0, extra }) => (
  <g filter={blur ? (blur > 10 ? "url(#dof2)" : "url(#dof)") : undefined}>
    <Sky dawn={dawn} />
    <Skyline dawn={dawn} />
    <Ground dawn={dawn} />
    {school && <School glow={1 - dawn * 0.5} />}
    <Lamp x={2240} on={lamp * (1 - dawn * 0.6)} />
    {extra}
    <Motes f={f} x={0} y={300} w={VW} h={900} seed="street" />
  </g>
);
// one spotlight from above, for the "book becomes a step" beats
const Spot: React.FC<{ x: number; k?: number; warm?: number }> = ({ x, k = 1, warm = 0 }) => (
  <g style={{ mixBlendMode: "screen" }} opacity={k}>
    <path d={`M ${x - 60},0 L ${x + 60},0 L ${x + 520},${GROUND + 30} L ${x - 520},${GROUND + 30} Z`} fill={warm > 0.5 ? "url(#spotWarm)" : "url(#spotCone)"} />
    <ellipse cx={x} cy={GROUND + 10} rx={560} ry={70} fill="url(#spotPool)" />
  </g>
);

// ---------- props ----------
const Book: React.FC<{ x: number; y: number; c: number; tilt?: number; s?: number }> = ({ x, y, c, tilt = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
    <rect x={-BW / 2} y={-BH} width={BW} height={BH} rx={7} fill={BOOKS[c % BOOKS.length]} stroke={INK} strokeWidth={6} />
    <rect x={-BW / 2 + 30} y={-BH + 11} width={BW - 38} height={BH - 22} fill="#efe8d8" stroke={INK} strokeWidth={3.5} />
    <path d={`M ${-BW / 2 + 36},${-BH / 2 - 4} L ${BW / 2 - 14},${-BH / 2 - 4} M ${-BW / 2 + 36},${-BH / 2 + 5} L ${BW / 2 - 14},${-BH / 2 + 5}`} stroke="#c9bfa8" strokeWidth={2.5} />
    <path d={`M ${-BW / 2 + 12},${-BH + 10} L ${-BW / 2 + 12},${-10}`} stroke={mix(BOOKS[c % BOOKS.length], "#ffffff", 0.35)} strokeWidth={4} />
  </g>
);
// a book held in a hand (hand-local space)
const HeldBook: React.FC<{ c?: number; rot?: number }> = ({ c = 1, rot = -10 }) => (
  <g transform={`rotate(${rot}) translate(0 26) scale(0.62)`}><Book x={0} y={0} c={c} /></g>
);
// the staircase: column i has i+1 books; `n` columns (fractional = the last one dropping in)
const colX = (x0: number, step: number, i: number) => x0 + i * step;
const topY = (i: number) => GROUND - (i + 1) * BH;
const Stairs: React.FC<{ n: number; x0: number; step: number; drop?: (i: number) => number }> = ({ n, x0, step, drop }) => (
  <g>
    {Array.from({ length: Math.ceil(n) }, (_, i) => {
      const d = drop ? drop(i) : 0;
      return (
        <g key={i} transform={`translate(0 ${-d})`}>
          {Array.from({ length: i + 1 }, (_, j) => <Book key={j} x={colX(x0, step, i) + (rnd("bx" + i + j) - 0.5) * 16} y={GROUND - j * BH} c={i * 3 + j} />)}
        </g>
      );
    })}
  </g>
);
const Coin: React.FC<{ x: number; y: number; k: number; r?: number }> = ({ x, y, k, r = 24 }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <circle r={r * 2.2} fill={GOLD} opacity={0.18} filter="url(#glow)" />
    <circle r={r} fill={GOLD} stroke={INK} strokeWidth={5} />
    <circle r={r * 0.6} fill="none" stroke="#c99a2e" strokeWidth={3.5} />
  </g>
);
const Bills: React.FC<{ spread: number; n?: number }> = ({ spread, n = 5 }) => (
  <g transform="translate(0 -6)">
    {Array.from({ length: n }, (_, k) => (
      <g key={k} transform={`rotate(${(k - (n - 1) / 2) * 11 * spread - 20})`}>
        <rect x={-14} y={-78} width={46} height={80} rx={4} fill={BILL} stroke={INK} strokeWidth={4} />
        <circle cx={9} cy={-38} r={10} fill="none" stroke="#5d7d4f" strokeWidth={3} />
      </g>
    ))}
  </g>
);
const BillStack: React.FC<{ x: number; n: number }> = ({ x, n }) => (
  <g>{Array.from({ length: Math.floor(n) }, (_, k) => <rect key={k} x={x - 60} y={GROUND - 26 - k * 24} width={120} height={24} rx={4} fill={BILL} stroke={INK} strokeWidth={4} />)}</g>
);
const PaySlip: React.FC<{ k: number; num: number; flip?: boolean }> = ({ k, num, flip }) => (
  <g transform={`${flip ? "scale(-1 1) " : ""}rotate(-8) translate(-20 -70) scale(${0.6 + 0.4 * k})`} opacity={clamp01(k * 2)}>
    <rect x={-70} y={-60} width={150} height={110} rx={6} fill="#f6f1e6" stroke={INK} strokeWidth={5} />
    {[-40, -26].map((y, j) => <line key={j} x1={-54} y1={y} x2={j ? 24 : 54} y2={y} stroke="#b9ae98" strokeWidth={5} strokeLinecap="round" />)}
    <text x={5} y={30} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={46} fill="#2f8a4a" opacity={num}>+9%</text>
  </g>
);
const Backpack: React.FC<{ x: number; y: number; s?: number; facing?: 1 | -1; sag?: number }> = ({ x, y, s = 1, facing = 1, sag = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`}>
    <rect x={-112} y={-292 + sag} width={84} height={132} rx={24} fill={PACK} stroke={INK} strokeWidth={7} />
    <rect x={-104} y={-226 + sag} width={68} height={46} rx={10} fill={mix(PACK, "#000000", 0.25)} stroke={INK} strokeWidth={5} />
  </g>
);
// the light in your head: what you learn
const HeadGlow: React.FC<{ x: number; y: number; s: number; k: number; f: number }> = ({ x, y, s, k, f }) => k <= 0.01 ? null : (
  <g style={{ mixBlendMode: "screen" }} opacity={k * (0.85 + 0.15 * Math.sin(f * 0.2))}>
    <circle cx={x} cy={y - 352 * s} r={150 * s} fill="url(#headGlow)" />
  </g>
);
const Signpost: React.FC<{ x: number; k: number }> = ({ x, k }) => (
  <g transform={`translate(${x} ${GROUND})`} opacity={k}>
    <rect x={-9} y={-560} width={18} height={560} fill="#3a3550" stroke={INK} strokeWidth={6} />
    <path d="M -10,-540 L -230,-540 L -270,-490 L -230,-440 L -10,-440 Z" fill="#2d3352" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <g transform="translate(-140 -476) scale(0.42)"><Book x={0} y={0} c={1} /></g>
    <path d="M 10,-400 L 230,-400 L 270,-350 L 230,-300 L 10,-300 Z" fill="#2d3352" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <g transform="translate(130 -350) scale(0.32)"><rect x={-38} y={-60} width={76} height={110} rx={6} fill={BILL} stroke={INK} strokeWidth={10} /></g>
  </g>
);

// ---------- cast ----------
const You: React.FC<Omit<FigureProps, "coat"> & { pack?: boolean; sag?: number }> = ({ pack = true, sag = 0, ...p }) => (
  <g>
    {pack && <Backpack x={p.x} y={p.y} s={p.s} facing={p.facing} sag={sag} />}
    <Figure {...p} coat={TEAL} hair="tuft" />
  </g>
);
const Friend: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={ORANGE} hair="bun" hairColor="#3b2a22" />;

// staircase layout shared by the climbing shots
const X0 = 760, STEP = 170;
const DROPS = [478, 505, 520, 534]; // composition frames when columns 1..4 land
const hop = (F: number, from: [number, number], to: [number, number], at: number, dur = 9) => {
  const t = eio(ramp(F, at, at + dur));
  return [lerp(from[0], to[0], t), lerp(from[1], to[1], t) - Math.sin(t * Math.PI) * 70] as [number, number];
};
const climbPos = (F: number): [number, number] => {
  let p: [number, number] = [colX(X0, STEP, 0), topY(0)];
  DROPS.forEach((d, i) => { if (F > d + 2) p = hop(F, p, [colX(X0, STEP, i + 1), topY(i + 1)], d + 2); });
  return p;
};

const SHOTS: ShotDef[] = [
  // 1 · wide: you, fifteen, at a fork: the school on the left, the road (money) on the right
  { from: 0, to: 112, z0: 1.02, z1: 1.09, fx: 1180, fy: 900, render: (f) => (
    <g transform={hand(f)}>
      <Street f={f} />
      <Signpost x={1460} k={1} />
      <You x={1180} y={GROUND} s={1.2} facing={1} mood={f < 66 ? "neutral" : "worried"} blink={blinkAt(f, 1)}
        look={f < 30 ? [4, 0] : f < 66 ? [-12, -2] : [12, -6]} headTilt={f > 66 ? -4 : 0} />
    </g>
  ) },
  // 2 · medium: your friend turns away from the school; today they already have money in hand
  { from: 112, to: 218, z0: 1.03, z1: 1.1, fx: 1500, fy: 760, render: (f) => {
    const F = f + 112, turned = F > 142;
    const x = lerp(1250, 1560, eio(ramp(F, 144, 172)));
    const cash = pop(F, 174, 10), spread = eout(ramp(F, 186, 198));
    return (
      <g transform={hand(F)}>
        <Scaled k={1.35} cx={1100} cy={900}><Street f={F} blur={8} /></Scaled>
        <Friend x={x} y={GROUND + 120} s={1.6} facing={turned ? 1 : -1} walk={F > 144 && F < 172 ? F * 0.32 : 0}
          mood={F < 174 ? "neutral" : "happy"} blink={blinkAt(F, 3)} look={F > 180 ? [-6, 6] : [6, -2]}
          armR={cash > 0 ? keys(F, [[170, 10], [180, 70]]) : 10} elbowR={cash > 0 ? keys(F, [[170, 0], [180, -50]]) : 0}
          holdR={cash > 0.01 ? <g transform={`scale(${cash})`}><Bills spread={spread} /></g> : undefined} />
      </g>
    );
  } },
  // 3 · medium: you keep walking to school, the backpack heavy… and your pockets empty
  { from: 218, to: 322, z0: 1.03, z1: 1.1, fx: 1250, fy: 760, render: (f) => {
    const F = f + 218, walking = F < 270;
    const x = lerp(1650, 1300, eio(ramp(F, 218, 272)));
    const pockets = eout(ramp(F, 274, 284));
    return (
      <g transform={hand(F)}>
        <Scaled k={1.3} cx={700} cy={900}><Street f={F} blur={8} /></Scaled>
        <You x={x} y={GROUND + 120} s={1.6} facing={-1} walk={walking ? F * 0.22 : 0} bob={walking ? 0 : -4}
          mood={F < 285 ? "worried" : "sad"} sweat={walking ? 0.8 : 0.4} blink={blinkAt(F, 1)} sag={6}
          look={F > 288 ? [4, 10] : [0, 0]} headTilt={F > 288 ? 8 : 0}
          armL={walking ? -10 : keys(F, [[270, -10], [280, -34]])} armR={walking ? 10 : keys(F, [[270, 10], [280, 34]])}
          elbowL={walking ? 0 : 24} elbowR={walking ? 0 : -24} />
        {pockets > 0.01 && [-1, 1].map((side) => (
          <path key={side} d={`M ${x + side * 98},${GROUND + 120 - 1.6 * 170} q ${side * 18},${28 * pockets} ${side * 4},${46 * pockets} q ${-side * 22},4 ${-side * 26},-30 z`} fill="#f1ede4" stroke={INK} strokeWidth={5} />
        ))}
        {pockets > 0.01 && <Motes f={F - 274} n={8} x={x - 140} y={GROUND - 200} w={280} h={120} color="#bdb6a6" seed="lint" />}
      </g>
    );
  } },
  // 4 · two-shot: the friend's stack of bills grows; it looks like you're losing. 2-frame dip before the twist
  { from: 322, to: 378, z0: 1.02, z1: 1.1, fx: 760, fy: 900, render: (f) => {
    const F = f + 322;
    return (
      <g transform={hand(F)}>
        <Street f={F} />
        <BillStack x={2000} n={keys(F, [[322, 3], [366, 7]])} />
        <Friend x={1840} y={GROUND} s={1.1} facing={-1} mood="happy" blink={blinkAt(F, 3)} armR={70} elbowR={-50} holdR={<Bills spread={1} />} />
        <You x={760} y={GROUND} s={1.1} facing={1} mood="worried" blink={blinkAt(F, 1)} look={[10, -2]} sag={6} />
        {F >= 376 && <rect width={VW} height={VH} fill="#000" />}
      </g>
    );
  } },
  // 5 · spotlight: every year of study is a book… and the book becomes a step
  { from: 378, to: 462, z0: 1.04, z1: 1.12, fx: 1150, fy: 880, render: (f) => {
    const F = f + 378;
    const holding = F >= 396 && F < 428, fall = eio(ramp(F, 428, 437));
    const climb = eio(ramp(F, 440, 450));
    const y = GROUND - BH * 1.45 * climb - Math.sin(climb * Math.PI) * 60;
    return (
      <g transform={hand(F)}>
        <Street f={F} lamp={0.15} />
        <rect width={VW} height={VH} fill="#05070d" opacity={0.45} />
        <Spot x={1250} k={keys(F, [[378, 0.4], [436, 0.75], [440, 1]])} />
        {F >= 428 && <g transform={`translate(1360 ${GROUND}) scale(1.45) translate(-1360 ${-GROUND})`}><Book x={1360} y={lerp(GROUND - 150, GROUND, fall)} c={1} tilt={(1 - fall) * -14} /></g>}
        <Glint x={1400} y={GROUND - 90} t={ramp(F, 437, 452)} r={60} />
        <You x={lerp(1080, 1360, climb)} y={y} s={1.45} facing={1} blink={blinkAt(F, 1)}
          mood={F < 411 ? "neutral" : F < 440 ? "surprised" : "happy"} look={holding ? [10, 8] : F > 428 && F < 440 ? [8, 14] : [4, -2]}
          armR={holding ? 64 : 10} elbowR={holding ? -40 : 0} holdR={holding ? <HeldBook /> : undefined}
          walk={climb > 0 && climb < 1 ? F * 0.4 : 0} />
      </g>
    );
  } },
  // 6 · wide: each extra year, one more step; each step, a coin (your pay goes up). Your friend counts the same bills below
  { from: 462, to: 575, z0: 1.0, z1: 1.06, fx: 1150, fy: 900, render: (f) => {
    const F = f + 462;
    const n = 1 + DROPS.filter((d) => F >= d - 10).length;
    const drop = (i: number) => (i === 0 ? 0 : 520 * (1 - eout(ramp(F, DROPS[i - 1] - 10, DROPS[i - 1]))));
    const [px, py] = climbPos(F);
    return (
      <g transform={hand(F, 5)}>
        <Street f={F} lamp={0.35} />
        <rect width={VW} height={VH} fill="#05070d" opacity={0.3} />
        <Spot x={px + 60} k={1} warm={F > 520 ? 1 : 0} />
        <Stairs n={n} x0={X0} step={STEP} drop={drop} />
        <BillStack x={2250} n={4} />
        <Friend x={2080} y={GROUND} s={0.9} facing={1} mood="neutral" blink={blinkAt(F, 3)} armR={70} elbowR={-50} holdR={<Bills spread={1} />}
          look={F > 530 ? [-10, -10] : [4, 6]} />
        <You x={px} y={py} s={1} facing={1} blink={blinkAt(F, 1)} mood={F < 530 ? "neutral" : "happy"} look={[6, -6]} />
        {DROPS.map((d, i) => { const t = ramp(F, d + 10, d + 36); return t > 0 && t < 1 ? <Coin key={i} x={colX(X0, STEP, i + 1) + 10} y={topY(i + 1) - 470 - t * 120} k={pop(F, d + 10, 8) * (1 - ramp(F, d + 28, d + 36))} /> : null; })}
      </g>
    );
  } },
  // 7 · insert: about nine percent more, per year: a pay slip in your hand
  { from: 575, to: 625, z0: 1.02, z1: 1.08, fx: 1500, fy: 640, render: (f) => {
    const F = f + 575;
    const k = eout(ramp(F, 576, 586));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={2.0} cx={1300} cy={900}><Street f={F} lamp={0.35} blur={12} extra={<Stairs n={5} x0={X0} step={STEP} />} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.25} />
        <You x={1950} y={1620} s={3} facing={-1} mood="happy" blink={blinkAt(F, 1)} look={[14, 10]} pack={false}
          armR={keys(F, [[575, 30], [586, 82]])} elbowR={keys(F, [[575, 0], [586, -44]])} holdR={<PaySlip k={k} num={ramp(F, 580, 584)} flip />} />
        <Glint x={1240} y={560} t={ramp(F, 582, 600)} r={50} />
      </g>
    );
  } },
  // 8 · time-lapse wide: year after year the staircase grows, night turns to sunrise; your friend looks up from the ground
  { from: 625, to: 710, z0: 1.0, z1: 1.04, fx: VW / 2, fy: 800, render: (f) => {
    const F = f + 625;
    const g = eio(ramp(F, 625, 700));
    const n = lerp(5, 12, g);
    const dawn = eio(ramp(F, 630, 705)) * 0.75;
    const k = lerp(1, 0.6, g);
    const ci = Math.min(11, Math.floor(n) - 1);
    const ph = n - Math.floor(n);
    const prev = Math.max(0, ci - 1);
    const t = eio(clamp01(ph * 1.6));
    const px = lerp(colX(X0, STEP, prev), colX(X0, STEP, ci), t), py = lerp(topY(prev), topY(ci), t) - Math.sin(t * Math.PI) * 40;
    const drop = (i: number) => (i < Math.floor(n) ? 0 : 400 * (1 - eout(ph)));
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={k} cx={1300} cy={lerp(900, 700, g)}>
          <Sky dawn={dawn} />
          <Skyline dawn={dawn} />
          <rect x={-2000} y={GROUND} width={VW + 4000} height={1400} fill={mix("#0d111f", "#2a2230", dawn)} />
          <line x1={-2000} y1={GROUND} x2={VW + 2000} y2={GROUND} stroke={INK} strokeWidth={8} />
          <School glow={1 - dawn * 0.5} />
          <Stairs n={n} x0={X0} step={STEP} drop={drop} />
          <Friend x={2900} y={GROUND} s={1} facing={-1} mood="surprised" blink={blinkAt(F, 3)} look={[-4, -14]} armR={70} elbowR={-50} holdR={<Bills spread={1} />} />
          <You x={px} y={py} s={1} facing={1} blink={blinkAt(F, 1)} mood="happy" walk={t > 0.05 && t < 0.95 ? F * 0.4 : 0} look={[6, -4]} />
          <Motes f={F} x={0} y={0} w={VW} h={1200} n={30} seed="lapse" />
        </Scaled>
      </g>
    );
  } },
  // 9 · medium at the top: what you learn lights up in your head; a thief takes the backpack, but can't take the light
  { from: 710, to: 805, z0: 1.03, z1: 1.09, fx: 1200, fy: 620, render: (f) => {
    const F = f + 710;
    const s = 1.5, hx = 1050, hy = 1000;
    const glow = eout(ramp(F, 716, 730));
    const tx = keys(F, [[742, 2900], [760, 1500], [768, 1500], [776, 1420], [786, 1500], [804, 2900]]);
    const grabbed = F >= 762;
    const reach = keys(F, [[764, 20], [772, 120], [782, 120], [788, 30]]);
    return (
      <g transform={hand(F)}>
        <Scaled k={1.8} cx={1700} cy={500}><Street f={F} dawn={0.8} lamp={0} blur={9} /></Scaled>
        {/* the top of the staircase */}
        {[0, 1, 2].map((j) => <Book key={j} x={hx + 20} y={hy + 300 - j * BH * s + (j === 2 ? 0 : 0)} c={j + 4} s={s} />)}
        {[0, 1, 2].map((j) => <Book key={"r" + j} x={1640} y={hy + 300 - j * BH * s} c={j + 2} s={s} />)}
        <HeadGlow x={hx} y={hy + 300 - 3 * BH * s} s={s} k={glow} f={F} />
        <You x={hx} y={hy + 300 - 3 * BH * s} s={s} facing={1} blink={blinkAt(F, 1)} pack={!grabbed}
          mood={F < 762 ? "happy" : F < 784 ? "surprised" : "happy"} look={F > 750 ? [12, -2] : [6, -10]}
          armR={F > 784 ? keys(F, [[784, 10], [792, 150]]) : 10} elbowR={F > 784 ? keys(F, [[784, 0], [792, 40]]) : 0} />
        {grabbed && <Backpack x={tx} y={hy + 300 - 3 * BH * s} s={s} facing={-1} />}
        <Figure x={tx} y={hy + 300 - 3 * BH * s} s={s} facing={-1} coat={THIEF} hair="none" mood={F < 778 ? "sly" : "surprised"} blink={blinkAt(F, 5)}
          walk={(F > 742 && F < 760) || F > 786 ? F * 0.45 : 0} armR={reach} elbowR={-10}
          />
        <Glint x={hx + 80} y={hy + 300 - 3 * BH * s - 560} t={ramp(F, 774, 792)} r={50} />
      </g>
    );
  } },
  // 10 · close-up at sunrise: you look at the viewer and offer them a book: which step will you climb today?
  { from: 805, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1300, fy: 620, render: (f) => {
    const F = f + 805;
    const offer = eio(ramp(F, 836, 848));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.6} cx={1700} cy={760}><Street f={F} dawn={1} lamp={0} blur={10} school={false} /></Scaled>
        <g style={{ mixBlendMode: "screen" }}><circle cx={1500} cy={560} r={520} fill="url(#headGlow)" opacity={0.35} /></g>
        {[0, 1].map((j) => <Book key={j} x={1260} y={1560 - j * BH * 2.6} c={j + 5} s={2.6} />)}
        <You x={1260} y={1560 - 2 * BH * 2.6} s={2.6} facing={-1} pack={false} blink={blinkAt(F, 1)} mood={F < 830 ? "neutral" : "happy"}
          look={F < 828 ? [6, -6] : [0, 0]} armR={lerp(10, 78, offer)} elbowR={lerp(0, -30, offer)}
          holdR={offer > 0.05 ? <g transform={`scale(${0.4 + 0.6 * offer})`}><HeldBook c={1} rot={-6} /></g> : undefined} />
        <Glint x={790} y={760} t={ramp(F, 848, 870)} r={60} />
        <Motes f={F} x={0} y={100} w={VW} h={1000} n={36} seed="sun" color="#ffe8c0" />
      </g>
    );
  } },
];

export const EscaleraFilm: React.FC = () => {
  const f = useCurrentFrame();
  const g = warp(f);
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, COMP_FRAMES - 18, COMP_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#0d1226" }}>
      <Soundtrack total={COMP_FRAMES} voice={staticFile("projects/escalera-educacion/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={COMP_FRAMES} amb="amb_city_night" ambVol={0.45} sfx={SFX.map(([a, n, v]) => [unwarp(a), n, v] as Sfx)} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <filter id="dof"><feGaussianBlur stdDeviation="7" /></filter>
          <filter id="dof2"><feGaussianBlur stdDeviation="12" /></filter>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="24" /></filter>
          <linearGradient id="lampCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={WARM} stopOpacity="0.42" /><stop offset="1" stopColor={WARM} stopOpacity="0.05" /></linearGradient>
          <radialGradient id="lampPool"><stop offset="0" stopColor={WARM} stopOpacity="0.4" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
          <linearGradient id="doorPool" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={WARM} stopOpacity="0.5" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></linearGradient>
          <linearGradient id="spotCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9f1ff" stopOpacity="0.45" /><stop offset="1" stopColor="#e9f1ff" stopOpacity="0.07" /></linearGradient>
          <linearGradient id="spotWarm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={WARM} stopOpacity="0.5" /><stop offset="1" stopColor={WARM} stopOpacity="0.08" /></linearGradient>
          <radialGradient id="spotPool"><stop offset="0" stopColor="#fff4dc" stopOpacity="0.42" /><stop offset="1" stopColor="#fff4dc" stopOpacity="0" /></radialGradient>
          <radialGradient id="headGlow"><stop offset="0" stopColor="#ffe6a6" stopOpacity="0.75" /><stop offset="0.5" stopColor={WARM} stopOpacity="0.3" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
          <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#05070d" stopOpacity="0" /><stop offset="1" stopColor="#05070d" stopOpacity="0.6" /></radialGradient>
        </defs>
      </svg>
      <Shots f={g} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};
