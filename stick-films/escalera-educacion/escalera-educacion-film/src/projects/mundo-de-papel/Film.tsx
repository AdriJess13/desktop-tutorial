import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, clamp01 } from "./kit";
import { CHUNKS, VOICE_END, WORDS, OLD_VOICE_END } from "./words";
import { unwarp, warp } from "./warp";

// "El mundo de papel" (16:9, Spanish): reading a little every night, acted out. Same cast as "La escalera":
// you (teal + tuft) and your friend (orange + bun). Same class, same book; you open it every night, they never do.
// The study (Anderson, Wilson & Fielding 1988, Reading Research Quarterly 23(3): 155 fifth graders logged their out-of-school time):
// the heaviest readers read millions of words a year (book stacks shoot out of frame); about one in five read less than a minute a day
// (one kid of five with no stack, a wall clock sweeping one minute). Then each page lets out a paper bird, the room unfolds into a
// world of books, and you offer the viewer an open book. No in-scene text at all.
// Narration: ElevenLabs eleven_v4, voice Brian (nPczCjzI2devNBz1zQrb), take A (31.8 s), muxed at +15 frames.
// Key frames: "amigos" f27 · "salón" f71 · "libro" f109 · "abres" f147 · "noche" f169 · "nunca" f218 · "nada" f277 · "Pero" f303 ·
// "estudio" f315 · "ciento cincuenta y cinco niños" f345–382 · "más" f421 · "millones" f469 · "uno" f538 · "cinco" f557 ·
// "minuto" f613 · "página" f663 · "palabra" f689 · "idea" f735 · "Página a página" f770–790 · "mundo" f824 · "grande" f855 ·
// "Entonces" f886 · "libro" f925 · "noche" f946 · voice ends f970.
export const FILM_FRAMES = OLD_VOICE_END + 100; // shot time (the ElevenLabs timing)
export const COMP_FRAMES = VOICE_END + 100; // composition length with the current narration

const SFX: Sfx[] = [
  [100, "sfx_book", 0.4], [110, "sfx_book", 0.4],
  [134, "sfx_whoosh", 0.15], [147, "sfx_page", 0.55], [216, "sfx_whoosh", 0.12],
  [300, "sfx_reveal_hit", 0.45],
  [466, "sfx_whoosh", 0.3], [472, "sfx_heart_chime", 0.25],
  [557, "sfx_whoosh", 0.15], [606, "sfx_clock_tick", 0.35],
  [663, "sfx_page", 0.55], [689, "sfx_flutter", 0.55], [735, "sfx_flutter", 0.55], [740, "sfx_heart_chime", 0.28],
  [770, "sfx_whoosh", 0.3], [800, "sfx_flutter", 0.4], [852, "sfx_reveal_hit", 0.3],
  [921, "sfx_page", 0.45], [930, "sfx_heart_chime", 0.35],
];

const TEAL = "#1fae9c", ORANGE = "#ee8a2a";
const WARM = "#ffcf7a", PAPER = "#f6f1e6", TV = "#7fb2ff";
const GROUND = 1230;
const BOOKS = ["#8a4b4b", "#4b6a8a", "#5d7d5a", "#8a7a4b", "#6b5a8a", "#4b8a82", "#7d5f4a"];
const KID_COATS = ["#6f8fb5", "#8a7a5c", "#5d8c74", "#9a6b8a", "#7c7c88", "#a58a5a", "#6d7fa0", "#8c6a5a"];

// ---------- camera life ----------
const hand = (F: number, a = 7) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3}) rotate(${Math.sin(F * 0.031) * 0.25} ${VW / 2} ${VH / 2})`;
const Scaled: React.FC<{ k: number; cx: number; cy: number; children: React.ReactNode }> = ({ k, cx, cy, children }) => (
  <g transform={`translate(${VW / 2} ${VH / 2}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>
);
const Motes: React.FC<{ f: number; n?: number; x: number; y: number; w: number; h: number; color?: string; seed?: string }> = ({ f, n = 26, x, y, w, h, color = "#fff3d6", seed = "m" }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: n }, (_, k) => {
      const px = x + ((rnd(seed + k) * w + f * (0.6 + rnd(seed + "v" + k) * 0.8)) % w);
      const py = y + ((rnd(seed + "y" + k) * h - f * (0.4 + rnd(seed + "u" + k) * 0.7) + h * 10) % h);
      return <circle key={k} cx={px} cy={py} r={2 + rnd(seed + "r" + k) * 3.5} fill={color} opacity={0.25 + 0.35 * Math.abs(Math.sin(f * 0.05 + k))} />;
    })}
  </g>
);
// where the front hand of a Figure lands for armR=70, elbowR=-60 (used to place books held at reading height)
const READ_ARM = { armR: 70, elbowR: -60 };
const readHand = (x: number, y: number, s: number, facing: 1 | -1) => [x + facing * s * 108.6, y - s * 194] as [number, number];

// ---------- props ----------
const BW = 200, BH = 52;
const Book: React.FC<{ x: number; y: number; c: number; tilt?: number; s?: number }> = ({ x, y, c, tilt = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
    <rect x={-BW / 2} y={-BH} width={BW} height={BH} rx={7} fill={BOOKS[c % BOOKS.length]} stroke={INK} strokeWidth={6} />
    <rect x={-BW / 2 + 30} y={-BH + 11} width={BW - 38} height={BH - 22} fill="#efe8d8" stroke={INK} strokeWidth={3.5} />
    <path d={`M ${-BW / 2 + 12},${-BH + 10} L ${-BW / 2 + 12},${-10}`} stroke={mix(BOOKS[c % BOOKS.length], "#ffffff", 0.35)} strokeWidth={4} />
  </g>
);
// an open book seen from the front: two pages in a shallow V; `glow` lights the pages
const OpenBook: React.FC<{ x?: number; y?: number; s?: number; c?: number; glow?: number; open?: number }> = ({ x = 0, y = 0, s = 1, c = 1, glow = 0, open = 1 }) => {
  const lift = 18 * open, w = 70 * (0.35 + 0.65 * open);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {glow > 0.01 && <circle r={110} fill="url(#pageGlow)" opacity={glow} style={{ mixBlendMode: "screen" }} />}
      <path d={`M ${-w - 6},${-lift + 6} L 0,8 L ${w + 6},${-lift + 6} L ${w + 6},${10} L 0,${26} L ${-w - 6},${10} Z`} fill={BOOKS[c % BOOKS.length]} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {[-1, 1].map((side) => (
        <g key={side}>
          <path d={`M 0,6 Q ${side * w * 0.5},${-lift - 8} ${side * w},${-lift} L ${side * w},${-lift + 52} Q ${side * w * 0.5},${44} 0,${56} Z`} fill={mix(PAPER, "#fff6d8", glow)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {[0, 1, 2].map((j) => <path key={j} d={`M ${side * 12},${16 + j * 11} Q ${side * w * 0.5},${-lift + 4 + j * 11} ${side * (w - 10)},${-lift + 12 + j * 11}`} fill="none" stroke="#c9bfa8" strokeWidth={3} />)}
        </g>
      ))}
    </g>
  );
};
const PaperBird: React.FC<{ x: number; y: number; s?: number; t: number; glow?: number; dir?: 1 | -1 }> = ({ x, y, s = 1, t, glow = 0.6, dir = 1 }) => {
  const flap = Math.sin(t * 0.55) * 30;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
      {glow > 0.01 && <circle r={70} fill="url(#pageGlow)" opacity={glow} style={{ mixBlendMode: "screen" }} />}
      <path d={`M -10,0 L -60,${-20 - flap} L 10,-6 Z`} fill={mix(PAPER, "#d9d0bd", 0.4)} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M -44,6 L 40,-4 L 10,10 Z" fill={PAPER} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M -6,2 L -40,${-30 + flap} L 18,-4 Z`} fill={PAPER} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
};
const Clock: React.FC<{ x: number; y: number; sec: number; s?: number }> = ({ x, y, sec, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={78} fill={PAPER} stroke={INK} strokeWidth={8} />
    {Array.from({ length: 12 }, (_, k) => <line key={k} x1={0} y1={-64} x2={0} y2={k % 3 ? -58 : -52} stroke={INK} strokeWidth={k % 3 ? 3 : 6} transform={`rotate(${k * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-34} stroke={INK} strokeWidth={8} strokeLinecap="round" transform="rotate(300)" />
    <line x1={0} y1={0} x2={0} y2={-50} stroke={INK} strokeWidth={6} strokeLinecap="round" transform="rotate(60)" />
    <line x1={0} y1={10} x2={0} y2={-60} stroke="#c8473c" strokeWidth={3.5} strokeLinecap="round" transform={`rotate(${sec * 360})`} />
    <circle r={7} fill={INK} />
  </g>
);
const Desk: React.FC<{ x: number; w?: number }> = ({ x, w = 520 }) => (
  <g>
    <rect x={x - w / 2} y={960} width={w} height={30} rx={6} fill="#6b5442" stroke={INK} strokeWidth={7} />
    <rect x={x - w / 2 + 20} y={990} width={w - 40} height={240} fill="#57443a" stroke={INK} strokeWidth={7} />
    <path d={`M ${x - w / 2 + 40},${1040} L ${x + w / 2 - 40},${1040}`} stroke="#6b5442" strokeWidth={5} />
  </g>
);

// ---------- cast ----------
const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;
const Friend: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={ORANGE} hair="bun" hairColor="#3b2a22" />;

// ---------- sets ----------
// a classroom by day: one window on the left throws the light; the blackboard carries only chalk doodles (no words)
const Classroom: React.FC<{ f: number; blur?: number }> = ({ f, blur = 0 }) => (
  <g filter={blur ? "url(#dof)" : undefined}>
    <rect width={VW} height={VH} fill="#252c42" />
    {Array.from({ length: 27 }, (_, k) => <line key={k} x1={k * 96 + 12} y1={0} x2={k * 96 + 12} y2={GROUND} stroke="#2a3149" strokeWidth={6} />)}
    <rect x={820} y={240} width={1240} height={520} rx={10} fill="#1f3a33" stroke={INK} strokeWidth={10} />
    <g stroke="#cfd8cf" strokeWidth={6} fill="none" opacity={0.55} strokeLinecap="round">
      <circle cx={1060} cy={430} r={70} /><path d="M 1180,430 L 1360,430 M 1320,395 L 1360,430 L 1320,465" />
      <path d="M 1520,620 L 1520,520 M 1470,560 L 1520,520 L 1570,560 M 1450,620 L 1590,620" /><path d="M 1700,360 q 60,-60 120,0 t 120,0" />
    </g>
    <rect x={820} y={760} width={1240} height={22} fill="#3b3243" stroke={INK} strokeWidth={6} />
    <rect x={120} y={260} width={460} height={560} rx={8} fill="#a9c4e8" stroke={INK} strokeWidth={10} />
    <path d="M 350,260 L 350,820 M 120,540 L 580,540" stroke={INK} strokeWidth={8} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1a1f30" />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <g style={{ mixBlendMode: "screen" }}>
      <path d={`M 120,260 L 580,260 L 1700,${GROUND + 40} L 700,${GROUND + 40} Z`} fill="url(#dayCone)" />
    </g>
    <Motes f={f} x={300} y={300} w={1500} h={900} seed="class" color="#eaf2ff" />
  </g>
);
// an apartment building at night: two windows side by side, yours lit by a desk lamp, theirs by a TV
const Building: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => (
  <g>
    <rect width={VW} height={VH} fill="#0e1328" />
    {Array.from({ length: 40 }, (_, k) => <circle key={k} cx={rnd("st" + k) * VW} cy={rnd("sy" + k) * 260} r={2.2} fill="#dfe6ff" opacity={0.3 + 0.5 * rnd("so" + k)} />)}
    <rect x={160} y={200} width={2240} height={1300} fill="#2a2a3c" stroke={INK} strokeWidth={10} />
    {Array.from({ length: 18 }, (_, k) => <line key={k} x1={160} y1={240 + k * 70} x2={2400} y2={240 + k * 70} stroke="#303045" strokeWidth={5} />)}
    {children}
    <Motes f={f} x={0} y={0} w={VW} h={1200} n={18} seed="night" color="#c9d4ff" />
  </g>
);
const WIN = [{ x: 330, y: 330, w: 860, h: 640 }, { x: 1370, y: 330, w: 860, h: 640 }];
const Window: React.FC<{ i: number; light: string; glow: number; children: React.ReactNode }> = ({ i, light, glow, children }) => {
  const w = WIN[i];
  return (
    <g>
      <clipPath id={`win${i}`}><rect x={w.x} y={w.y} width={w.w} height={w.h} /></clipPath>
      <g clipPath={`url(#win${i})`}>
        <rect x={w.x} y={w.y} width={w.w} height={w.h} fill={mix("#141626", light, 0.35 * glow)} />
        {children}
        <rect x={w.x} y={w.y} width={w.w} height={w.h} fill={light} opacity={0.12 * glow} style={{ mixBlendMode: "screen" }} />
      </g>
      <rect x={w.x} y={w.y} width={w.w} height={w.h} fill="none" stroke={INK} strokeWidth={14} />
      <rect x={w.x - 30} y={w.y + w.h} width={w.w + 60} height={30} fill="#3a3a52" stroke={INK} strokeWidth={8} />
      <g style={{ mixBlendMode: "screen" }} opacity={0.35 * glow}><path d={`M ${w.x},${w.y + w.h + 30} L ${w.x + w.w},${w.y + w.h + 30} L ${w.x + w.w + 120},${w.y + w.h + 400} L ${w.x - 120},${w.y + w.h + 400} Z`} fill={`url(#spill${i})`} /></g>
    </g>
  );
};
// your room at night, close: one desk lamp
const Bedroom: React.FC<{ f: number; lamp?: number }> = ({ f, lamp = 1 }) => (
  <g>
    <rect width={VW} height={VH} fill="#2c2433" />
    {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke="#31283a" strokeWidth={10} />)}
    <rect x={1900} y={260} width={520} height={360} fill="#141830" stroke={INK} strokeWidth={12} />
    <circle cx={2280} cy={350} r={36} fill="#e8e6d6" opacity={0.8} />
    <path d="M 2160,260 L 2160,620 M 1900,440 L 2420,440" stroke={INK} strokeWidth={9} />
    <g>
      <path d="M 260,1440 L 260,820 L 420,700" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M 330,640 L 520,640 L 470,760 L 380,760 Z" fill="#3d5a52" stroke={INK} strokeWidth={8} strokeLinejoin="round" transform="rotate(-18 420 700)" />
    </g>
    <g style={{ mixBlendMode: "screen" }} opacity={lamp}>
      <path d="M 410,740 L 520,720 L 1700,1440 L 300,1440 Z" fill="url(#lampCone)" />
      <circle cx={1150} cy={1060} r={620} fill="url(#lampPool)" />
    </g>
    <Motes f={f} x={300} y={500} w={1400} h={900} seed="room" />
  </g>
);
// the world that grows out of the books: hills of open books under a night sky turning to dawn
const BookLand: React.FC<{ f: number; dawn: number; blur?: number }> = ({ f, dawn, blur = 0 }) => (
  <g filter={blur ? "url(#dof)" : undefined}>
    <defs>
      <linearGradient id="landSky" gradientUnits="userSpaceOnUse" x1="0" y1="-600" x2="0" y2={GROUND}>
        <stop offset="0" stopColor={mix("#0d1430", "#2b3a7a", dawn)} />
        <stop offset="0.7" stopColor={mix("#1d2552", "#7f6aa0", dawn)} />
        <stop offset="1" stopColor={mix("#2a2f62", "#f0b27a", dawn)} />
      </linearGradient>
    </defs>
    <rect x={-3000} y={-2000} width={VW + 6000} height={VH + 2000} fill="url(#landSky)" />
    {Array.from({ length: 70 }, (_, k) => <circle key={k} cx={-1500 + rnd("ls" + k) * (VW + 3000)} cy={-800 + rnd("ly" + k) * 1300} r={2.4} fill="#e8eeff" opacity={(1 - dawn * 0.7) * (0.3 + 0.6 * rnd("lo" + k))} />)}
    <circle cx={1900} cy={360} r={120} fill="#fff1cf" opacity={0.95} />
    <circle cx={1900} cy={360} r={240} fill="url(#pageGlow)" opacity={0.6} style={{ mixBlendMode: "screen" }} />
    {[0, 1, 2].map((layer) => (
      <g key={layer}>
        {Array.from({ length: 16 }, (_, k) => {
          const x = -1800 + k * 480 + layer * 160 + rnd("hx" + layer + k) * 120, h = 260 - layer * 70 + rnd("hh" + layer + k) * 160, w = 360 - layer * 60;
          const y = GROUND - 40 + layer * 50;
          return <path key={k} d={`M ${x - w},${y} Q ${x - w / 2},${y - h - 40} ${x},${y - h} Q ${x + w / 2},${y - h - 40} ${x + w},${y} Z`} fill={mix(["#1c2246", "#252c58", "#30386c"][layer], "#5b4a6c", dawn * 0.6)} stroke={INK} strokeWidth={6} />;
        })}
      </g>
    ))}
    <rect x={-3000} y={GROUND + 60} width={VW + 6000} height={1600} fill={mix("#202650", "#4a3a5a", dawn)} />
    <Motes f={f} x={-1200} y={-400} w={VW + 2400} h={1600} n={40} seed="land" color="#fff1cf" />
  </g>
);
const GiantBook: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -520,-10 L 0,40 L 520,-10 L 520,40 L 0,90 L -520,40 Z" fill="#6b3f3f" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    {[-1, 1].map((side) => <path key={side} d={`M 0,30 Q ${side * 260},-60 ${side * 500},-40 L ${side * 500},10 Q ${side * 260},-10 0,60 Z`} fill={PAPER} stroke={INK} strokeWidth={8} strokeLinejoin="round" />)}
  </g>
);
// a flock of paper birds circling a point
const Flock: React.FC<{ F: number; n: number; cx: number; cy: number; r: number; k: number; s?: number; seed?: string }> = ({ F, n, cx, cy, r, k, s = 1, seed = "fl" }) => (
  <g opacity={k}>
    {Array.from({ length: n }, (_, i) => {
      const a = F * (0.012 + rnd(seed + "w" + i) * 0.01) + rnd(seed + i) * Math.PI * 2;
      const rr = r * (0.5 + rnd(seed + "r" + i) * 0.6);
      return <PaperBird key={i} x={cx + Math.cos(a) * rr * 1.6} y={cy + Math.sin(a) * rr * 0.6} s={s * (0.5 + rnd(seed + "s" + i) * 0.6)} t={F + i * 7} glow={0.4} dir={Math.sin(a) > 0 ? -1 : 1} />;
    })}
  </g>
);

// the crowd of the study: 155 kids, 5 rows x 31
const CROWD = Array.from({ length: 155 }, (_, i) => ({ row: Math.floor(i / 31), col: i % 31, i }));

const SHOTS: ShotDef[] = [
  // 1 · classroom by day: two friends, same class… and the same book lands on both desks
  { from: 0, to: 132, z0: 1.02, z1: 1.08, fx: 1280, fy: 860, render: (f) => {
    const kL = pop(f, 96, 10), kR = pop(f, 104, 10);
    return (
      <g transform={hand(f)}>
        <Classroom f={f} />
        <You x={820} y={GROUND} s={1.2} facing={1} mood={f < 100 ? "neutral" : "happy"} blink={blinkAt(f, 1)} look={f > 100 ? [6, 12] : [8, -4]} />
        <Friend x={1780} y={GROUND} s={1.2} facing={-1} mood="neutral" blink={blinkAt(f, 3)} look={f > 106 ? [6, 12] : [10, -4]} />
        <Desk x={820} /><Desk x={1780} />
        {kL > 0.01 && <Book x={820} y={lerp(860, 960, kL)} c={1} s={0.9} />}
        {kR > 0.01 && <Book x={1780} y={lerp(860, 960, kR)} c={1} s={0.9} />}
      </g>
    );
  } },
  // 2 · night, two windows: you open the book every night; your friend never does (it gathers dust on the shelf, the TV glows)
  { from: 132, to: 244, z0: 1.02, z1: 1.07, fx: 1280, fy: 650, render: (f) => {
    const F = f + 132;
    const open = eout(ramp(F, 144, 154));
    const [hx, hy] = readHand(700, 1180, 1.05, 1);
    const tvFlick = 0.75 + 0.25 * Math.sin(F * 0.9) * Math.sin(F * 0.37);
    const dust = ramp(F, 216, 240);
    return (
      <g transform={hand(F, 5)}>
        <Building f={F}>
          <Window i={0} light={WARM} glow={1}>
            <rect x={860} y={420} width={160} height={14} fill="#4a3b32" stroke={INK} strokeWidth={5} />
            <path d="M 420,980 L 420,620 L 500,560" fill="none" stroke={INK} strokeWidth={9} />
            <path d="M 470,520 L 560,520 L 535,580 L 495,580 Z" fill="#3d5a52" stroke={INK} strokeWidth={6} />
            <g style={{ mixBlendMode: "screen" }}><path d="M 490,580 L 545,580 L 900,980 L 360,980 Z" fill="url(#lampCone)" /></g>
            <You x={700} y={1180} s={1.05} facing={1} mood={F < 150 ? "neutral" : "happy"} blink={blinkAt(F, 1)} look={[8, 14]} {...READ_ARM} />
            <OpenBook x={hx + 10} y={hy - 10} s={1.05} open={open} glow={open * 0.7} />
            <circle cx={hx} cy={hy} r={15 * 1.05} fill="#fbfbf8" stroke={INK} strokeWidth={5.5} />
          </Window>
          <Window i={1} light={TV} glow={tvFlick}>
            <rect x={1440} y={420} width={260} height={14} fill="#3a3a4c" stroke={INK} strokeWidth={5} />
            <g transform="translate(1570 418) rotate(90)"><Book x={0} y={0} c={1} s={0.5} /></g>
            {dust > 0 && dust < 1 && Array.from({ length: 9 }, (_, k) => <circle key={k} cx={1570 + (rnd("d" + k) - 0.5) * 120 * dust} cy={380 - dust * 60 * rnd("dy" + k)} r={8 + 8 * dust} fill="#9a9aa8" opacity={0.6 * (1 - dust)} />)}
            <rect x={2010} y={640} width={190} height={130} rx={8} fill={TV} stroke={INK} strokeWidth={8} opacity={0.9} />
            <Friend x={1780} y={1180} s={1.05} facing={1} mood="neutral" blink={blinkAt(F, 3)} look={[12, -2]} />
          </Window>
        </Building>
      </g>
    );
  } },
  // 3 · next morning, same class: nothing seems to change. Your friend shrugs. 2-frame dip before the study
  { from: 244, to: 300, z0: 1.03, z1: 1.09, fx: 1280, fy: 820, render: (f) => {
    const F = f + 244;
    const shrug = Math.sin(ramp(F, 268, 290) * Math.PI);
    return (
      <g transform={hand(F)}>
        <Classroom f={F} />
        <You x={820} y={GROUND} s={1.2} facing={1} mood="neutral" blink={blinkAt(F, 1)} look={[10, -2]} />
        <Friend x={1780} y={GROUND} s={1.2} facing={-1} mood={shrug > 0.2 ? "sly" : "neutral"} blink={blinkAt(F, 3)} look={[8, -2]}
          armL={lerp(-10, -60, shrug)} elbowL={lerp(0, 110, shrug)} armR={lerp(10, 60, shrug)} elbowR={lerp(0, -110, shrug)} bob={-shrug * 10} />
        <Desk x={820} /><Desk x={1780} />
        <Book x={820} y={960} c={1} s={0.9} /><Book x={1780} y={960} c={1} s={0.9} />
        {F >= 298 && <rect width={VW} height={VH} fill="#000" />}
      </g>
    );
  } },
  // 4 · the study: a researcher with a clipboard, then 155 kids pop in, row by row
  { from: 300, to: 404, z0: 1.0, z1: 1.06, fx: 1280, fy: 900, render: (f) => {
    const F = f + 300;
    return (
      <g transform={hand(F, 5)}>
        <rect width={VW} height={VH} fill="#151a2e" />
        <rect y={GROUND} width={VW} height={VH - GROUND} fill="#10142a" />
        <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
        <g style={{ mixBlendMode: "screen" }}>
          <path d={`M 1180,0 L 1380,0 L 2500,${GROUND + 60} L 60,${GROUND + 60} Z`} fill="url(#spotCone)" />
          <ellipse cx={1280} cy={GROUND + 20} rx={1150} ry={90} fill="url(#spotPool)" />
        </g>
        {CROWD.map(({ row, col, i }) => {
          const k = pop(F, 338 + row * 9 + col * 0.35, 8);
          if (k <= 0.01) return null;
          const s = 0.24 + row * 0.03, y = 780 + row * 105;
          return <Figure key={i} x={520 + col * 62 + (row % 2) * 31} y={y} s={s * k} facing={rnd("fc" + i) > 0.5 ? 1 : -1} coat={KID_COATS[i % KID_COATS.length]} hair={rnd("h" + i) > 0.5 ? "tuft" : "bun"} hairColor="#4a3a30" mood="neutral" blink={blinkAt(F, i)} />;
        })}
        <Figure x={260} y={GROUND} s={1.1} facing={1} coat="#cfd3d6" labCoat glasses hair="none" mood={F < 345 ? "neutral" : "happy"} blink={blinkAt(F, 7)}
          armR={keys(F, [[300, 10], [312, 60]])} elbowR={keys(F, [[300, 0], [312, -60]])}
          holdR={pop(F, 312, 10) > 0.01 ? <g transform={`scale(${pop(F, 312, 10)})`}><rect x={-30} y={-70} width={70} height={90} rx={6} fill={PAPER} stroke={INK} strokeWidth={5} /><rect x={-10} y={-78} width={30} height={14} rx={4} fill="#6b6b78" stroke={INK} strokeWidth={4} /></g> : undefined} />
      </g>
    );
  } },
  // 5 · the heaviest readers: next to three kids (you in the middle), book stacks shoot up out of the frame on "millones"
  { from: 404, to: 528, z0: 1.02, z1: 1.12, fx: 1280, fy: 500, render: (f) => {
    const F = f + 404;
    const grow = eio(ramp(F, 462, 500));
    const kids = [{ x: 620, coat: "#6f8fb5" }, { x: 1280, coat: TEAL }, { x: 1940, coat: "#9a6b8a" }];
    return (
      <g transform={hand(F, 5)}>
        <rect width={VW} height={VH} fill="#151a2e" />
        <rect y={GROUND} width={VW} height={VH - GROUND} fill="#10142a" />
        <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
        <g style={{ mixBlendMode: "screen" }} opacity={keys(F, [[404, 0.5], [420, 1]])}>
          <path d={`M 1180,0 L 1380,0 L 2400,${GROUND + 60} L 160,${GROUND + 60} Z`} fill="url(#warmCone)" />
        </g>
        {kids.map((k, j) => {
          const n = Math.round(lerp(4, 30, grow) + (j === 1 ? 2 : 0));
          const sx = k.x + 250;
          return (
            <g key={j}>
              {Array.from({ length: n }, (_, b) => <Book key={b} x={sx + (rnd("st" + j + b) - 0.5) * 22} y={GROUND - b * BH * 0.8} c={j * 5 + b} s={0.8} />)}
              <Figure x={k.x} y={GROUND} s={1.0} facing={1} coat={k.coat} hair={j === 1 ? "tuft" : j === 0 ? "bun" : "tuft"} hairColor="#4a3a30"
                mood={F < 466 ? "neutral" : "surprised"} blink={blinkAt(F, j + 1)} look={F > 470 ? [8, -14] : [8, 0]} headTilt={F > 470 ? -8 : 0} />
            </g>
          );
        })}
        <Glint x={1530} y={300} t={ramp(F, 476, 496)} r={60} />
        <Motes f={F} x={0} y={0} w={VW} h={1200} n={30} seed="pages" />
      </g>
    );
  } },
  // 6 · one in five: five kids with their stacks; the spotlight finds the fifth, who has none. A wall clock sweeps one minute
  { from: 528, to: 650, z0: 1.02, z1: 1.1, fx: 2040, fy: 760, render: (f) => {
    const F = f + 528;
    const xs = [440, 840, 1240, 1640, 2080];
    const stacks = [9, 7, 5, 3, 0];
    const spotX = keys(F, [[528, 1260], [554, 1260], [566, 2080]]);
    const sec = eio(ramp(F, 606, 628));
    return (
      <g transform={hand(F, 5)}>
        <rect width={VW} height={VH} fill="#141a2d" />
        <rect y={GROUND} width={VW} height={VH - GROUND} fill="#0f1326" />
        <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
        <Clock x={2080} y={360} sec={sec} s={pop(F, 580, 10)} />
        <g style={{ mixBlendMode: "screen" }}>
          <path d={`M ${spotX - 60},0 L ${spotX + 60},0 L ${spotX + 420},${GROUND + 40} L ${spotX - 420},${GROUND + 40} Z`} fill="url(#spotCone)" opacity={F < 560 ? 0.5 : 1} />
          <ellipse cx={spotX} cy={GROUND + 10} rx={440} ry={60} fill="url(#spotPool)" />
        </g>
        {xs.map((x, j) => {
          const k = pop(F, 534 + j * 4, 10);
          if (k <= 0.01) return null;
          return (
            <g key={j} opacity={F > 562 && j < 4 ? 0.55 : 1}>
              {Array.from({ length: stacks[j] }, (_, b) => <Book key={b} x={x + 170} y={GROUND - b * BH * 0.8} c={j * 3 + b} s={0.8} />)}
              <Figure x={x} y={GROUND} s={1.0 * k} facing={1} coat={KID_COATS[j + 1]} hair={j % 2 ? "bun" : "tuft"} hairColor="#4a3a30"
                mood={j === 4 && F > 566 ? "sad" : "neutral"} blink={blinkAt(F, j + 2)} look={j === 4 && F > 590 ? [0, -16] : [6, 0]} />
            </g>
          );
        })}
      </g>
    );
  } },
  // 7 · close-up, your room: you turn a page; a paper bird (a new word) flies out… then a brighter one (a new idea)
  { from: 650, to: 766, z0: 1.03, z1: 1.1, fx: 1250, fy: 760, render: (f) => {
    const F = f + 650;
    const X = 1560, Y = 1640, s = 2.7;
    const [hx, hy] = readHand(X, Y, s, -1);
    const turn = ramp(F, 660, 672);
    const b1 = ramp(F, 686, 760), b2 = ramp(F, 732, 780);
    return (
      <g transform={hand(F, 5)}>
        <Bedroom f={F} />
        <You x={X} y={Y} s={s} facing={-1} mood={F < 690 ? "neutral" : F < 735 ? "happy" : "surprised"} blink={blinkAt(F, 1)} look={F < 686 ? [6, 16] : F < 732 ? [10, -10] : [14, -16]} {...READ_ARM} />
        <OpenBook x={hx - 20} y={hy - 30} s={s} glow={0.4 + 0.4 * ramp(F, 686, 700)} />
        {turn > 0 && turn < 1 && <path d={`M ${hx - 20},${hy - 20} Q ${hx - 20 - 140 * Math.cos(turn * Math.PI)},${hy - 160} ${hx - 20 - 190 * Math.cos(turn * Math.PI)},${hy - 60}`} fill={PAPER} stroke={INK} strokeWidth={8} />}
        <circle cx={hx} cy={hy} r={15 * s} fill="#fbfbf8" stroke={INK} strokeWidth={5.5 * s * 0.6} />
        {b1 > 0 && <PaperBird x={lerp(hx - 20, 600, eout(b1))} y={lerp(hy - 80, 360, eout(b1)) - Math.sin(b1 * Math.PI) * 120} s={lerp(0.6, 1.6, eout(ramp(F, 686, 700)))} t={F} glow={0.5} dir={-1} />}
        {b2 > 0 && <PaperBird x={lerp(hx - 20, 1000, eout(b2))} y={lerp(hy - 80, 240, eout(b2)) - Math.sin(b2 * Math.PI) * 160} s={lerp(0.8, 2.4, eout(ramp(F, 732, 748)))} t={F + 20} glow={0.9} dir={-1} />}
        <Glint x={hx - 20} y={hy - 120} t={ramp(F, 732, 750)} r={70} />
      </g>
    );
  } },
  // 8 · page by page your world gets bigger: the room's walls fall away into a land of books under a widening sky
  { from: 766, to: 882, z0: 1.0, z1: 1.03, fx: 1280, fy: 760, render: (f) => {
    const F = f + 766;
    const g = eio(ramp(F, 770, 860));
    const k = lerp(2.4, 1.0, g);
    const walls = eio(ramp(F, 770, 800));
    const X = 1280, Y = 1150;
    const [hx, hy] = readHand(X, Y, 1, 1);
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={k} cx={1280} cy={lerp(960, 820, g)}>
          <BookLand f={F} dawn={eio(ramp(F, 800, 870)) * 0.6} />
          <GiantBook x={1280} y={1190} s={0.8} />
          <Flock F={F} n={Math.round(lerp(3, 18, eio(ramp(F, 790, 860))))} cx={1280} cy={620} r={520} k={1} s={0.9} />
          <You x={X} y={Y} s={1} facing={1} mood="happy" blink={blinkAt(F, 1)} look={F < 836 ? [8, 12] : [8, -14]} {...READ_ARM} />
          <OpenBook x={hx + 8} y={hy - 10} s={1} glow={0.8} />
          <circle cx={hx} cy={hy} r={15} fill="#fbfbf8" stroke={INK} strokeWidth={5.5} />
        </Scaled>
        {walls < 1 && (
          <g opacity={1 - walls}>
            <g transform={`translate(0 0) rotate(${-walls * 70} 0 ${VH})`}><rect x={-20} y={-20} width={VW / 2 + 20} height={VH + 40} fill="#2c2433" /></g>
            <g transform={`rotate(${walls * 70} ${VW} ${VH})`}><rect x={VW / 2} y={-20} width={VW / 2 + 20} height={VH + 40} fill="#2c2433" /></g>
          </g>
        )}
      </g>
    );
  } },
  // 9 · close-up in the land of books: you look at the viewer and hold out an open book. Which one will you open tonight?
  { from: 882, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1300, fy: 640, render: (f) => {
    const F = f + 882;
    const offer = eio(ramp(F, 915, 930));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.7} cx={1500} cy={700}><BookLand f={F} dawn={0.6} blur={9} /></Scaled>
        <Flock F={F} n={10} cx={1300} cy={420} r={600} k={1} s={1.2} seed="end" />
        <You x={1500} y={1620} s={2.6} facing={-1} mood={F < 905 ? "neutral" : "happy"} blink={blinkAt(F, 1)}
          look={F < 900 ? [8, -8] : [0, 0]} armR={lerp(10, 80, offer)} elbowR={lerp(0, -24, offer)}
          holdR={offer > 0.05 ? <g transform={`translate(0 -10) scale(${0.4 + 0.6 * offer})`}><OpenBook glow={0.8 * offer} /></g> : undefined} />
        <Glint x={1040} y={760} t={ramp(F, 930, 950)} r={60} />
      </g>
    );
  } },
];

export const MundoFilm: React.FC = () => {
  const f = useCurrentFrame();
  const g = warp(f);
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, COMP_FRAMES - 18, COMP_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#0e1328" }}>
      <Soundtrack total={COMP_FRAMES} voice={staticFile("projects/mundo-de-papel/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={COMP_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX.map(([a, n, v]) => [unwarp(a), n, v] as Sfx)} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <filter id="dof"><feGaussianBlur stdDeviation="8" /></filter>
          <linearGradient id="dayCone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#dbe8ff" stopOpacity="0.35" /><stop offset="1" stopColor="#dbe8ff" stopOpacity="0.04" /></linearGradient>
          <linearGradient id="lampCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={WARM} stopOpacity="0.45" /><stop offset="1" stopColor={WARM} stopOpacity="0.06" /></linearGradient>
          <radialGradient id="lampPool"><stop offset="0" stopColor={WARM} stopOpacity="0.3" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
          <linearGradient id="spill0" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={WARM} stopOpacity="0.5" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></linearGradient>
          <linearGradient id="spill1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={TV} stopOpacity="0.5" /><stop offset="1" stopColor={TV} stopOpacity="0" /></linearGradient>
          <linearGradient id="spotCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9f1ff" stopOpacity="0.42" /><stop offset="1" stopColor="#e9f1ff" stopOpacity="0.06" /></linearGradient>
          <linearGradient id="warmCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={WARM} stopOpacity="0.45" /><stop offset="1" stopColor={WARM} stopOpacity="0.07" /></linearGradient>
          <radialGradient id="spotPool"><stop offset="0" stopColor="#fff4dc" stopOpacity="0.4" /><stop offset="1" stopColor="#fff4dc" stopOpacity="0" /></radialGradient>
          <radialGradient id="pageGlow"><stop offset="0" stopColor="#fff2c4" stopOpacity="0.8" /><stop offset="0.5" stopColor={WARM} stopOpacity="0.3" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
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
