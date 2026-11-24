import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, clamp01 } from "./kit";
import { CHUNKS, VOICE_END, WORDS, OLD_VOICE_END } from "./words";
import { unwarp, warp } from "./warp";

// "Diez minutos" (16:9, Spanish): the phone or the notebook, acted out. Same cast: you (teal + tuft).
// Ten free minutes; the phone buzzes; videos scroll in your face's blue glow; the wall clock spins, the window goes dark: an hour gone.
// Tomorrow the same (the calendar flips). One day you put the phone face down, the lamp comes on, you open a notebook and turn an
// hourglass. A wobbly circle, crumpled pages. Then days fly (the hourglass flips, the window flickers, a stack of filled notebooks grows):
// 10 min x 365 days = 3,650 min ≈ 61 h, "más de sesenta horas". The page draws itself into a sunrise you can now draw.
// You end holding the notebook out to the viewer. Story only; the only number is simple arithmetic. No in-scene text.
// Narration: ElevenLabs eleven_v4, voice Brian (nPczCjzI2devNBz1zQrb), take A (30.9 s), muxed at +15 frames.
// Key frames: "Diez minutos libres" f20–41 · "vibra" f91 · "video" f123 · "otro" f157 · "otro" f188 · "levantas" f229 · "hora" f291 ·
// "Mañana" f317 · "Pero" f375 · "boca abajo" f425–433 · "cuaderno" f473 · "Solo diez minutos" f505–524 · "cuesta" f574 ·
// "Mucho" f601 · "diez minutos al día" f634–661 · "sesenta horas" f704–718 · "año" f731 · "Sesenta horas" f757 · "sabes hacer" f812–821 ·
// "Entonces" f854 · "diez minutos" f913–917 · voice ends f941.
export const FILM_FRAMES = OLD_VOICE_END + 100; // shot time (the ElevenLabs timing)
export const COMP_FRAMES = VOICE_END + 100; // composition length with the current narration

const SFX: Sfx[] = [
  [88, "sfx_phone_buzz", 0.4],
  [121, "sfx_scroll", 0.35], [155, "sfx_scroll", 0.35], [186, "sfx_scroll", 0.35],
  [222, "sfx_clock_fast", 0.35], [291, "sfx_reveal_hit", 0.25],
  [317, "sfx_page", 0.4],
  [372, "sfx_reveal_hit", 0.35], [430, "sfx_phone_down", 0.5], [442, "sfx_whoosh", 0.12],
  [468, "sfx_page", 0.5], [508, "sfx_whoosh", 0.15],
  [562, "sfx_pencil", 0.4], [598, "sfx_crumple", 0.5], [610, "sfx_crumple", 0.4],
  [634, "sfx_clock_fast", 0.3], [700, "sfx_heart_chime", 0.25],
  [760, "sfx_pencil", 0.35], [790, "sfx_pencil", 0.35], [818, "sfx_heart_chime", 0.35],
  [900, "sfx_page", 0.35], [915, "sfx_heart_chime", 0.3],
];

const TEAL = "#1fae9c", WARM = "#ffcf7a", PAPER = "#f6f1e6", SCREEN = "#6fa8ff", SAND = "#e6c27a";
const GROUND = 1230;
const VIDCOL = ["#e5674a", "#f5c331", "#6fd0c0", "#a77be0", "#ff8fb0", "#7fb2ff"];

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
// a phone in portrait (local: 120 x 220 centred); `scroll` moves the video tiles; `glow` the screen light
const Phone: React.FC<{ scroll?: number; glow?: number; on?: boolean }> = ({ scroll = 0, glow = 1, on = true }) => (
  <g>
    <rect x={-60} y={-110} width={120} height={220} rx={18} fill="#1c1d26" stroke={INK} strokeWidth={7} />
    <clipPath id="phoneScreen"><rect x={-48} y={-94} width={96} height={188} rx={8} /></clipPath>
    <g clipPath="url(#phoneScreen)">
      <rect x={-48} y={-94} width={96} height={188} fill={on ? mix("#1c2340", SCREEN, 0.5 * glow) : "#111218"} />
      {on && Array.from({ length: 8 }, (_, k) => {
        const y = -94 + (((k * 70 - scroll * 70) % 560) + 560) % 560 - 70;
        return <g key={k}><rect x={-40} y={y} width={80} height={56} rx={6} fill={VIDCOL[(k + 6) % VIDCOL.length]} opacity={0.9} /><path d={`M -8,${y + 18} L 10,${y + 28} L -8,${y + 38} Z`} fill="#ffffff" opacity={0.85} /></g>;
      })}
    </g>
  </g>
);
const Clock: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={66} fill={PAPER} stroke={INK} strokeWidth={7} />
    {Array.from({ length: 12 }, (_, k) => <line key={k} x1={0} y1={-54} x2={0} y2={-46} stroke={INK} strokeWidth={k % 3 ? 3 : 6} transform={`rotate(${k * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-30} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${120 + t * 30})`} />
    <line x1={0} y1={0} x2={0} y2={-46} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${t * 360})`} />
    <circle r={6} fill={INK} />
  </g>
);
// a wall calendar: a grid of days, today's square lit; `flip` 0..1 tears the page up
const Calendar: React.FC<{ x: number; y: number; day: number; flip?: number }> = ({ x, y, day, flip = 0 }) => {
  const page = (d: number) => (
    <g>
      <rect x={-110} y={-120} width={220} height={250} rx={8} fill={PAPER} stroke={INK} strokeWidth={6} />
      <rect x={-110} y={-120} width={220} height={50} rx={8} fill="#c8473c" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 28 }, (_, k) => <rect key={k} x={-92 + (k % 7) * 26} y={-54 + Math.floor(k / 7) * 40} width={18} height={26} rx={3} fill={k === d % 28 ? "#c8473c" : "#d8cfbc"} />)}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      {page(day + 1)}
      {flip < 1 && <g transform={`translate(0 ${-120}) rotate(${-flip * 70}) translate(0 120)`} opacity={1 - flip * 0.8}>{page(day)}</g>}
    </g>
  );
};
const Hourglass: React.FC<{ x: number; y: number; t: number; flip?: number; s?: number }> = ({ x, y, t, flip = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y - 70 * s}) scale(${s}) rotate(${flip * 180})`}>
    <rect x={-50} y={-82} width={100} height={14} rx={4} fill="#6b5442" stroke={INK} strokeWidth={5} />
    <rect x={-50} y={68} width={100} height={14} rx={4} fill="#6b5442" stroke={INK} strokeWidth={5} />
    <path d="M -38,-68 L 38,-68 L 6,0 L 38,68 L -38,68 L -6,0 Z" fill="#dfeaf2" opacity={0.6} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M ${-32 * (1 - t)},${-62 + 58 * t} L ${32 * (1 - t)},${-62 + 58 * t} L 4,-4 L -4,-4 Z`} fill={SAND} />
    <path d={`M -32,62 L 32,62 L ${32 - 26 * t},${62 - 50 * t} L ${-32 + 26 * t},${62 - 50 * t} Z`} fill={SAND} opacity={t > 0.02 ? 1 : 0} />
    {t > 0 && t < 1 && <line x1={0} y1={-2} x2={0} y2={60 - 50 * t} stroke={SAND} strokeWidth={3} />}
  </g>
);
// the drawing you learn: a sunrise over hills with a bird, drawn stroke by stroke (k 0..1)
const DRAW = [
  { d: "M -230,90 L 230,90", w: 6 },
  { d: "M -230,90 Q -150,-10 -60,60 Q 20,-40 110,50 Q 170,0 230,40", w: 7 },
  { d: "M -40,90 a 70,70 0 0 1 140,0", w: 7 },
  { d: "M 30,-20 L 30,-60 M -30,0 L -58,-28 M 90,0 L 118,-28 M -50,50 L -90,40 M 110,50 L 150,40", w: 6 },
  { d: "M -150,-90 q 18,-20 36,0 q 18,-20 36,0", w: 6 },
  { d: "M 140,-120 q 12,-14 24,0 q 12,-14 24,0", w: 5 },
];
const Drawing: React.FC<{ k: number; wobbly?: number }> = ({ k, wobbly = 0 }) => (
  <g fill="none" stroke="#3a3440" strokeLinecap="round" strokeLinejoin="round">
    {k > 0.55 && <path d="M -40,90 a 70,70 0 0 1 140,0 Z" fill="#f4b860" stroke="none" opacity={eout(ramp(k, 0.55, 0.8)) * 0.8} />}
    {k > 0.7 && <path d="M -230,90 Q -150,-10 -60,60 Q 20,-40 110,50 Q 170,0 230,40 L 230,90 Z" fill="#9bc3a6" stroke="none" opacity={eout(ramp(k, 0.7, 0.95)) * 0.7} />}
    {DRAW.map((p, i) => { const t = ramp(k * DRAW.length, i, i + 1); return t > 0 ? <path key={i} d={p.d} strokeWidth={p.w} pathLength={1} strokeDasharray={`${t} 1`} /> : null; })}
    {wobbly > 0 && <path d="M -10,10 q 60,-80 110,-10 q 30,70 -60,70 q -90,-10 -40,-70" strokeWidth={6} pathLength={1} strokeDasharray={`${wobbly} 1`} />}
  </g>
);
// an open notebook seen from above (local: 900 x 560 centred); right page holds `children`
const Notebook: React.FC<{ children?: React.ReactNode; left?: React.ReactNode }> = ({ children, left }) => (
  <g>
    <rect x={-470} y={-300} width={940} height={600} rx={18} fill="#3d5a52" stroke={INK} strokeWidth={8} />
    <rect x={-450} y={-280} width={440} height={560} rx={6} fill={PAPER} stroke={INK} strokeWidth={6} />
    <rect x={10} y={-280} width={440} height={560} rx={6} fill={PAPER} stroke={INK} strokeWidth={6} />
    {Array.from({ length: 12 }, (_, k) => <line key={k} x1={-430} y1={-230 + k * 42} x2={-30} y2={-230 + k * 42} stroke="#d9d0bd" strokeWidth={3} />)}
    {Array.from({ length: 9 }, (_, k) => <circle key={k} cx={0} cy={-240 + k * 60} r={9} fill="#20262f" stroke={INK} strokeWidth={3} />)}
    <g transform="translate(-230 0)">{left}</g>
    <g transform="translate(230 0)">{children}</g>
  </g>
);
const Desktop: React.FC<{ lamp: number; blue?: number }> = ({ lamp, blue = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#3e2f25", "#5a4636", lamp)} />
    {Array.from({ length: 10 }, (_, k) => <line key={k} x1={0} y1={k * 150} x2={VW} y2={k * 150 + 40} stroke={mix("#352820", "#4e3c2f", lamp)} strokeWidth={8} />)}
    <g style={{ mixBlendMode: "screen" }}>
      <circle cx={1200} cy={600} r={1000} fill="url(#lampPool)" opacity={lamp} />
      <circle cx={1280} cy={700} r={900} fill="url(#bluePool)" opacity={blue} />
    </g>
  </g>
);

// your room: window (day→night via `night`), clock, calendar, desk, lamp
const Room: React.FC<{ f: number; lamp?: number; night?: number; clockT?: number; day?: number; flip?: number; blue?: number }> = ({ f, lamp = 0.3, night = 0.6, clockT = 0, day = 3, flip = 0, blue = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#1b1724", "#2c2433", Math.max(lamp, 1 - night))} />
    {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke={mix("#1f1b2a", "#31283a", Math.max(lamp, 1 - night))} strokeWidth={10} />)}
    <rect x={160} y={220} width={520} height={400} fill={mix("#9ec3ea", "#141830", night)} stroke={INK} strokeWidth={12} />
    {night > 0.5 && <circle cx={560} cy={320} r={34} fill="#e8e6d6" opacity={(night - 0.5) * 1.6} />}
    <path d="M 420,220 L 420,620 M 160,420 L 680,420" stroke={INK} strokeWidth={9} />
    <g style={{ mixBlendMode: "screen" }} opacity={1 - night}><path d={`M 160,220 L 680,220 L 1400,${GROUND} L 500,${GROUND} Z`} fill="url(#dayCone)" /></g>
    <Clock x={1000} y={300} t={clockT} />
    <Calendar x={2200} y={420} day={day} flip={flip} />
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
    <g style={{ mixBlendMode: "screen" }} opacity={blue}><circle cx={1120} cy={760} r={520} fill="url(#bluePool)" /></g>
    <Motes f={f} x={900} y={400} w={1100} h={600} seed="room" n={14} />
  </g>
);
const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;
const HOLD_PHONE = { armR: 70, elbowR: -70 };
const FlatPhone: React.FC<{ x: number; y: number; glow: number; down?: boolean }> = ({ x, y, glow, down }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-70} y={-16} width={140} height={16} rx={6} fill="#1c1d26" stroke={INK} strokeWidth={5} />
    {!down && <g style={{ mixBlendMode: "screen" }} opacity={glow}><ellipse cx={0} cy={-120} rx={140} ry={130} fill="url(#bluePool)" /></g>}
  </g>
);
const NotebookStack: React.FC<{ x: number; n: number }> = ({ x, n }) => (
  <g>{Array.from({ length: Math.floor(n) }, (_, k) => <rect key={k} x={x - 90 + (rnd("nb" + k) - 0.5) * 16} y={GROUND - 30 - k * 30} width={180} height={30} rx={5} fill={["#3d5a52", "#4b6a8a", "#8a4b4b", "#8a7a4b"][k % 4]} stroke={INK} strokeWidth={5} />)}</g>
);

const SHOTS: ShotDef[] = [
  // 1 · wide, late afternoon: ten free minutes; you stretch… and the phone on the desk buzzes
  { from: 0, to: 112, z0: 1.02, z1: 1.08, fx: 1250, fy: 860, render: (f) => {
    const stretch = Math.sin(ramp(f, 20, 60) * Math.PI);
    const buzz = f > 88 && f < 104 ? Math.sin(f * 3) * 6 : 0;
    return (
      <g transform={hand(f)}>
        <Room f={f} night={0.2} lamp={0.2} clockT={0} />
        <FlatPhone x={1300 + buzz} y={880} glow={f > 88 ? 0.9 : 0.3} />
        <You x={1100} y={GROUND} s={1.25} facing={1} blink={blinkAt(f, 1)} mood={f < 88 ? "happy" : "surprised"} look={f > 90 ? [10, 12] : [6, -6]}
          armL={lerp(-10, -170, stretch)} armR={lerp(10, 170, stretch)} />
      </g>
    );
  } },
  // 2 · close-up: a video… and another… and another. The screen lights your face blue
  { from: 112, to: 214, z0: 1.03, z1: 1.1, fx: 1300, fy: 600, render: (f) => {
    const F = f + 112;
    const flicks = [121, 155, 186];
    const scroll = flicks.reduce((a, t) => a + eio(ramp(F, t, t + 6)), 0) + F * 0.004;
    const thumb = flicks.some((t) => F > t - 2 && F < t + 6);
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.8} cx={1250} cy={700}><Room f={F} night={0.45} lamp={0} blue={0.8} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.35} />
        <g style={{ mixBlendMode: "screen" }}><circle cx={1200} cy={700} r={700} fill="url(#bluePool)" opacity={0.8 + 0.2 * Math.sin(F * 0.7)} /></g>
        <You x={1500} y={1640} s={2.6} facing={-1} blink={blinkAt(F, 1) * 0.8} mood="neutral" look={[10, 12]} {...HOLD_PHONE}
          holdR={<g transform={`translate(-10 -60) scale(${thumb ? 1.02 : 1})`}><Phone scroll={scroll} /></g>} />
      </g>
    );
  } },
  // 3 · wide: the clock spins, the window goes dark; you look up… an hour has gone
  { from: 214, to: 312, z0: 1.02, z1: 1.08, fx: 1100, fy: 760, render: (f) => {
    const F = f + 214;
    const t = eio(ramp(F, 220, 280));
    return (
      <g transform={hand(F)}>
        <Room f={F} night={lerp(0.3, 1, t)} lamp={0} clockT={t} blue={1} />
        <You x={1120} y={GROUND} s={1.25} facing={1} blink={blinkAt(F, 1)} mood={F < 283 ? "neutral" : "surprised"} look={F < 283 ? [10, 14] : [-14, -10]}
          headTilt={F < 283 ? 10 : 0} {...HOLD_PHONE} holdR={<g transform="translate(-6 -50) scale(0.4)"><Phone scroll={F * 0.06} /></g>} />
      </g>
    );
  } },
  // 4 · tomorrow, the same: the calendar page flips, same pose, same glow. 2-frame dip before "Pero"
  { from: 312, to: 374, z0: 1.04, z1: 1.1, fx: 1500, fy: 700, render: (f) => {
    const F = f + 312;
    return (
      <g transform={hand(F)}>
        <Room f={F} night={1} lamp={0} clockT={1.1 + F * 0.01} day={4} flip={eio(ramp(F, 316, 330))} blue={1} />
        <You x={1120} y={GROUND} s={1.25} facing={1} blink={blinkAt(F, 1)} mood="sad" look={[10, 14]} headTilt={12} {...HOLD_PHONE}
          holdR={<g transform="translate(-6 -50) scale(0.4)"><Phone scroll={F * 0.06} /></g>} />
        {F >= 372 && <rect width={VW} height={VH} fill="#000" />}
      </g>
    );
  } },
  // 5 · insert on the desk: one day you put it face down; the blue goes out, the lamp comes on
  { from: 374, to: 458, z0: 1.02, z1: 1.07, fx: 1280, fy: 700, render: (f) => {
    const F = f + 374;
    const turn = eio(ramp(F, 418, 432));
    const lamp = ramp(F, 438, 448);
    return (
      <g transform={hand(F, 4)}>
        <Desktop lamp={lamp} blue={1 - turn} />
        <g transform={`translate(1280 ${lerp(560, 700, turn)}) rotate(${lerp(-8, 4, turn)}) scale(${2.4 * Math.abs(Math.cos(turn * Math.PI)) + 0.01} 2.4)`}>
          {turn < 0.5 ? <Phone scroll={F * 0.05} /> : <g><rect x={-60} y={-110} width={120} height={220} rx={18} fill="#2a2b36" stroke={INK} strokeWidth={7} /><circle cx={-24} cy={-80} r={12} fill="#15161d" stroke={INK} strokeWidth={4} /></g>}
        </g>
        {turn < 0.6 && <Figure x={1700} y={1700} s={2.2} facing={-1} coat={TEAL} hair="none" mood="neutral" armR={lerp(70, 40, turn)} elbowR={-20} blink={1} />}
      </g>
    );
  } },
  // 6 · you open the notebook. Just ten minutes: you turn an hourglass
  { from: 458, to: 552, z0: 1.03, z1: 1.09, fx: 1350, fy: 800, render: (f) => {
    const F = f + 458;
    const open = eout(ramp(F, 464, 476));
    const hg = pop(F, 500, 10);
    return (
      <g transform={hand(F)}>
        <Room f={F} night={1} lamp={1} clockT={0.2} day={6} />
        <FlatPhone x={1200} y={880} glow={0} down />
        <g transform="translate(1440 872)"><rect x={-110 * open - 20} y={-14} width={220 * open + 40} height={16} rx={4} fill={PAPER} stroke={INK} strokeWidth={5} /></g>
        {hg > 0.01 && <Hourglass x={1720} y={880} t={ramp(F, 512, 1100)} s={0.7 * hg} />}
        <You x={1100} y={GROUND} s={1.25} facing={1} blink={blinkAt(F, 1)} mood={F < 500 ? "neutral" : "sly"} look={F > 500 ? [12, 6] : [10, 14]}
          armR={keys(F, [[458, 20], [466, 60], [490, 60], [502, 90]])} elbowR={keys(F, [[458, 0], [466, -30], [490, -30], [502, -20]])} />
      </g>
    );
  } },
  // 7 · insert: at first it's hard. A wobbly circle; a page crumpled, then another
  { from: 552, to: 626, z0: 1.02, z1: 1.07, fx: 1280, fy: 700, render: (f) => {
    const F = f + 552;
    return (
      <g transform={hand(F, 4)}>
        <Desktop lamp={1} />
        <g transform="translate(1280 680) rotate(-2) scale(1.55)"><Notebook left={<Drawing k={0} wobbly={ramp(F, 558, 580)} />}>{F > 600 ? null : <Drawing k={0} wobbly={ramp(F, 582, 596)} />}</Notebook></g>
        {[[598, 2180, 1120], [610, 2320, 1000], [600, 380, 1180]].map(([at, x, y], i) => {
          const k = pop(F, at, 8);
          return k > 0.01 ? <g key={i} transform={`translate(${x} ${y}) scale(${k}) rotate(${i * 50})`}><path d="M -50,-10 q 10,-40 50,-40 q 50,10 46,50 q -6,46 -50,44 q -50,-6 -46,-54 z" fill={PAPER} stroke={INK} strokeWidth={6} /><path d="M -20,-20 l 30,14 l -10,26 M 10,-30 l 16,30" stroke="#c9bfa8" strokeWidth={4} fill="none" /></g> : null;
        })}
        {F > 600 && F < 612 && Array.from({ length: 8 }, (_, k) => <circle key={k} cx={1640 + (rnd("cr" + k) - 0.5) * 300 * ramp(F, 600, 612)} cy={700 + (rnd("cy" + k) - 0.5) * 200} r={5} fill="#c9bfa8" />)}
      </g>
    );
  } },
  // 8 · ten minutes a day… more than sixty hours a year: days fly, the hourglass flips again and again, a stack of notebooks grows
  { from: 626, to: 752, z0: 1.0, z1: 1.06, fx: 1300, fy: 760, render: (f) => {
    const F = f + 626;
    const g = ramp(F, 632, 740);
    const days = Math.floor(g * 60);
    const flick = (F % 8) / 8;
    return (
      <g transform={hand(F, 4)}>
        <Room f={F} night={0.5 + 0.5 * Math.sin(F * 0.8)} lamp={1} clockT={F * 0.12} day={days} flip={flick} />
        <NotebookStack x={2120} n={lerp(1, 12, eio(g))} />
        <FlatPhone x={1200} y={880} glow={0} down />
        <g transform="translate(1440 872)"><rect x={-130} y={-14} width={260} height={16} rx={4} fill={PAPER} stroke={INK} strokeWidth={5} /></g>
        <Hourglass x={1720} y={880} t={(F % 12) / 12} flip={Math.floor(F / 12) % 2} s={0.7} />
        <You x={1100} y={GROUND} s={1.25} facing={1} blink={blinkAt(F, 1)} mood={g < 0.5 ? "neutral" : "happy"} look={[10, 14]}
          armR={64 + Math.sin(F * 0.9) * 6} elbowR={-20 + Math.cos(F * 0.8) * 8}
          holdR={<rect x={-5} y={-36} width={10} height={44} rx={3} fill="#e8b84a" stroke={INK} strokeWidth={3} transform="rotate(30)" />} />
        <Glint x={2120} y={GROUND - 12 * 30 - 40} t={ramp(F, 716, 736)} r={50} />
      </g>
    );
  } },
  // 9 · insert: sixty hours of something you can now do — the page draws itself into a sunrise
  { from: 752, to: 852, z0: 1.02, z1: 1.08, fx: 1640, fy: 680, render: (f) => {
    const F = f + 752;
    return (
      <g transform={hand(F, 4)}>
        <Desktop lamp={1} />
        <g transform="translate(1280 680) rotate(-2) scale(1.55)">
          <Notebook left={<g opacity={0.55}><Drawing k={0} wobbly={1} /></g>}><Drawing k={eio(ramp(F, 756, 826))} /></Notebook>
        </g>
        <Glint x={1700} y={420} t={ramp(F, 818, 840)} r={70} />
        <Motes f={F} x={1000} y={200} w={1400} h={900} n={20} seed="sun" />
      </g>
    );
  } },
  // 10 · close-up: you hold the notebook out to the viewer, the phone face down behind. Who will you give your ten minutes to?
  { from: 852, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1250, fy: 620, render: (f) => {
    const F = f + 852;
    const up = eout(ramp(F, 890, 904));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.6} cx={1400} cy={640}><Room f={F} night={1} lamp={1} clockT={0.3} day={9} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.2} />
        <You x={1500} y={1640} s={2.6} facing={-1} blink={blinkAt(F, 1)} mood={F < 880 ? "neutral" : "happy"} look={F < 878 ? [10, -4] : [0, 0]}
          armR={lerp(20, 92, up)} elbowR={lerp(0, -30, up)}
          holdR={up > 0.05 ? <g transform={`translate(-20 -70) scale(${-0.26 * up} ${0.26 * up})`}><Notebook left={<g opacity={0.55}><Drawing k={0} wobbly={1} /></g>}><Drawing k={1} /></Notebook></g> : undefined} />
        <Glint x={980} y={520} t={ramp(F, 904, 924)} r={60} />
      </g>
    );
  } },
];

export const DiezFilm: React.FC = () => {
  const f = useCurrentFrame();
  const g = warp(f);
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, COMP_FRAMES - 18, COMP_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#1b1724" }}>
      <Soundtrack total={COMP_FRAMES} voice={staticFile("projects/diez-minutos/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={COMP_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX.map(([a, n, v]) => [unwarp(a), n, v] as Sfx)} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="dayCone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#dbe8ff" stopOpacity="0.35" /><stop offset="1" stopColor="#dbe8ff" stopOpacity="0.04" /></linearGradient>
          <linearGradient id="lampCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={WARM} stopOpacity="0.5" /><stop offset="1" stopColor={WARM} stopOpacity="0.08" /></linearGradient>
          <radialGradient id="lampPool"><stop offset="0" stopColor={WARM} stopOpacity="0.28" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
          <radialGradient id="bluePool"><stop offset="0" stopColor={SCREEN} stopOpacity="0.35" /><stop offset="1" stopColor={SCREEN} stopOpacity="0" /></radialGradient>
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
