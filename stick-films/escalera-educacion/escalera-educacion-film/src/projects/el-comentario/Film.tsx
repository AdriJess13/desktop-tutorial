import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "./kit";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "El comentario" (16:9, Spanish): a "funny" comment and the person who reads it, acted out. Cast: you (teal), a classmate (orange).
// You see a photo of a classmate on your phone and type something "funny" (a jagged red line in a comment bubble). Others laugh and
// pile on: bubbles stack, phones glow round the room. The camera whooshes to the other side of the screen: your classmate, alone in a
// dark room, reads every bubble as it lands; they switch the phone off and lie awake. Behind every profile there's a person: a grid of
// avatar circles; one grows into your classmate. Before sending, you picture saying it to their face — you delete it and send a heart.
// You end holding your phone out to the viewer, the cursor blinking. Story only; no in-scene text.
// Narration: ElevenLabs eleven_v4, voice Brian, +15 frames.
// Key frames: "foto" f34 · "Escribes" f61 · "gracioso" f82 · "para ti" f157–161 · "se ríen" f197–202 · "añaden más" f230–242 ·
// "otro lado de la pantalla" f280–302 · "lee cada palabra" f341–361 · "apaga el móvil" f394–409 · "no duerme" f435–440 ·
// "Detrás de cada perfil" f471–495 · "persona" f535 · "Antes de escribir" f555–565 · "a la cara" f633–638 · "Entonces" f669 · "escribir hoy" f712–722.
export const FILM_FRAMES = VOICE_END + 100;

const SFX: Sfx[] = [
  [34, "sfx_phone_buzz", 0.25], [61, "sfx_pencil", 0.3], [82, "sfx_hand", 0.3], [185, "sfx_giggle", 0.35], [230, "sfx_phone_buzz", 0.3],
  [269, "sfx_whoosh", 0.2], [341, "sfx_reveal_hit", 0.2], [361, "sfx_reveal_hit", 0.2], [394, "sfx_phone_down", 0.4], [435, "sfx_clock_tick", 0.4],
  [535, "sfx_heart_chime", 0.3], [633, "sfx_crumple", 0.35], [650, "sfx_heart_chime", 0.3],
];

const TEAL = "#1fae9c", THEM = "#ee8a2a", WARM = "#ffcf7a", PAPER = "#f6f1e6", SCREEN = "#bfe3ff", RED = "#e5674a", GOLD = "#ffd166";
const GROUND = 1230;
const COATS = ["#6f8fb5", "#9a6b8a", "#5d8c74", "#8a7a5c"];

const hand = (F: number, a = 7) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3}) rotate(${Math.sin(F * 0.031) * 0.25} ${VW / 2} ${VH / 2})`;
const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;
const Them: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={THEM} hair="bun" hairColor="#3b2a22" />;

// ---------- props ----------
const PhoneSmall = <g transform="translate(0 -40) scale(0.45)"><rect x={-60} y={-110} width={120} height={220} rx={18} fill="#1c1d26" stroke={INK} strokeWidth={7} /><rect x={-48} y={-94} width={96} height={188} rx={8} fill={SCREEN} /></g>;
const Laugh: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={26} fill={GOLD} stroke={INK} strokeWidth={4} />
    <path d="M -12,-6 q 4,-6 8,0 M 4,-6 q 4,-6 8,0" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
    <path d="M -14,6 Q 0,22 14,6 Z" fill={INK} />
  </g>
);
// a comment bubble: grey lines, a jagged red mean line, maybe a laugh
const Comment: React.FC<{ x: number; y: number; k: number; mean?: boolean; laugh?: boolean; w?: number }> = ({ x, y, k, mean = true, laugh = false, w = 420 }) => k <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <rect x={-w / 2} y={-50} width={w} height={100} rx={26} fill="#ffffff" stroke={INK} strokeWidth={5} />
    <circle cx={-w / 2 + 44} cy={0} r={26} fill={COATS[Math.abs(Math.round(x + y)) % COATS.length]} stroke={INK} strokeWidth={4} />
    <rect x={-w / 2 + 86} y={-24} width={w * 0.45} height={12} rx={6} fill="#9aa3b8" />
    {mean ? <path d={`M ${-w / 2 + 86},16 l 30,-14 l 30,14 l 30,-14 l 30,14 l 30,-14`} fill="none" stroke={RED} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
      : <rect x={-w / 2 + 86} y={8} width={w * 0.35} height={12} rx={6} fill="#9aa3b8" />}
    {laugh && <Laugh x={w / 2 - 40} y={0} s={0.9} />}
  </g>
);
// a big phone showing a post (a photo of your classmate) and its comment feed
const BigPhone: React.FC<{ x: number; y: number; s?: number; f: number; comments: number; typing?: number; mine?: number; heart?: number; dark?: number }> = ({ x, y, s = 1, f, comments, typing = 0, mine = 0, heart = 0, dark = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-330} y={-560} width={660} height={1120} rx={70} fill="#1c1d26" stroke={INK} strokeWidth={14} />
    <clipPath id={`ph${x}`}><rect x={-290} y={-500} width={580} height={1000} rx={30} /></clipPath>
    <g clipPath={`url(#ph${x})`}>
      <rect x={-290} y={-500} width={580} height={1000} fill="#f2f4fa" />
      <rect x={-260} y={-470} width={520} height={420} rx={16} fill="#9ec3ea" stroke={INK} strokeWidth={5} />
      <g transform="translate(0 -60)"><Them x={0} y={0} s={0.85} facing={1} blink={1} mood="happy" look={[0, 0]} armR={150} elbowR={0} /></g>
      {Array.from({ length: Math.floor(comments) }, (_, i) => <Comment key={i} x={0} y={60 + i * 115} k={1} laugh={i % 2 === 1} mean={i % 3 !== 2} w={500} />)}
      {mine > 0.01 && <Comment x={0} y={60 + Math.floor(comments) * 115} k={mine} w={500} />}
      {heart > 0.01 && (
        <g transform={`translate(0 ${60 + Math.floor(comments) * 115}) scale(${heart})`}>
          <rect x={-250} y={-50} width={500} height={100} rx={26} fill="#ffffff" stroke={INK} strokeWidth={5} />
          <path transform="translate(0 4) scale(1.3)" d="M 0,24 C -40,0 -30,-30 0,-12 C 30,-30 40,0 0,24 Z" fill={RED} stroke={INK} strokeWidth={4} />
        </g>
      )}
      <rect x={-290} y={390} width={580} height={110} fill="#e3e7f0" />
      <rect x={-250} y={410} width={430} height={70} rx={35} fill="#ffffff" stroke={INK} strokeWidth={4} />
      {typing > 0.01 && <rect x={-220} y={430} width={300 * typing} height={14} rx={7} fill={RED} opacity={0.8} />}
      {typing <= 0.01 && Math.floor(f / 15) % 2 === 0 && <rect x={-222} y={425} width={6} height={40} fill={INK} />}
      <circle cx={225} cy={445} r={34} fill={typing > 0.01 ? TEAL : "#9aa3b8"} stroke={INK} strokeWidth={4} />
      <rect x={-290} y={-500} width={580} height={1000} fill="#05070d" opacity={dark} />
    </g>
  </g>
);
const Bedroom: React.FC<{ f: number; dark?: number }> = ({ f, dark = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#2c2433", "#0e0c14", dark)} />
    {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke={mix("#31283a", "#141220", dark)} strokeWidth={10} />)}
    <rect x={1900} y={220} width={420} height={340} fill="#101428" stroke={INK} strokeWidth={12} /><circle cx={2200} cy={320} r={30} fill="#e8e6d6" />
    <path d="M 2110,220 L 2110,560 M 1900,390 L 2320,390" stroke={INK} strokeWidth={9} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#12101a" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <rect x={500} y={GROUND - 230} width={1100} height={230} rx={16} fill="#5a4a6a" stroke={INK} strokeWidth={8} />
    <rect x={540} y={GROUND - 300} width={240} height={90} rx={26} fill={PAPER} stroke={INK} strokeWidth={6} />
    {Array.from({ length: 10 }, (_, k) => <circle key={k} cx={200 + ((rnd("b" + k) * 2100 + f * 0.4) % 2100)} cy={260 + rnd("v" + k) * 700} r={3} fill="#fff3d6" opacity={0.2 * (1 - dark)} />)}
  </g>
);
const Avatar: React.FC<{ x: number; y: number; r: number; c: string }> = ({ x, y, r, c }) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={c} stroke={INK} strokeWidth={5} />
    <circle cx={x} cy={y - r * 0.15} r={r * 0.42} fill="#ffffff" stroke={INK} strokeWidth={4} />
  </g>
);

const SHOTS: ShotDef[] = [
  // 1 · you see a photo; you type something funny: your phone fills the frame, you smirk in the corner
  { from: 0, to: 115, z0: 1.02, z1: 1.06, fx: 1280, fy: 720, render: (f) => (
    <g transform={hand(f, 4)}>
      <rect width={VW} height={VH} fill="#2c2433" />
      <circle cx={1500} cy={700} r={900} fill="url(#screenPool)" opacity={0.7} style={{ mixBlendMode: "screen" }} />
      <BigPhone x={1600} y={760} s={1.1} f={f} comments={0} typing={ramp(f, 61, 95)} />
      <You x={600} y={1800} s={2.6} facing={1} blink={blinkAt(f, 1)} mood={f > 70 ? "sly" : "neutral"} look={[16, -6]} />
    </g>
  ) },
  // 2 · well… funny for you: the comment pops onto the post — a jagged red line and a laughing face
  { from: 115, to: 182, z0: 1.04, z1: 1.08, fx: 1500, fy: 760, render: (f) => {
    const F = f + 115;
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#2c2433" />
        <circle cx={1500} cy={700} r={900} fill="url(#screenPool)" opacity={0.7} style={{ mixBlendMode: "screen" }} />
        <BigPhone x={1600} y={760} s={1.1} f={F} comments={0} mine={pop(F, 118, 10)} />
        <Laugh x={1880} y={830} s={pop(F, 140, 10) * 1.4} />
        <You x={600} y={1800} s={2.6} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[16, -6]} />
      </g>
    );
  } },
  // 3 · others laugh, and add more: bubbles stack on the post; phones glow round the room, classmates laughing
  { from: 182, to: 268, z0: 1.0, z1: 1.05, fx: 1280, fy: 720, render: (f) => {
    const F = f + 182;
    const n = 1 + Math.min(4, Math.floor(ramp(F, 190, 250) * 4));
    return (
      <g transform={hand(F)}>
        <rect width={VW} height={VH} fill="#251f2e" />
        <rect y={GROUND} width={VW} height={VH - GROUND} fill="#12101a" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
        {COATS.map((c, i) => (
          <g key={i}>
            <circle cx={260 + i * 620} cy={GROUND - 420} r={260} fill="url(#screenPool)" style={{ mixBlendMode: "screen" }} />
            <Figure x={260 + i * 620} y={GROUND} s={1.2} facing={i % 2 ? -1 : 1} coat={i === 1 ? TEAL : c} hair={i % 2 ? "tuft" : "bun"} hairColor={i === 1 ? undefined : "#3b2a22"} mood="happy"
              blink={blinkAt(F, i)} look={[i % 2 ? -6 : 6, 12]} bob={Math.abs(Math.sin(F * 0.3 + i)) * 10} armR={60} elbowR={-80} holdR={PhoneSmall} />
          </g>
        ))}
        {Array.from({ length: n }, (_, i) => <Comment key={i} x={500 + (i % 2) * 1400 + i * 60} y={260 + i * 120} k={pop(F, 185 + i * 15, 10) * 0.9} laugh={i % 2 === 0} />)}
      </g>
    );
  } },
  // 4 · but on the other side of the screen, someone reads every word: your classmate alone in a dark room, bubbles landing one by one
  { from: 268, to: 385, z0: 1.03, z1: 1.08, fx: 1280, fy: 720, render: (f) => {
    const F = f + 268;
    const wipe = eio(ramp(F, 269, 290));
    return (
      <g transform={hand(F, 5)}>
        <g transform={`translate(${(1 - wipe) * VW} 0)`}>
          <Bedroom f={F} dark={0.5} />
          <circle cx={1100} cy={700} r={600} fill="url(#screenPool)" opacity={0.6} style={{ mixBlendMode: "screen" }} />
          <Them x={1100} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 3)} mood={F > 340 ? "sad" : "neutral"} look={[8, 14]} armR={60} elbowR={-80} holdR={PhoneSmall} headTilt={F > 350 ? -6 : 0} />
          {[0, 1, 2, 3].map((i) => <Comment key={i} x={1650 + (i % 2) * 80} y={330 + i * 140} k={pop(F, 300 + i * 16, 8) * 0.85} laugh={i % 2 === 1} />)}
        </g>
        <rect x={(1 - wipe) * VW - 30} y={0} width={30} height={VH} fill={INK} />
      </g>
    );
  } },
  // 5 · and switches the phone off. And doesn't sleep: lying in the dark, eyes open, the clock ticking
  { from: 385, to: 468, z0: 1.02, z1: 1.08, fx: 1100, fy: 900, render: (f) => {
    const F = f + 385;
    const off = ramp(F, 394, 404);
    return (
      <g transform={hand(F, 4)}>
        <Bedroom f={F} dark={0.6 + off * 0.3} />
        <circle cx={1100} cy={800} r={500} fill="url(#screenPool)" opacity={0.6 * (1 - off)} style={{ mixBlendMode: "screen" }} />
        <g transform={`translate(1050 ${GROUND - 280}) rotate(-90)`}>
          <Them x={0} y={0} s={1.3} facing={1} blink={F > 430 ? 1 : blinkAt(F, 3)} mood="sad" look={[0, -10]} />
        </g>
        <rect x={1120} y={GROUND - 260} width={480} height={60} rx={20} fill="#7a6a8a" stroke={INK} strokeWidth={6} />
        <g transform={`translate(1500 ${GROUND - 250})`}><rect x={-30} y={-50} width={60} height={100} rx={10} fill="#1c1d26" stroke={INK} strokeWidth={5} /><rect x={-22} y={-42} width={44} height={84} rx={4} fill={mix(SCREEN, "#05070d", off)} /></g>
      </g>
    );
  } },
  // 6 · behind every profile there's a person: a grid of avatar circles; the middle one grows into your classmate
  { from: 468, to: 552, z0: 1.0, z1: 1.05, fx: 1280, fy: 720, render: (f) => {
    const F = f + 468;
    const g = eio(ramp(F, 495, 535));
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#1e2236" />
        {Array.from({ length: 21 }, (_, i) => {
          const cx = 380 + (i % 7) * 300, cy = 300 + Math.floor(i / 7) * 300;
          return i === 10 ? null : <g key={i} opacity={1 - g * 0.7}><Avatar x={cx} y={cy} r={90} c={COATS[i % COATS.length]} /></g>;
        })}
        {g < 0.6 && <g opacity={1 - g / 0.6}><Avatar x={1280} y={600} r={90 + g * 200} c={THEM} /></g>}
        {g > 0.3 && <g opacity={ramp(g, 0.3, 0.7)}>
          <circle cx={1280} cy={700} r={600} fill="url(#warmPool)" style={{ mixBlendMode: "screen" }} />
          <Them x={1280} y={1500} s={2.2} facing={1} blink={blinkAt(F, 3)} mood="sad" look={[0, 0]} /></g>}
      </g>
    );
  } },
  // 7 · before writing, ask yourself: would you say it to their face? You picture them in front of you; you delete it and send a heart
  { from: 552, to: 669, z0: 1.02, z1: 1.06, fx: 1280, fy: 720, render: (f) => {
    const F = f + 552;
    const face = ramp(F, 600, 625);
    const del = F > 633;
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill="#2c2433" />
        <circle cx={1280} cy={700} r={900} fill="url(#warmPool)" opacity={0.4 + face * 0.4} style={{ mixBlendMode: "screen" }} />
        <BigPhone x={1950} y={780} s={0.85} f={F} comments={0} typing={del ? 0 : 1} heart={pop(F, 645, 12)} />
        <You x={650} y={GROUND + 140} s={1.6} facing={1} blink={blinkAt(F, 1)} mood={F > 620 ? "worried" : "neutral"} look={F > 600 ? [14, 0] : [16, 8]} armR={60} elbowR={-80} holdR={PhoneSmall} />
        {face > 0.01 && <g opacity={face * 0.85}><Them x={1180} y={GROUND + 140} s={1.6} facing={-1} blink={blinkAt(F, 3)} mood="sad" look={[-14, 0]} /></g>}
      </g>
    );
  } },
  // 8 · so… what will you write today? Close-up: you hold your phone out to the viewer, an empty box with a blinking cursor
  { from: 669, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 669;
    return (
      <g transform={hand(F, 5)}>
        <rect width={VW} height={VH} fill="#2c2433" />
        <circle cx={1280} cy={700} r={900} fill="url(#warmPool)" opacity={0.7} style={{ mixBlendMode: "screen" }} />
        <You x={800} y={1700} s={2.5} facing={1} blink={blinkAt(F, 1)} mood="neutral" look={[0, 0]} />
        <BigPhone x={1750} y={800} s={0.9} f={F} comments={0} />
      </g>
    );
  } },
];

export const ElComentarioFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#2c2433" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/el-comentario/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="screenPool"><stop offset="0" stopColor={SCREEN} stopOpacity="0.3" /><stop offset="1" stopColor={SCREEN} stopOpacity="0" /></radialGradient>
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
