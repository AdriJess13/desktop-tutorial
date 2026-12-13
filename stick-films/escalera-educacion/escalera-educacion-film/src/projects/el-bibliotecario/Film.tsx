import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, clamp01 } from "./kit";
import { CHUNKS, VOICE_END, WORDS, OLD_VOICE_END } from "./words";
import { unwarp, warp } from "./warp";

// "El bibliotecario" (16:9, Spanish): sleeping before an exam, acted out. Same cast: you (teal + tuft).
// 3 a.m., still studying; coffee, another; eyes closing. In the exam your mind is blank: inside your head a library with books
// strewn on the floor. Next time you revise early and sleep: inside your sleeping head a small librarian puts every book back on its
// shelf. In the exam you know where each answer is (one book glows and slides out). You end holding an alarm clock out to the viewer.
// The one idea (sleep helps consolidate what you learned) is general; source in BRIEF.md (Rasch & Born 2013, Physiological Reviews).
// No in-scene text. Narration: Kokoro em_alex (free, Apache 2.0), phrase by phrase, muxed at +15 frames.
// Key frames: "examen" f49 · "tres de la mañana" f96–115 · "estudiando" f161 · "café" f209 · "Otro" f240 · "cierran" f299 ·
// "examen" f346 · "blanco" f400 · "todo" f461 · "aparece" f507 · "próxima vez" f549–568 · "temprano" f610 · "duermes" f652 ·
// "cerebro" f721 · "ordena" f734 · "bibliotecario" f813 · "libro" f885 · "lugar" f909 · "examen" f953 · "respuesta" f1027 ·
// "Dormir" f1064 · "estudiar" f1099 · "Entonces" f1134 · "hora" f1186 · "dormir" f1213 · end f1233.
export const FILM_FRAMES = OLD_VOICE_END + 100; // shot time (the ElevenLabs timing)
export const COMP_FRAMES = VOICE_END + 100; // composition length with the current narration

const SFX: Sfx[] = [
  [96, "sfx_clock_tick", 0.3], [209, "sfx_coin", 0.25], [240, "sfx_coin", 0.25], [299, "sfx_whoosh", 0.12],
  [330, "sfx_reveal_hit", 0.25], [400, "sfx_whoosh", 0.15], [507, "sfx_book", 0.35],
  [593, "sfx_page", 0.4], [652, "sfx_page", 0.3], [658, "sfx_whoosh", 0.12],
  [700, "sfx_heart_chime", 0.25], [734, "sfx_book", 0.3],
  [860, "sfx_book", 0.25], [880, "sfx_book", 0.25], [900, "sfx_book", 0.25], [912, "sfx_heart_chime", 0.3],
  [985, "sfx_pencil", 0.35], [1027, "sfx_heart_chime", 0.35],
  [1180, "sfx_clock_tick", 0.3], [1200, "sfx_heart_chime", 0.3],
];

const TEAL = "#1fae9c", WARM = "#ffcf7a", PAPER = "#f6f1e6", DAY = "#dbe8ff", LIB = "#6f8fb5", MOON = "#cfd8ff";
const GROUND = 1230;
const BOOKC = ["#8a4b4b", "#4b6a8a", "#5d7d5a", "#8a7a4b", "#6b5a8a", "#4b8a82", "#7d5f4a"];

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
const Clock: React.FC<{ x: number; y: number; hour: number; s?: number; bell?: boolean }> = ({ x, y, hour, s = 1, bell }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {bell && <g><circle cx={-50} cy={-58} r={22} fill="#c8473c" stroke={INK} strokeWidth={6} /><circle cx={50} cy={-58} r={22} fill="#c8473c" stroke={INK} strokeWidth={6} /><path d="M -44,70 L -56,92 M 44,70 L 56,92" stroke={INK} strokeWidth={8} strokeLinecap="round" /></g>}
    <circle r={66} fill={PAPER} stroke={INK} strokeWidth={7} />
    {Array.from({ length: 12 }, (_, k) => <line key={k} x1={0} y1={-54} x2={0} y2={-46} stroke={INK} strokeWidth={k % 3 ? 3 : 6} transform={`rotate(${k * 30})`} />)}
    <line x1={0} y1={0} x2={0} y2={-30} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${hour * 30})`} />
    <line x1={0} y1={0} x2={0} y2={-46} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${(hour % 1) * 360})`} />
    <circle r={6} fill={INK} />
  </g>
);
const Cup: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M -34,-70 L 34,-70 L 28,0 L -28,0 Z" fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 32,-56 q 26,4 22,24 q -4,14 -24,12" fill="none" stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={-70} rx={34} ry={8} fill="#5a3a26" stroke={INK} strokeWidth={4} />
    {[0, 1].map((j) => <path key={j} d={`M ${-10 + j * 20},-90 q -10,-20 0,-40`} fill="none" stroke="#cfcfd8" strokeWidth={4} opacity={0.6} />)}
  </g>
);
const BookStack: React.FC<{ x: number; y: number; n: number; s?: number }> = ({ x, y, n, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>{Array.from({ length: n }, (_, k) => <rect key={k} x={-90 + (rnd("bs" + k) - 0.5) * 20} y={-30 - k * 30} width={180} height={30} rx={5} fill={BOOKC[k % 7]} stroke={INK} strokeWidth={5} />)}</g>
);
// the library inside your head: three shelves with `placed` books standing; `floor` books lying around; `glow` index lights one book
const SLOTS = Array.from({ length: 21 }, (_, i) => ({ row: Math.floor(i / 7), col: i % 7 }));
const Library: React.FC<{ placed: number; floor: number; f: number; glow?: number; pull?: number; light?: number }> = ({ placed, floor, f, glow = -1, pull = 0, light = 1 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#1b1830", "#3a2f45", light)} />
    {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke={mix("#201c36", "#42364e", light)} strokeWidth={10} />)}
    <rect x={820} y={180} width={920} height={980} rx={10} fill="#5a4636" stroke={INK} strokeWidth={10} />
    {[0, 1, 2].map((r) => <rect key={r} x={850} y={240 + r * 300} width={860} height={250} fill="#3e2f25" stroke={INK} strokeWidth={6} />)}
    {SLOTS.map(({ row, col }, i) => {
      const k = clamp01(placed - i);
      if (k <= 0) return null;
      const x = 880 + col * 118, y = 490 + row * 300;
      const out = i === glow ? pull : 0;
      return (
        <g key={i} transform={`translate(${x + 40} ${lerp(y - 300, y, eout(k)) + out * -80}) translate(${-40} 0)`}>
          {i === glow && <circle cx={40} cy={-110} r={130} fill="url(#bookGlow)" opacity={0.5 + 0.5 * pull} style={{ mixBlendMode: "screen" }} />}
          <rect x={4} y={-220 + (i % 3) * 14} width={74} height={220 - (i % 3) * 14} rx={5} fill={BOOKC[i % 7]} stroke={INK} strokeWidth={5} />
          <rect x={18} y={-180 + (i % 3) * 14} width={46} height={12} rx={3} fill={mix(BOOKC[i % 7], "#ffffff", 0.4)} />
        </g>
      );
    })}
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#2a2030" />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    {Array.from({ length: Math.round(floor) }, (_, i) => (
      <g key={i} transform={`translate(${320 + rnd("fx" + i) * 1900} ${GROUND - 10 - rnd("fy" + i) * 30}) rotate(${(rnd("fr" + i) - 0.5) * 80})`}>
        <rect x={-80} y={-26} width={160} height={30} rx={5} fill={BOOKC[i % 7]} stroke={INK} strokeWidth={5} />
      </g>
    ))}
    <g style={{ mixBlendMode: "screen" }} opacity={light}><circle cx={1280} cy={600} r={900} fill="url(#lampPool)" /></g>
    <Motes f={f} x={600} y={200} w={1400} h={900} n={18} seed="lib" />
  </g>
);
const Bed: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-420} y={-120} width={840} height={120} rx={14} fill="#4a3b5a" stroke={INK} strokeWidth={8} />
    <rect x={-440} y={-300} width={40} height={300} rx={10} fill="#5a4636" stroke={INK} strokeWidth={8} />
    <path d="M -420,0 L -420,110 M 420,0 L 420,110" stroke={INK} strokeWidth={12} />
  </g>
);

// your room at night: window with moon, the wall clock, desk + lamp (lamp 0..1), optionally the bed with you asleep
const Room: React.FC<{ f: number; lamp?: number; hour: number; bed?: boolean; sleep?: number; books?: number; cups?: number[] }> = ({ f, lamp = 1, hour, bed, sleep = 0, books = 0, cups = [0, 0] }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#191624", "#2c2433", lamp)} />
    {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke={mix("#1d1a28", "#31283a", lamp)} strokeWidth={10} />)}
    <rect x={160} y={220} width={520} height={400} fill="#141830" stroke={INK} strokeWidth={12} />
    <circle cx={560} cy={320} r={34} fill={MOON} opacity={0.9} />
    <path d="M 420,220 L 420,620 M 160,420 L 680,420" stroke={INK} strokeWidth={9} />
    <g style={{ mixBlendMode: "screen" }} opacity={1 - lamp * 0.6}><path d={`M 160,220 L 680,220 L 1200,${GROUND} L 300,${GROUND} Z`} fill="url(#moonCone)" /></g>
    <Clock x={1000} y={300} hour={hour} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1b1621" />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <rect x={980} y={880} width={900} height={30} rx={6} fill="#6b5442" stroke={INK} strokeWidth={7} />
    <path d="M 1020,910 L 1020,1230 M 1840,910 L 1840,1230" stroke={INK} strokeWidth={12} />
    <path d="M 1760,880 L 1760,620 L 1660,560" fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 1590,520 L 1720,520 L 1690,600 L 1620,600 Z" fill="#3d5a52" stroke={INK} strokeWidth={7} strokeLinejoin="round" transform="rotate(16 1655 560)" />
    {books > 0 && <BookStack x={1500} y={880} n={books} s={0.8} />}
    <Cup x={1320} y={880} k={cups[0]} /><Cup x={1400} y={880} k={cups[1]} />
    {bed && (
      <g>
        <Bed x={480} y={1110} />
        <rect x={100} y={985} width={170} height={56} rx={24} fill={PAPER} stroke={INK} strokeWidth={6} /><g transform="translate(610 990) rotate(-90)"><Figure x={0} y={0} s={1.1} facing={1} coat={TEAL} hair="tuft" mood="happy" blink={0.1} bob={Math.sin(f * 0.08) * 3} /></g>
        <path d="M -170,-70 Q 100,-120 410,-60 L 410,20 L -170,20 Z" transform="translate(480 1060)" fill="#6f8fb5" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        {sleep > 0.01 && <g style={{ mixBlendMode: "screen" }}><circle cx={-20} cy={1000 - 352 * 0} r={0} /><circle cx={0} cy={0} r={0} /><circle cx={-22 + 0} cy={1000} r={0} /><circle cx={610 - 352 * 1.1} cy={990} r={160 * sleep} fill="url(#bookGlow)" opacity={0.6 * sleep} /></g>}
      </g>
    )}
    <g style={{ mixBlendMode: "screen" }} opacity={lamp}>
      <path d="M 1610,600 L 1700,610 L 1900,890 L 1040,890 Z" fill="url(#lampCone)" />
      <circle cx={1300} cy={760} r={700} fill="url(#lampPool)" />
    </g>
    <Motes f={f} x={900} y={400} w={1100} h={600} seed="room" n={14} />
  </g>
);
const Classroom: React.FC<{ f: number; blur?: boolean }> = ({ f, blur }) => (
  <g filter={blur ? "url(#dof)" : undefined}>
    <rect width={VW} height={VH} fill="#252c42" />
    {Array.from({ length: 27 }, (_, k) => <line key={k} x1={k * 96 + 12} y1={0} x2={k * 96 + 12} y2={GROUND} stroke="#2a3149" strokeWidth={6} />)}
    <rect x={100} y={220} width={420} height={520} rx={8} fill={DAY} stroke={INK} strokeWidth={10} />
    <path d="M 310,220 L 310,740 M 100,480 L 520,480" stroke={INK} strokeWidth={8} />
    <rect x={1520} y={250} width={880} height={520} rx={10} fill="#1f3a33" stroke={INK} strokeWidth={10} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1a1f30" />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <g style={{ mixBlendMode: "screen" }}><path d={`M 100,220 L 520,220 L 1500,${GROUND + 40} L 500,${GROUND + 40} Z`} fill="url(#dayCone)" /></g>
    <Motes f={f} x={200} y={260} w={1400} h={900} seed="class" color="#eaf2ff" />
  </g>
);
const CLOUD = "M -170,40 a 80,80 0 0 1 90,-110 a 90,90 0 0 1 160,-10 a 80,80 0 0 1 90,110 a 70,70 0 0 1 -40,120 a 90,90 0 0 1 -150,30 a 90,90 0 0 1 -140,-30 a 70,70 0 0 1 -10,-110 z";
const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;
const SideDesk: React.FC<{ x: number; y: number; s: number; paper?: React.ReactNode }> = ({ x, y, s, paper }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={50} y={-190} width={260} height={18} rx={4} fill="#6b5442" stroke={INK} strokeWidth={6} />
    <path d="M 70,-172 L 70,0 M 290,-172 L 290,0" stroke={INK} strokeWidth={9} />
    {paper}
  </g>
);
const Pencil = <rect x={-5} y={-36} width={10} height={44} rx={3} fill="#e8b84a" stroke={INK} strokeWidth={3} transform="rotate(30)" />;

const SHOTS: ShotDef[] = [
  // 1 · 3 a.m., still studying: the clock, a pile of books, the lamp
  { from: 0, to: 198, z0: 1.02, z1: 1.08, fx: 1150, fy: 760, render: (f) => (
    <g transform={hand(f)}>
      <Room f={f} hour={3 + ramp(f, 0, 198) * 0.08} books={6} />
      <You x={1100} y={GROUND} s={1.25} facing={1} blink={f > 150 ? 0.5 : blinkAt(f, 1)} mood={f < 100 ? "neutral" : "worried"} look={f > 90 && f < 125 ? [-12, -10] : [10, 12]}
        armR={64} elbowR={-50} holdR={<g transform="translate(10 -30) scale(0.5)"><rect x={-70} y={-40} width={140} height={80} rx={6} fill={PAPER} stroke={INK} strokeWidth={8} /></g>} />
    </g>
  ) },
  // 2 · a coffee, another; your eyes close, your head nods
  { from: 198, to: 328, z0: 1.04, z1: 1.12, fx: 1200, fy: 700, render: (f) => {
    const F = f + 198;
    const nod = F > 295 ? Math.max(0, Math.sin((F - 295) * 0.12)) * 18 : 0;
    return (
      <g transform={hand(F)}>
        <Room f={F} hour={3.3} books={6} cups={[pop(F, 205, 10), pop(F, 236, 10)]} />
        <You x={1100} y={GROUND} s={1.25} facing={1} blink={F < 290 ? 0.7 : keys(F, [[290, 0.5], [305, 0.1]])} mood="sad" look={[10, 14]} headTilt={nod} bob={-nod * 0.4}
          armR={64} elbowR={-50} holdR={<g transform="translate(10 -30) scale(0.5)"><rect x={-70} y={-40} width={140} height={80} rx={6} fill={PAPER} stroke={INK} strokeWidth={8} /></g>} />
      </g>
    );
  } },
  // 3 · the exam: the paper is blank, your thought is a blank cloud with loose pages flying around
  { from: 328, to: 430, z0: 1.03, z1: 1.09, fx: 1000, fy: 700, render: (f) => {
    const F = f + 328;
    const b = pop(F, 372, 12);
    return (
      <g transform={hand(F)}>
        <Classroom f={F} />
        <You x={780} y={1250} s={1.15} facing={1} blink={blinkAt(F, 1)} mood={F < 380 ? "neutral" : "worried"} sweat={ramp(F, 380, 410)} look={[10, 12]} armR={60} elbowR={-40} holdR={Pencil} />
        <SideDesk x={780} y={1250} s={1.15} paper={<rect x={130} y={-206} width={120} height={14} rx={3} fill={PAPER} stroke={INK} strokeWidth={4} />} />
        {b > 0.01 && (
          <g transform={`translate(1320 420) scale(${b * 2})`}>
            <circle cx={-170} cy={150} r={14} fill={PAPER} stroke={INK} strokeWidth={4} /><circle cx={-210} cy={190} r={9} fill={PAPER} stroke={INK} strokeWidth={4} />
            <path d={CLOUD} fill="#ffffff" stroke={INK} strokeWidth={5} />
            {Array.from({ length: 5 }, (_, k) => { const a = F * 0.08 + k * 1.3; return <rect key={k} x={Math.cos(a) * 90 - 16} y={20 + Math.sin(a * 1.3) * 50 - 20} width={32} height={42} rx={3} fill={PAPER} stroke={INK} strokeWidth={3} transform={`rotate(${a * 40} ${Math.cos(a) * 90} ${20 + Math.sin(a * 1.3) * 50})`} opacity={0.8} />; })}
          </g>
        )}
      </g>
    );
  } },
  // 4 · inside your head: you studied it all, but it's not there — books strewn on the floor of an empty library
  { from: 430, to: 538, z0: 1.02, z1: 1.08, fx: 1280, fy: 760, render: (f) => {
    const F = f + 430;
    return (
      <g transform={hand(F)}>
        <Library placed={0} floor={18} f={F} light={0.5} />
        <You x={keys(F, [[430, 400], [480, 1100], [500, 1100]])} y={GROUND} s={1.05} facing={1} walk={F < 480 ? F * 0.3 : 0} blink={blinkAt(F, 1)} mood={F < 500 ? "worried" : "sad"}
          look={F < 490 ? [10, 10] : [-6, -12]} armL={F > 500 ? -60 : -10} elbowL={F > 500 ? 110 : 0} armR={F > 500 ? 60 : 10} elbowR={F > 500 ? -110 : 0} />
      </g>
    );
  } },
  // 5 · next time: you revise early (the clock at nine), close the book, lamp off, into bed
  { from: 538, to: 686, z0: 1.02, z1: 1.07, fx: 1100, fy: 800, render: (f) => {
    const F = f + 538;
    const inBed = F >= 652;
    return (
      <g transform={hand(F)}>
        <Room f={F} hour={9 + ramp(F, 538, 686) * 0.4} lamp={inBed ? keys(F, [[652, 1], [662, 0.15]]) : 1} books={2} bed={inBed} />
        {!inBed && <You x={1100} y={GROUND} s={1.25} facing={1} blink={blinkAt(F, 1)} mood={F < 600 ? "neutral" : "happy"} look={[10, 12]}
          armR={64} elbowR={-50} holdR={<g transform={`translate(10 -30) scale(${0.5 * (F > 640 ? 1 - ramp(F, 640, 650) * 0.5 : 1)} 0.5)`}><rect x={-70} y={-40} width={140} height={80} rx={6} fill={PAPER} stroke={INK} strokeWidth={8} /></g>} />}
      </g>
    );
  } },
  // 6 · while you sleep your brain sorts what you learned: through a circle into your head, a small librarian starts picking up books
  { from: 686, to: 792, z0: 1.02, z1: 1.08, fx: 1280, fy: 760, render: (f) => {
    const F = f + 686;
    const iris = eio(ramp(F, 690, 716));
    const placed = ramp(F, 736, 792) * 4;
    return (
      <g transform={hand(F, 4)}>
        <Room f={F} hour={11} lamp={0.15} bed sleep={1} />
        <clipPath id="iris"><circle cx={1280} cy={720} r={lerp(0, 1600, iris)} /></clipPath>
        <g clipPath="url(#iris)">
          <Library placed={placed} floor={18 - placed} f={F} />
          <Figure x={keys(F, [[700, 500], [734, 760]])} y={GROUND} s={0.95} facing={1} coat={LIB} glasses hair="bun" hairColor="#8c8c94" walk={F < 734 ? F * 0.3 : 0}
            mood="happy" blink={blinkAt(F, 4)} armR={F > 734 ? keys(F, [[734, 10], [750, 120], [770, 150], [790, 120]]) : 10} elbowR={-10} />
        </g>
      </g>
    );
  } },
  // 7 · like a librarian putting every book in its place: the shelves fill, each book glows as it slides in
  { from: 792, to: 935, z0: 1.0, z1: 1.06, fx: 1280, fy: 700, render: (f) => {
    const F = f + 792;
    const placed = lerp(4, 21, eio(ramp(F, 800, 930)));
    return (
      <g transform={hand(F, 4)}>
        <Library placed={placed} floor={Math.max(0, 18 - placed)} f={F} />
        <Figure x={lerp(760, 1900, ramp(F, 792, 935))} y={GROUND} s={0.95} facing={1} coat={LIB} glasses hair="bun" hairColor="#8c8c94" walk={F * 0.3}
          mood="happy" blink={blinkAt(F, 4)} armR={120 + Math.sin(F * 0.3) * 30} elbowR={-10} />
        <Glint x={1600} y={420} t={ramp(F, 905, 925)} r={60} />
      </g>
    );
  } },
  // 8 · the exam again: you know where each answer is — in your thought, a tidy shelf; one book glows and slides out; you write
  { from: 935, to: 1062, z0: 1.03, z1: 1.09, fx: 1000, fy: 700, render: (f) => {
    const F = f + 935;
    const b = pop(F, 950, 12);
    return (
      <g transform={hand(F)}>
        <Classroom f={F} />
        <You x={780} y={1250} s={1.15} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[10, 12]} armR={60 + Math.sin(F * 0.9) * 6} elbowR={-40 + Math.cos(F * 0.8) * 8} holdR={Pencil} />
        <SideDesk x={780} y={1250} s={1.15} paper={<rect x={130} y={-206} width={120} height={14} rx={3} fill={PAPER} stroke={INK} strokeWidth={4} />} />
        {b > 0.01 && (
          <g transform={`translate(1360 400) scale(${b * 2.1})`}>
            <circle cx={-170} cy={150} r={14} fill={PAPER} stroke={INK} strokeWidth={4} /><circle cx={-210} cy={190} r={9} fill={PAPER} stroke={INK} strokeWidth={4} />
            <path d={CLOUD} fill="#ffffff" stroke={INK} strokeWidth={5} />
            <rect x={-130} y={-20} width={260} height={110} fill="#5a4636" stroke={INK} strokeWidth={4} />
            {Array.from({ length: 7 }, (_, k) => {
              const out = k === 3 ? eout(ramp(F, 1017, 1030)) : 0;
              return <g key={k}>{k === 3 && out > 0 && <circle cx={-114 + k * 36 + 14} cy={40 - out * 40} r={50} fill="url(#bookGlow)" style={{ mixBlendMode: "screen" }} />}<rect x={-118 + k * 36} y={-6 - out * 40} width={28} height={92} rx={3} fill={BOOKC[k]} stroke={INK} strokeWidth={3} /></g>;
            })}
          </g>
        )}
      </g>
    );
  } },
  // 9 · sleeping is studying too: wide, you asleep in your room, a soft glow where the library works
  { from: 1062, to: 1132, z0: 1.02, z1: 1.06, fx: 900, fy: 900, render: (f) => {
    const F = f + 1062;
    return (
      <g transform={hand(F, 4)}>
        <Room f={F} hour={0.5} lamp={0.1} bed sleep={1} books={2} />
      </g>
    );
  } },
  // 10 · close-up: you hold an alarm clock out to the viewer. What time will you go to sleep tonight?
  { from: 1132, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1250, fy: 620, render: (f) => {
    const F = f + 1132;
    const up = eout(ramp(F, 1170, 1186));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.6} cx={1300} cy={600}><Room f={F} hour={10} lamp={0.8} books={2} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.25} />
        <You x={1500} y={1640} s={2.6} facing={-1} blink={blinkAt(F, 1)} mood={F < 1165 ? "neutral" : "happy"} look={F < 1160 ? [10, -4] : [0, 0]}
          armR={lerp(20, 92, up)} elbowR={lerp(0, -30, up)} holdR={up > 0.05 ? <g transform={`translate(0 -50) scale(${0.5 * up})`}><Clock x={0} y={0} hour={10} bell /></g> : undefined} />
        <Glint x={1020} y={520} t={ramp(F, 1188, 1208)} r={60} />
      </g>
    );
  } },
];

export const BiblioFilm: React.FC = () => {
  const f = useCurrentFrame();
  const g = warp(f);
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, COMP_FRAMES - 18, COMP_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#191624" }}>
      <Soundtrack total={COMP_FRAMES} voice={staticFile("projects/el-bibliotecario/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={COMP_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX.map(([a, n, v]) => [unwarp(a), n, v] as Sfx)} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <filter id="dof"><feGaussianBlur stdDeviation="8" /></filter>
          <linearGradient id="dayCone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={DAY} stopOpacity="0.35" /><stop offset="1" stopColor={DAY} stopOpacity="0.04" /></linearGradient>
          <linearGradient id="moonCone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={MOON} stopOpacity="0.25" /><stop offset="1" stopColor={MOON} stopOpacity="0.03" /></linearGradient>
          <linearGradient id="lampCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={WARM} stopOpacity="0.5" /><stop offset="1" stopColor={WARM} stopOpacity="0.08" /></linearGradient>
          <radialGradient id="lampPool"><stop offset="0" stopColor={WARM} stopOpacity="0.28" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
          <radialGradient id="bookGlow"><stop offset="0" stopColor="#ffe08a" stopOpacity="0.85" /><stop offset="1" stopColor="#ffe08a" stopOpacity="0" /></radialGradient>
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
