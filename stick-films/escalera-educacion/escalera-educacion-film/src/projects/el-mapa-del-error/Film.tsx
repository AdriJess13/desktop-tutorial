import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, clamp01 } from "./kit";
import { CHUNKS, VOICE_END, WORDS, OLD_VOICE_END } from "./words";
import { unwarp, warp } from "./warp";

// "El mapa del error" (16:9, Spanish): learning from mistakes, acted out. Same cast: you (teal + tuft) and the teacher (plum + glasses).
// A maths test comes back full of red marks; you hide it in your backpack… then take it out again under your lamp, look at each mark
// (a magnifier lights them one by one), see why (a thought bubble: you rushing; a closed dusty book), practise until each mark turns
// into a green tick; the next test comes back with one small mark. The old test unfolds into a map: the red marks become pins on a
// dotted path to a flag. You end holding the old test up to the viewer. Story only, no statistic. No in-scene text (marks are drawn).
// Narration: ElevenLabs eleven_v4, voice Brian (nPczCjzI2devNBz1zQrb), take A (32.3 s), muxed at +15 frames.
// Key frames: "Examen" f17 · "entregas" f79 · "vuelve" f118 · "rojo" f147 · "sirves" f197 · "guardas" f245 · "mochila" f262 ·
// "olvidarlo" f298 · "Pero" f334 · "sacas" f377 · "Miras cada error" f423–445 · "Uno por uno" f469–481 · "Este… rápido" f505–531 ·
// "Este… repasar" f555–581 · "Cada error" f613 · "exactamente" f661 · "practicar" f687 · "siguiente examen" f723–736 ·
// "menos rojo" f781–790 · "Equivocarse" f814 · "perder" f848 · "mapa" f881 · "Entonces" f911 · "error" f949 · "hoy" f972 · voice ends f985.
export const FILM_FRAMES = OLD_VOICE_END + 100; // shot time (the ElevenLabs timing)
export const COMP_FRAMES = VOICE_END + 100; // composition length with the current narration

const SFX: Sfx[] = [
  [112, "sfx_paper", 0.45], [140, "sfx_reveal_hit", 0.3],
  [176, "sfx_whoosh", 0.1], [252, "sfx_paper", 0.4], [264, "sfx_zip", 0.45],
  [330, "sfx_reveal_hit", 0.35], [370, "sfx_zip", 0.4], [380, "sfx_paper", 0.45],
  [445, "sfx_heart_chime", 0.15], [469, "sfx_whoosh", 0.12], [481, "sfx_whoosh", 0.12],
  [505, "sfx_whoosh", 0.25], [555, "sfx_whoosh", 0.25],
  [640, "sfx_pencil", 0.4], [670, "sfx_pencil", 0.4], [700, "sfx_heart_chime", 0.25],
  [740, "sfx_paper", 0.45], [784, "sfx_heart_chime", 0.35],
  [818, "sfx_unfold", 0.5], [880, "sfx_reveal_hit", 0.3],
  [945, "sfx_paper", 0.35], [955, "sfx_heart_chime", 0.3],
];

const TEAL = "#1fae9c", PLUM = "#7a4a86", WARM = "#ffcf7a", PAPER = "#f6f1e6", DAY = "#dbe8ff", RED = "#d8443a", GREEN = "#3f9a5a", PACK = "#5b4a3b";
const GROUND = 1230;
const COATS = ["#6f8fb5", "#8a7a5c", "#5d8c74", "#9a6b8a", "#a58a5a"];

const hand = (F: number, a = 7) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3}) rotate(${Math.sin(F * 0.031) * 0.25} ${VW / 2} ${VH / 2})`;
const Scaled: React.FC<{ k: number; cx: number; cy: number; children: React.ReactNode }> = ({ k, cx, cy, children }) => (
  <g transform={`translate(${VW / 2} ${VH / 2}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>
);
const Motes: React.FC<{ f: number; n?: number; x: number; y: number; w: number; h: number; color?: string; seed?: string }> = ({ f, n = 24, x, y, w, h, color = "#fff3d6", seed = "m" }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: n }, (_, k) => {
      const px = x + ((rnd(seed + k) * w + f * (0.6 + rnd(seed + "v" + k) * 0.8)) % w);
      const py = y + ((rnd(seed + "y" + k) * h - f * (0.4 + rnd(seed + "u" + k) * 0.7) + h * 10) % h);
      return <circle key={k} cx={px} cy={py} r={2 + rnd(seed + "r" + k) * 3.5} fill={color} opacity={0.25 + 0.35 * Math.abs(Math.sin(f * 0.05 + k))} />;
    })}
  </g>
);

// ---------- the test paper (local space: 600 x 800 centred on the origin) ----------
const MARKS: [number, number][] = [[-150, -230], [140, -90], [-120, 70], [150, 230]];
const rows = Array.from({ length: 12 }, (_, k) => -320 + k * 56);
const XMark: React.FC<{ x: number; y: number; k: number; color?: string; r?: number }> = ({ x, y, k, color = RED, r = 34 }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`} stroke={color} strokeWidth={12} strokeLinecap="round"><path d={`M ${-r},${-r} L ${r},${r} M ${r},${-r} L ${-r},${r}`} /></g>
);
const Tick: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M -34,0 L -8,28 L 40,-34" fill="none" stroke={GREEN} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" /></g>
);
// marks: visibility 0..1 per mark; ticks: 0..1 per mark (a tick replaces the X); glow: which mark is lit
const Exam: React.FC<{ marks?: number[]; ticks?: number[]; glow?: number[]; one?: number }> = ({ marks = [1, 1, 1, 1], ticks = [0, 0, 0, 0], glow = [0, 0, 0, 0], one = 0 }) => (
  <g>
    <rect x={-300} y={-400} width={600} height={800} rx={10} fill={PAPER} stroke={INK} strokeWidth={8} />
    <rect x={-240} y={-370} width={260} height={22} rx={6} fill="#c9bfa8" />
    {rows.map((y, k) => <line key={k} x1={-240} y1={y} x2={k % 3 === 2 ? 60 : 200} y2={y} stroke="#cfc6b2" strokeWidth={7} strokeLinecap="round" />)}
    {MARKS.map(([x, y], i) => (
      <g key={i}>
        {glow[i] > 0.01 && <circle cx={x} cy={y} r={90} fill="url(#markGlow)" opacity={glow[i]} style={{ mixBlendMode: "multiply" }} />}
        <XMark x={x} y={y} k={marks[i] * (1 - ticks[i])} />
        <Tick x={x} y={y} k={ticks[i]} />
      </g>
    ))}
    <XMark x={150} y={230} k={one} r={22} />
  </g>
);
// the same paper as a map: dark parchment, the marks are pins, a dotted path runs between them to a flag
const PATH = "M -200,330 C -60,330 -40,230 150,230 C 300,230 40,120 -120,70 C -280,20 20,-60 140,-90 C 280,-120 -40,-200 -150,-230 C -240,-260 -60,-330 120,-330";
const MapPaper: React.FC<{ path: number; flag: number; walker?: number; F: number }> = ({ path, flag, walker = -1, F }) => (
  <g>
    <rect x={-300} y={-400} width={600} height={800} rx={10} fill="#e9dcc0" stroke={INK} strokeWidth={8} />
    {Array.from({ length: 6 }, (_, k) => <path key={k} d={`M ${-300},${-300 + k * 140} q 150,${30 * (k % 2 ? 1 : -1)} 300,0 t 300,0`} fill="none" stroke="#d6c7a6" strokeWidth={5} />)}
    <path d={PATH} fill="none" stroke="#7a5a3a" strokeWidth={9} strokeDasharray="4 22" strokeLinecap="round" pathLength={1} style={{ strokeDasharray: undefined }} opacity={0} />
    <path d={PATH} fill="none" stroke="#7a5a3a" strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={`${path} 1`} opacity={0.85} />
    {MARKS.map(([x, y], i) => (
      <g key={i} transform={`translate(${x} ${y - 30})`}>
        <path d="M 0,30 C -26,-6 -26,-40 0,-40 C 26,-40 26,-6 0,30 Z" fill={RED} stroke={INK} strokeWidth={5} />
        <circle cx={0} cy={-16} r={9} fill={PAPER} />
      </g>
    ))}
    {flag > 0.01 && (
      <g transform={`translate(120 -330) scale(${flag})`}>
        <line x1={0} y1={0} x2={0} y2={-110} stroke={INK} strokeWidth={7} strokeLinecap="round" />
        <path d={`M 0,-110 L ${70 + Math.sin(F * 0.3) * 6},-90 L 0,-66 Z`} fill={GREEN} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <circle r={60} fill="url(#markGlow)" opacity={0.6} style={{ mixBlendMode: "screen" }} />
      </g>
    )}
    {walker >= 0 && <Figure x={-200 + walker * 0} y={330} s={0.18} facing={1} coat={TEAL} hair="tuft" mood="happy" walk={F * 0.5} />}
  </g>
);

// ---------- sets ----------
const Classroom: React.FC<{ f: number; light?: number; blur?: number }> = ({ f, light = 1, blur = 0 }) => (
  <g filter={blur ? "url(#dof)" : undefined}>
    <rect width={VW} height={VH} fill="#252c42" />
    {Array.from({ length: 27 }, (_, k) => <line key={k} x1={k * 96 + 12} y1={0} x2={k * 96 + 12} y2={GROUND} stroke="#2a3149" strokeWidth={6} />)}
    <rect x={100} y={220} width={420} height={520} rx={8} fill={mix("#7f93b8", DAY, light)} stroke={INK} strokeWidth={10} />
    <path d="M 310,220 L 310,740 M 100,480 L 520,480" stroke={INK} strokeWidth={8} />
    <rect x={1520} y={250} width={880} height={520} rx={10} fill="#1f3a33" stroke={INK} strokeWidth={10} />
    <g stroke="#d8e2d8" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.7}><path d="M 1640,420 l 120,0 m -60,-60 l 0,120" /><path d="M 1840,420 l 120,0 m -120,40 l 120,0" /><path d="M 2040,360 q 60,-40 100,10 q 20,60 -80,120 l 120,0" /></g>
    <rect x={1520} y={770} width={880} height={22} fill="#3b3243" stroke={INK} strokeWidth={6} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1a1f30" />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <g style={{ mixBlendMode: "screen" }} opacity={light}><path d={`M 100,220 L 520,220 L 1500,${GROUND + 40} L 500,${GROUND + 40} Z`} fill="url(#dayCone)" /></g>
    <Motes f={f} x={200} y={260} w={1400} h={900} seed="class" color="#eaf2ff" />
  </g>
);
// your room at night; the desk lamp is the one light (lamp 0..1)
const Bedroom: React.FC<{ f: number; lamp?: number }> = ({ f, lamp = 1 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#191624", "#2c2433", lamp)} />
    {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke={mix("#1d1a28", "#31283a", lamp)} strokeWidth={10} />)}
    <rect x={1900} y={220} width={520} height={360} fill="#141830" stroke={INK} strokeWidth={12} />
    <circle cx={2280} cy={310} r={36} fill="#e8e6d6" opacity={0.8} />
    <path d="M 2160,220 L 2160,580 M 1900,400 L 2420,400" stroke={INK} strokeWidth={9} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1b1621" />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    {/* desk + lamp */}
    <rect x={980} y={880} width={900} height={30} rx={6} fill="#6b5442" stroke={INK} strokeWidth={7} />
    <path d="M 1020,910 L 1020,1230 M 1840,910 L 1840,1230" stroke={INK} strokeWidth={12} />
    <path d="M 1760,880 L 1760,620 L 1660,560" fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 1590,520 L 1720,520 L 1690,600 L 1620,600 Z" fill="#3d5a52" stroke={INK} strokeWidth={7} strokeLinejoin="round" transform="rotate(16 1655 560)" />
    <g style={{ mixBlendMode: "screen" }} opacity={lamp}>
      <path d="M 1610,600 L 1700,610 L 1900,890 L 1040,890 Z" fill="url(#lampCone)" />
      <ellipse cx={1440} cy={884} rx={480} ry={40} fill="url(#lampPool)" />
      <circle cx={1300} cy={700} r={700} fill="url(#lampPool)" opacity={0.6} />
    </g>
    <Motes f={f} x={900} y={400} w={1100} h={600} seed="room" n={lamp > 0.3 ? 22 : 8} />
  </g>
);
const Backpack: React.FC<{ x: number; y: number; s?: number; open?: number }> = ({ x, y, s = 1, open = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-80} y={-220} width={160} height={220} rx={40} fill={PACK} stroke={INK} strokeWidth={7} />
    <path d={`M -64,-170 Q 0,${-196 - open * 30} 64,-170`} fill="none" stroke={INK} strokeWidth={6} />
    <rect x={-56} y={-110} width={112} height={70} rx={14} fill={mix(PACK, "#000000", 0.25)} stroke={INK} strokeWidth={5} />
  </g>
);
const CLOUD = "M -170,40 a 80,80 0 0 1 90,-110 a 90,90 0 0 1 160,-10 a 80,80 0 0 1 90,110 a 70,70 0 0 1 -40,120 a 90,90 0 0 1 -150,30 a 90,90 0 0 1 -140,-30 a 70,70 0 0 1 -10,-110 z";

const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;
const Teacher: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={PLUM} glasses hair="bun" hairColor="#8c8c94" />;
const MiniExam: React.FC<{ s?: number; one?: boolean; rot?: number }> = ({ s = 0.16, one, rot = -8 }) => (
  <g transform={`rotate(${rot}) translate(0 -40) scale(${s})`}>{one ? <Exam marks={[0, 0, 0, 0]} one={1} /> : <Exam />}</g>
);
const SideDesk: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={50} y={-190} width={190} height={18} rx={4} fill="#6b5442" stroke={INK} strokeWidth={6} />
    <path d="M 70,-172 L 70,0 M 220,-172 L 220,0" stroke={INK} strokeWidth={9} />
  </g>
);

const SHOTS: ShotDef[] = [
  // 1 · wide: maths test. You hand it in; the teacher walks over and lays it back on your desk
  { from: 0, to: 128, z0: 1.02, z1: 1.08, fx: 1000, fy: 860, render: (f) => {
    const tx = keys(f, [[0, 1700], [80, 1700], [110, 1210]]);
    const give = eout(ramp(f, 108, 120));
    return (
      <g transform={hand(f)}>
        <Classroom f={f} />
        {[[300, 1060, 0.82], [680, 1060, 0.82]].map(([x, y, s], i) => <g key={i}><Figure x={x} y={y} s={s} facing={1} coat={COATS[i]} hair={i ? "bun" : "tuft"} hairColor="#4a3a30" blink={blinkAt(f, i + 3)} look={[8, -2]} /><SideDesk x={x} y={y} s={s} /></g>)}
        <You x={820} y={1250} s={1.05} facing={1} blink={blinkAt(f, 1)} mood={f < 60 ? "neutral" : "worried"} look={f > 90 ? [10, -4] : [8, 6]} />
        <SideDesk x={820} y={1250} s={1.05} />
        {give > 0.98 && <g transform="translate(990 1052) scale(0.2 0.06)"><Exam /></g>}
        <Teacher x={tx} y={GROUND} s={1.15} facing={-1} walk={f > 80 && f < 110 ? f * 0.35 : 0} mood="neutral" blink={blinkAt(f, 9)}
          armR={keys(f, [[100, 20], [112, 75]])} elbowR={keys(f, [[100, 0], [112, -20]])} holdR={give < 0.98 ? <MiniExam s={0.15} /> : undefined} />
      </g>
    );
  } },
  // 2 · insert: the test fills the frame; the red marks stamp on, one after another
  { from: 128, to: 174, z0: 1.0, z1: 1.06, fx: 1280, fy: 700, render: (f) => {
    const F = f + 128;
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#5a4636" />
        {Array.from({ length: 10 }, (_, k) => <line key={k} x1={0} y1={k * 150} x2={VW} y2={k * 150 + 40} stroke="#4e3c2f" strokeWidth={8} />)}
        <g style={{ mixBlendMode: "screen" }}><circle cx={900} cy={500} r={1100} fill="url(#dayPool)" /></g>
        <g transform="translate(1280 690) rotate(-4) scale(1.45)"><Exam marks={MARKS.map((_, i) => pop(F, 134 + i * 6, 6))} /></g>
      </g>
    );
  } },
  // 3 · close-up: you feel you're no good at this. Head down, the light drains
  { from: 174, to: 236, z0: 1.04, z1: 1.1, fx: 1250, fy: 560, render: (f) => {
    const F = f + 174;
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.7} cx={900} cy={560}><Classroom f={F} light={keys(F, [[174, 1], [225, 0.3]])} blur={9} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={keys(F, [[174, 0], [225, 0.35]])} />
        <You x={1250} y={1640} s={2.6} facing={1} blink={blinkAt(F, 1)} mood="sad" look={[6, 16]} headTilt={keys(F, [[180, 0], [205, 12]])}
          armR={64} elbowR={-50} holdR={<MiniExam s={0.17} />} bob={-keys(F, [[180, 0], [205, -10]])} />
      </g>
    );
  } },
  // 4 · night, your room: you stuff it into the backpack and zip it shut. You turn away. 2-frame dip before "Pero"
  { from: 236, to: 332, z0: 1.02, z1: 1.08, fx: 1200, fy: 860, render: (f) => {
    const F = f + 236;
    const into = eio(ramp(F, 244, 260));
    const turned = F > 292;
    return (
      <g transform={hand(F)}>
        <Bedroom f={F} lamp={keys(F, [[236, 0.8], [300, 0.35]])} />
        <Backpack x={1520} y={880} s={1.1} open={1 - ramp(F, 260, 268)} />
        <You x={1150} y={GROUND} s={1.25} facing={turned ? -1 : 1} blink={blinkAt(F, 1)} mood={turned ? "sad" : "worried"} look={turned ? [6, 8] : [10, 10]}
          armR={turned ? 10 : lerp(60, 80, into)} elbowR={turned ? 0 : lerp(-40, -10, into)} />
        {into < 1 && !turned && <g transform={`translate(${lerp(1300, 1520, into)} ${lerp(980, 760, into)}) rotate(${lerp(-10, 80, into)}) scale(${0.2 * (1 - into * 0.6)})`}><Exam /></g>}
        {F >= 330 && <rect width={VW} height={VH} fill="#000" />}
      </g>
    );
  } },
  // 5 · but this time: lamp on, you turn back, unzip, and take the test out again
  { from: 332, to: 422, z0: 1.03, z1: 1.1, fx: 1300, fy: 780, render: (f) => {
    const F = f + 332;
    const lamp = keys(F, [[332, 0.3], [340, 1]]);
    const out = eout(ramp(F, 372, 390));
    return (
      <g transform={hand(F)}>
        <Bedroom f={F} lamp={lamp} />
        <Backpack x={1520} y={880} s={1.1} open={ramp(F, 362, 372)} />
        <You x={1150} y={GROUND} s={1.25} facing={1} blink={blinkAt(F, 1)} mood={F < 350 ? "neutral" : F < 390 ? "neutral" : "worried"} look={[10, 8]}
          armR={keys(F, [[350, 10], [366, 80], [390, 64]])} elbowR={keys(F, [[350, 0], [366, -10], [390, -50]])}
          holdR={out > 0.02 ? <MiniExam s={0.17 * out + 0.03} /> : undefined} />
      </g>
    );
  } },
  // 6 · insert under the lamp: a magnifier passes over each mistake, one by one
  { from: 422, to: 500, z0: 1.02, z1: 1.08, fx: 1280, fy: 700, render: (f) => {
    const F = f + 422;
    const stops = [440, 466, 478, 492];
    const idx = stops.filter((s) => F >= s).length - 1;
    const prev = Math.max(0, idx), next = Math.min(3, idx + 1);
    const t = idx < 0 ? 0 : eio(ramp(F, stops[prev] + 4, stops[next] ?? stops[prev] + 4));
    const [mx, my] = idx < 0 ? [-400, -500] : [lerp(MARKS[prev][0], MARKS[next][0], idx === 3 ? 0 : t), lerp(MARKS[prev][1], MARKS[next][1], idx === 3 ? 0 : t)];
    const glow = MARKS.map((_, i) => (F >= stops[i] ? 1 : 0) * (0.5 + 0.5 * Math.sin((F - stops[i]) * 0.2)));
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#5a4636" />
        {Array.from({ length: 10 }, (_, k) => <line key={k} x1={0} y1={k * 150} x2={VW} y2={k * 150 + 40} stroke="#4e3c2f" strokeWidth={8} />)}
        <g style={{ mixBlendMode: "screen" }}><circle cx={1300} cy={600} r={900} fill="url(#lampPool)" /></g>
        <g transform="translate(1280 690) rotate(-3) scale(1.45)">
          <Exam glow={glow} />
          <g transform={`translate(${lerp(-500, mx, eout(ramp(F, 422, 440)))} ${lerp(-500, my, eout(ramp(F, 422, 440)))})`}>
            <circle r={78} fill="#dff3ff" opacity={0.25} stroke={INK} strokeWidth={10} />
            <path d="M 55,55 L 150,150" stroke={INK} strokeWidth={22} strokeLinecap="round" />
            <path d="M 55,55 L 150,150" stroke="#6b5442" strokeWidth={12} strokeLinecap="round" />
          </g>
        </g>
      </g>
    );
  } },
  // 7 · why each one: mark 1 — a thought of you rushing; mark 2 — a closed, dusty book you never revised
  { from: 500, to: 610, z0: 1.02, z1: 1.07, fx: 1280, fy: 700, render: (f) => {
    const F = f + 500;
    const which = F < 552 ? 0 : 1;
    const b = which === 0 ? pop(F, 502, 10) : pop(F, 553, 10);
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#5a4636" />
        {Array.from({ length: 10 }, (_, k) => <line key={k} x1={0} y1={k * 150} x2={VW} y2={k * 150 + 40} stroke="#4e3c2f" strokeWidth={8} />)}
        <g style={{ mixBlendMode: "screen" }}><circle cx={900} cy={600} r={900} fill="url(#lampPool)" /></g>
        <g transform="translate(760 700) rotate(-3) scale(1.25)"><Exam glow={[which === 0 ? 1 : 0, which === 1 ? 1 : 0, 0, 0]} /></g>
        {/* a dotted line from the mark to the thought */}
        <path d={which === 0 ? "M 600,420 Q 1100,260 1500,420" : "M 950,590 Q 1250,520 1500,560"} fill="none" stroke={PAPER} strokeWidth={8} strokeDasharray="6 22" strokeLinecap="round" opacity={b} />
        {b > 0.01 && (
          <g transform={`translate(1880 640) scale(${b * 2.2})`}>
            <path d={CLOUD} fill={PAPER} stroke={INK} strokeWidth={5} />
            {which === 0 ? (
              <g>
                <Figure x={0} y={90} s={0.3} facing={1} coat={TEAL} hair="tuft" mood="surprised" walk={F * 0.9} />
                {[0, 1, 2].map((k) => <line key={k} x1={-90 - k * 8} y1={-10 + k * 26} x2={-40 - k * 8} y2={-10 + k * 26} stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={0.6} />)}
              </g>
            ) : (
              <g>
                <g transform="translate(0 60) scale(0.6)">
                  <rect x={-100} y={-52} width={200} height={52} rx={7} fill="#4b6a8a" stroke={INK} strokeWidth={6} />
                  <rect x={-70} y={-41} width={162} height={30} fill="#efe8d8" stroke={INK} strokeWidth={3.5} />
                </g>
                {Array.from({ length: 6 }, (_, k) => <circle key={k} cx={-50 + k * 20} cy={20 - ((F * 0.6 + k * 9) % 40)} r={6} fill="#9a9aa8" opacity={0.6} />)}
              </g>
            )}
          </g>
        )}
      </g>
    );
  } },
  // 8 · each mistake tells you what to practise: you write at your desk; on the paper the marks turn into ticks
  { from: 610, to: 716, z0: 1.02, z1: 1.08, fx: 1300, fy: 760, render: (f) => {
    const F = f + 610;
    const ticks = MARKS.map((_, i) => pop(F, 655 + i * 12, 10));
    const writing = F > 630 && F < 706;
    return (
      <g transform={hand(F)}>
        <Bedroom f={F} />
        <g transform="translate(1580 872) scale(0.34 0.1)"><Exam ticks={ticks} /></g>
        <g transform="translate(1300 864)"><rect x={-110} y={-14} width={220} height={18} rx={4} fill={PAPER} stroke={INK} strokeWidth={5} /></g>
        <You x={1100} y={GROUND} s={1.25} facing={1} blink={blinkAt(F, 1)} mood={F < 680 ? "neutral" : "happy"} look={[10, 14]}
          armR={writing ? 64 + Math.sin(F * 0.9) * 6 : 30} elbowR={writing ? -20 + Math.cos(F * 0.8) * 8 : 0}
          holdR={<rect x={-5} y={-36} width={10} height={44} rx={3} fill="#e8b84a" stroke={INK} strokeWidth={3} transform="rotate(30)" />} />
        {/* the paper, held up close in the corner so the ticks read */}
        <g transform={`translate(2120 520) rotate(6) scale(0.62)`}><Exam ticks={ticks} /></g>
        {ticks.map((t, i) => <Glint key={i} x={2120 + MARKS[i][0] * 0.62} y={520 + MARKS[i][1] * 0.62} t={ramp(F, 655 + i * 12, 672 + i * 12)} r={40} />)}
      </g>
    );
  } },
  // 9 · the next test comes back with less red: you hold it up, one small mark
  { from: 716, to: 810, z0: 1.03, z1: 1.09, fx: 1300, fy: 620, render: (f) => {
    const F = f + 716;
    const up = eout(ramp(F, 742, 760));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.6} cx={1000} cy={600}><Classroom f={F} blur={9} /></Scaled>
        <You x={1500} y={1640} s={2.6} facing={-1} blink={blinkAt(F, 1)} mood={F < 776 ? "surprised" : "happy"} look={F < 776 ? [12, -2] : [0, 0]}
          armR={lerp(20, 95, up)} elbowR={lerp(0, -30, up)} holdR={<g transform="translate(-10 -110)"><g transform="scale(-1 1)"><g transform="scale(0.32)"><Exam marks={[0, 0, 0, 0]} one={1} /></g></g></g>} />
        <Glint x={1060} y={500} t={ramp(F, 780, 800)} r={60} />
      </g>
    );
  } },
  // 10 · making mistakes isn't losing. It's the map: the old test unfolds into a map, the marks become pins, a path runs to a flag
  { from: 810, to: 908, z0: 1.02, z1: 1.08, fx: 1280, fy: 700, render: (f) => {
    const F = f + 810;
    const flip = eio(ramp(F, 816, 840));
    const sx = Math.cos(flip * Math.PI);
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#1b1730" />
        <g style={{ mixBlendMode: "screen" }}><circle cx={1280} cy={700} r={1000} fill="url(#lampPool)" /></g>
        <Motes f={F} x={0} y={0} w={VW} h={VH} n={30} seed="map" />
        <g transform={`translate(1280 640) scale(${1.2 * Math.abs(sx) + 0.001} 1.2) rotate(${lerp(-3, 0, flip)})`}>
          {flip < 0.5 ? <Exam /> : <MapPaper path={ramp(F, 842, 880)} flag={pop(F, 878, 12)} F={F} />}
        </g>
        <Glint x={1280 + 120 * 1.2} y={640 - 440 * 1.2} t={ramp(F, 880, 900)} r={60} />
      </g>
    );
  } },
  // 11 · close-up: you hold the old test up to the viewer and smile. Which mistake will you look at today?
  { from: 908, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1250, fy: 620, render: (f) => {
    const F = f + 908;
    const up = eout(ramp(F, 938, 952));
    return (
      <g transform={hand(F, 5)}>
        <Bedroom f={F} />
        <rect width={VW} height={VH} fill="#05070d" opacity={0.15} />
        <You x={1450} y={1640} s={2.6} facing={-1} blink={blinkAt(F, 1)} mood={F < 930 ? "neutral" : "happy"} look={F < 925 ? [10, -4] : [0, 0]}
          armR={lerp(20, 95, up)} elbowR={lerp(0, -30, up)} holdR={up > 0.05 ? <g transform="translate(-10 -110)"><g transform={`scale(${-0.32 * up} ${0.32 * up})`}><Exam /></g></g> : undefined} />
        <Glint x={980} y={500} t={ramp(F, 952, 972)} r={60} />
      </g>
    );
  } },
];

export const MapaFilm: React.FC = () => {
  const f = useCurrentFrame();
  const g = warp(f);
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, COMP_FRAMES - 18, COMP_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#1a1f30" }}>
      <Soundtrack total={COMP_FRAMES} voice={staticFile("projects/el-mapa-del-error/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={COMP_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX.map(([a, n, v]) => [unwarp(a), n, v] as Sfx)} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <filter id="dof"><feGaussianBlur stdDeviation="8" /></filter>
          <linearGradient id="dayCone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={DAY} stopOpacity="0.38" /><stop offset="1" stopColor={DAY} stopOpacity="0.04" /></linearGradient>
          <radialGradient id="dayPool"><stop offset="0" stopColor={DAY} stopOpacity="0.22" /><stop offset="1" stopColor={DAY} stopOpacity="0" /></radialGradient>
          <linearGradient id="lampCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={WARM} stopOpacity="0.5" /><stop offset="1" stopColor={WARM} stopOpacity="0.08" /></linearGradient>
          <radialGradient id="lampPool"><stop offset="0" stopColor={WARM} stopOpacity="0.28" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
          <radialGradient id="markGlow"><stop offset="0" stopColor="#ffe08a" stopOpacity="0.9" /><stop offset="1" stopColor="#ffe08a" stopOpacity="0" /></radialGradient>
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
