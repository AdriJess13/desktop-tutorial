import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { blinkAt, CAPTION_FONT, Captions, clamp01, eio, eout, Figure, FigureProps, Glint, INK, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW } from "./kit";
import { Defs, GOLD, GROUND, hand, PAPER, Room, Scaled } from "./common";
const RED_MARK = "#d8443a";
import { Ball, Pitch, Stadium } from "./football";
import { CHUNKS, VOICE_END, W, WORDS } from "./words";

// "Messi" (16:9, Spanish): what makes you different can be your strength. Cast: the boy / player (sky blue, a 10 once grown), his father (grey),
// taller kids, a club man in a dark jacket. Public, widely reported facts only (BRIEF.md): at about 11 a growth-hormone deficiency; the treatment was
// too expensive for the family; at 13 he crossed the ocean with his father; a club offered him a chance on a paper napkin; he gave himself the
// injections every night. Eight Ballon d'Or, a World Cup. No crests or logos. Ends with him holding the ball out.
export const COMP_FRAMES = VOICE_END + 100;
const T = (i: number) => W(i) - 4;
const SKY = "#7fb8e6", DAD = "#6b6f7a";
const Leo: React.FC<Omit<FigureProps, "coat"> & { ten?: boolean }> = ({ ten, ...p }) => {
  const s = p.s ?? 1;
  return <g><Figure {...p} coat={SKY} hair="tuft" />{ten && <text x={p.x} y={p.y - (198 + (p.bob ?? 0)) * s} textAnchor="middle" fontFamily={CAPTION_FONT} fontWeight={800} fontSize={66 * s} fill="#ffffff" stroke={INK} strokeWidth={3 * s} paintOrder="stroke">10</text>}</g>;
};
const Pen = <g transform="rotate(-40)"><rect x={-9} y={-70} width={18} height={80} rx={6} fill="#dfe6f0" stroke={INK} strokeWidth={4} /><rect x={-9} y={-70} width={18} height={20} rx={4} fill="#4b8ad8" stroke={INK} strokeWidth={4} /><line x1={0} y1={10} x2={0} y2={26} stroke={INK} strokeWidth={3} /></g>;
const Coins: React.FC<{ x: number; y: number; n: number }> = ({ x, y, n }) => (
  <g transform={`translate(${x} ${y})`}>{Array.from({ length: Math.ceil(n) }, (_, k) => <ellipse key={k} cx={0} cy={-k * 16} rx={46} ry={12} fill={GOLD} stroke={INK} strokeWidth={4} opacity={k === Math.ceil(n) - 1 ? clamp01(n - k) : 1} />)}</g>
);
const Plane: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(-6)`}>
    <path d="M -170,0 Q -150,-34 120,-30 Q 180,-26 190,0 Q 180,24 120,26 L -150,22 Q -172,16 -170,0 Z" fill="#f2f2ee" stroke={INK} strokeWidth={7} />
    <path d="M -20,-10 L -80,-110 L -40,-110 L 50,-14 Z M -10,18 L -60,90 L -24,90 L 40,20 Z M -140,-10 L -175,-70 L -150,-70 L -110,-14 Z" fill="#cfd6e2" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={-80 + k * 40} cy={-8} r={9} fill="#6fa8ff" stroke={INK} strokeWidth={3} />)}
  </g>
);
const Napkin: React.FC<{ x: number; y: number; s?: number; sign: number }> = ({ x, y, s = 1, sign }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(-4)`}>
    <path d="M -130,-90 L 130,-90 L 130,90 L -130,90 Z" fill="#ffffff" stroke={INK} strokeWidth={6} />
    <path d="M -130,-60 L 130,-60 M -100,-90 L -100,90" stroke="#e5e2da" strokeWidth={4} />
    {[0, 1, 2].map((k) => <line key={k} x1={-80} x2={100 - k * 40} y1={-20 + k * 30} y2={-20 + k * 30} stroke="#9e9686" strokeWidth={5} />)}
    <path d="M -70,64 q 20,-30 34,0 q 14,24 30,-6 q 14,-20 30,4 q 12,14 40,-10" fill="none" stroke="#2b4aa8" strokeWidth={6} strokeLinecap="round" strokeDasharray={260} strokeDashoffset={260 * (1 - sign)} />
  </g>
);
const Cup: React.FC<{ x: number; y: number; s?: number; k?: number }> = ({ x, y, s = 1, k = 1 }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * k})`}>
    <circle cy={-150} r={190} fill="url(#goldGlow)" opacity={0.7} style={{ mixBlendMode: "screen" }} />
    <path d="M -40,0 L 40,0 L 30,-40 Q 70,-120 50,-200 Q 30,-260 0,-280 Q -30,-260 -50,-200 Q -70,-120 -30,-40 Z" fill={GOLD} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <circle cy={-250} r={44} fill={GOLD} stroke={INK} strokeWidth={7} />
    <rect x={-50} y={-6} width={100} height={30} rx={6} fill="#4f7d4a" stroke={INK} strokeWidth={6} />
  </g>
);
const Office: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect width={VW} height={VH} fill="#dfe8ee" />
    {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke="#d2dde5" strokeWidth={10} />)}
    <rect x={900} y={180} width={180} height={GROUND - 180} fill="#fbfbf8" stroke={INK} strokeWidth={6} />
    {Array.from({ length: 21 }, (_, k) => <line key={k} x1={900} x2={k % 5 ? 960 : 1000} y1={GROUND - k * 50} y2={GROUND - k * 50} stroke={INK} strokeWidth={k % 5 ? 3 : 6} />)}
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#a9bcc8" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
  </g>
);

const SFX: Sfx[] = [
  [W(7), "sfx_giggle", 0.4], [W(14), "sfx_pencil", 0.3], [W(18), "sfx_pencil", 0.3],
  [W(21), "sfx_coin", 0.3], [W(23), "sfx_cash", 0.3], [W(24), "sfx_coin", 0.25],
  [W(31), "sfx_whoosh", 0.3], [W(42), "sfx_paper", 0.35], [W(43), "sfx_pencil", 0.4], [W(46), "sfx_heart_chime", 0.3],
  [W(52), "sfx_breath", 0.3], [W(59), "sfx_hand", 0.3],
  [W(63), "sfx_whoosh", 0.12], [W(65), "sfx_reveal_hit", 0.4],
  [W(66), "sfx_coin", 0.25], [W(67), "sfx_coin", 0.25], [W(69), "sfx_coin", 0.25], [W(72), "sfx_heart_chime", 0.4],
  [W(76), "sfx_whoosh", 0.15], [W(78), "sfx_whoosh", 0.15], [W(81), "sfx_hand", 0.3],
  [W(83), "sfx_whoosh", 0.12], [W(87), "sfx_heart_chime", 0.3],
];

const SHOTS: ShotDef[] = [
  // 1 · eleven: they tell him he's too small for football — a tiny boy next to taller kids who laugh
  { from: 0, to: T(11), z0: 1.02, z1: 1.08, fx: 1200, fy: 800, render: (f) => {
    const laugh = f > W(7) ? Math.abs(Math.sin(f * 0.5)) * 8 : 0;
    return (
      <g transform={hand(f)}>
        <Pitch f={f} night={0.2} goal={false} />
        {[[1400, "#c27a3a"], [1700, "#5d7d5a"]].map(([x, c], k) => <Figure key={k} x={x as number} y={GROUND} s={1.1} facing={-1} coat={c as string} hair={k ? "none" : "tuft"} blink={blinkAt(f, 4 + k)} mood={f > W(6) ? "happy" : "neutral"} bob={laugh} look={[-8, 14]} armR={k === 0 && f > W(7) ? 80 : 10} />)}
        <Leo x={1000} y={GROUND} s={0.62} facing={1} blink={blinkAt(f, 1)} mood={f > W(7) ? "sad" : "neutral"} look={[10, -14]} holdR={<g transform="translate(0 24)"><Ball x={0} y={0} r={28} /></g>} />
      </g>
    );
  } },
  // 2 · his body doesn't grow like the others': at the height chart the other kids' marks climb, his stays low
  { from: T(11), to: T(20), z0: 1.02, z1: 1.06, fx: 1100, fy: 700, render: (f) => {
    const F = f + T(11), g = ramp(F, W(13), W(19) + 10);
    return (
      <g transform={hand(F)}>
        <Office f={F} />
        {[0, 1, 2, 3].map((k) => <line key={k} x1={890} x2={1090} y1={GROUND - 380 - k * 40 * g - (k ? 0 : 0)} y2={GROUND - 380 - k * 40 * g} stroke={k ? "#4f9fd8" : RED_MARK} strokeWidth={8} opacity={k ? clamp01(g * 3 - k + 1) : 0} />)}
        <line x1={890} x2={1090} y1={GROUND - 300} y2={GROUND - 300} stroke={RED_MARK} strokeWidth={10} />
        <Leo x={1000} y={GROUND} s={0.62} facing={1} blink={blinkAt(F, 1)} mood="sad" look={[0, -12]} />
        <Figure x={1500} y={GROUND} s={1.1} facing={-1} coat="#ffffff" labCoat hair="none" glasses blink={blinkAt(F, 3)} mood="worried" look={[-10, 8]} />
      </g>
    );
  } },
  // 3 · the treatment is expensive — too much for his family: a tall column of coins next to a tiny pile on the kitchen table
  { from: T(20), to: T(28), z0: 1.02, z1: 1.08, fx: 1280, fy: 760, render: (f) => {
    const F = f + T(20);
    return (
      <g transform={hand(F)}>
        <Room f={F} night={0.7} lamp={1} desk={false} />
        <rect x={760} y={900} width={1040} height={30} rx={6} fill="#6b5442" stroke={INK} strokeWidth={7} /><path d="M 800,930 L 800,1230 M 1760,930 L 1760,1230" stroke={INK} strokeWidth={12} />
        <g transform={`translate(1500 900) scale(${pop(F, W(21), 12)})`}><rect x={-60} y={-110} width={120} height={110} rx={10} fill="#f2f2ee" stroke={INK} strokeWidth={6} /><rect x={-60} y={-110} width={120} height={30} fill="#4b8ad8" stroke={INK} strokeWidth={6} /><g transform="translate(0 -40) scale(0.7)">{Pen}</g></g>
        <Coins x={1660} y={900} n={F > W(23) ? lerp(0, 30, eout(ramp(F, W(23), W(24)))) : 0} />
        <Coins x={1100} y={900} n={3} />
        <Figure x={650} y={GROUND} s={1.1} facing={1} coat={DAD} hair="none" blink={blinkAt(F, 3)} mood={F > W(24) ? "sad" : "worried"} look={[10, 8]} />
        <Figure x={1980} y={GROUND} s={1.05} facing={-1} coat="#6b5a8a" hair="bun" hairColor="#3a2a22" blink={blinkAt(F, 5)} mood={F > W(24) ? "sad" : "worried"} look={[-10, 8]} />
      </g>
    );
  } },
  // 4 · at thirteen he crosses the ocean with his father: a plane over the sea, a dotted trail behind it
  { from: T(28), to: T(37), z0: 1.0, z1: 1.06, fx: 1280, fy: 700, render: (f) => {
    const F = f + T(28), u = ramp(F, T(28), T(37));
    const px = lerp(-200, 2700, u), py = 520 - Math.sin(u * Math.PI) * 120;
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#9cc8ff" />
        <rect y={860} width={VW} height={VH - 860} fill="#2f6f9a" />
        {Array.from({ length: 16 }, (_, k) => <path key={k} d={`M ${((k * 210 + F * 3) % 2800) - 200},${920 + (k % 5) * 100} q 30,-14 60,0`} stroke="#9fd2f0" strokeWidth={5} fill="none" opacity={0.6} />)}
        {Array.from({ length: 4 }, (_, k) => <ellipse key={"c" + k} cx={((k * 700 - F * 2) % 3000 + 3000) % 3000 - 200} cy={200 + (k % 2) * 140} rx={160} ry={50} fill="#ffffff" opacity={0.85} />)}
        <path d={Array.from({ length: 30 }, (_, k) => { const v = (k / 29) * u; return `${k ? "L" : "M"} ${lerp(-200, 2700, v)},${520 - Math.sin(v * Math.PI) * 120}`; }).join(" ")} fill="none" stroke="#ffffff" strokeWidth={6} strokeDasharray="20 18" opacity={0.8} />
        <Plane x={px} y={py} s={1.3} />
      </g>
    );
  } },
  // 5 · a club gives him a chance — signed on a paper napkin: a café table, the club man signs, the boy and his father watch
  { from: T(37), to: T(47), z0: 1.02, z1: 1.1, fx: 1280, fy: 760, render: (f) => {
    const F = f + T(37), sign = ramp(F, W(43), W(46) + 6);
    return (
      <g transform={hand(F)}>
        <rect width={VW} height={VH} fill="#4a3b3a" />
        {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke="#544342" strokeWidth={10} />)}
        <g style={{ mixBlendMode: "screen" }}><circle cx={1280} cy={500} r={700} fill="url(#lampPool)" /></g>
        <rect y={GROUND} width={VW} height={VH - GROUND} fill="#2f2525" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
        <Figure x={640} y={GROUND} s={1.1} facing={1} coat={DAD} hair="none" blink={blinkAt(F, 3)} mood={sign > 0.5 ? "happy" : "neutral"} look={[10, 10]} />
        <Leo x={900} y={GROUND} s={0.62} facing={1} blink={blinkAt(F, 1)} mood={sign > 0.8 ? "happy" : "neutral"} look={[10, -8]} />
        <Figure x={1900} y={GROUND} s={1.1} facing={-1} coat="#2c2f3a" hair="tuft" blink={blinkAt(F, 6)} mood="neutral" look={[-10, 12]} armR={sign > 0 && sign < 1 ? 70 + Math.sin(F * 0.8) * 5 : 20} elbowR={-30} holdR={sign > 0 && sign < 1 ? <g transform="scale(0.8)"><rect x={-5} y={-36} width={10} height={44} rx={3} fill="#2b4aa8" stroke={INK} strokeWidth={3} transform="rotate(30)" /></g> : undefined} />
        <rect x={1050} y={880} width={600} height={28} rx={6} fill="#8a6a4a" stroke={INK} strokeWidth={7} /><path d="M 1350,908 L 1350,1230" stroke={INK} strokeWidth={14} />
        <Napkin x={1350} y={850} s={0.55 + eout(ramp(F, W(45), W(46))) * 0.25} sign={sign} />
        <Glint x={1420} y={760} t={ramp(F, W(46), W(46) + 20)} r={60} />
      </g>
    );
  } },
  // 6a · every night he gives himself the injection — brave face, bedroom at night
  { from: T(47), to: T(55), z0: 1.1, z1: 1.2, fx: 1150, fy: 800, render: (f) => {
    const F = f + T(47), push = F > W(53) && F < W(54) + 10;
    return (
      <g transform={hand(F, 4)}>
        <Room f={F} night={1} lamp={0.8} desk={false} />
        <rect x={1300} y={1000} width={700} height={100} rx={14} fill="#4a3b5a" stroke={INK} strokeWidth={8} /><path d="M 1300,1100 L 1300,1230 M 2000,1100 L 2000,1230" stroke={INK} strokeWidth={12} />
        <Leo x={1100} y={GROUND} s={0.75} facing={1} blink={push ? 0.2 : blinkAt(F, 1)} mood={push ? "worried" : "neutral"} look={[10, 16]} headTilt={10} armR={push ? 20 : 40} elbowR={push ? 0 : -20} holdR={F > W(49) ? Pen : undefined} />
      </g>
    );
  } },
  // 6b · and the next day… he trains: dribbling through cones in the morning sun
  { from: T(55), to: T(60), z0: 1.02, z1: 1.08, fx: 1280, fy: 900, render: (f) => {
    const F = f + T(55), x = lerp(300, 1900, ramp(F, T(55), T(60) + 10));
    return (
      <g transform={hand(F)}>
        <Pitch f={F} night={0.15} />
        {[700, 1000, 1300, 1600].map((cx) => <path key={cx} d={`M ${cx - 30},${GROUND} L ${cx},${GROUND - 70} L ${cx + 30},${GROUND} Z`} fill="#ee8a2a" stroke={INK} strokeWidth={5} />)}
        <Leo x={x} y={GROUND + Math.sin(x / 150) * 0} s={0.7} facing={1} walk={F * 0.6} blink={blinkAt(F, 1)} mood="happy" look={[12, 10]} />
        <Ball x={x + 60} y={GROUND - 22 - Math.abs(Math.sin(F * 0.3)) * 20} r={24} rot={F * 14} />
      </g>
    );
  } },
  // 7 · that small boy… is Lionel Messi: a packed stadium; grown, the 10 on his back, he points both hands to the sky
  { from: T(60), to: T(66), z0: 1.0, z1: 1.1, fx: 1280, fy: 760, render: (f) => {
    const F = f + T(60), up = eout(ramp(F, W(64), W(65)));
    return (
      <g transform={hand(F)}>
        <Stadium f={F} flash={up * 0.6} />
        <Leo x={1280} y={GROUND} s={1.2} facing={-1} ten blink={blinkAt(F, 1)} mood={up > 0.5 ? "happy" : "neutral"} look={[0, lerp(0, -16, up)]} armL={lerp(-10, -165, up)} armR={lerp(10, 165, up)} headTilt={0} />
        <Glint x={1100} y={420} t={ramp(F, W(65), W(65) + 20)} r={80} />
      </g>
    );
  } },
  // 8 · eight Ballon d'Or (eight golden balls pop onto a shelf) — and a World Cup (a gold trophy rises)
  { from: T(66), to: T(73), z0: 1.02, z1: 1.08, fx: 1280, fy: 700, render: (f) => {
    const F = f + T(66);
    return (
      <g transform={hand(F)}>
        <Stadium f={F} />
        <rect width={VW} height={VH} fill="#05070d" opacity={0.3} />
        <rect x={200} y={600} width={2160} height={30} rx={6} fill="#6b5442" stroke={INK} strokeWidth={7} />
        {Array.from({ length: 8 }, (_, k) => { const t = pop(F, W(66) + k * 5, 10); return t > 0.01 && <g key={k} transform={`translate(${340 + k * 270} 550) scale(${t})`}><circle r={120} fill="url(#goldGlow)" opacity={0.5} style={{ mixBlendMode: "screen" }} /><circle r={46} fill={GOLD} stroke={INK} strokeWidth={6} /><path d="M -28,-18 Q 0,-36 28,-18 M -42,8 Q 0,-8 42,8 M -28,30 Q 0,20 28,30" stroke="#c99a2a" strokeWidth={5} fill="none" /></g>; })}
        <Cup x={1280} y={GROUND} s={1.4} k={eout(ramp(F, W(72) - 4, W(72) + 10))} />
      </g>
    );
  } },
  // 9 · what makes you different can be your strength: small and low, he weaves through three tall defenders, who stumble
  { from: T(73), to: T(82), z0: 1.02, z1: 1.07, fx: 1280, fy: 860, render: (f) => {
    const F = f + T(73), x = lerp(200, 2100, ramp(F, T(73), T(82)));
    return (
      <g transform={hand(F)}>
        <Pitch f={F} night={0.95} lights={1} goal />
        {[800, 1250, 1700].map((dx, k) => { const passed = x > dx; return <Figure key={k} x={dx} y={GROUND} s={1.15} facing={-1} coat="#5a5f70" hair={k === 1 ? "none" : "tuft"} blink={blinkAt(F, 7 + k)} mood={passed ? "surprised" : "neutral"} look={[-10, 14]} headTilt={passed ? 20 : 0} walk={passed ? 0.8 : 0} armL={passed ? -70 : -10} armR={passed ? 70 : 10} />; })}
        <Leo x={x} y={GROUND} s={0.95} ten facing={1} walk={F * 0.6} blink={blinkAt(F, 1)} mood="happy" look={[12, 10]} />
        <Ball x={x + 70} y={GROUND - 24} r={26} rot={F * 14} />
      </g>
    );
  } },
  // 10 · close-up: he holds the ball out — what do they tell you you can't do?
  { from: T(82), to: COMP_FRAMES, z0: 1.02, z1: 1.08, fx: 1250, fy: 620, render: (f) => {
    const F = f + T(82), up = eout(ramp(F, W(83), W(83) + 16));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.4} cx={1280} cy={600}><Stadium f={F} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.3} />
        <Leo x={1500} y={1640} s={2.6} facing={-1} ten blink={blinkAt(F, 1)} mood={F < W(85) ? "neutral" : "happy"} look={F < W(83) ? [10, -4] : [0, 0]}
          armR={lerp(20, 92, up)} elbowR={lerp(0, -30, up)} holdR={up > 0.05 ? <g transform={`translate(0 -30) scale(${up})`}><Ball x={0} y={0} r={36} /></g> : undefined} />
        <Glint x={1060} y={460} t={ramp(F, W(87), W(87) + 20)} r={60} />
      </g>
    );
  } },
];

export const MessiFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, COMP_FRAMES - 18, COMP_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#0d1124" }}>
      <Soundtrack total={COMP_FRAMES} voice={staticFile("projects/messi/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={COMP_FRAMES} amb="amb_room_tone" ambVol={0.45} sfx={SFX} />
      <Defs />
      <svg width={0} height={0} style={{ position: "absolute" }}><defs>
        <linearGradient id="lightCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffbe6" stopOpacity="0.45" /><stop offset="1" stopColor="#fffbe6" stopOpacity="0.05" /></linearGradient>
      </defs></svg>
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};
export { Leo, Stadium, Pitch, Ball, Cup, mix, rnd, eio, PAPER };
