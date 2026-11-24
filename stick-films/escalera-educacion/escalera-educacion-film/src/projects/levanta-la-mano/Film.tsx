import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "./kit";
import { CHUNKS, VOICE_END, WORDS, OLD_VOICE_END } from "./words";
import { unwarp, warp } from "./warp";

// "Levanta la mano" (16:9, Spanish): asking in class, acted out. Same cast: you (teal + tuft). A teacher in a plum cardigan
// with glasses fills the board with scribbles; you don't get it, almost raise your hand, imagine the class laughing, stay quiet.
// Today you breathe and raise it. Silence… then one hand goes up, another, another. The teacher redraws it simply.
// You end raising your hand a little towards the viewer. Story only, no statistic. No in-scene text.
// Narration: ElevenLabs eleven_v4, voice Brian (nPczCjzI2devNBz1zQrb), take A (32.4 s), muxed at +15 frames.
// Key frames: "clase" f34 · "profe" f65 · "nada" f145 · "preguntar" f183 · "Pero" f214 · "ríen" f251 · "Miras" f279 ·
// "Todos" f325 · "callado" f394 · "otra vez" f425–435 · "Hoy" f466 · "respiras" f485 · "levantas la mano" f530–543 ·
// "pregunta" f581 · "Silencio" f617 · "otra mano" f689–699 · "otra" f740 · "otra" f766 · "Nadie" f795 · "valiente" f869 ·
// "Entonces" f907 · "pregunta" f941 · voice ends f987.
export const FILM_FRAMES = OLD_VOICE_END + 100; // shot time (the ElevenLabs timing)
export const COMP_FRAMES = VOICE_END + 100; // composition length with the current narration

const SFX: Sfx[] = [
  [68, "sfx_chalk", 0.35], [110, "sfx_chalk", 0.3],
  [183, "sfx_hand", 0.2], [238, "sfx_giggle", 0.5],
  [279, "sfx_whoosh", 0.12], [425, "sfx_whoosh", 0.1],
  [478, "sfx_breath", 0.45], [530, "sfx_hand", 0.5],
  [612, "sfx_clock_tick", 0.35],
  [697, "sfx_hand", 0.45], [738, "sfx_hand", 0.45], [764, "sfx_hand", 0.45], [776, "sfx_hand", 0.3],
  [800, "sfx_chalk", 0.35], [830, "sfx_chalk", 0.3], [868, "sfx_heart_chime", 0.35],
  [940, "sfx_whoosh", 0.15], [950, "sfx_heart_chime", 0.3],
];

const TEAL = "#1fae9c", PLUM = "#7a4a86", WARM = "#ffcf7a", PAPER = "#f6f1e6", DAY = "#dbe8ff";
const GROUND = 1230;
const COATS = ["#6f8fb5", "#8a7a5c", "#5d8c74", "#9a6b8a", "#a58a5a"];

const hand = (F: number, a = 7) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3}) rotate(${Math.sin(F * 0.031) * 0.25} ${VW / 2} ${VH / 2})`;
const Scaled: React.FC<{ k: number; cx: number; cy: number; children: React.ReactNode }> = ({ k, cx, cy, children }) => (
  <g transform={`translate(${VW / 2} ${VH / 2}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>
);
const Motes: React.FC<{ f: number; n?: number; x: number; y: number; w: number; h: number; color?: string; seed?: string }> = ({ f, n = 26, x, y, w, h, color = "#eaf2ff", seed = "m" }) => (
  <g style={{ mixBlendMode: "screen" }}>
    {Array.from({ length: n }, (_, k) => {
      const px = x + ((rnd(seed + k) * w + f * (0.6 + rnd(seed + "v" + k) * 0.8)) % w);
      const py = y + ((rnd(seed + "y" + k) * h - f * (0.4 + rnd(seed + "u" + k) * 0.7) + h * 10) % h);
      return <circle key={k} cx={px} cy={py} r={2 + rnd(seed + "r" + k) * 3.5} fill={color} opacity={0.25 + 0.35 * Math.abs(Math.sin(f * 0.05 + k))} />;
    })}
  </g>
);

// ---------- the board: messy scribbles that grow, later wiped and redrawn simply ----------
const MESS = [
  "M 1620,360 q 40,-60 80,0 t 80,0 t 80,0", "M 1620,470 l 120,0 m -60,-40 l 0,80", "M 1800,450 q 30,60 70,-10 q 40,-70 80,20 l 60,-40",
  "M 2060,360 l 90,90 m 0,-90 l -90,90", "M 1640,580 q 60,-40 120,20 q 60,60 120,-30 q 60,-80 140,0", "M 2120,560 a 50,40 0 1 0 100,0 a 50,40 0 1 0 -100,0",
  "M 1700,660 l 300,0 m -260,-20 l 0,40 m 80,-40 l 0,40 m 80,-40 l 0,40", "M 2060,650 q 40,-40 80,0 q 40,40 80,0",
];
const SIMPLE = ["M 1720,500 a 90,90 0 1 0 180,0 a 90,90 0 1 0 -180,0", "M 1960,500 l 160,0 m -50,-40 l 50,40 l -50,40", "M 2160,440 l 60,60 l 60,-60 l -60,-60 z"];
const Board: React.FC<{ mess: number; wipe: number; simple: number }> = ({ mess, wipe, simple }) => (
  <g>
    <rect x={1520} y={250} width={880} height={520} rx={10} fill="#1f3a33" stroke={INK} strokeWidth={10} />
    <g stroke="#d8e2d8" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.8 * (1 - wipe)}>
      {MESS.map((d, i) => { const t = ramp(mess * MESS.length, i, i + 1); return t > 0 ? <path key={i} d={d} pathLength={1} strokeDasharray={`${t} 1`} /> : null; })}
    </g>
    {wipe > 0 && wipe < 1 && <rect x={1520 + 880 * wipe - 60} y={260} width={120} height={500} fill="#2a4a42" opacity={0.6} />}
    <g stroke="#f2f6ef" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {SIMPLE.map((d, i) => { const t = ramp(simple * SIMPLE.length, i, i + 1); return t > 0 ? <path key={i} d={d} pathLength={1} strokeDasharray={`${t} 1`} /> : null; })}
    </g>
    <rect x={1520} y={770} width={880} height={22} fill="#3b3243" stroke={INK} strokeWidth={6} />
  </g>
);
const Chalk = <rect x={-6} y={-14} width={12} height={26} rx={3} fill="#f2f2ea" stroke={INK} strokeWidth={3} />;
const Clock: React.FC<{ x: number; y: number; sec: number }> = ({ x, y, sec }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={58} fill={PAPER} stroke={INK} strokeWidth={7} />
    <line x1={0} y1={0} x2={0} y2={-26} stroke={INK} strokeWidth={7} strokeLinecap="round" transform="rotate(300)" />
    <line x1={0} y1={0} x2={0} y2={-38} stroke={INK} strokeWidth={5} strokeLinecap="round" transform="rotate(60)" />
    <line x1={0} y1={8} x2={0} y2={-46} stroke="#c8473c" strokeWidth={3} strokeLinecap="round" transform={`rotate(${sec * 6})`} />
    <circle r={6} fill={INK} />
  </g>
);

// the room: window on the left (the one light), board on the right, a wall clock
const Room: React.FC<{ f: number; light?: number; warm?: number; board: { mess: number; wipe: number; simple: number }; clockSec?: number; blur?: number }> = ({ f, light = 1, warm = 0, board, clockSec, blur = 0 }) => (
  <g filter={blur ? "url(#dof)" : undefined}>
    <rect width={VW} height={VH} fill={mix("#252c42", "#2e2a3a", warm)} />
    {Array.from({ length: 27 }, (_, k) => <line key={k} x1={k * 96 + 12} y1={0} x2={k * 96 + 12} y2={GROUND} stroke="#2a3149" strokeWidth={6} />)}
    <rect x={100} y={220} width={420} height={520} rx={8} fill={mix("#7f93b8", DAY, light)} stroke={INK} strokeWidth={10} />
    <path d="M 310,220 L 310,740 M 100,480 L 520,480" stroke={INK} strokeWidth={8} />
    <Board {...board} />
    <Clock x={1180} y={240} sec={clockSec ?? f * 0.2} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1a1f30" />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <g style={{ mixBlendMode: "screen" }} opacity={light}>
      <path d={`M 100,220 L 520,220 L 1500,${GROUND + 40} L 500,${GROUND + 40} Z`} fill={warm > 0.5 ? "url(#warmCone)" : "url(#dayCone)"} />
    </g>
    <Motes f={f} x={200} y={260} w={1400} h={900} seed="class" />
  </g>
);
// a small desk in front of a student who faces right
const SideDesk: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={50} y={-190} width={190} height={18} rx={4} fill="#6b5442" stroke={INK} strokeWidth={6} />
    <path d="M 70,-172 L 70,0 M 220,-172 L 220,0" stroke={INK} strokeWidth={9} />
  </g>
);

// seats: back row then front row; index 4 is you
const SEATS = [
  { x: 300, y: 1060, s: 0.82 }, { x: 680, y: 1060, s: 0.82 }, { x: 1060, y: 1060, s: 0.82 },
  { x: 420, y: 1250, s: 1.0 }, { x: 820, y: 1250, s: 1.0 }, { x: 1200, y: 1250, s: 1.0 },
];
const YOU = 4;
// the order classmates raise their hands after you, with the frame each goes up
const RAISE: Record<number, number> = { 1: 697, 5: 738, 0: 764, 2: 776, 3: 782 };

const Teacher: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={PLUM} glasses hair="bun" hairColor="#8c8c94" />;

// the whole class, wide. `you` overrides your figure's props; `others(i)` gives classmates' props
const Class: React.FC<{ F: number; you: Partial<FigureProps>; others?: (i: number) => Partial<FigureProps>; sink?: number }> = ({ F, you, others, sink = 0 }) => (
  <g>
    {SEATS.map((st, i) => {
      const y = st.y + (i === YOU ? sink : 0);
      const p = i === YOU ? you : others ? others(i) : {};
      return (
        <g key={i}>
          <Figure x={st.x} y={y} s={st.s} facing={1} coat={i === YOU ? TEAL : COATS[i % COATS.length]} hair={i === YOU ? "tuft" : i % 2 ? "bun" : "tuft"} hairColor="#4a3a30"
            blink={blinkAt(F, i + 1)} mood="neutral" look={[8, -2]} {...p} />
          <SideDesk x={st.x} y={st.y} s={st.s} />
        </g>
      );
    })}
  </g>
);
const UP = { armR: 150, elbowR: 22 };
const upK = (F: number, at: number) => eout(ramp(F, at - 4, at + 4));

const CLOUD = "M -170,40 a 80,80 0 0 1 90,-110 a 90,90 0 0 1 160,-10 a 80,80 0 0 1 90,110 a 70,70 0 0 1 -40,120 a 90,90 0 0 1 -150,30 a 90,90 0 0 1 -140,-30 a 70,70 0 0 1 -10,-110 z";

const SHOTS: ShotDef[] = [
  // 1 · wide: the class; the teacher fills the board with scribbles; you don't get any of it
  { from: 0, to: 168, z0: 1.02, z1: 1.09, fx: 1100, fy: 800, render: (f) => {
    const writing = f > 64 && f < 150;
    return (
      <g transform={hand(f)}>
        <Room f={f} board={{ mess: ramp(f, 66, 150), wipe: 0, simple: 0 }} />
        <Teacher x={1530} y={GROUND} s={1.15} facing={1} mood="neutral" blink={blinkAt(f, 9)}
          armR={writing ? 140 + Math.sin(f * 0.6) * 12 : 30} elbowR={writing ? -20 + Math.cos(f * 0.5) * 14 : 0} holdR={Chalk} />
        <Class F={f} you={{ mood: f < 120 ? "neutral" : "worried", sweat: ramp(f, 130, 150), look: [10, -6] }} />
      </g>
    );
  } },
  // 2 · close-up: you want to ask; your hand twitches up… then you picture the class laughing
  { from: 168, to: 275, z0: 1.03, z1: 1.1, fx: 1300, fy: 600, render: (f) => {
    const F = f + 168;
    const lift = keys(F, [[176, 0], [190, 1], [210, 1], [222, 0]]);
    const bubble = pop(F, 232, 12);
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.7} cx={1500} cy={560}><Room f={F} board={{ mess: 1, wipe: 0, simple: 0 }} blur={9} /></Scaled>
        <Figure x={1000} y={1620} s={2.6} facing={1} coat={TEAL} hair="tuft" mood={F < 214 ? "worried" : "sad"} blink={blinkAt(F, 1)}
          sweat={0.6} look={F > 236 ? [-6, -14] : [12, -4]} armR={lerp(10, 110, lift)} elbowR={lerp(0, -40, lift)} />
        {bubble > 0.01 && (
          <g transform={`translate(1780 420) scale(${bubble * 1.9})`}>
            <circle cx={-190} cy={140} r={16} fill={PAPER} stroke={INK} strokeWidth={4} /><circle cx={-230} cy={185} r={10} fill={PAPER} stroke={INK} strokeWidth={4} />
            <path d={CLOUD} fill={PAPER} stroke={INK} strokeWidth={5} />
            {[-90, 0, 90].map((x, j) => (
              <g key={j} transform={`translate(${x} ${60 + Math.sin(F * 0.9 + j) * 6})`}>
                <Figure x={0} y={0} s={0.3} facing={j === 2 ? -1 : 1} coat={COATS[j]} hair={j % 2 ? "bun" : "tuft"} hairColor="#4a3a30" mood="sly" blink={1} look={[j === 0 ? 6 : -6, 0]} />
              </g>
            ))}
          </g>
        )}
      </g>
    );
  } },
  // 3 · you look around: everyone else seems to get it (nods)
  { from: 275, to: 375, z0: 1.04, z1: 1.1, fx: 820, fy: 900, render: (f) => {
    const F = f + 275;
    const look: [number, number] = F < 291 ? [-12, -4] : F < 318 ? [12, -8] : [-10, 2];
    const nod = (i: number) => (F > 322 ? Math.max(0, Math.sin((F - 322) * 0.35 + i)) * 8 : 0);
    return (
      <g transform={hand(F)}>
        <Room f={F} board={{ mess: 1, wipe: 0, simple: 0 }} />
        <Teacher x={1530} y={GROUND} s={1.15} facing={-1} mood="neutral" blink={blinkAt(F, 9)} armR={30} holdR={Chalk} />
        <Class F={F} you={{ mood: "worried", look, sweat: 0.5 }} others={(i) => ({ mood: F > 322 ? "happy" : "neutral", headTilt: nod(i), look: [10, -2] })} />
      </g>
    );
  } },
  // 4 · you stay quiet… again. You sink in your seat, the light dims. 2-frame dip before "Hoy"
  { from: 375, to: 462, z0: 1.04, z1: 1.12, fx: 820, fy: 950, render: (f) => {
    const F = f + 375;
    const sink = eio(ramp(F, 384, 420)) * 40;
    return (
      <g transform={hand(F)}>
        <Room f={F} light={keys(F, [[375, 1], [440, 0.35]])} board={{ mess: 1, wipe: 0, simple: 0 }} />
        <Teacher x={1530} y={GROUND} s={1.15} facing={1} mood="neutral" blink={blinkAt(F, 9)} armR={140 + Math.sin(F * 0.6) * 10} elbowR={-20} holdR={Chalk} />
        <Class F={F} sink={sink} you={{ mood: "sad", look: [6, 14], headTilt: F > 420 ? 14 : 4, s: 1.0 - sink / 400 }} />
        <rect width={VW} height={VH} fill="#05070d" opacity={keys(F, [[375, 0], [440, 0.3]])} />
        {F >= 460 && <rect width={VW} height={VH} fill="#000" />}
      </g>
    );
  } },
  // 5 · close-up, today: you breathe in… and raise your hand. The window light finds you
  { from: 462, to: 565, z0: 1.03, z1: 1.1, fx: 1100, fy: 560, render: (f) => {
    const F = f + 462;
    const breath = Math.sin(ramp(F, 478, 512) * Math.PI);
    const up = eout(ramp(F, 526, 540));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.7} cx={600} cy={560}><Room f={F} light={keys(F, [[462, 0.4], [540, 1]])} board={{ mess: 1, wipe: 0, simple: 0 }} blur={9} /></Scaled>
        <g style={{ mixBlendMode: "screen" }} opacity={up}><circle cx={1150} cy={700} r={700} fill="url(#youGlow)" /></g>
        <Figure x={1150} y={1620} s={2.6} facing={1} coat={TEAL} hair="tuft" blink={F > 478 && F < 506 ? 0.15 : blinkAt(F, 1)}
          mood={F < 520 ? "worried" : "neutral"} bob={-breath * 14} look={[10, -6]}
          armR={lerp(10, 168, up)} elbowR={lerp(0, -12, up)} />
        <Glint x={1450} y={180} t={ramp(F, 540, 558)} r={60} />
      </g>
    );
  } },
  // 6 · wide: you ask. The teacher turns to you
  { from: 565, to: 615, z0: 1.02, z1: 1.06, fx: 1100, fy: 800, render: (f) => {
    const F = f + 565;
    const talk = F > 568 && F < 600 && Math.floor(F / 4) % 2 === 0;
    return (
      <g transform={hand(F)}>
        <Room f={F} board={{ mess: 1, wipe: 0, simple: 0 }} />
        <Teacher x={1530} y={GROUND} s={1.15} facing={F > 572 ? -1 : 1} mood={F > 574 ? "surprised" : "neutral"} blink={blinkAt(F, 9)} armR={30} holdR={Chalk} look={[8, 4]} />
        <Class F={F} you={{ ...UP, mood: talk ? "surprised" : "neutral", look: [12, -4] }} others={() => ({ look: [-8, 6] })} />
      </g>
    );
  } },
  // 7 · silence: everyone looks at you. The clock ticks
  { from: 615, to: 655, z0: 1.06, z1: 1.1, fx: 820, fy: 900, render: (f) => {
    const F = f + 615;
    return (
      <g transform={hand(F, 3)}>
        <Room f={F} light={0.8} board={{ mess: 1, wipe: 0, simple: 0 }} clockSec={Math.floor((F - 600) / 15)} />
        <Teacher x={1530} y={GROUND} s={1.15} facing={-1} mood="neutral" blink={blinkAt(F, 9)} armR={30} holdR={Chalk} look={[10, 4]} />
        <Class F={F} you={{ ...UP, mood: "worried", sweat: 0.6, look: [12, -4] }} others={(i) => ({ look: i < 3 ? [10, 10] : [-12, 0], facing: SEATS[i].x > 820 ? -1 : 1 })} />
      </g>
    );
  } },
  // 8 · and then another hand goes up. And another. And another
  { from: 655, to: 792, z0: 1.0, z1: 1.07, fx: 900, fy: 860, render: (f) => {
    const F = f + 655;
    return (
      <g transform={hand(F)}>
        <Room f={F} board={{ mess: 1, wipe: 0, simple: 0 }} />
        <Teacher x={1530} y={GROUND} s={1.15} facing={-1} mood={F > 770 ? "happy" : "surprised"} blink={blinkAt(F, 9)} armR={30} holdR={Chalk} look={[8, -4]} />
        <Class F={F} you={{ ...UP, mood: F > 700 ? "happy" : "surprised", look: F > 700 ? [-12, -6] : [12, -4] }}
          others={(i) => {
            const k = RAISE[i] ? upK(F, RAISE[i]) : 0;
            return { armR: lerp(10, 150, k), elbowR: lerp(0, 22, k), mood: k > 0.5 ? "happy" : "neutral", look: [10, -4] };
          }} />
        {Object.entries(RAISE).map(([i, at]) => <Glint key={i} x={SEATS[+i].x + 40 * SEATS[+i].s} y={SEATS[+i].y - 560 * SEATS[+i].s} t={ramp(F, at, at + 14)} r={36} />)}
      </g>
    );
  } },
  // 9 · nobody understood it. The teacher smiles, wipes the scribbles and draws it simply; warm light
  { from: 792, to: 900, z0: 1.02, z1: 1.08, fx: 1500, fy: 700, render: (f) => {
    const F = f + 792;
    const wipe = eio(ramp(F, 798, 822)), simple = ramp(F, 826, 866);
    const drawing = F > 798 && F < 866;
    return (
      <g transform={hand(F)}>
        <Room f={F} warm={ramp(F, 840, 870)} board={{ mess: 1, wipe, simple }} />
        <Teacher x={1530} y={GROUND} s={1.15} facing={drawing ? 1 : -1} mood="happy" blink={blinkAt(F, 9)}
          armR={drawing ? 130 + Math.sin(F * 0.5) * 16 : 30} elbowR={drawing ? -20 : 0} holdR={Chalk} />
        <Class F={F} you={{ mood: "happy", look: [12, -6] }} others={() => ({ mood: F > 850 ? "happy" : "neutral", look: [10, -6] })} />
        <Glint x={820} y={1250 - 560} t={ramp(F, 866, 886)} r={50} />
      </g>
    );
  } },
  // 10 · close-up: you look at the viewer and lift your hand a little, as if to say "go on". What question are you keeping?
  { from: 900, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1250, fy: 620, render: (f) => {
    const F = f + 900;
    const up = eio(ramp(F, 934, 950));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.7} cx={1700} cy={560}><Room f={F} warm={1} board={{ mess: 0, wipe: 1, simple: 1 }} blur={9} /></Scaled>
        <g style={{ mixBlendMode: "screen" }}><circle cx={1250} cy={700} r={700} fill="url(#youGlow)" opacity={0.6} /></g>
        <Figure x={1250} y={1620} s={2.6} facing={-1} coat={TEAL} hair="tuft" blink={blinkAt(F, 1)} mood={F < 930 ? "neutral" : "happy"}
          look={F < 920 ? [10, -6] : [0, 0]} armR={lerp(10, 120, up)} elbowR={lerp(0, 30, up)} />
        <Glint x={950} y={520} t={ramp(F, 950, 970)} r={50} />
      </g>
    );
  } },
];

export const ManoFilm: React.FC = () => {
  const f = useCurrentFrame();
  const g = warp(f);
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, COMP_FRAMES - 18, COMP_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#1a1f30" }}>
      <Soundtrack total={COMP_FRAMES} voice={staticFile("projects/levanta-la-mano/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={COMP_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX.map(([a, n, v]) => [unwarp(a), n, v] as Sfx)} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <filter id="dof"><feGaussianBlur stdDeviation="8" /></filter>
          <linearGradient id="dayCone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={DAY} stopOpacity="0.38" /><stop offset="1" stopColor={DAY} stopOpacity="0.04" /></linearGradient>
          <linearGradient id="warmCone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={WARM} stopOpacity="0.45" /><stop offset="1" stopColor={WARM} stopOpacity="0.06" /></linearGradient>
          <radialGradient id="youGlow"><stop offset="0" stopColor={WARM} stopOpacity="0.35" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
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
