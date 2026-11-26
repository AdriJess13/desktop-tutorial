import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { blinkAt, CAPTION_FONT, Captions, clamp01, eio, eout, Figure, FigureProps, Glint, INK, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW } from "./kit";
import { Bulb, Defs, GOLD, GREEN, GROUND, hand, Motes, PAPER, Pencil, Pile, RED, Room, Scaled } from "./common";
import { CHUNKS, VOICE_END, W, WORDS } from "./words";

// "Rowling" (16:9, Spanish): a "no" isn't the end, it's the next try. Cast: the writer (plum, fair bun) and her baby daughter in a pram.
// Widely reported (BRIEF.md): a single mother, out of work, J.K. Rowling wrote in cafés while her daughter slept; the first Harry Potter book was
// turned down by twelve publishers; the next one said yes. Today it has been read by many millions around the world. No book-cover art, logos or
// characters from the books are drawn: the book is a plain cover with a star. Ends with her holding an envelope out.
export const COMP_FRAMES = VOICE_END + 100;
const T = (i: number) => W(i) - 4;
const PLUM = "#8a4b6b";
const Jo: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={PLUM} hair="bun" hairColor="#c9a26a" />;
const Notebook = <g transform="translate(10 -10) rotate(-8)"><rect x={-40} y={-54} width={80} height={100} rx={6} fill="#3d6a8a" stroke={INK} strokeWidth={5} /><rect x={-30} y={-44} width={60} height={14} rx={3} fill={PAPER} /></g>;
const Envelope: React.FC<{ x: number; y: number; s?: number; r?: number; stamp?: "no" | "yes"; stampK?: number }> = ({ x, y, s = 1, r = 0, stamp, stampK = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-110} y={-70} width={220} height={140} rx={8} fill="#f4ecd8" stroke={INK} strokeWidth={6} />
    <path d="M -110,-70 L 0,10 L 110,-70" fill="none" stroke={INK} strokeWidth={5} />
    {stamp === "no" && <g transform={`scale(${stampK})`} opacity={stampK}><circle r={52} fill="none" stroke={RED} strokeWidth={9} /><path d="M -26,-26 L 26,26 M 26,-26 L -26,26" stroke={RED} strokeWidth={11} strokeLinecap="round" /></g>}
    {stamp === "yes" && <g transform={`scale(${stampK})`} opacity={stampK}><circle r={52} fill="none" stroke={GREEN} strokeWidth={9} /><path d="M -26,0 L -6,22 L 28,-22" stroke={GREEN} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" fill="none" /></g>}
  </g>
);
const Pram: React.FC<{ x: number; y: number; f: number; awake?: boolean }> = ({ x, y, f, awake }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle cx={-80} cy={-30} r={30} fill="#3a3f52" stroke={INK} strokeWidth={6} /><circle cx={80} cy={-30} r={30} fill="#3a3f52" stroke={INK} strokeWidth={6} />
    <path d="M -130,-70 L 130,-70 Q 130,-200 0,-200 L 0,-70" fill="#4b6a8a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -130,-70 L -130,-150 Q -70,-160 0,-150 L 0,-70 Z" fill="#6f8fb5" stroke={INK} strokeWidth={7} />
    <circle cx={-70} cy={-165 + Math.sin(f * 0.08) * 2} r={30} fill="#fbfbf8" stroke={INK} strokeWidth={6} />
    {awake ? <g>{[-1, 1].map((d) => <circle key={d} cx={-70 + d * 10} cy={-165} r={4} fill={INK} />)}</g> : <path d="M -84,-165 q 5,5 10,0 M -66,-165 q 5,5 10,0" stroke={INK} strokeWidth={4} fill="none" />}
    <path d="M 130,-70 L 200,-200" stroke={INK} strokeWidth={9} strokeLinecap="round" />
  </g>
);
const Cafe: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect width={VW} height={VH} fill="#5a3f33" />
    {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke="#634539" strokeWidth={10} />)}
    <rect x={1500} y={200} width={800} height={520} fill="#5c6f8a" stroke={INK} strokeWidth={12} />
    <clipPath id="rain"><rect x={1500} y={200} width={800} height={520} /></clipPath>
    <g clipPath="url(#rain)">{Array.from({ length: 40 }, (_, k) => { const x = 1500 + rnd("rx" + k) * 800, y = 200 + ((rnd("ry" + k) * 520 + f * 18) % 560) - 20; return <line key={k} x1={x} y1={y} x2={x - 8} y2={y + 34} stroke="#c9d6ea" strokeWidth={3} opacity={0.6} />; })}</g>
    <path d="M 1900,200 L 1900,720 M 1500,460 L 2300,460" stroke={INK} strokeWidth={9} />
    {[300, 700].map((x) => <g key={x}><rect x={x} y={180} width={20} height={120} fill={INK} /><path d={`M ${x - 50},300 L ${x + 70},300 L ${x + 40},350 L ${x - 20},350 Z`} fill="#ffcf7a" stroke={INK} strokeWidth={6} /></g>)}
    <g style={{ mixBlendMode: "screen" }}><circle cx={500} cy={400} r={600} fill="url(#lampPool)" /></g>
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#3a2a24" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <Motes f={f} x={0} y={200} w={VW} h={900} seed="cafe" n={14} />
  </g>
);
const Table: React.FC<{ x: number; w?: number }> = ({ x, w = 700 }) => (
  <g><rect x={x - w / 2} y={880} width={w} height={28} rx={6} fill="#8a6a4a" stroke={INK} strokeWidth={7} /><path d={`M ${x - w / 2 + 40},908 L ${x - w / 2 + 40},1230 M ${x + w / 2 - 40},908 L ${x + w / 2 - 40},1230`} stroke={INK} strokeWidth={12} /></g>
);
const Book: React.FC<{ x: number; y: number; s?: number; r?: number }> = ({ x, y, s = 1, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-110} y={-150} width={220} height={300} rx={10} fill="#4a2f6b" stroke={INK} strokeWidth={8} />
    <rect x={-110} y={-150} width={26} height={300} fill="#3a2456" stroke={INK} strokeWidth={6} />
    <path d="M 14,-60 L 30,-20 L 72,-18 L 38,8 L 50,48 L 14,24 L -22,48 L -10,8 L -44,-18 L -2,-20 Z" fill={GOLD} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);
const PaperPlane: React.FC<{ x: number; y: number; s?: number; r?: number; gold?: boolean }> = ({ x, y, s = 1, r = 0, gold }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    {gold && <circle r={110} fill="url(#goldGlow)" style={{ mixBlendMode: "screen" }} />}
    <path d="M -70,0 L 80,-30 L -40,30 Z" fill={gold ? GOLD : "#f4ecd8"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -40,30 L -20,6 L 80,-30" fill="none" stroke={INK} strokeWidth={4} />
  </g>
);

const SFX: Sfx[] = [
  [W(7), "sfx_heart_chime", 0.25], [W(10), "sfx_page", 0.3], [W(11), "sfx_pencil", 0.35], [W(17), "sfx_breath", 0.15],
  [W(18), "sfx_paper", 0.35], [W(22), "sfx_whoosh", 0.2],
  [W(23), "sfx_paper", 0.35], [W(24), "sfx_paper", 0.35], [W(25), "sfx_paper", 0.35], [W(27), "sfx_scroll", 0.3],
  [W(36), "sfx_paper", 0.35], [W(39), "sfx_paper", 0.3], [W(41), "sfx_heart_chime", 0.45],
  [W(43), "sfx_reveal_hit", 0.35], [W(51), "sfx_flutter", 0.35], [W(59), "sfx_crumple", 0.3], [W(64), "sfx_whoosh", 0.2], [W(67), "sfx_heart_chime", 0.3],
  [W(69), "sfx_whoosh", 0.12], [W(74), "sfx_heart_chime", 0.3],
];

const SHOTS: ShotDef[] = [
  // 1 · a single mother, out of work — and an idea in a notebook: a bulb lights over her head
  { from: 0, to: T(11), z0: 1.02, z1: 1.08, fx: 1150, fy: 760, render: (f) => (
    <g transform={hand(f)}>
      <Room f={f} night={0.75} lamp={0.7} />
      <Pram x={500} y={GROUND} f={f} />
      <Jo x={1100} y={GROUND} s={1.2} facing={1} blink={blinkAt(f, 1)} mood={f < W(7) ? "worried" : "happy"} look={f < W(7) ? [10, 10] : [4, -14]} armR={f > W(10) - 6 ? 70 : 10} elbowR={-40} holdR={f > W(10) - 6 ? Notebook : undefined} />
      <Bulb x={1100} y={500} on={ramp(f, W(7), W(7) + 10)} s={pop(f, W(6), 10) * 0.9} />
    </g>
  ) },
  // 2 · she writes in cafés while her daughter sleeps: rain on the window, a cup, the pram beside her
  { from: T(11), to: T(18), z0: 1.03, z1: 1.09, fx: 1100, fy: 800, render: (f) => {
    const F = f + T(11);
    return (
      <g transform={hand(F)}>
        <Cafe f={F} />
        <Table x={1250} />
        <g transform="translate(1450 880)"><path d="M -30,-60 L 30,-60 L 24,0 L -24,0 Z" fill={PAPER} stroke={INK} strokeWidth={5} /><path d="M 28,-48 q 20,4 16,20 q -4,10 -18,8" fill="none" stroke={INK} strokeWidth={5} /></g>
        <rect x={1100} y={866} width={180} height={14} rx={3} fill={PAPER} stroke={INK} strokeWidth={4} />
        <Jo x={950} y={GROUND} s={1.2} facing={1} blink={blinkAt(F, 1)} mood="neutral" look={[10, 14]} armR={64 + Math.sin(F * 0.9) * 6} elbowR={-50} holdR={Pencil} />
        <Pram x={400} y={GROUND} f={F} />
      </g>
    );
  } },
  // 3 · she finishes the book and sends it: the pile of pages grows, slides into an envelope that flies off
  { from: T(18), to: T(23), z0: 1.02, z1: 1.08, fx: 1280, fy: 760, render: (f) => {
    const F = f + T(18), go = eio(ramp(F, W(22), W(22) + 14));
    return (
      <g transform={hand(F)}>
        <Room f={F} night={0.3} desk={false} />
        <Table x={1280} w={900} />
        {F < W(21) ? <Pile x={1280} y={880} n={lerp(4, 18, ramp(F, T(18), W(20) + 6))} tidy w={260} /> : <Envelope x={lerp(1280, 2900, go)} y={lerp(800, 500, go)} r={go * 20} s={1.3} />}
        <Jo x={700} y={GROUND} s={1.2} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[12, 8]} armR={F > W(21) && F < W(22) + 6 ? 80 : 10} />
      </g>
    );
  } },
  // 4 · no. no. no. twelve publishers say no: envelopes stamped with a red X land on the table one after another; she sinks
  { from: T(23), to: T(32), z0: 1.02, z1: 1.1, fx: 1280, fy: 760, render: (f) => {
    const F = f + T(23);
    const at = [W(23), W(24), W(25), ...Array.from({ length: 9 }, (_, k) => W(26) + k * 5)];
    return (
      <g transform={hand(F)}>
        <Room f={F} night={0.6} lamp={0.5} desk={false} />
        <Table x={1400} w={1000} />
        {at.map((t, k) => { const d = eout(ramp(F, t, t + 8)); if (d <= 0) return null; const big = k < 3; return <Envelope key={k} x={lerp(1400, 1100 + (k % 4) * 200 + (big ? 0 : 0), d)} y={lerp(-200, 820 - Math.floor(k / 4) * 26, d)} r={(rnd("er" + k) - 0.5) * 30} s={big ? 1.2 : 1} stamp="no" stampK={pop(F, t + 6, 6)} />; })}
        <Jo x={650} y={GROUND} s={1.2} facing={1} blink={blinkAt(F, 1)} mood={F < W(24) ? "worried" : "sad"} look={[12, 8]} headTilt={ramp(F, W(26), W(31)) * 14} />
      </g>
    );
  } },
  // 5 · but she sends it again: out on a rainy street she posts a new envelope into a red post box
  { from: T(32), to: T(37), z0: 1.02, z1: 1.08, fx: 1280, fy: 760, render: (f) => {
    const F = f + T(32), drop = ramp(F, W(36), W(36) + 10);
    return (
      <g transform={hand(F)}>
        <rect width={VW} height={VH} fill="#3a4664" />
        {Array.from({ length: 8 }, (_, k) => <rect key={k} x={k * 330 - 40} y={200 + (k % 3) * 60} width={300} height={GROUND} fill="#2f3955" stroke={INK} strokeWidth={6} />)}
        {Array.from({ length: 50 }, (_, k) => { const x = rnd("srx" + k) * VW, y = ((rnd("sry" + k) * VH + F * 20) % (VH + 40)) - 40; return <line key={k} x1={x} y1={y} x2={x - 8} y2={y + 36} stroke="#c9d6ea" strokeWidth={3} opacity={0.5} />; })}
        <rect y={GROUND} width={VW} height={VH - GROUND} fill="#262c40" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
        <g transform={`translate(1500 ${GROUND})`}><rect x={-90} y={-520} width={180} height={520} rx={30} fill={RED} stroke={INK} strokeWidth={8} /><path d="M -100,-520 Q 0,-600 100,-520 Z" fill={RED} stroke={INK} strokeWidth={8} /><rect x={-60} y={-430} width={120} height={20} rx={6} fill={INK} /></g>
        <Jo x={lerp(500, 1180, ramp(F, T(32), W(35)))} y={GROUND} s={1.2} facing={1} walk={F < W(35) ? F * 0.3 : 0} blink={blinkAt(F, 1)} mood="sly" look={[12, -4]} armR={F > W(35) ? 85 : 20}
          holdR={drop < 0.5 ? <g transform="scale(0.45)"><Envelope x={0} y={0} /></g> : undefined} />
        {drop > 0 && drop < 1 && <Envelope x={1450} y={lerp(GROUND - 470, GROUND - 400, drop)} s={0.45 * (1 - drop)} />}
      </g>
    );
  } },
  // 6 · the next one… says yes: a letter with a green tick; she jumps
  { from: T(37), to: T(42), z0: 1.03, z1: 1.1, fx: 1200, fy: 700, render: (f) => {
    const F = f + T(37), yes = F > W(41) - 4, jump = yes ? Math.sin(Math.PI * clamp01((F - W(41)) / 18)) * 90 : 0;
    return (
      <g transform={hand(F)}>
        <Room f={F} night={0.2} desk={false} />
        <Pram x={400} y={GROUND} f={F} awake={yes} />
        <Jo x={1100} y={GROUND - jump} s={1.2} facing={1} blink={blinkAt(F, 1)} mood={yes ? "happy" : "worried"} look={[10, -6]} armR={yes ? 160 : 70} elbowR={yes ? 0 : -30} armL={yes ? -160 : -10}
          holdR={<g transform="scale(0.6)"><Envelope x={0} y={-60} stamp="yes" stampK={pop(F, W(41) - 4, 8)} /></g>} />
        <Glint x={1250} y={300} t={ramp(F, W(41), W(41) + 20)} r={70} />
      </g>
    );
  } },
  // 7 · that book is Harry Potter: one plain book on a pedestal under a spotlight
  { from: T(42), to: T(47), z0: 1.0, z1: 1.12, fx: 1280, fy: 640, render: (f) => {
    const F = f + T(42);
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#0d1124" />
        <g style={{ mixBlendMode: "screen" }}><path d={`M 1180,0 L 1380,0 L 1700,${GROUND} L 860,${GROUND} Z`} fill="url(#spot)" /></g>
        <rect y={GROUND} width={VW} height={VH - GROUND} fill="#141a2a" />
        <rect x={1130} y={900} width={300} height={330} fill="#3a3f52" stroke={INK} strokeWidth={8} />
        <circle cx={1280} cy={700} r={300} fill="url(#goldGlow)" opacity={0.5 * ramp(F, W(43), W(46))} style={{ mixBlendMode: "screen" }} />
        <Book x={1280} y={740} s={1.1 * pop(F, W(43) - 6, 12)} />
        <Glint x={1360} y={600} t={ramp(F, W(46), W(46) + 20)} r={60} />
      </g>
    );
  } },
  // 8 · today millions of people around the world have read it: tiny readers with open books pop up all around a globe
  { from: T(47), to: T(58), z0: 1.0, z1: 1.08, fx: 1280, fy: 720, render: (f) => {
    const F = f + T(47), n = Math.floor(lerp(4, 70, eio(ramp(F, W(49), W(57)))));
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#101632" />
        {Array.from({ length: 60 }, (_, k) => <circle key={k} cx={rnd("gs" + k) * VW} cy={rnd("gy" + k) * VH} r={2 + rnd("gr" + k) * 2} fill="#dfe6ff" opacity={0.5} />)}
        <g transform={`translate(1280 760) rotate(${F * 0.3})`}>
          <circle r={420} fill="#2f6f9a" stroke={INK} strokeWidth={10} />
          {[[-150, -120, 160, 110], [120, 60, 200, 150], [-60, 220, 140, 90], [200, -230, 120, 80]].map(([x, y, rx, ry], k) => <ellipse key={k} cx={x} cy={y} rx={rx} ry={ry} fill="#5f8a4a" stroke={INK} strokeWidth={6} />)}
        </g>
        {Array.from({ length: n }, (_, k) => {
          const a = rnd("ga" + k) * Math.PI * 2, rr = 470 + rnd("gd" + k) * 180, x = 1280 + Math.cos(a) * rr * 1.25, y = 760 + Math.sin(a) * rr * 0.95;
          const t = pop(F, W(49) + k * 1.4, 8);
          return t > 0.01 && <g key={k} transform={`translate(${x} ${y}) scale(${t * 0.9})`}><circle r={28} fill="#fbfbf8" stroke={INK} strokeWidth={5} /><g transform="translate(0 34)"><path d="M -30,0 L 0,8 L 30,0 L 30,22 L 0,30 L -30,22 Z" fill="#4a2f6b" stroke={INK} strokeWidth={4} /><path d="M -26,2 L 0,10 L 26,2" fill="none" stroke={PAPER} strokeWidth={4} /></g></g>;
        })}
      </g>
    );
  } },
  // 9 · a "no" isn't the end — it's the next try: the twelve rejected envelopes fold into paper planes and fly up; one turns gold
  { from: T(58), to: T(68), z0: 1.0, z1: 1.06, fx: 1280, fy: 700, render: (f) => {
    const F = f + T(58);
    return (
      <g transform={hand(F, 4)}>
        <Room f={F} night={0.35} desk={false} />
        <Table x={1280} w={1200} />
        {Array.from({ length: 12 }, (_, k) => {
          const t0 = W(60) + k * 4, u = ramp(F, t0, t0 + 50), fold = ramp(F, t0 - 6, t0);
          const x0 = 900 + (k % 6) * 150, y0 = 820 - Math.floor(k / 6) * 40;
          const x = lerp(x0, 300 + k * 180, eio(u)), y = lerp(y0, 160 + (k % 4) * 70, eio(u));
          return fold < 1 ? <Envelope key={k} x={x0} y={y0} s={0.7 * (1 - fold * 0.4)} stamp="no" /> : <PaperPlane key={k} x={x} y={y + Math.sin(F * 0.1 + k) * 10} s={1.1} r={-20 + Math.sin(F * 0.1 + k) * 6} gold={k === 6 && F > W(66)} />;
        })}
        <Jo x={450} y={GROUND} s={1.2} facing={1} blink={blinkAt(F, 1)} mood={F > W(64) ? "happy" : "neutral"} look={[12, -14]} />
      </g>
    );
  } },
  // 10 · close-up: she holds out an envelope — how many no's are you willing to hear?
  { from: T(68), to: COMP_FRAMES, z0: 1.02, z1: 1.08, fx: 1250, fy: 620, render: (f) => {
    const F = f + T(68), up = eout(ramp(F, W(69), W(69) + 16));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.5} cx={1500} cy={600}><Cafe f={F} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.3} />
        <Jo x={1500} y={1640} s={2.6} facing={-1} blink={blinkAt(F, 1)} mood={F < W(71) ? "neutral" : "happy"} look={F < W(69) ? [10, -4] : [0, 0]}
          armR={lerp(20, 92, up)} elbowR={lerp(0, -30, up)} holdR={up > 0.05 ? <g transform={`translate(0 -40) scale(${0.55 * up})`}><Envelope x={0} y={0} /></g> : undefined} />
        <Glint x={1060} y={460} t={ramp(F, W(74), W(74) + 20)} r={60} />
      </g>
    );
  } },
];

export const RowlingFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, COMP_FRAMES - 18, COMP_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#191624" }}>
      <Soundtrack total={COMP_FRAMES} voice={staticFile("projects/rowling/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={COMP_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <Defs />
      <svg width={0} height={0} style={{ position: "absolute" }}><defs>
        <linearGradient id="spot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffbe6" stopOpacity="0.5" /><stop offset="1" stopColor="#fffbe6" stopOpacity="0.08" /></linearGradient>
      </defs></svg>
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};
export { Jo, Envelope, Room, mix, lerp };
