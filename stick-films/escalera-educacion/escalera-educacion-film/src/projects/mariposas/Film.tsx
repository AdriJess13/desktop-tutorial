import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt, clamp01 } from "./kit";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Mariposas" (16:9, Spanish): nerves before a presentation, acted out. Same cast: you (teal + tuft).
// Tomorrow you present to the class (faint rows of classmates appear). Sweaty hands, a heart pounding on your chest.
// Butterflies in your stomach flap chaotically inside a dark circle; you think something's wrong (a warning sign in a bubble).
// But nerves aren't the enemy: they mean you care. The butterflies come out and settle; you breathe slowly (a ring grows and
// shrinks with each breath), and they line up in formation. You present, butterflies in a V above you. You end holding one out.
// Story only; no in-scene text. Narration: ElevenLabs eleven_v4, voice Brian (paid plan), muxed at +15 frames.
// Key frames: "presentas" f37 · "clase" f87 · "sudan" f121 · "manos" f137 · "corazón" f169 · "mil" f190 · "mariposas" f229 ·
// "estómago" f255 · "piensas" f286 · "algo va mal" f317–334 · "Pero" f364 · "enemigo" f405 · "importa" f465 · "Respira" f493 ·
// "despacio" f508 · "Una vez" f541–548 · "Otra" f577 · "mariposas" f615 · "volar" f667 · "orden" f680 · "Entonces" f712 · end f795.
export const FILM_FRAMES = VOICE_END + 100;

const SFX: Sfx[] = [
  [87, "sfx_whoosh", 0.15], [164, "sfx_heartbeat", 0], [229, "sfx_flutter", 0.5], [255, "sfx_flutter", 0.4],
  [317, "sfx_reveal_hit", 0.3], [364, "sfx_whoosh", 0.15], [465, "sfx_heart_chime", 0.35],
  [493, "sfx_breath", 0.45], [541, "sfx_breath", 0.4], [577, "sfx_breath", 0.4],
  [615, "sfx_flutter", 0.45], [680, "sfx_heart_chime", 0.35], [750, "sfx_flutter", 0.3],
].filter((s) => (s[2] as number) > 0) as Sfx[];

const TEAL = "#1fae9c", WARM = "#ffcf7a", PAPER = "#f6f1e6", DAY = "#dbe8ff", RED = "#e5674a";
const GROUND = 1230;
const WINGS = ["#7fd6c8", "#ffd166", "#f4a6c0", "#a6c8ff", "#c7a6ff"];
const COATS = ["#6f8fb5", "#8a7a5c", "#5d8c74", "#9a6b8a", "#a58a5a", "#7c7c88"];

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
const Butterfly: React.FC<{ x: number; y: number; s?: number; t: number; c?: number; glow?: number; dir?: number }> = ({ x, y, s = 1, t, c = 0, glow = 0, dir = 0 }) => {
  const flap = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.6));
  return (
    <g transform={`translate(${x} ${y}) rotate(${dir}) scale(${s})`}>
      {glow > 0.01 && <circle r={60} fill="url(#wingGlow)" opacity={glow} style={{ mixBlendMode: "screen" }} />}
      {[-1, 1].map((d) => (
        <g key={d} transform={`scale(${d * flap} 1)`}>
          <path d="M 2,-2 C 30,-46 62,-30 46,-4 C 40,8 18,6 2,2 Z" fill={WINGS[c % WINGS.length]} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M 2,4 C 26,10 40,30 22,38 C 10,42 4,22 2,6 Z" fill={mix(WINGS[c % WINGS.length], "#ffffff", 0.3)} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        </g>
      ))}
      <rect x={-4} y={-18} width={8} height={40} rx={4} fill={INK} />
      <path d="M -2,-18 q -8,-14 -14,-16 M 2,-18 q 8,-14 14,-16" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
    </g>
  );
};
const HeartIcon: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M 0,24 C -40,0 -30,-30 0,-12 C 30,-30 40,0 0,24 Z" fill={RED} stroke={INK} strokeWidth={4} />
);
const Easel: React.FC<{ x: number; glow?: number }> = ({ x, glow = 0 }) => (
  <g>
    <path d={`M ${x - 120},${GROUND} L ${x - 40},700 M ${x + 120},${GROUND} L ${x + 40},700 M ${x},700 L ${x},${GROUND}`} stroke="#6b5442" strokeWidth={14} strokeLinecap="round" />
    <rect x={x - 220} y={460} width={440} height={320} rx={8} fill={mix(PAPER, "#fff6d8", glow)} stroke={INK} strokeWidth={8} />
    <path d={`M ${x - 150},560 l 120,0 M ${x - 150},620 l 220,0 M ${x - 150},680 l 160,0`} stroke="#c9bfa8" strokeWidth={10} strokeLinecap="round" />
    <circle cx={x + 120} cy={600} r={50} fill="none" stroke={TEAL} strokeWidth={10} />
  </g>
);
// a classroom seen from the front; `audience` 0..1 fades in rows of classmates (seen from behind)
const Classroom: React.FC<{ f: number; audience?: number; warm?: number }> = ({ f, audience = 0, warm = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#252c42", "#3a2f40", warm)} />
    {Array.from({ length: 27 }, (_, k) => <line key={k} x1={k * 96 + 12} y1={0} x2={k * 96 + 12} y2={GROUND} stroke={mix("#2a3149", "#43364a", warm)} strokeWidth={6} />)}
    <rect x={100} y={220} width={420} height={520} rx={8} fill={DAY} stroke={INK} strokeWidth={10} /><path d="M 310,220 L 310,740 M 100,480 L 520,480" stroke={INK} strokeWidth={8} />
    <g style={{ mixBlendMode: "screen" }}><path d={`M 100,220 L 520,220 L 1500,${GROUND + 40} L 500,${GROUND + 40} Z`} fill="url(#dayCone)" /></g>
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1a1f30" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    {warm > 0 && <circle cx={1280} cy={700} r={1000} fill="url(#warmPool)" opacity={warm} style={{ mixBlendMode: "screen" }} />}
    <Motes f={f} x={200} y={260} w={1800} h={900} seed="class" color="#eaf2ff" />
  </g>
);
const Audience: React.FC<{ k: number; f: number }> = ({ k, f }) => k <= 0.01 ? null : (
  <g opacity={k}>
    {Array.from({ length: 7 }, (_, i) => <Figure key={i} x={260 + i * 340} y={VH + 260} s={1.3} facing={i % 2 ? -1 : 1} coat={COATS[i % COATS.length]} hair={i % 2 ? "bun" : "tuft"} hairColor="#3b2a22" mood="neutral" blink={blinkAt(f, i)} look={[0, -10]} />)}
  </g>
);
const CLOUD = "M -170,40 a 80,80 0 0 1 90,-110 a 90,90 0 0 1 160,-10 a 80,80 0 0 1 90,110 a 70,70 0 0 1 -40,120 a 90,90 0 0 1 -150,30 a 90,90 0 0 1 -140,-30 a 70,70 0 0 1 -10,-110 z";

const SHOTS: ShotDef[] = [
  // 1 · tomorrow you present in front of the whole class: you look at the easel; the classmates fade in, watching
  { from: 0, to: 112, z0: 1.02, z1: 1.08, fx: 1280, fy: 760, render: (f) => (
    <g transform={hand(f)}>
      <Classroom f={f} />
      <Easel x={1700} />
      <You x={1100} y={GROUND} s={1.3} facing={1} blink={blinkAt(f, 1)} mood={f < 80 ? "neutral" : "worried"} look={f < 80 ? [12, -4] : [0, 14]} />
      <Audience k={ramp(f, 80, 100)} f={f} />
    </g>
  ) },
  // 2 · close-up: sweaty hands, the heart pounding on your chest
  { from: 112, to: 214, z0: 1.04, z1: 1.12, fx: 1250, fy: 760, render: (f) => {
    const F = f + 112;
    const beat = F > 160 ? 1 + 0.25 * Math.abs(Math.sin(F * (F > 185 ? 0.55 : 0.3))) : 1;
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.6} cx={1280} cy={760}><Classroom f={F} /></Scaled>
        <You x={1250} y={1700} s={2.7} facing={1} blink={blinkAt(F, 1)} mood="worried" sweat={1} look={[0, 14]} armR={keys(F, [[112, 10], [125, 60]])} elbowR={-60} armL={keys(F, [[112, -10], [125, -60]])} elbowL={60} />
        {F > 125 && [0, 1, 2].map((k) => { const t = ((F - 125) * 0.03 + k / 3) % 1; return <path key={k} transform={`translate(${1250 + (k - 1) * 120} ${900 + t * 160})`} d="M 0,-14 q -10,14 0,22 q 10,-8 0,-22 z" fill="#8fd0ff" stroke={INK} strokeWidth={3} opacity={1 - t} />; })}
        {F > 160 && <HeartIcon x={1330} y={1040} s={2.2 * beat} />}
      </g>
    );
  } },
  // 3 · butterflies in your stomach: a dark circle over your belly with butterflies flapping wildly inside
  { from: 214, to: 286, z0: 1.02, z1: 1.08, fx: 1280, fy: 720, render: (f) => {
    const F = f + 214;
    const k = eout(ramp(F, 220, 236));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.6} cx={1280} cy={760}><Classroom f={F} /></Scaled>
        <You x={1280} y={1660} s={2.6} facing={1} blink={blinkAt(F, 1)} mood="worried" sweat={0.8} look={[0, 14]} />
        <clipPath id="belly"><circle cx={1280} cy={1050} r={250 * k} /></clipPath>
        <circle cx={1280} cy={1050} r={260 * k} fill="#0c0f1c" stroke={INK} strokeWidth={10} />
        <g clipPath="url(#belly)">
          {Array.from({ length: 9 }, (_, i) => {
            const a = F * (0.15 + rnd("a" + i) * 0.1) + i, r = 40 + rnd("r" + i) * 160;
            return <Butterfly key={i} x={1280 + Math.cos(a * 1.3) * r} y={1050 + Math.sin(a) * r * 0.8} s={1.2} t={F * 1.6 + i * 3} c={i} dir={Math.sin(a) * 60} />;
          })}
        </g>
      </g>
    );
  } },
  // 4 · and you think "something's wrong": a warning sign in a thought bubble; you panic
  { from: 286, to: 364, z0: 1.03, z1: 1.09, fx: 1250, fy: 600, render: (f) => {
    const F = f + 286;
    const b = pop(F, 312, 12);
    return (
      <g transform={hand(F, 7)}>
        <Scaled k={1.6} cx={1000} cy={760}><Classroom f={F} audience={0} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.3} />
        <You x={1000} y={1700} s={2.7} facing={1} blink={blinkAt(F, 1)} mood="surprised" sweat={1} look={[-8, -12]} armL={-150} elbowL={-30} armR={150} elbowR={30} />
        {b > 0.01 && (
          <g transform={`translate(1820 460) scale(${b * 2})`}>
            <circle cx={-190} cy={140} r={16} fill={PAPER} stroke={INK} strokeWidth={4} /><circle cx={-230} cy={185} r={10} fill={PAPER} stroke={INK} strokeWidth={4} />
            <path d={CLOUD} fill={PAPER} stroke={INK} strokeWidth={5} />
            <path d="M 0,-50 L 60,60 L -60,60 Z" fill="#ffd166" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <rect x={-6} y={-20} width={12} height={46} rx={4} fill={INK} /><circle cx={0} cy={42} r={7} fill={INK} />
          </g>
        )}
      </g>
    );
  } },
  // 5 · but nerves aren't your enemy — they mean you care: the butterflies come out and settle around you; one lands on your hand
  { from: 364, to: 492, z0: 1.02, z1: 1.08, fx: 1280, fy: 760, render: (f) => {
    const F = f + 364;
    const out = eout(ramp(F, 370, 410));
    const land = eio(ramp(F, 440, 465));
    const hx = 1280 + 108.6 * 1.4, hy = GROUND - 194 * 1.4;
    return (
      <g transform={hand(F)}>
        <Classroom f={F} warm={ramp(F, 420, 480)} />
        <You x={1280} y={GROUND} s={1.4} facing={1} blink={blinkAt(F, 1)} mood={F < 450 ? "neutral" : "happy"} look={F < 440 ? [0, -10] : [12, 10]} armR={F > 430 ? 70 : 10} elbowR={F > 430 ? -60 : 0} />
        {Array.from({ length: 8 }, (_, i) => {
          const a = F * 0.04 + (i / 8) * Math.PI * 2;
          const ox = 1280 + Math.cos(a) * 420 * out, oy = GROUND - 380 + Math.sin(a) * 200 * out;
          const [x, y] = i === 0 ? [lerp(ox, hx, land), lerp(oy, hy - 30, land)] : [ox, oy];
          return <Butterfly key={i} x={x} y={y} s={1.1} t={F * (i === 0 && land > 0.9 ? 0.15 : 1) + i * 5} c={i} glow={0.5} dir={i === 0 ? 0 : Math.cos(a) * 30} />;
        })}
        {F > 460 && <HeartIcon x={1280} y={GROUND - 760} s={1.8 * pop(F, 462, 10)} />}
      </g>
    );
  } },
  // 6 · breathe slowly. Once. Again: a soft ring grows and shrinks with each breath; your chest rises
  { from: 492, to: 603, z0: 1.03, z1: 1.08, fx: 1250, fy: 640, render: (f) => {
    const F = f + 492;
    const breath = (F < 541 ? Math.sin(ramp(F, 493, 535) * Math.PI) : F < 577 ? Math.sin(ramp(F, 541, 575) * Math.PI) : Math.sin(ramp(F, 577, 603) * Math.PI));
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.5} cx={1280} cy={760}><Classroom f={F} warm={0.6} /></Scaled>
        <circle cx={1250} cy={760} r={380 + breath * 200} fill="none" stroke="#bfeee6" strokeWidth={10} opacity={0.35 + 0.35 * breath} />
        <circle cx={1250} cy={760} r={380 + breath * 200} fill="url(#wingGlow)" opacity={0.25 * breath} style={{ mixBlendMode: "screen" }} />
        <You x={1250} y={1700} s={2.7} facing={1} blink={breath > 0.3 ? 0.12 : blinkAt(F, 1)} mood="neutral" look={[0, -2]} bob={-breath * 16} />
        {Array.from({ length: 5 }, (_, i) => { const a = F * 0.02 + i * 1.25; return <Butterfly key={i} x={1250 + Math.cos(a) * (520 + breath * 120)} y={700 + Math.sin(a) * 300} s={1.2} t={F * 0.5 + i * 7} c={i} glow={0.4} />; })}
      </g>
    );
  } },
  // 7 · and the butterflies start flying in order: they line up in a V; you present to the class, confident
  { from: 603, to: 712, z0: 1.0, z1: 1.05, fx: 1280, fy: 760, render: (f) => {
    const F = f + 603;
    const order = eio(ramp(F, 615, 680));
    return (
      <g transform={hand(F)}>
        <Classroom f={F} warm={1} />
        <Easel x={1750} glow={ramp(F, 670, 690)} />
        <You x={1150} y={GROUND} s={1.3} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[12, -4]} armR={keys(F, [[640, 10], [660, 110], [700, 90]])} elbowR={-10} />
        {Array.from({ length: 9 }, (_, i) => {
          const a = F * 0.08 + i;
          const cx = 1150 + Math.cos(a) * 380, cy = 600 + Math.sin(a * 1.3) * 200;
          const row = Math.ceil(i / 2), side = i === 0 ? 0 : i % 2 ? -1 : 1;
          const vx = 1400 + side * row * -110 + row * -60, vy = 420 + row * 70 * (side === 0 ? 0 : 1);
          return <Butterfly key={i} x={lerp(cx, vx + Math.sin(F * 0.1) * 10, order)} y={lerp(cy, vy, order)} s={1.1} t={F + i * 4} c={i} glow={0.5} dir={lerp(Math.sin(a) * 40, 90, order)} />;
        })}
        <Audience k={1} f={F} />
        <Glint x={1400} y={380} t={ramp(F, 678, 698)} r={60} />
      </g>
    );
  } },
  // 8 · close-up: a butterfly on your open hand, held out to the viewer. What will you do with your butterflies?
  { from: 712, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1250, fy: 620, render: (f) => {
    const F = f + 712;
    const up = eout(ramp(F, 744, 758));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.6} cx={1280} cy={760}><Classroom f={F} warm={1} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.2} />
        <You x={1450} y={1640} s={2.6} facing={-1} blink={blinkAt(F, 1)} mood={F < 744 ? "neutral" : "happy"} look={F < 738 ? [10, -4] : [0, 0]}
          armR={lerp(10, 80, up)} elbowR={lerp(0, -20, up)} holdR={up > 0.05 ? <g transform={`translate(0 -50) scale(${up * 2})`}><Butterfly x={0} y={0} t={F * 0.25} c={0} glow={0.8} /></g> : undefined} />
        {Array.from({ length: 4 }, (_, i) => { const a = F * 0.03 + i * 1.6; return <Butterfly key={i} x={800 + Math.cos(a) * 500} y={500 + Math.sin(a) * 250} s={1.3} t={F + i * 5} c={i + 1} glow={0.4} />; })}
      </g>
    );
  } },
];

export const MariposasFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#252c42" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/mariposas/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="dayCone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={DAY} stopOpacity="0.35" /><stop offset="1" stopColor={DAY} stopOpacity="0.04" /></linearGradient>
          <radialGradient id="warmPool"><stop offset="0" stopColor={WARM} stopOpacity="0.35" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
          <radialGradient id="wingGlow"><stop offset="0" stopColor="#fff2c4" stopOpacity="0.8" /><stop offset="1" stopColor="#fff2c4" stopOpacity="0" /></radialGradient>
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
