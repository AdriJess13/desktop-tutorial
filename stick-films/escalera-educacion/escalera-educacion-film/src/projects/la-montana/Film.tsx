import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, clamp01 } from "./kit";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "La montaña" (16:9, Spanish): procrastination, acted out. Same cast: you (teal + tuft).
// A paper due on Monday; one sheet on the desk. Friday you push it away, Saturday too: the pile grows each day (calendar flips).
// Sunday night the pile is a paper mountain and you're tiny at its foot. The problem was never the mountain, it was the first step:
// a single step glows at its base. Five minutes, just start: an hourglass turns, the pencil touches the page. And when you start,
// the mountain reshapes itself into steps that you climb. You end holding an hourglass out to the viewer. Story only; no in-scene text.
// Narration: ElevenLabs eleven_v4, voice Brian (paid plan), muxed at +15 frames.
// Key frames: "lunes" f50 · "tiempo" f82 · "viernes" f112 · "mañana" f161 · "sábado" f190 · "mañana" f224 · "domingo" f255 ·
// "montaña" f303 · "enorme" f325 · "Pero" f360 · "nunca" f385 · "primer paso" f442–452 · "Cinco minutos" f481–490 · "empezar" f526 ·
// "empiezas" f567 · "convierte" f625 · "escalones" f639 · "Entonces" f679 · "empezar" f717 · "cinco minutos" f761–771 · end f793.
export const FILM_FRAMES = VOICE_END + 100;

const SFX: Sfx[] = [
  [50, "sfx_paper", 0.4], [82, "sfx_whoosh", 0.12],
  [112, "sfx_page", 0.4], [150, "sfx_paper", 0.4], [190, "sfx_page", 0.4], [220, "sfx_paper", 0.45],
  [255, "sfx_clock_tick", 0.3], [300, "sfx_reveal_hit", 0.45],
  [442, "sfx_heart_chime", 0.3], [485, "sfx_whoosh", 0.15], [526, "sfx_pencil", 0.45],
  [600, "sfx_paper", 0.4], [625, "sfx_unfold", 0.45], [645, "sfx_heart_chime", 0.3], [720, "sfx_whoosh", 0.15],
];

const TEAL = "#1fae9c", WARM = "#ffcf7a", PAPER = "#f6f1e6", DAY = "#dbe8ff", SAND = "#e6c27a";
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
const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;

// ---------- props ----------
const Calendar: React.FC<{ x: number; y: number; day: number; flip?: number; s?: number }> = ({ x, y, day, flip = 0, s = 1 }) => {
  // 7 squares = one week; the deadline (last square, Monday) is circled red; `day` lights the current one
  const page = (d: number) => (
    <g>
      <rect x={-130} y={-120} width={260} height={210} rx={8} fill={PAPER} stroke={INK} strokeWidth={6} />
      <rect x={-130} y={-120} width={260} height={46} rx={8} fill="#c8473c" stroke={INK} strokeWidth={6} />
      {Array.from({ length: 7 }, (_, k) => <rect key={k} x={-112 + (k % 4) * 58} y={-56 + Math.floor(k / 4) * 66} width={44} height={50} rx={4} fill={k === d ? "#ffd166" : "#d8cfbc"} />)}
      <circle cx={-112 + 2 * 58 + 22} cy={-56 + 66 + 25} r={34} fill="none" stroke="#c8473c" strokeWidth={6} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {page(day + 1)}
      {flip < 1 && <g transform={`translate(0 -120) rotate(${-flip * 70}) translate(0 120)`} opacity={1 - flip * 0.8}>{page(day)}</g>}
    </g>
  );
};
// a pile of `n` sheets on a desk top at (x, y)
const Pile: React.FC<{ x: number; y: number; n: number; s?: number }> = ({ x, y, n, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {Array.from({ length: Math.max(0, Math.floor(n)) }, (_, k) => (
      <rect key={k} x={-90 + (rnd("p" + k) - 0.5) * 40} y={-14 - k * 9} width={180} height={12} rx={2} fill={PAPER} stroke={INK} strokeWidth={4} transform={`rotate(${(rnd("pr" + k) - 0.5) * 6} 0 ${-k * 9})`} />
    ))}
  </g>
);
const Hourglass: React.FC<{ t: number; flip?: number; s?: number }> = ({ t, flip = 0, s = 1 }) => (
  <g transform={`scale(${s}) rotate(${flip * 180})`}>
    <rect x={-50} y={-82} width={100} height={14} rx={4} fill="#6b5442" stroke={INK} strokeWidth={5} />
    <rect x={-50} y={68} width={100} height={14} rx={4} fill="#6b5442" stroke={INK} strokeWidth={5} />
    <path d="M -38,-68 L 38,-68 L 6,0 L 38,68 L -38,68 L -6,0 Z" fill="#dfeaf2" opacity={0.6} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M ${-32 * (1 - t)},${-62 + 58 * t} L ${32 * (1 - t)},${-62 + 58 * t} L 4,-4 L -4,-4 Z`} fill={SAND} />
    <path d={`M -32,62 L 32,62 L ${32 - 26 * t},${62 - 50 * t} L ${-32 + 26 * t},${62 - 50 * t} Z`} fill={SAND} opacity={t > 0.02 ? 1 : 0} />
  </g>
);
const Pencil = <g transform="rotate(30)"><rect x={-5} y={-40} width={10} height={44} rx={3} fill="#e8b84a" stroke={INK} strokeWidth={3} /><path d="M -5,4 L 0,16 L 5,4 Z" fill="#f6dcb0" stroke={INK} strokeWidth={3} /></g>;

// the paper mountain and the staircase share the same number of points, so one morphs into the other
const N = 8, X0 = 420, X1 = 2160, STEP = (X1 - X0) / N;
const stairPts = (): [number, number][] => {
  const p: [number, number][] = [[X0, GROUND]];
  for (let i = 0; i < N; i++) { const h = GROUND - (i + 1) * 105; p.push([X0 + i * STEP, h], [X0 + (i + 1) * STEP, h]); }
  p.push([X1, GROUND]); return p;
};
const mountPts = (): [number, number][] => {
  const s = stairPts();
  return s.map(([x, y], i) => {
    if (i === 0 || i === s.length - 1) return [x, y];
    const u = (x - X0) / (X1 - X0);
    const peak = GROUND - 1000 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.95 + 0.03)), 1.3);
    return [x, peak + (i % 2 ? -30 : 20) * Math.sin(u * 9)];
  });
};
const Shape: React.FC<{ m: number; scaleY?: number; glowStep?: number }> = ({ m, scaleY = 1, glowStep = 0 }) => {
  const a = mountPts(), b = stairPts();
  const pts = a.map(([x, y], i) => [lerp(x, b[i][0], m), GROUND - (GROUND - lerp(y, b[i][1], m)) * scaleY]);
  const d = "M " + pts.map(([x, y]) => `${x},${y}`).join(" L ") + " Z";
  return (
    <g>
      <clipPath id="mnt"><path d={d} /></clipPath>
      <path d={d} fill={PAPER} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <g clipPath="url(#mnt)">
        {Array.from({ length: 70 }, (_, k) => <line key={k} x1={X0 - 50} y1={GROUND - k * 18} x2={X1 + 50} y2={GROUND - k * 18 + (rnd("l" + k) - 0.5) * 30} stroke="#d4cbb6" strokeWidth={4} />)}
        {Array.from({ length: 40 }, (_, k) => <rect key={k} x={X0 + rnd("sx" + k) * (X1 - X0)} y={GROUND - rnd("sy" + k) * 1000} width={120} height={80} fill="none" stroke="#c9bfa8" strokeWidth={4} transform={`rotate(${(rnd("sr" + k) - 0.5) * 40} ${X0 + rnd("sx" + k) * (X1 - X0)} ${GROUND - rnd("sy" + k) * 1000})`} />)}
      </g>
      {glowStep > 0.01 && (
        <g>
          <rect x={X0} y={GROUND - 105} width={STEP} height={105} fill="#ffe08a" opacity={0.85 * glowStep} stroke={INK} strokeWidth={8} />
          <circle cx={X0 + STEP / 2} cy={GROUND - 60} r={260} fill="url(#stepGlow)" opacity={glowStep} style={{ mixBlendMode: "screen" }} />
        </g>
      )}
    </g>
  );
};

// ---------- sets ----------
const Room: React.FC<{ f: number; night?: number; day?: number; flip?: number; pile?: number; lamp?: number }> = ({ f, night = 0, day = 0, flip = 0, pile = 1, lamp = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#2c2433", "#15131f", night * (1 - lamp))} />
    {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke={mix("#31283a", "#1a1726", night)} strokeWidth={10} />)}
    <rect x={160} y={220} width={520} height={400} fill={mix("#9ec3ea", "#141830", night)} stroke={INK} strokeWidth={12} />
    {night > 0.5 && <circle cx={560} cy={320} r={34} fill="#e8e6d6" opacity={night} />}
    <path d="M 420,220 L 420,620 M 160,420 L 680,420" stroke={INK} strokeWidth={9} />
    <g style={{ mixBlendMode: "screen" }} opacity={1 - night}><path d={`M 160,220 L 680,220 L 1300,${GROUND} L 400,${GROUND} Z`} fill="url(#dayCone)" /></g>
    <Calendar x={2150} y={420} day={day} flip={flip} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1b1621" />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <rect x={980} y={880} width={900} height={30} rx={6} fill="#6b5442" stroke={INK} strokeWidth={7} />
    <path d="M 1020,910 L 1020,1230 M 1840,910 L 1840,1230" stroke={INK} strokeWidth={12} />
    <Pile x={1500} y={880} n={pile} />
    <g style={{ mixBlendMode: "screen" }} opacity={lamp}><circle cx={1400} cy={760} r={700} fill="url(#lampPool)" /></g>
    <Motes f={f} x={900} y={400} w={1100} h={600} seed="room" n={14} />
  </g>
);
const Night: React.FC<{ f: number; dawn?: number }> = ({ f, dawn = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#10142a", "#3a2f55", dawn)} />
    {Array.from({ length: 50 }, (_, k) => <circle key={k} cx={rnd("st" + k) * VW} cy={rnd("sy" + k) * 700} r={2.4} fill="#dfe6ff" opacity={(1 - dawn) * (0.3 + 0.5 * rnd("so" + k))} />)}
    <circle cx={2250} cy={260} r={70} fill="#e8e6d6" opacity={0.9 * (1 - dawn)} />
    {dawn > 0 && <circle cx={1280} cy={GROUND} r={900} fill="url(#lampPool)" opacity={dawn} style={{ mixBlendMode: "screen" }} />}
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#0d1020" />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <Motes f={f} x={0} y={200} w={VW} h={1000} n={24} seed="night" color="#c9d4ff" />
  </g>
);

const SHOTS: ShotDef[] = [
  // 1 · a paper due on Monday (the circled day); one sheet on the desk. There's time: you shrug, relaxed
  { from: 0, to: 105, z0: 1.02, z1: 1.08, fx: 1500, fy: 700, render: (f) => {
    const shrug = Math.sin(ramp(f, 76, 100) * Math.PI);
    return (
      <g transform={hand(f)}>
        <Room f={f} day={0} pile={pop(f, 44, 8) > 0.5 ? 1 : 0} />
        <You x={1100} y={GROUND} s={1.25} facing={1} blink={blinkAt(f, 1)} mood={f < 76 ? "neutral" : "sly"} look={f < 60 ? [12, 6] : [12, -6]}
          armL={lerp(-10, -60, shrug)} elbowL={lerp(0, 110, shrug)} armR={lerp(10, 60, shrug)} elbowR={lerp(0, -110, shrug)} bob={-shrug * 8} />
      </g>
    );
  } },
  // 2–3 · Friday: you push it to tomorrow (calendar flips, the pile grows); Saturday: tomorrow again
  { from: 105, to: 250, z0: 1.02, z1: 1.07, fx: 1400, fy: 760, render: (f) => {
    const F = f + 105;
    const day = F < 185 ? 1 : 2;
    const flip = F < 185 ? eio(ramp(F, 108, 120)) : eio(ramp(F, 186, 198));
    const pile = F < 150 ? 1 : F < 220 ? lerp(1, 6, eout(ramp(F, 150, 162))) : lerp(6, 16, eout(ramp(F, 220, 234)));
    const push = F < 185 ? Math.sin(ramp(F, 146, 166) * Math.PI) : Math.sin(ramp(F, 216, 236) * Math.PI);
    const x = F < 185 ? keys(F, [[105, 1100], [166, 1100], [182, 700]]) : keys(F, [[186, 700], [200, 1100], [236, 1100], [248, 720]]);
    const walking = (F > 166 && F < 182) || (F > 186 && F < 200) || F > 236;
    return (
      <g transform={hand(F)}>
        <Room f={F} day={day} flip={flip} pile={pile} />
        <You x={x} y={GROUND} s={1.25} facing={walking && (F > 166 && F < 182 || F > 236) ? -1 : 1} walk={walking ? F * 0.3 : 0} blink={blinkAt(F, 1)} mood="sly" look={[10, 0]}
          armR={lerp(10, 80, push)} elbowR={lerp(0, -10, push)} />
      </g>
    );
  } },
  // 4 · Sunday night: the pile has become a paper mountain; you're tiny at its foot
  { from: 250, to: 360, z0: 1.0, z1: 1.05, fx: 1280, fy: 700, render: (f) => {
    const F = f + 250;
    const grow = eio(ramp(F, 262, 330));
    return (
      <g transform={hand(F, 4)}>
        <Night f={F} />
        <Shape m={0} scaleY={lerp(0.08, 1, grow)} />
        <You x={250} y={GROUND} s={keys(F, [[250, 1.3], [330, 0.9]])} facing={1} blink={blinkAt(F, 1)} mood={F < 300 ? "worried" : "surprised"} sweat={ramp(F, 300, 330)} look={[10, -16]} headTilt={-6} />
      </g>
    );
  } },
  // 5 · but the problem was never the mountain — it was the first step: one step glows at its base
  { from: 360, to: 470, z0: 1.05, z1: 1.18, fx: 520, fy: 1080, render: (f) => {
    const F = f + 360;
    return (
      <g transform={hand(F, 4)}>
        <Night f={F} />
        <Shape m={0} glowStep={eout(ramp(F, 436, 452))} />
        <You x={250} y={GROUND} s={0.9} facing={1} blink={blinkAt(F, 1)} mood={F < 440 ? "worried" : "neutral"} look={F < 430 ? [10, -16] : [12, 10]} />
        <Glint x={X0 + STEP / 2} y={GROUND - 160} t={ramp(F, 444, 464)} r={60} />
      </g>
    );
  } },
  // 6 · five minutes, just start: back at the desk, you turn an hourglass and the pencil touches the page
  { from: 470, to: 555, z0: 1.03, z1: 1.09, fx: 1400, fy: 760, render: (f) => {
    const F = f + 470;
    const flipH = eio(ramp(F, 478, 490));
    const writing = F > 524;
    return (
      <g transform={hand(F)}>
        <Room f={F} night={1} pile={16} day={3} lamp={keys(F, [[470, 0.3], [480, 1]])} />
        <g transform="translate(1760 820)"><Hourglass t={ramp(F, 490, 900)} flip={1 - flipH} s={0.8} /></g>
        <rect x={1180} y={866} width={200} height={14} rx={3} fill={PAPER} stroke={INK} strokeWidth={4} />
        <You x={1080} y={GROUND} s={1.25} facing={1} blink={blinkAt(F, 1)} mood={writing ? "happy" : "neutral"} look={[12, 12]}
          armR={writing ? 64 + Math.sin(F * 0.9) * 6 : keys(F, [[470, 10], [500, 60]])} elbowR={writing ? -20 + Math.cos(F * 0.8) * 8 : -30} holdR={Pencil} />
        <Glint x={1290} y={840} t={ramp(F, 526, 546)} r={50} />
      </g>
    );
  } },
  // 7 · and when you start, the mountain turns into steps — and you climb them
  { from: 555, to: 677, z0: 1.0, z1: 1.05, fx: 1280, fy: 720, render: (f) => {
    const F = f + 555;
    const m = eio(ramp(F, 600, 645));
    const climb = ramp(F, 645, 677);
    const i = Math.min(N - 1, Math.floor(climb * N * 0.6));
    const hx = climb > 0 ? X0 + STEP / 2 + i * STEP : 250, hy = climb > 0 ? GROUND - (i + 1) * 105 : GROUND;
    return (
      <g transform={hand(F, 4)}>
        <Night f={F} dawn={ramp(F, 620, 677) * 0.7} />
        <Shape m={m} glowStep={1 - m * 0.4} />
        <You x={hx} y={hy} s={0.9} facing={1} blink={blinkAt(F, 1)} mood={F < 610 ? "neutral" : "happy"} look={[10, -10]} walk={climb > 0 ? F * 0.4 : 0} />
        <Glint x={1400} y={500} t={ramp(F, 640, 660)} r={70} />
      </g>
    );
  } },
  // 8 · close-up at dawn: you hold an hourglass out to the viewer. What will you start today, even for five minutes?
  { from: 677, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1250, fy: 620, render: (f) => {
    const F = f + 677;
    const up = eout(ramp(F, 712, 726));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.5} cx={1500} cy={700}><Night f={F} dawn={0.8} /><Shape m={1} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.25} />
        <You x={1450} y={1640} s={2.6} facing={-1} blink={blinkAt(F, 1)} mood={F < 705 ? "neutral" : "happy"} look={F < 700 ? [10, -4] : [0, 0]}
          armR={lerp(20, 92, up)} elbowR={lerp(0, -30, up)} holdR={up > 0.05 ? <g transform={`translate(0 -40) scale(${0.7 * up})`}><Hourglass t={ramp(F, 726, 893) * 0.3} /></g> : undefined} />
        <Glint x={1010} y={520} t={ramp(F, 728, 748)} r={60} />
      </g>
    );
  } },
];

export const MontanaFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#15131f" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/la-montana/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="dayCone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={DAY} stopOpacity="0.35" /><stop offset="1" stopColor={DAY} stopOpacity="0.04" /></linearGradient>
          <radialGradient id="lampPool"><stop offset="0" stopColor={WARM} stopOpacity="0.3" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
          <radialGradient id="stepGlow"><stop offset="0" stopColor="#ffe08a" stopOpacity="0.8" /><stop offset="1" stopColor="#ffe08a" stopOpacity="0" /></radialGradient>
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
