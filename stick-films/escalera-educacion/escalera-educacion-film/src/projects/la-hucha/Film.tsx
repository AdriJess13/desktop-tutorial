import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "./kit";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "La hucha" (16:9, Spanish): saving coin by coin, acted out. Same cast: you (teal + tuft).
// Coins drop into your hand… and fly away. A sweet, a gadget, a cap pop into your bag — soon a forgotten grey pile. End of the month:
// you pull out empty pockets and a little moth flutters out. One day you drop one coin into a piggy bank on your desk. The next day,
// another. Days flash; the piggy grows heavy. One day you open it and wheel out the bike you really wanted. You end holding one coin
// out to the viewer. Story only; no in-scene text. Narration: ElevenLabs eleven_v4, voice Brian, +15 frames.
// Key frames: "dinero" f27 · "desaparece" f62 · "capricho" f101 · "Otro" f133 · "ni recuerdas" f170–173 · "final de mes" f209–221 ·
// "bolsillos vacíos" f250–267 · "Hasta que un día" f301–317 · "guardas una moneda" f334–353 · "Solo una" f377–387 · "otra" f448 ·
// "Poco a poco" f473–484 · "hucha pesa" f511–524 · "compras" f569 · "de verdad querías" f598–613 · "Entonces" f647 · "primera moneda" f692–701.
export const FILM_FRAMES = VOICE_END + 100;

const SFX: Sfx[] = [
  [27, "sfx_coin", 0.4], [62, "sfx_whoosh", 0.2], [101, "sfx_cash", 0.3], [133, "sfx_cash", 0.3], [157, "sfx_paper", 0.25],
  [250, "sfx_unfold", 0.35], [267, "sfx_flutter", 0.35], [344, "sfx_coin", 0.5], [448, "sfx_coin", 0.5], [480, "sfx_coin", 0.3],
  [495, "sfx_coin", 0.3], [524, "sfx_reveal_hit", 0.2], [569, "sfx_crumple", 0.3], [598, "sfx_heart_chime", 0.35], [692, "sfx_coin", 0.35],
];

const TEAL = "#1fae9c", WARM = "#ffcf7a", PAPER = "#f6f1e6", GOLD = "#ffcf5a", PINK = "#f4a6c0", RED = "#e5674a";
const GROUND = 1230;

const hand = (F: number, a = 7) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3}) rotate(${Math.sin(F * 0.031) * 0.25} ${VW / 2} ${VH / 2})`;
const Scaled: React.FC<{ k: number; cx: number; cy: number; children: React.ReactNode }> = ({ k, cx, cy, children }) => (
  <g transform={`translate(${VW / 2} ${VH / 2}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>
);
const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;

// ---------- props ----------
const Coin: React.FC<{ x: number; y: number; s?: number; spin?: number }> = ({ x, y, s = 1, spin = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * Math.max(0.15, Math.abs(Math.cos(spin)))} ${s})`}>
    <circle r={30} fill={GOLD} stroke={INK} strokeWidth={5} />
    <circle r={18} fill="none" stroke="#d9a83a" strokeWidth={4} />
  </g>
);
const Piggy: React.FC<{ x: number; y: number; s?: number; shake?: number }> = ({ x, y, s = 1, shake = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${shake}) scale(${s})`}>
    <ellipse cx={0} cy={-80} rx={140} ry={100} fill={PINK} stroke={INK} strokeWidth={7} />
    <ellipse cx={128} cy={-90} rx={34} ry={30} fill={mix(PINK, "#ffffff", 0.2)} stroke={INK} strokeWidth={6} />
    <circle cx={120} cy={-94} r={5} fill={INK} /><circle cx={138} cy={-86} r={5} fill={INK} />
    <circle cx={80} cy={-120} r={8} fill={INK} />
    <path d="M 60,-170 L 80,-210 L 100,-165 Z" fill={PINK} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-40} y={-184} width={70} height={14} rx={6} fill={INK} />
    {[-90, -40, 40, 90].map((lx, i) => <rect key={i} x={lx - 16} y={-10} width={32} height={30} rx={8} fill={PINK} stroke={INK} strokeWidth={6} />)}
    <path d="M -140,-90 q -40,-10 -30,-40 q 10,-20 20,0" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </g>
);
const Bike: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-170, 170].map((wx, i) => <g key={i}><circle cx={wx} cy={-110} r={110} fill="none" stroke={INK} strokeWidth={14} /><circle cx={wx} cy={-110} r={12} fill={INK} /></g>)}
    <path d="M -170,-110 L -40,-110 L 60,-250 L -90,-250 Z M -40,-110 L -90,-250 M 60,-250 L 170,-110 M 60,-250 L 50,-300 L 110,-310" fill="none" stroke={RED} strokeWidth={16} strokeLinejoin="round" strokeLinecap="round" />
    <rect x={-130} y={-282} width={90} height={22} rx={10} fill={INK} />
  </g>
);
const Item: React.FC<{ kind: number; x: number; y: number; s?: number; grey?: number }> = ({ kind, x, y, s = 1, grey = 0 }) => {
  const c = (h: string) => mix(h, "#6a6672", grey);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {kind === 0 && <g><rect x={-40} y={-24} width={80} height={48} rx={10} fill={c("#f4a6c0")} stroke={INK} strokeWidth={5} /><path d="M -40,0 L -64,-18 L -64,18 Z M 40,0 L 64,-18 L 64,18 Z" fill={c("#f4a6c0")} stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>}
      {kind === 1 && <g><rect x={-50} y={-34} width={100} height={68} rx={12} fill={c("#a6c8ff")} stroke={INK} strokeWidth={5} /><circle cx={-20} cy={0} r={12} fill={c("#ffd166")} stroke={INK} strokeWidth={3} /><circle cx={22} cy={0} r={12} fill={c("#7fd6c8")} stroke={INK} strokeWidth={3} /></g>}
      {kind === 2 && <g><path d="M -50,10 C -50,-40 50,-40 50,10 Z" fill={c("#e5674a")} stroke={INK} strokeWidth={5} /><path d="M 40,10 L 80,14" stroke={INK} strokeWidth={8} strokeLinecap="round" /></g>}
    </g>
  );
};
const Shop: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect width={VW} height={VH} fill="#33405e" />
    <rect x={200} y={200} width={2160} height={700} rx={10} fill="#4a5678" stroke={INK} strokeWidth={10} />
    {[0, 1, 2].map((k) => <rect key={k} x={320 + k * 700} y={300} width={560} height={500} rx={8} fill="#fff1cf" stroke={INK} strokeWidth={8} />)}
    {[0, 1, 2].map((k) => <Item key={k} kind={k} x={600 + k * 700} y={620} s={1.6} />)}
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#2a2f40" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <circle cx={1280} cy={500} r={1000} fill="url(#warmPool)" opacity={0.5} style={{ mixBlendMode: "screen" }} />
  </g>
);
const Room: React.FC<{ f: number; warm?: number; night?: number }> = ({ f, warm = 0.3, night = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#3a3048", "#1d1a28", night)} />
    {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke={mix("#342b40", "#1a1724", night)} strokeWidth={10} />)}
    <rect x={160} y={240} width={460} height={360} fill={mix("#9ec3ea", "#141830", night)} stroke={INK} strokeWidth={12} />
    <path d="M 390,240 L 390,600 M 160,420 L 620,420" stroke={INK} strokeWidth={9} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1b1621" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <rect x={1300} y={880} width={900} height={30} rx={6} fill="#6b5442" stroke={INK} strokeWidth={7} />
    <path d={`M 1340,910 L 1340,${GROUND} M 2160,910 L 2160,${GROUND}`} stroke={INK} strokeWidth={12} />
    <circle cx={1500} cy={700} r={900} fill="url(#warmPool)" opacity={warm} style={{ mixBlendMode: "screen" }} />
  </g>
);

const SHOTS: ShotDef[] = [
  // 1 · they give you money… and it disappears: coins drop into your open hand, then whoosh away
  { from: 0, to: 95, z0: 1.03, z1: 1.08, fx: 1280, fy: 700, render: (f) => {
    const away = eio(ramp(f, 60, 82));
    return (
      <g transform={hand(f)}>
        <Room f={f} />
        <You x={1100} y={GROUND} s={1.5} facing={1} blink={blinkAt(f, 1)} mood={f > 66 ? "surprised" : "happy"} look={f > 60 ? [14, -14] : [10, 10]} armR={70} elbowR={-20} />
        {[0, 1, 2].map((i) => {
          const land = ramp(f, 15 + i * 6, 28 + i * 6);
          const hx = 1100 + 180 + i * 30, hy = GROUND - 420;
          const x = lerp(lerp(hx, hx, land), 2700 + i * 100, away), y = lerp(lerp(200, hy, eout(land)), 100 - i * 80, away);
          return land > 0 && <Coin key={i} x={x} y={y} s={1.2} spin={f * 0.3 + i} />;
        })}
      </g>
    );
  } },
  // 2 · a treat. Another. Something you don't even remember: at the shop windows, items pop into your bag; then a grey forgotten pile
  { from: 95, to: 200, z0: 1.0, z1: 1.05, fx: 1280, fy: 760, render: (f) => {
    const F = f + 95;
    const forget = ramp(F, 160, 180);
    return (
      <g transform={hand(F)}>
        <Shop f={F} />
        <You x={lerp(600, 1900, eio(ramp(F, 97, 150)))} y={GROUND} s={1.3} facing={1} walk={F > 97 && F < 150 ? F * 0.35 : 0} blink={blinkAt(F, 1)} mood="happy" look={[12, -10]} />
        {[0, 1, 2].map((k) => { const at = [101, 133, 157][k]; return F > at && <Item key={k} kind={k} x={lerp(600 + k * 700, 400 + k * 60, eout(ramp(F, at, at + 14)))} y={lerp(620, 1150, eout(ramp(F, at, at + 14))) - k * 30} s={1.3} grey={forget} />; })}
      </g>
    );
  } },
  // 3 · end of the month… empty pockets: you pull your pockets out; a little moth flutters away
  { from: 200, to: 298, z0: 1.04, z1: 1.1, fx: 1280, fy: 700, render: (f) => {
    const F = f + 200;
    const pull = eout(ramp(F, 245, 262));
    const moth = ramp(F, 265, 298);
    const s = 2.2, hipY = 1480 - 140 * s;
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.5} cx={1280} cy={760}><Room f={F} night={0.6} /></Scaled>
        <You x={1280} y={1480} s={s} facing={1} blink={blinkAt(F, 1)} mood={F > 250 ? "sad" : "neutral"} look={[0, 14]} armR={pull * 25} armL={-pull * 25} />
        {[-1, 1].map((d) => <path key={d} transform={`translate(${1280 + d * 95} ${hipY - 50}) scale(${d} 1)`} d={`M 0,0 L 60,0 L ${50 + pull * 10},${pull * 100} Q 30,${pull * 120} 6,${pull * 100} Z`} fill={PAPER} stroke={INK} strokeWidth={5} opacity={pull} />)}
        {moth > 0 && moth < 1 && (
          <g transform={`translate(${1400 + moth * 500} ${hipY - moth * 500 + Math.sin(F * 0.5) * 20})`}>
            {[-1, 1].map((d) => <ellipse key={d} cx={d * 18} cy={0} rx={18} ry={12 * Math.abs(Math.sin(F * 0.8))} fill="#b9b2a5" stroke={INK} strokeWidth={3} />)}
            <rect x={-4} y={-12} width={8} height={24} rx={4} fill={INK} />
          </g>
        )}
      </g>
    );
  } },
  // 4 · until one day you save a coin. Just one. Next day, another: at your desk you drop coins into a piggy bank
  { from: 298, to: 470, z0: 1.02, z1: 1.08, fx: 1600, fy: 720, render: (f) => {
    const F = f + 298;
    const drop = (at: number) => ramp(F, at, at + 10);
    const flash = F >= 409 ? 1 - ramp(F, 409, 420) : 0;
    return (
      <g transform={hand(F, 4)}>
        <Room f={F} warm={0.6} night={F >= 409 ? 0.1 : 0.3} />
        <Piggy x={1750} y={880} s={1} shake={F > 344 && F < 352 ? Math.sin(F * 3) * 4 : F > 448 && F < 456 ? Math.sin(F * 3) * 4 : 0} />
        <You x={1350} y={GROUND} s={1.4} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[14, 8]} armR={keys(F, [[320, 10], [334, 90], [350, 60], [420, 10], [430, 90], [448, 60]])} elbowR={-20} />
        {F > 334 && F < 346 && <Coin x={1735} y={lerp(560, 690, drop(334))} s={1} spin={F * 0.3} />}
        {F > 430 && F < 450 && <Coin x={1735} y={lerp(560, 690, drop(438))} s={1} spin={F * 0.3} />}
        <Glint x={1740} y={690} t={ramp(F, 377, 395)} r={50} />
        <rect width={VW} height={VH} fill="#ffffff" opacity={flash * 0.3} />
      </g>
    );
  } },
  // 5 · little by little, the piggy bank gets heavy: coins rain in, days flash, it grows and sags onto the desk
  { from: 470, to: 545, z0: 1.04, z1: 1.1, fx: 1750, fy: 760, render: (f) => {
    const F = f + 470;
    const g = ramp(F, 472, 524);
    return (
      <g transform={hand(F, 4)}>
        <Room f={F} warm={0.6} night={Math.abs(Math.sin(F * 0.25)) * 0.6} />
        <Piggy x={1750} y={880} s={1 + g * 0.45} shake={F > 524 && F < 532 ? Math.sin(F * 3) * 3 : 0} />
        {Array.from({ length: 6 }, (_, i) => { const t = ((F - 472) * 0.06 + i / 6) % 1; return F < 524 && <Coin key={i} x={1735 + (i % 2) * 10} y={300 + t * 400} s={0.9} spin={F * 0.3 + i} />; })}
        {F > 524 && <path d={`M 1500,${885} l -40,10 M 2000,885 l 40,10`} stroke={INK} strokeWidth={6} strokeLinecap="round" />}
      </g>
    );
  } },
  // 6 · and one day you buy the thing you really wanted: a shiny bike, you beside it beaming
  { from: 545, to: 647, z0: 1.0, z1: 1.06, fx: 1280, fy: 760, render: (f) => {
    const F = f + 545;
    const rev = pop(F, 590, 14);
    return (
      <g transform={hand(F)}>
        <rect width={VW} height={VH} fill="#3a3048" />
        <circle cx={1500} cy={800} r={900} fill="url(#warmPool)" opacity={0.4 + rev * 0.6} style={{ mixBlendMode: "screen" }} />
        <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1b1621" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
        {rev > 0.01 && <g transform={`translate(1600 ${GROUND}) scale(${rev}) translate(-1600 ${-GROUND})`}><Bike x={1600} y={GROUND} s={1.3} /></g>}
        <You x={1000} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood={F > 590 ? "happy" : "neutral"} look={[14, 4]} armR={F > 600 ? 150 : 20} armL={F > 600 ? -150 : -20} bob={F > 600 ? Math.abs(Math.sin(F * 0.3)) * 10 : 0} />
        <Glint x={1700} y={GROUND - 420} t={ramp(F, 600, 620)} r={80} />
      </g>
    );
  } },
  // 7 · so… what's your first coin? Close-up: you hold one coin out to the viewer
  { from: 647, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 647;
    const up = eout(ramp(F, 676, 692));
    return (
      <g transform={hand(F, 5)}>
        <rect width={VW} height={VH} fill="#3a3048" />
        <circle cx={1280} cy={600} r={1000} fill="url(#warmPool)" opacity={0.8} style={{ mixBlendMode: "screen" }} />
        <You x={1200} y={1660} s={2.6} facing={1} blink={blinkAt(F, 1)} mood={F < 676 ? "neutral" : "happy"} look={[0, 0]}
          armR={lerp(10, 80, up)} elbowR={lerp(0, -20, up)} holdR={up > 0.05 ? <g transform={`translate(0 -40) scale(${up * 1.6})`}><Coin x={0} y={0} spin={0} /></g> : undefined} />
        <Glint x={1600} y={820} t={ramp(F, 694, 712)} r={70} />
      </g>
    );
  } },
];

export const LaHuchaFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#3a3048" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/la-hucha/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="warmPool"><stop offset="0" stopColor={WARM} stopOpacity="0.35" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
          <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#05070d" stopOpacity="0" /><stop offset="1" stopColor="#05070d" stopOpacity="0.6" /></radialGradient>
        </defs>
      </svg>
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};

export { Piggy, Coin };
