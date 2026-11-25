import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, clamp01 } from "./kit";
import { CHUNKS, VOICE_END, WORDS, OLD_VOICE_END } from "./words";
import { unwarp, warp } from "./warp";

// "La llave" (16:9, Spanish): learning a language, acted out. Same cast: you (teal + tuft).
// An English book you don't understand (its lines are squiggles that float off the page). You wonder what for.
// One word a day: a glyph lifts off the page and turns into a golden key in your hand; a calendar flips, a second key joins the ring.
// At first a door in a corridor stays locked. A month later a door opens and music pours out. A year later another opens onto
// a sunny street where someone from another country waves and you talk in picture bubbles. Every word a key, every key a door:
// the corridor's doors open one after another. You end holding a key out to the viewer. Story only; no in-scene text.
// Narration: Kokoro em_alex (free, Apache 2.0), generated phrase by phrase, muxed at +15 frames.
// Key frames: "inglés" f98 · "entiendes" f120 · "preguntas" f160 · "qué" f206 · "aprendes" f242 · "palabra" f266 · "Solo una" f313–326 ·
// "hoy" f379 · "mañana" f419 · "principio" f463 · "nada cambia" f501–512 · "mes" f554 · "canción" f627 · "año" f671 ·
// "conversas" f715 · "país" f771 · "llave" f840 · "abre una puerta" f919–938 · "Entonces" f970 · "puerta" f1018 · "abrir" f1046 · end f1057.
export const FILM_FRAMES = OLD_VOICE_END + 100; // shot time (the ElevenLabs timing)
export const COMP_FRAMES = VOICE_END + 100; // composition length with the current narration

const SFX: Sfx[] = [
  [120, "sfx_page", 0.35], [206, "sfx_whoosh", 0.12],
  [266, "sfx_heart_chime", 0.3], [316, "sfx_coin", 0.35],
  [379, "sfx_page", 0.4], [383, "sfx_coin", 0.3], [419, "sfx_page", 0.4], [423, "sfx_coin", 0.3],
  [501, "sfx_book", 0.4],
  [560, "sfx_coin", 0.3], [597, "sfx_reveal_hit", 0.25], [602, "sfx_heart_chime", 0.35],
  [690, "sfx_coin", 0.3], [700, "sfx_whoosh", 0.25], [715, "sfx_heart_chime", 0.3],
  [812, "sfx_coin", 0.25], [826, "sfx_coin", 0.25], [840, "sfx_coin", 0.3],
  [892, "sfx_whoosh", 0.25], [920, "sfx_whoosh", 0.25], [938, "sfx_reveal_hit", 0.3],
  [1015, "sfx_coin", 0.35], [1022, "sfx_heart_chime", 0.3],
];

const TEAL = "#1fae9c", MUSTARD = "#d9a441", WARM = "#ffcf7a", GOLD = "#f2c14e", PAPER = "#f6f1e6", SUNNY = "#ffe2a8";
const GROUND = 1230;

const hand = (F: number, a = 7) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3}) rotate(${Math.sin(F * 0.031) * 0.25} ${VW / 2} ${VH / 2})`;
const Scaled: React.FC<{ k: number; cx: number; cy: number; children: React.ReactNode }> = ({ k, cx, cy, children }) => (
  <g transform={`translate(${VW / 2} ${VH / 2}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>
);
const Motes: React.FC<{ f: number; n?: number; x: number; y: number; w: number; h: number; color?: string; seed?: string }> = ({ f, n = 22, x, y, w, h, color = "#fff3d6", seed = "m" }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: n }, (_, k) => {
      const px = x + ((rnd(seed + k) * w + f * (0.6 + rnd(seed + "v" + k) * 0.8)) % w);
      const py = y + ((rnd(seed + "y" + k) * h - f * (0.4 + rnd(seed + "u" + k) * 0.7) + h * 10) % h);
      return <circle key={k} cx={px} cy={py} r={2 + rnd(seed + "r" + k) * 3.5} fill={color} opacity={0.25 + 0.35 * Math.abs(Math.sin(f * 0.05 + k))} />;
    })}
  </g>
);

// ---------- props ----------
const Key: React.FC<{ s?: number; rot?: number; glow?: number }> = ({ s = 1, rot = 0, glow = 0.5 }) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    {glow > 0.01 && <circle cx={0} cy={-30} r={70} fill="url(#keyGlow)" opacity={glow} style={{ mixBlendMode: "screen" }} />}
    <circle cx={0} cy={-46} r={22} fill={GOLD} stroke={INK} strokeWidth={5} />
    <circle cx={0} cy={-46} r={8} fill="#7a5a2a" stroke={INK} strokeWidth={3} />
    <rect x={-6} y={-26} width={12} height={62} rx={4} fill={GOLD} stroke={INK} strokeWidth={5} />
    <path d="M 6,18 L 20,18 L 20,26 L 6,26 M 6,30 L 16,30 L 16,36 L 6,36" fill={GOLD} stroke={INK} strokeWidth={4} />
  </g>
);
const Keyring: React.FC<{ n: number; s?: number; f: number }> = ({ n, s = 1, f }) => (
  <g transform={`scale(${s})`}>
    <circle cx={0} cy={0} r={34} fill="none" stroke="#9aa0ad" strokeWidth={7} />
    {Array.from({ length: Math.max(1, Math.floor(n)) }, (_, k) => {
      const m = Math.max(1, Math.floor(n));
      const a = m === 1 ? 0 : -50 + (100 * k) / (m - 1);
      return <g key={k} transform={`rotate(${a + Math.sin(f * 0.15 + k) * 3}) translate(0 34)`}><Key s={0.7} rot={180} glow={0} /></g>;
    })}
  </g>
);
// the English book: lines of squiggles; `float` lifts some squiggles off the page; `lit` lights one glyph
const SQ = (x: number, y: number, w: number) => `M ${x},${y} q ${w * 0.12},-14 ${w * 0.25},0 t ${w * 0.25},0 t ${w * 0.25},0 t ${w * 0.25},0`;
const OpenBook: React.FC<{ float?: number; lit?: number; f: number }> = ({ float = 0, lit = 0, f }) => (
  <g>
    <rect x={-470} y={-300} width={940} height={600} rx={18} fill="#4b6a8a" stroke={INK} strokeWidth={8} />
    <rect x={-450} y={-280} width={440} height={560} rx={6} fill={PAPER} stroke={INK} strokeWidth={6} />
    <rect x={10} y={-280} width={440} height={560} rx={6} fill={PAPER} stroke={INK} strokeWidth={6} />
    <g fill="none" stroke="#6b6474" strokeWidth={6} strokeLinecap="round">
      {Array.from({ length: 16 }, (_, k) => {
        const side = k < 8 ? -1 : 1, row = k % 8, x = side < 0 ? -410 : 50, y = -220 + row * 62;
        const up = float * (k % 3 === 0 ? 1 : 0);
        return <path key={k} d={SQ(x, y - up * (120 + row * 20) + Math.sin(f * 0.2 + k) * 8 * up, 330 - (row % 3) * 60)} opacity={1 - up * 0.6} />;
      })}
    </g>
    {lit > 0.01 && <g><circle cx={240} cy={-34} r={90} fill="url(#keyGlow)" opacity={lit} style={{ mixBlendMode: "screen" }} /><path d={SQ(180, -34, 120)} fill="none" stroke={GOLD} strokeWidth={9} strokeLinecap="round" opacity={lit} /></g>}
  </g>
);
const Note: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <ellipse cx={0} cy={0} rx={18} ry={13} fill={SUNNY} stroke={INK} strokeWidth={4} transform="rotate(-20)" />
    <path d="M 15,-4 L 15,-62 Q 34,-52 38,-34" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
  </g>
);
const Bubble: React.FC<{ x: number; y: number; k: number; icon: "star" | "heart" | "smile" | "wave"; flip?: boolean }> = ({ x, y, k, icon, flip }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k * (flip ? -1 : 1)} ${k})`}>
    <path d="M -110,-70 Q -110,-110 -70,-110 L 70,-110 Q 110,-110 110,-70 L 110,10 Q 110,50 70,50 L -20,50 L -60,90 L -50,50 L -70,50 Q -110,50 -110,10 Z" fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <g transform={`translate(0 -30) scale(${flip ? -1 : 1} 1)`}>
      {icon === "star" && <path d="M 0,-40 L 12,-12 L 42,-12 L 18,6 L 27,36 L 0,18 L -27,36 L -18,6 L -42,-12 L -12,-12 Z" fill={GOLD} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
      {icon === "heart" && <path d="M 0,34 C -50,0 -40,-40 0,-18 C 40,-40 50,0 0,34 Z" fill="#e5674a" stroke={INK} strokeWidth={4} />}
      {icon === "smile" && <g><circle r={38} fill={SUNNY} stroke={INK} strokeWidth={4} /><circle cx={-13} cy={-8} r={5} fill={INK} /><circle cx={13} cy={-8} r={5} fill={INK} /><path d="M -18,10 Q 0,26 18,10" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" /></g>}
      {icon === "wave" && <g fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round"><path d="M -40,0 q 20,-30 40,0 t 40,0" /><circle cx={-50} cy={0} r={6} fill={INK} /></g>}
    </g>
  </g>
);

// ---------- sets ----------
const Room: React.FC<{ f: number; lamp?: number; day?: number; flip?: number; ring?: number }> = ({ f, lamp = 1, day = 3, flip = 0, ring = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill="#2c2433" />
    {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke="#31283a" strokeWidth={10} />)}
    <rect x={160} y={220} width={520} height={400} fill="#141830" stroke={INK} strokeWidth={12} />
    <circle cx={560} cy={320} r={34} fill="#e8e6d6" opacity={0.85} />
    <path d="M 420,220 L 420,620 M 160,420 L 680,420" stroke={INK} strokeWidth={9} />
    {/* wall calendar */}
    <g transform="translate(2200 420)">
      {[day + 1, day].map((d, j) => (
        <g key={j} transform={j ? `translate(0 -120) rotate(${-flip * 70}) translate(0 120)` : undefined} opacity={j ? 1 - flip * 0.8 : 1}>
          <rect x={-110} y={-120} width={220} height={250} rx={8} fill={PAPER} stroke={INK} strokeWidth={6} />
          <rect x={-110} y={-120} width={220} height={50} rx={8} fill="#c8473c" stroke={INK} strokeWidth={6} />
          {Array.from({ length: 28 }, (_, k) => <rect key={k} x={-92 + (k % 7) * 26} y={-54 + Math.floor(k / 7) * 40} width={18} height={26} rx={3} fill={k === d % 28 ? "#c8473c" : "#d8cfbc"} />)}
        </g>
      ))}
    </g>
    {/* a hook with the keyring */}
    {ring > 0 && <g transform="translate(1960 700)"><circle r={10} fill={INK} /><g transform="translate(0 20)"><Keyring n={ring} s={1.2} f={f} /></g></g>}
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1b1621" />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <rect x={980} y={880} width={900} height={30} rx={6} fill="#6b5442" stroke={INK} strokeWidth={7} />
    <path d="M 1020,910 L 1020,1230 M 1840,910 L 1840,1230" stroke={INK} strokeWidth={12} />
    <path d="M 1760,880 L 1760,620 L 1660,560" fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 1590,520 L 1720,520 L 1690,600 L 1620,600 Z" fill="#3d5a52" stroke={INK} strokeWidth={7} strokeLinejoin="round" transform="rotate(16 1655 560)" />
    <g style={{ mixBlendMode: "screen" }} opacity={lamp}>
      <path d="M 1610,600 L 1700,610 L 1900,890 L 1040,890 Z" fill="url(#lampCone)" />
      <circle cx={1300} cy={760} r={700} fill="url(#lampPool)" />
    </g>
    <Motes f={f} x={900} y={400} w={1100} h={600} seed="room" n={16} />
  </g>
);
// a corridor of doors; open(i) 0..1 swings door i open, showing what's behind it (inside(i))
const DOOR_X = [700, 1180, 1660, 2140];
const DOOR_W = 300, DOOR_TOP = 520;
const Corridor: React.FC<{ f: number; open: (i: number) => number; inside?: (i: number) => React.ReactNode; blur?: boolean }> = ({ f, open, inside, blur }) => (
  <g filter={blur ? "url(#dof)" : undefined}>
    <rect width={VW} height={VH} fill="#1f2338" />
    {Array.from({ length: 27 }, (_, k) => <line key={k} x1={k * 96 + 12} y1={0} x2={k * 96 + 12} y2={GROUND} stroke="#252a42" strokeWidth={6} />)}
    {[600, 1300, 2000].map((x, k) => <g key={k}><line x1={x} y1={0} x2={x} y2={120} stroke={INK} strokeWidth={6} /><path d={`M ${x - 60},120 L ${x + 60},120 L ${x + 40},160 L ${x - 40},160 Z`} fill="#3a3550" stroke={INK} strokeWidth={5} /></g>)}
    {DOOR_X.map((x, i) => {
      const o = clamp01(open(i));
      const l = x - DOOR_W / 2;
      return (
        <g key={i}>
          <clipPath id={`door${i}`}><rect x={l} y={DOOR_TOP} width={DOOR_W} height={GROUND - DOOR_TOP} /></clipPath>
          <g clipPath={`url(#door${i})`}>
            <rect x={l} y={DOOR_TOP} width={DOOR_W} height={GROUND - DOOR_TOP} fill={mix("#0f1220", SUNNY, o * 0.9)} />
            {o > 0.01 && inside && inside(i)}
          </g>
          <rect x={l - 16} y={DOOR_TOP - 16} width={DOOR_W + 32} height={GROUND - DOOR_TOP + 16} fill="none" stroke="#3a3550" strokeWidth={16} />
          <rect x={l - 16} y={DOOR_TOP - 16} width={DOOR_W + 32} height={GROUND - DOOR_TOP + 16} fill="none" stroke={INK} strokeWidth={5} />
          {/* the door leaf, hinged on the left, foreshortened as it opens */}
          <g transform={`translate(${l} 0) scale(${1 - o * 0.85} 1) translate(${-l} 0)`}>
            <rect x={l} y={DOOR_TOP} width={DOOR_W} height={GROUND - DOOR_TOP} fill={mix("#4a3b5a", "#5a4a6a", o)} stroke={INK} strokeWidth={7} />
            <rect x={l + 40} y={DOOR_TOP + 50} width={DOOR_W - 80} height={220} rx={6} fill="none" stroke="#3a2e48" strokeWidth={6} />
            <rect x={l + 40} y={DOOR_TOP + 330} width={DOOR_W - 80} height={300} rx={6} fill="none" stroke="#3a2e48" strokeWidth={6} />
            <circle cx={l + DOOR_W - 40} cy={DOOR_TOP + 380} r={14} fill={GOLD} stroke={INK} strokeWidth={4} />
          </g>
          {o > 0.01 && <g style={{ mixBlendMode: "screen" }} opacity={o}><path d={`M ${l},${GROUND} L ${l + DOOR_W},${GROUND} L ${l + DOOR_W + 200},${VH} L ${l - 200},${VH} Z`} fill="url(#spill)" /></g>}
        </g>
      );
    })}
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#151827" />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <Motes f={f} x={0} y={300} w={VW} h={900} n={20} seed="hall" />
  </g>
);
// a sunny street seen through a door
const Sunny: React.FC<{ x: number; f: number; wave?: number }> = ({ x, f, wave = 0 }) => (
  <g>
    <rect x={x - 200} y={DOOR_TOP} width={400} height={GROUND - DOOR_TOP} fill="#9fd0f0" />
    <circle cx={x + 80} cy={DOOR_TOP + 90} r={40} fill={SUNNY} />
    {[-110, -20, 70].map((dx, k) => <rect key={k} x={x + dx} y={GROUND - 260 - k * 40} width={80} height={260 + k * 40} fill={["#e8a87c", "#c9b6e4", "#f4d06f"][k]} stroke={INK} strokeWidth={4} />)}
    <Figure x={x + 40} y={GROUND} s={0.8} facing={-1} coat={MUSTARD} hair="bun" hairColor="#3b2a22" scarf="#c8473c" mood="happy" blink={blinkAt(f, 6)}
      armR={wave > 0 ? 150 + Math.sin(f * 0.6) * 20 : 10} elbowR={wave > 0 ? 20 : 0} />
  </g>
);

const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;

const SHOTS: ShotDef[] = [
  // 1 · night, your desk: an English book you don't understand; its lines float off the page as squiggles
  { from: 0, to: 150, z0: 1.02, z1: 1.08, fx: 1250, fy: 820, render: (f) => (
    <g transform={hand(f)}>
      <Room f={f} />
      <You x={1100} y={GROUND} s={1.25} facing={1} blink={blinkAt(f, 1)} mood={f < 110 ? "neutral" : "worried"} sweat={ramp(f, 115, 140)} look={[10, 10]}
        armR={64} elbowR={-50} holdR={<g transform="translate(10 -40) scale(0.16)"><OpenBook f={f} float={ramp(f, 118, 146)} /></g>} />
      {f > 118 && Array.from({ length: 6 }, (_, k) => {
        const t = ramp(f, 118 + k * 3, 150);
        return <path key={k} d={SQ(1250 + k * 30, 840 - t * (200 + k * 40), 90)} fill="none" stroke="#bdb6c8" strokeWidth={6} strokeLinecap="round" opacity={(1 - t) * 0.9} />;
      })}
    </g>
  ) },
  // 2 · close-up: you wonder… what for? You look away, shrug
  { from: 150, to: 230, z0: 1.03, z1: 1.09, fx: 1250, fy: 560, render: (f) => {
    const F = f + 150;
    const shrug = Math.sin(ramp(F, 196, 222) * Math.PI);
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.7} cx={900} cy={600}><Room f={F} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.2} />
        <You x={1350} y={1640} s={2.6} facing={-1} blink={blinkAt(F, 1)} mood={F < 196 ? "worried" : "sad"} look={F < 180 ? [10, 10] : [12, -6]}
          armL={lerp(-10, -60, shrug)} elbowL={lerp(0, 110, shrug)} armR={lerp(10, 60, shrug)} elbowR={lerp(0, -110, shrug)} bob={-shrug * 10} />
      </g>
    );
  } },
  // 3 · insert: one word a day. A glyph lights up, lifts off the page and becomes a golden key that drops into your hand
  { from: 230, to: 350, z0: 1.02, z1: 1.08, fx: 1500, fy: 600, render: (f) => {
    const F = f + 230;
    const lit = ramp(F, 260, 270);
    const lift = eio(ramp(F, 272, 300)), drop = eio(ramp(F, 304, 318));
    const kx = lerp(1280 + 240 * 1.5, 1700, drop), ky = lerp(680 - 34 * 1.5 - lift * 380, 1020, drop);
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#5a4636" />
        {Array.from({ length: 10 }, (_, k) => <line key={k} x1={0} y1={k * 150} x2={VW} y2={k * 150 + 40} stroke="#4e3c2f" strokeWidth={8} />)}
        <g style={{ mixBlendMode: "screen" }}><circle cx={1200} cy={600} r={1000} fill="url(#lampPool)" /></g>
        <g transform="translate(1280 680) rotate(-2) scale(1.5)"><OpenBook f={F} lit={lit * (1 - lift)} /></g>
        {lift > 0.01 && <g transform={`translate(${kx} ${ky})`}><Key s={lerp(0.5, 2.2, eout(lift))} rot={lerp(0, 25, lift)} glow={0.9} /></g>}
        {F > 300 && <g transform={`translate(${lerp(2500, 1760, eout(ramp(F, 296, 310)))} 1180)`}><circle r={60} fill="#fbfbf8" stroke={INK} strokeWidth={9} /><path d="M 40,40 L 260,260" stroke={INK} strokeWidth={22} strokeLinecap="round" /></g>}
        <Glint x={1640} y={540} t={ramp(F, 262, 282)} r={60} />
      </g>
    );
  } },
  // 4 · a word today, another tomorrow: the calendar flips; a key joins the ring on its hook each day
  { from: 350, to: 450, z0: 1.02, z1: 1.08, fx: 1800, fy: 640, render: (f) => {
    const F = f + 350;
    const flip = F < 400 ? eio(ramp(F, 376, 388)) : eio(ramp(F, 416, 428));
    const day = F < 400 ? 3 : 4;
    const ring = 1 + (F > 382 ? 1 : 0) + (F > 422 ? 1 : 0);
    return (
      <g transform={hand(F)}>
        <Room f={F} day={day} flip={flip} ring={ring} />
        <You x={1100} y={GROUND} s={1.25} facing={1} blink={blinkAt(F, 1)} mood="neutral" look={[12, -8]} armR={64} elbowR={-50}
          holdR={<g transform="translate(10 -40) scale(0.16)"><OpenBook f={F} /></g>} />
        <Glint x={1960} y={820} t={ramp(F, 382, 398)} r={36} /><Glint x={1960} y={820} t={ramp(F, 422, 438)} r={36} />
      </g>
    );
  } },
  // 5 · at first nothing changes: in a corridor of doors, your key doesn't open the first one (it rattles, stays shut)
  { from: 450, to: 545, z0: 1.02, z1: 1.08, fx: 700, fy: 860, render: (f) => {
    const F = f + 450;
    const rattle = F > 496 && F < 512 ? Math.sin(F * 2.5) * 6 : 0;
    return (
      <g transform={hand(F)}>
        <g transform={`translate(${rattle} 0)`}><Corridor f={F} open={() => 0} /></g>
        <You x={430} y={GROUND} s={1.15} facing={1} blink={blinkAt(F, 1)} mood={F < 505 ? "neutral" : "sad"} look={[10, -2]}
          armR={keys(F, [[450, 10], [480, 80]])} elbowR={-10} holdR={<g transform="rotate(-90)"><Keyring n={3} s={0.6} f={F} /></g>} />
      </g>
    );
  } },
  // 6 · a month later: a fuller keyring; the door opens and music pours out
  { from: 545, to: 660, z0: 1.02, z1: 1.08, fx: 900, fy: 820, render: (f) => {
    const F = f + 545;
    const o = eout(ramp(F, 592, 610));
    const bob = F > 615 ? Math.abs(Math.sin(F * 0.25)) * 10 : 0;
    return (
      <g transform={hand(F)}>
        <Corridor f={F} open={(i) => (i === 0 ? o : 0)} inside={(i) => i === 0 ? <g><rect x={550} y={DOOR_TOP} width={300} height={GROUND - DOOR_TOP} fill="#ffd98f" /></g> : null} />
        {o > 0.05 && Array.from({ length: 9 }, (_, k) => {
          const t = ((F - 600) * 0.012 + k / 9) % 1;
          return <Note key={k} x={720 + t * 900 + Math.sin(t * 9 + k) * 40} y={900 - t * 520 + Math.sin(t * 6 + k) * 30} s={1 + t * 0.6} o={o * (1 - t)} />;
        })}
        <You x={430} y={GROUND} s={1.15} facing={1} blink={blinkAt(F, 1)} mood={F < 600 ? "neutral" : "happy"} look={[10, -6]} bob={-bob} headTilt={bob}
          armR={keys(F, [[545, 10], [575, 80]])} elbowR={-10} holdR={<g transform="rotate(-90)"><Keyring n={9} s={0.6} f={F} /></g>} />
      </g>
    );
  } },
  // 7 · a year later: a big keyring; the second door opens onto a sunny street; someone from another country waves; you talk in picture bubbles
  { from: 660, to: 795, z0: 1.03, z1: 1.1, fx: 1300, fy: 820, render: (f) => {
    const F = f + 660;
    const o = eout(ramp(F, 690, 710));
    return (
      <g transform={hand(F)}>
        <Corridor f={F} open={(i) => (i === 0 ? 1 : i === 1 ? o : 0)} inside={(i) => i === 0 ? <rect x={550} y={DOOR_TOP} width={300} height={GROUND - DOOR_TOP} fill="#ffd98f" /> : i === 1 ? <Sunny x={1180} f={F} wave={F > 712 ? 1 : 0} /> : null} />
        <You x={900} y={GROUND} s={1.15} facing={1} blink={blinkAt(F, 1)} mood={F < 700 ? "neutral" : "happy"} look={[10, -4]}
          armR={F < 700 ? 80 : 10} elbowR={-10} holdR={F < 700 ? <g transform="rotate(-90)"><Keyring n={16} s={0.6} f={F} /></g> : undefined} />
        <Bubble x={1000} y={560} k={pop(F, 716, 10) * (1 - ramp(F, 790, 795))} icon="wave" />
        <Bubble x={1420} y={500} k={pop(F, 736, 10)} icon="smile" flip />
        <Bubble x={1000} y={330} k={pop(F, 756, 10)} icon="star" />
        <Bubble x={1420} y={280} k={pop(F, 772, 10)} icon="heart" flip />
      </g>
    );
  } },
  // 8 · every word a key, every key a door: keys float up from you, then the corridor's doors swing open one after another
  { from: 795, to: 966, z0: 1.0, z1: 1.06, fx: 1300, fy: 800, render: (f) => {
    const F = f + 795;
    const opens = [0, 0, 890, 920].map((t, i) => (i < 2 ? 1 : eout(ramp(F, t, t + 16))));
    const ins = (i: number) => i === 0 ? <rect x={550} y={DOOR_TOP} width={300} height={GROUND - DOOR_TOP} fill="#ffd98f" /> : i === 1 ? <Sunny x={1180} f={F} /> :
      i === 2 ? <g><rect x={1510} y={DOOR_TOP} width={300} height={GROUND - DOOR_TOP} fill="#bfe3c8" />{[0, 1, 2].map((k) => <path key={k} d={`M ${1540 + k * 90},${GROUND} L ${1580 + k * 90},${GROUND - 200 - k * 30} L ${1620 + k * 90},${GROUND} Z`} fill="#5d8c74" stroke={INK} strokeWidth={4} />)}</g> :
      <g><rect x={1990} y={DOOR_TOP} width={300} height={GROUND - DOOR_TOP} fill="#c9d8ff" /><circle cx={2140} cy={DOOR_TOP + 200} r={60} fill="#fff1cf" />{Array.from({ length: 12 }, (_, k) => <circle key={k} cx={2000 + rnd("s" + k) * 280} cy={DOOR_TOP + rnd("t" + k) * 400} r={4} fill="#ffffff" />)}</g>;
    return (
      <g transform={hand(F, 4)}>
        <Corridor f={F} open={(i) => opens[i]} inside={ins} />
        {[809, 825, 840].map((t, k) => { const q = ramp(F, t, t + 40); return q > 0 && q < 1 ? <g key={k} transform={`translate(${300 + k * 60 + q * 200} ${900 - q * 500})`}><Key s={1.2} rot={q * 90} glow={0.8 * (1 - q)} /></g> : null; })}
        <You x={300} y={GROUND} s={1.15} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[12, -8]} />
        {[890, 920].map((t, k) => <Glint key={k} x={DOOR_X[2 + k]} y={DOOR_TOP - 40} t={ramp(F, t + 10, t + 28)} r={60} />)}
      </g>
    );
  } },
  // 9 · close-up: you hold a key out to the viewer. Which door do you want to open?
  { from: 966, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1250, fy: 620, render: (f) => {
    const F = f + 966;
    const up = eout(ramp(F, 1006, 1020));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.5} cx={1400} cy={800}><Corridor f={F} open={() => 1} inside={(i) => <rect x={DOOR_X[i] - 150} y={DOOR_TOP} width={300} height={GROUND - DOOR_TOP} fill={["#ffd98f", "#9fd0f0", "#bfe3c8", "#c9d8ff"][i]} />} blur /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.25} />
        <You x={1500} y={1640} s={2.6} facing={-1} blink={blinkAt(F, 1)} mood={F < 1000 ? "neutral" : "happy"} look={F < 998 ? [10, -4] : [0, 0]}
          armR={lerp(20, 92, up)} elbowR={lerp(0, -30, up)} holdR={up > 0.05 ? <g transform={`translate(0 -40) scale(${up})`}><Key s={1.1} rot={-20} glow={0.9} /></g> : undefined} />
        <Glint x={1020} y={520} t={ramp(F, 1020, 1040)} r={60} />
      </g>
    );
  } },
];

export const LlaveFilm: React.FC = () => {
  const f = useCurrentFrame();
  const g = warp(f);
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, COMP_FRAMES - 18, COMP_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#1f2338" }}>
      <Soundtrack total={COMP_FRAMES} voice={staticFile("projects/la-llave/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={COMP_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX.map(([a, n, v]) => [unwarp(a), n, v] as Sfx)} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <filter id="dof"><feGaussianBlur stdDeviation="8" /></filter>
          <linearGradient id="lampCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={WARM} stopOpacity="0.5" /><stop offset="1" stopColor={WARM} stopOpacity="0.08" /></linearGradient>
          <radialGradient id="lampPool"><stop offset="0" stopColor={WARM} stopOpacity="0.28" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
          <radialGradient id="keyGlow"><stop offset="0" stopColor="#ffe08a" stopOpacity="0.85" /><stop offset="1" stopColor="#ffe08a" stopOpacity="0" /></radialGradient>
          <linearGradient id="spill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={SUNNY} stopOpacity="0.55" /><stop offset="1" stopColor={SUNNY} stopOpacity="0" /></linearGradient>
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
