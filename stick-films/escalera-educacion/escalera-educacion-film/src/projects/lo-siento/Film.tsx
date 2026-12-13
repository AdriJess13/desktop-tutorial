import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "./kit";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Lo siento" (16:9, Spanish): saying sorry to your best friend, acted out. Same cast: you (teal + tuft); your friend (blue).
// You argue (jagged red scribbles between you); you say something that hurts (a thorn flies, the floor cracks between you) and leave.
// Days pass: split screen, each alone in a dark room, a grey cloud growing heavier over each head. Each holds a phone: typing dots
// appear… and vanish. Someone has to take the first step: you stand at the edge of a chasm and step forward. Two words: a heart
// message flies across the split and lights up your friend's face. The bridge rebuilds itself plank by plank; your friend crosses and
// you meet in the middle. You end holding the phone out to the viewer. Story only; no in-scene text. Narration: ElevenLabs eleven_v4,
// voice Brian, muxed at +15 frames.
// Key frames: "Discutes" f22 · "amigo" f61 · "Dices" f97 · "duele" f122 · "te vas" f157–164 · "Pasan los días" f195–209 ·
// "silencio" f245 · "pesa" f262 · "más" f291 · "Tú esperas" f322–327 · "mensaje" f344 · "tu amigo espera" f382–399 · "tuyo" f409 ·
// "Pero" f440 · "primer paso" f479–485 · "dos palabras" f526–531 · "lo siento" f565–569 · "puente" f608 · "ahí" f641 ·
// "Entonces" f671 · "lo siento?" f729–733 · end f752.
export const FILM_FRAMES = VOICE_END + 100;

const SFX: Sfx[] = [
  [22, "sfx_reveal_hit", 0.2], [122, "sfx_crumple", 0.4], [157, "sfx_whoosh", 0.18], [195, "sfx_clock_tick", 0.35],
  [262, "sfx_reveal_hit", 0.15], [330, "sfx_phone_buzz", 0.0], [344, "sfx_phone_down", 0.3], [409, "sfx_phone_down", 0.3],
  [479, "sfx_whoosh", 0.15], [565, "sfx_phone_buzz", 0.45], [575, "sfx_heart_chime", 0.35], [608, "sfx_hand", 0.3],
  [625, "sfx_hand", 0.3], [641, "sfx_heart_chime", 0.35], [729, "sfx_heart_chime", 0.25],
].filter((s) => (s[2] as number) > 0) as Sfx[];

const TEAL = "#1fae9c", FRIEND = "#6f8fb5", WARM = "#ffcf7a", PAPER = "#f6f1e6", RED = "#e5674a", SCREEN = "#bfe3ff";
const GROUND = 1230;

const hand = (F: number, a = 7) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3}) rotate(${Math.sin(F * 0.031) * 0.25} ${VW / 2} ${VH / 2})`;
const Scaled: React.FC<{ k: number; cx: number; cy: number; children: React.ReactNode }> = ({ k, cx, cy, children }) => (
  <g transform={`translate(${VW / 2} ${VH / 2}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>
);
const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;
const Friend: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={FRIEND} hair="tuft" hairColor="#3b2a22" />;

// one half of a split screen: local scene coords, zoomed 1.5x around (640, 900), clipped to its half
const Half: React.FC<{ side: 0 | 1; id: string; children: React.ReactNode }> = ({ side, id, children }) => (
  <g transform={`translate(${side * 1280} 0)`}>
    <clipPath id={id}><rect x={0} y={0} width={1280} height={VH} /></clipPath>
    <g clipPath={`url(#${id})`}><g transform="translate(640 720) scale(1.5) translate(-640 -900)">{children}</g></g>
  </g>
);
const held = (p: React.ReactNode) => <g transform="translate(0 -40) scale(0.5)">{p}</g>;
// ---------- sets & props ----------
const Corridor: React.FC<{ f: number; cold?: number }> = ({ f, cold = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#2e2a3a", "#1c2132", cold)} />
    {Array.from({ length: 9 }, (_, k) => <rect key={k} x={80 + k * 300} y={300} width={200} height={620} rx={8} fill={mix("#3a3448", "#252b3e", cold)} stroke={INK} strokeWidth={6} />)}
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#4a4258" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <circle cx={1280} cy={600} r={900} fill="url(#warmPool)" opacity={0.5 * (1 - cold)} style={{ mixBlendMode: "screen" }} />
    {Array.from({ length: 16 }, (_, k) => <circle key={k} cx={200 + ((rnd("m" + k) * 2100 + f) % 2100)} cy={300 + ((rnd("n" + k) * 800 - f * 0.5 + 8000) % 800)} r={3} fill="#fff3d6" opacity={0.3} />)}
  </g>
);
// jagged argument scribble
const Scribble: React.FC<{ x: number; y: number; f: number; k: number; seed: string }> = ({ x, y, f, k, seed }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d={Array.from({ length: 9 }, (_, i) => `${i ? "L" : "M"} ${-90 + i * 22},${(i % 2 ? -1 : 1) * (20 + rnd(seed + i + Math.floor(f / 3)) * 26)}`).join(" ")}
      fill="none" stroke={RED} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
// a crack opening in the floor between two points
const Crack: React.FC<{ x: number; k: number }> = ({ x, k }) => k <= 0.01 ? null : (
  <path d={`M ${x - 300 * k},${GROUND + 6} L ${x - 180 * k},${GROUND + 40} L ${x - 60 * k},${GROUND + 14} L ${x + 30 * k},${GROUND + 60} L ${x + 140 * k},${GROUND + 20} L ${x + 300 * k},${GROUND + 50}`}
    fill="none" stroke="#05070d" strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
);
const Thorn: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <path d="M -60,0 L 40,-16 L 70,0 L 40,16 Z" fill={RED} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -60,0 L -90,-14 M -60,0 L -90,14" stroke={INK} strokeWidth={5} strokeLinecap="round" />
  </g>
);
// a small dark bedroom (window light cycles with `day`); drawn in local coords 0..1280 wide
const Bedroom: React.FC<{ day: number; tint: string }> = ({ day, tint }) => {
  const light = Math.max(0, Math.sin(day * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5);
  return (
    <g>
      <rect width={1280} height={VH} fill={mix("#15131e", tint, 0.25 + light * 0.2)} />
      <rect x={160} y={260} width={320} height={300} fill={mix("#141830", "#9ec3ea", light)} stroke={INK} strokeWidth={10} />
      <path d="M 320,260 L 320,560 M 160,410 L 480,410" stroke={INK} strokeWidth={8} />
      <rect y={GROUND} width={1280} height={VH - GROUND} fill="#12101a" /><line x1={0} y1={GROUND} x2={1280} y2={GROUND} stroke={INK} strokeWidth={8} />
    </g>
  );
};
// a heavy grey cloud that sags lower as `w` (weight) grows
const Heavy: React.FC<{ x: number; y: number; w: number; f: number }> = ({ x, y, w, f }) => w <= 0.01 ? null : (
  <g transform={`translate(${x} ${y + w * 60 + Math.sin(f * 0.05) * 6}) scale(${0.6 + w * 0.7})`} opacity={Math.min(1, w * 2)}>
    <path d="M -170,40 a 80,80 0 0 1 90,-110 a 90,90 0 0 1 160,-10 a 80,80 0 0 1 90,110 a 70,70 0 0 1 -40,60 l -260,0 a 70,70 0 0 1 -40,-50 z" fill="#5d6272" stroke={INK} strokeWidth={6} />
    {[-80, 0, 80].map((dx, i) => <line key={i} x1={dx} y1={100} x2={dx - 10} y2={130 + ((f * 2 + i * 20) % 40)} stroke="#8fa3c4" strokeWidth={5} strokeLinecap="round" opacity={0.6} />)}
  </g>
);
const Phone: React.FC<{ glow?: number; dots?: number; heart?: number; f: number }> = ({ glow = 0.5, dots = 0, heart = 0, f }) => (
  <g>
    <rect x={-60} y={-110} width={120} height={220} rx={18} fill="#1c1d26" stroke={INK} strokeWidth={7} />
    <rect x={-48} y={-94} width={96} height={188} rx={8} fill={mix("#1c2340", SCREEN, glow)} />
    {dots > 0.01 && <g opacity={dots}><rect x={-34} y={40} width={68} height={34} rx={17} fill="#ffffff" stroke={INK} strokeWidth={3} />
      {[-14, 0, 14].map((dx, i) => <circle key={i} cx={dx} cy={57} r={5} fill={INK} opacity={0.3 + 0.7 * Math.abs(Math.sin(f * 0.2 + i))} />)}</g>}
    {heart > 0.01 && <path transform={`translate(0 -10) scale(${heart * 1.4})`} d="M 0,24 C -40,0 -30,-30 0,-12 C 30,-30 40,0 0,24 Z" fill={RED} stroke={INK} strokeWidth={4} />}
  </g>
);
const MsgBubble: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-70} y={-50} width={140} height={100} rx={30} fill="#ffffff" stroke={INK} strokeWidth={6} />
    <path d="M -30,48 L -50,80 L 0,48 Z" fill="#ffffff" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 0,24 C -40,0 -30,-30 0,-12 C 30,-30 40,0 0,24 Z" fill={RED} stroke={INK} strokeWidth={4} transform="translate(0 -4)" />
  </g>
);
// two cliffs with a chasm between them; `bridge` 0..1 lays planks from left to right
const GAP_L = 1000, GAP_R = 1560, CLIFF = 900;
const Chasm: React.FC<{ f: number; bridge?: number; warm?: number }> = ({ f, bridge = 0, warm = 0 }) => {
  const n = 9, pw = (GAP_R - GAP_L) / n;
  return (
    <g>
      <rect width={VW} height={VH} fill={mix("#1e2236", "#5a4a4a", warm)} />
      <circle cx={1280} cy={420} r={110} fill={mix("#cfd6e8", "#ffe0a0", warm)} opacity={0.9} />
      <circle cx={1280} cy={420} r={500} fill="url(#warmPool)" opacity={0.3 + warm * 0.7} style={{ mixBlendMode: "screen" }} />
      <path d={`M 0,${CLIFF} L ${GAP_L},${CLIFF} L ${GAP_L - 40},${CLIFF + 140} L ${GAP_L + 10},${CLIFF + 300} L ${GAP_L - 60},${VH} L 0,${VH} Z`} fill="#3b3442" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <path d={`M ${VW},${CLIFF} L ${GAP_R},${CLIFF} L ${GAP_R + 50},${CLIFF + 160} L ${GAP_R - 10},${CLIFF + 320} L ${GAP_R + 60},${VH} L ${VW},${VH} Z`} fill="#3b3442" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      {bridge > 0 && (
        <g>
          <path d={`M ${GAP_L},${CLIFF - 70} Q 1280,${CLIFF - 20} ${lerp(GAP_L, GAP_R, bridge)},${CLIFF - 70}`} fill="none" stroke="#8a6a4c" strokeWidth={8} />
          {Array.from({ length: n }, (_, i) => {
            const k = eout(ramp(bridge * n, i, i + 1));
            return k > 0.01 && <rect key={i} x={GAP_L + i * pw + 4} y={CLIFF - 8 + Math.sin(((i + 0.5) / n) * Math.PI) * 40 - (1 - k) * 80} width={pw - 8} height={24} rx={4} fill="#a07a54" stroke={INK} strokeWidth={6} opacity={k} />;
          })}
        </g>
      )}
      {Array.from({ length: 14 }, (_, k) => <circle key={k} cx={((rnd("s" + k) * VW + f * 0.3) % VW)} cy={80 + rnd("t" + k) * 600} r={2 + rnd("u" + k) * 2} fill="#fff3d6" opacity={0.25 + 0.3 * Math.abs(Math.sin(f * 0.04 + k))} />)}
    </g>
  );
};

const SHOTS: ShotDef[] = [
  // 1 · you argue with your best friend: face to face, jagged red scribbles flash between you
  { from: 0, to: 92, z0: 1.02, z1: 1.1, fx: 1280, fy: 760, render: (f) => (
    <g transform={hand(f, 9)}>
      <Corridor f={f} />
      <You x={1000} y={GROUND} s={1.4} facing={1} blink={blinkAt(f, 1)} mood="surprised" look={[12, -2]} armR={keys(f, [[20, 20], [30, 110], [45, 60], [60, 120], [75, 70]])} elbowR={-30} />
      <Friend x={1560} y={GROUND} s={1.4} facing={-1} blink={blinkAt(f, 2)} mood="surprised" look={[-12, -2]} armR={keys(f, [[30, 20], [42, 120], [58, 70], [70, 130]])} elbowR={-30} />
      <Scribble x={1280} y={560} f={f} k={pop(f, 22, 8)} seed="a" />
      <Scribble x={1220} y={680} f={f} k={pop(f, 45, 8)} seed="b" />
      <Scribble x={1340} y={460} f={f} k={pop(f, 61, 8)} seed="c" />
    </g>
  ) },
  // 2 · you say something that hurts (a thorn flies, the floor cracks between you)… and you leave
  { from: 92, to: 190, z0: 1.04, z1: 1.08, fx: 1280, fy: 780, render: (f) => {
    const F = f + 92;
    const fly = ramp(F, 100, 122);
    const leave = eio(ramp(F, 152, 188));
    return (
      <g transform={hand(F, 6)}>
        <Corridor f={F} cold={ramp(F, 122, 180)} />
        <Crack x={1280} k={eout(ramp(F, 122, 140))} />
        <You x={lerp(1000, 200, leave)} y={GROUND} s={1.4} facing={F > 150 ? -1 : 1} walk={leave > 0 && leave < 1 ? F * 0.35 : 0} blink={blinkAt(F, 1)} mood={F > 128 ? "sad" : "sly"} look={F > 150 ? [-10, 6] : [12, 0]} armR={F < 120 ? 90 : 10} />
        <Friend x={1560} y={GROUND} s={1.4} facing={-1} blink={blinkAt(F, 2)} mood={F > 122 ? "sad" : "neutral"} look={[-12, 8]} headTilt={F > 122 ? -8 : 0} />
        {fly > 0 && fly < 1 && <Thorn x={lerp(1080, 1500, fly)} y={lerp(860, 900, fly)} />}
        {F > 122 && F < 150 && <circle cx={1540} cy={890} r={40 + (F - 122) * 4} fill="none" stroke={RED} strokeWidth={6} opacity={1 - ramp(F, 122, 150)} />}
      </g>
    );
  } },
  // 3 · days pass; the silence weighs more and more: split screen, each alone, a grey cloud sagging over each head
  { from: 190, to: 318, z0: 1.0, z1: 1.04, fx: 1280, fy: 720, render: (f) => {
    const F = f + 190;
    const day = ramp(F, 195, 245) * 2;
    const w = ramp(F, 240, 300);
    return (
      <g transform={hand(F, 4)}>
        <Bedroom day={day} tint="#2a3550" />
        <You x={760} y={GROUND} s={1.3} facing={-1} blink={blinkAt(F, 1)} mood="sad" look={[-4, 12]} headTilt={-w * 10} />
        <Heavy x={760} y={260} w={w} f={F} />
        <g transform="translate(1280 0)">
          <Bedroom day={day + 0.15} tint="#3a2f40" />
          <Friend x={520} y={GROUND} s={1.3} facing={1} blink={blinkAt(F, 2)} mood="sad" look={[4, 12]} headTilt={w * 10} />
          <Heavy x={520} y={260} w={w} f={F + 30} />
        </g>
        <rect x={1270} y={0} width={20} height={VH} fill={INK} />
      </g>
    );
  } },
  // 4 · you wait for their message… and they wait for yours: phones in hand, typing dots appear and vanish on each side
  { from: 318, to: 436, z0: 1.03, z1: 1.08, fx: 1280, fy: 720, render: (f) => {
    const F = f + 318;
    const dotsL = F < 352 ? ramp(F, 326, 334) : 1 - ramp(F, 344, 352);
    const dotsR = F < 412 ? ramp(F, 384, 392) : 1 - ramp(F, 409, 417);
    return (
      <g transform={hand(F, 4)}>
        <Half side={0} id="h4l">
          <Bedroom day={0.5} tint="#2a3550" />
          <You x={640} y={1460} s={2.0} facing={1} blink={blinkAt(F, 1)} mood={dotsL > 0.5 ? "neutral" : "sad"} look={[6, 16]} armR={70} elbowR={-90} holdR={held(<Phone f={F} glow={0.6} dots={Math.max(0, dotsL)} />)} />
        </Half>
        <Half side={1} id="h4r">
          <Bedroom day={0.6} tint="#3a2f40" />
          <Friend x={640} y={1460} s={2.0} facing={-1} blink={blinkAt(F, 2)} mood={dotsR > 0.5 ? "neutral" : "sad"} look={[-6, 16]} armR={70} elbowR={-90} holdR={held(<Phone f={F} glow={0.6} dots={Math.max(0, dotsR)} />)} />
        </Half>
        <rect x={F > 377 ? 0 : 1280} y={0} width={1280} height={VH} fill="#05070d" opacity={0.35} />
        <rect x={1270} y={0} width={20} height={VH} fill={INK} />
      </g>
    );
  } },
  // 5 · but someone has to take the first step: you stand at the edge of a chasm, your friend far across; you step forward
  { from: 436, to: 512, z0: 1.0, z1: 1.06, fx: 1280, fy: 760, render: (f) => {
    const F = f + 436;
    const step = eio(ramp(F, 476, 497));
    return (
      <g transform={hand(F)}>
        <Chasm f={F} />
        <You x={lerp(760, 920, step)} y={CLIFF} s={1.2} facing={1} walk={step > 0 && step < 1 ? F * 0.35 : 0} blink={blinkAt(F, 1)} mood={F < 470 ? "sad" : "neutral"} look={[12, 0]} />
        <Friend x={1900} y={CLIFF} s={1.2} facing={-1} blink={blinkAt(F, 2)} mood="sad" look={[-8, 8]} />
        {step > 0.9 && <circle cx={940} cy={CLIFF} r={60 + (F - 497) * 6} fill="none" stroke={WARM} strokeWidth={6} opacity={1 - ramp(F, 497, 512)} />}
      </g>
    );
  } },
  // 6 · just two words: you type; a heart message flies across the split and lights up your friend's face
  { from: 512, to: 598, z0: 1.03, z1: 1.07, fx: 1280, fy: 720, render: (f) => {
    const F = f + 512;
    const fly = eio(ramp(F, 560, 580));
    const lit = ramp(F, 578, 590);
    return (
      <g transform={hand(F, 4)}>
        <Half side={0} id="h6l">
          <Bedroom day={0.5} tint="#2a3550" />
          <You x={640} y={1460} s={2.0} facing={1} blink={blinkAt(F, 1)} mood="neutral" look={[6, 16]} armR={70} elbowR={-90}
            holdR={held(<Phone f={F} glow={0.7} heart={F > 540 && F < 562 ? pop(F, 540, 8) : 0} />)} />
        </Half>
        <Half side={1} id="h6r">
          <Bedroom day={0.6} tint={mix("#3a2f40", "#7a5a40", lit)} />
          <Friend x={640} y={1460} s={2.0} facing={-1} blink={blinkAt(F, 2)} mood={lit > 0.5 ? "happy" : "sad"} look={lit > 0.5 ? [0, 4] : [-6, 16]} armR={70} elbowR={-90}
            holdR={held(<Phone f={F} glow={0.5 + lit * 0.5} heart={lit} />)} />
          <circle cx={640} cy={900} r={600} fill="url(#warmPool)" opacity={lit} style={{ mixBlendMode: "screen" }} />
        </Half>
        <rect x={1270} y={0} width={20} height={VH} fill={INK} />
        {fly > 0 && fly < 1 && <MsgBubble x={lerp(760, 1800, fly)} y={lerp(560, 520, fly) - Math.sin(fly * Math.PI) * 140} s={1.3} />}
        <Glint x={1900} y={560} t={ramp(F, 580, 596)} r={70} />
      </g>
    );
  } },
  // 7 · and the bridge is back: planks lay themselves across the chasm; your friend crosses and you meet in the middle
  { from: 598, to: 668, z0: 1.0, z1: 1.06, fx: 1280, fy: 760, render: (f) => {
    const F = f + 598;
    const bridge = eout(ramp(F, 600, 636));
    const meet = eio(ramp(F, 630, 655));
    const dy = (x: number) => (x > GAP_L && x < GAP_R ? Math.sin(((x - GAP_L) / (GAP_R - GAP_L)) * Math.PI) * 40 : 0);
    const yx = lerp(920, 1200, meet), fx = lerp(1900, 1370, meet);
    return (
      <g transform={hand(F)}>
        <Chasm f={F} bridge={bridge} warm={ramp(F, 610, 660)} />
        <You x={yx} y={CLIFF + dy(yx)} s={1.2} facing={1} walk={meet > 0 && meet < 1 ? F * 0.35 : 0} blink={blinkAt(F, 1)} mood="happy" look={[12, 0]} armR={meet > 0.95 ? 80 : 10} />
        <Friend x={fx} y={CLIFF + dy(fx)} s={1.2} facing={-1} walk={meet > 0 && meet < 1 ? F * 0.35 : 0} blink={blinkAt(F, 2)} mood="happy" look={[-12, 0]} armR={meet > 0.95 ? 80 : 10} />
        <Glint x={1285} y={CLIFF - 160} t={ramp(F, 641, 660)} r={70} />
      </g>
    );
  } },
  // 8 · close-up: you hold the phone with the heart out to the viewer. So… who do you owe a "sorry"?
  { from: 668, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 668;
    const up = eout(ramp(F, 700, 716));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.5} cx={1280} cy={760}><Chasm f={F} bridge={1} warm={1} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.25} />
        <You x={1350} y={1660} s={2.6} facing={-1} blink={blinkAt(F, 1)} mood={F < 700 ? "neutral" : "happy"} look={[0, 0]}
          armR={lerp(10, 80, up)} elbowR={lerp(0, -20, up)} holdR={up > 0.05 ? <g transform={`translate(0 -60) scale(${up * 0.75})`}><Phone f={F} glow={0.8} heart={pop(F, 726, 10)} /></g> : undefined} />
      </g>
    );
  } },
];

export const LoSientoFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#1e2236" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/lo-siento/narration.wav")} voiceEnd={VOICE_END}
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
