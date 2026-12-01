import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "./kit";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "La mochila invisible" (16:9, Spanish): asking for help, acted out. Same cast: you (teal + tuft), your friend (orange + bun).
// An invisible backpack (dashed outline) fills with stones: an exam (a red X), an argument (a storm cloud), a "can't take it" (a crack).
// You smile and keep walking, bending lower. One day you tell someone: your friend takes some of the stones, you straighten up.
// Asking for help doesn't make you weak, it makes you lighter. You end holding an open hand out to the viewer. Story only; no text.
// Narration: ElevenLabs eleven_v4, voice Brian (paid plan), muxed at +15 frames.
// Key frames: "mochila" f56 · "nadie ve" f77–91 · "examen" f117 · "discusión" f149 · "no puedo más" f200–217 · "Sonríes" f243 ·
// "caminando" f289 · "pesa" f329 · "más" f361 · "Hasta" f389 · "cuentas" f433 · "alguien" f447 · "persona" f483 · "coge" f514 ·
// "parte" f526 · "Pedir ayuda" f553–562 · "débil" f591 · "ligero" f637 · "Entonces" f665 · "compartir" f721 · end f764.
export const FILM_FRAMES = VOICE_END + 100;

const SFX: Sfx[] = [
  [120, "sfx_book", 0.45], [152, "sfx_book", 0.45], [210, "sfx_book", 0.5], [243, "sfx_whoosh", 0.12],
  [329, "sfx_breath", 0.35], [389, "sfx_reveal_hit", 0.3], [514, "sfx_book", 0.35], [526, "sfx_book", 0.35],
  [560, "sfx_heart_chime", 0.3], [637, "sfx_whoosh", 0.2], [720, "sfx_heart_chime", 0.3],
];

const TEAL = "#1fae9c", ORANGE = "#ee8a2a", WARM = "#ffcf7a", PACK = "#5b4a3b", STONE = "#8a8f9c", RED = "#d8443a";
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

// a stone with a worry drawn on it: 0 exam (red X), 1 argument (storm cloud), 2 "can't take it" (crack)
const Stone: React.FC<{ kind: number; s?: number }> = ({ kind, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M -62,10 Q -70,-40 -20,-52 Q 30,-62 58,-30 Q 76,6 50,34 Q 10,56 -36,44 Q -60,36 -62,10 Z" fill={STONE} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {kind === 0 && <path d="M -18,-18 L 18,18 M 18,-18 L -18,18" stroke={RED} strokeWidth={9} strokeLinecap="round" />}
    {kind === 1 && <g><path d="M -26,4 a 14,14 0 0 1 8,-24 a 18,18 0 0 1 32,2 a 12,12 0 0 1 8,22 z" fill="#4a5068" stroke={INK} strokeWidth={4} /><path d="M 2,8 L -6,24 L 4,24 L -4,38" fill="none" stroke="#ffd166" strokeWidth={5} strokeLinecap="round" /></g>}
    {kind === 2 && <path d="M -30,-30 L -8,-6 L -20,6 L 6,26 L 2,40" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />}
  </g>
);
// the backpack on a figure facing right: `load` 0..3 stones (size grows), `ghost` draws it as an invisible dashed outline
const STONE_SPOTS: [number, number][] = [[-110, -230], [-150, -170], [-100, -130]];
const Backpack: React.FC<{ x: number; y: number; s: number; load: number; ghost?: number; facing?: 1 | -1 }> = ({ x, y, s, load, ghost = 0, facing = 1 }) => {
  const grow = 1 + load * 0.35;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * facing} ${s})`}>
      <g transform={`translate(-70 -220) scale(${grow}) translate(70 220)`}>
        <rect x={-120} y={-300} width={96} height={150} rx={28} fill={ghost > 0.5 ? "none" : PACK} stroke={ghost > 0.5 ? "#9aa6c8" : INK} strokeWidth={7} strokeDasharray={ghost > 0.5 ? "14 12" : undefined} opacity={ghost > 0.5 ? 0.8 : 1} />
      </g>
      {Array.from({ length: Math.floor(load) }, (_, k) => <g key={k} transform={`translate(${STONE_SPOTS[k][0] - 10 * load} ${STONE_SPOTS[k][1] - 20 * load})`}><Stone kind={k} s={0.8} /></g>)}
    </g>
  );
};
const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;
const Friend: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={ORANGE} hair="bun" hairColor="#3b2a22" />;

// a street at dusk with a bench
const Street: React.FC<{ f: number; warm?: number; dark?: number }> = ({ f, warm = 0, dark = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix(mix("#2a3150", "#1a1e34", dark), "#5a3f55", warm)} />
    {Array.from({ length: 18 }, (_, k) => { const w = 110 + rnd("w" + k) * 120, h = 220 + rnd("h" + k) * 300; return <rect key={k} x={k * 150 - 40} y={GROUND - h} width={w} height={h} fill={mix("#20263f", "#3a2c40", warm)} />; })}
    {warm > 0 && <circle cx={1900} cy={GROUND - 120} r={900} fill="url(#warmPool)" opacity={warm} style={{ mixBlendMode: "screen" }} />}
    <rect y={GROUND} width={VW} height={VH - GROUND} fill={mix("#161a2c", "#2a2030", warm)} />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <Motes f={f} x={0} y={300} w={VW} h={900} n={20} seed="street" />
  </g>
);
const Bench: React.FC<{ x: number }> = ({ x }) => (
  <g><rect x={x - 260} y={1050} width={520} height={30} rx={6} fill="#6b5442" stroke={INK} strokeWidth={7} /><path d={`M ${x - 220},1080 L ${x - 220},${GROUND} M ${x + 220},1080 L ${x + 220},${GROUND}`} stroke={INK} strokeWidth={12} /></g>
);

const SHOTS: ShotDef[] = [
  // 1 · every day you carry a backpack nobody sees (a dashed, invisible outline)
  { from: 0, to: 108, z0: 1.02, z1: 1.08, fx: 1100, fy: 820, render: (f) => {
    const x = lerp(500, 1200, ramp(f, 0, 108));
    return (
      <g transform={hand(f)}>
        <Street f={f} />
        <Backpack x={x} y={GROUND} s={1.3} load={0} ghost={1} />
        <You x={x} y={GROUND} s={1.3} facing={1} walk={f * 0.3} blink={blinkAt(f, 1)} mood="neutral" look={[10, 0]} />
        <Glint x={x - 150} y={GROUND - 400} t={ramp(f, 80, 100)} r={40} />
      </g>
    );
  } },
  // 2 · an exam, an argument, a "can't take it": each worry drops into the backpack as a stone; you bend lower
  { from: 108, to: 242, z0: 1.03, z1: 1.1, fx: 1200, fy: 760, render: (f) => {
    const F = f + 108;
    const drops = [117, 149, 205];
    const load = drops.filter((d) => F >= d + 8).length;
    const bend = load * 6;
    return (
      <g transform={hand(F)}>
        <Street f={F} />
        <Backpack x={1200} y={GROUND} s={1.5} load={load} ghost={1} />
        <You x={1200} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood={load < 2 ? "worried" : "sad"} sweat={load / 3} look={[10, 8]} headTilt={bend} bob={-bend * 1.5} />
        {drops.map((d, k) => {
          const t = ramp(F, d - 6, d + 8);
          if (t <= 0 || t >= 1) return null;
          return <g key={k} transform={`translate(${1200 - 160 * 1.5} ${lerp(200, GROUND - 330 * 1.5, eio(t))})`}><Stone kind={k} s={1.4} /></g>;
        })}
      </g>
    );
  } },
  // 3 · close-up: you smile… and keep walking
  { from: 242, to: 318, z0: 1.03, z1: 1.09, fx: 1250, fy: 600, render: (f) => {
    const F = f + 242;
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.6} cx={1250} cy={760}><Street f={F} /></Scaled>
        <Backpack x={1250} y={1640} s={2.6} load={3} ghost={1} />
        <You x={1250} y={1640} s={2.6} facing={1} walk={F > 280 ? F * 0.25 : 0} blink={blinkAt(F, 1)} mood="happy" sweat={0.7} look={[2, 0]} headTilt={10} bob={-12} />
      </g>
    );
  } },
  // 4 · but it gets heavier and heavier: wide, you trudge bent double, the street darkens
  { from: 318, to: 385, z0: 1.02, z1: 1.08, fx: 1100, fy: 900, render: (f) => {
    const F = f + 318;
    const load = lerp(3, 3.9, ramp(F, 325, 365));
    return (
      <g transform={hand(F)}>
        <Street f={F} dark={ramp(F, 318, 370)} />
        <Backpack x={lerp(900, 1150, ramp(F, 318, 385))} y={GROUND} s={1.3} load={load} ghost={1} />
        <You x={lerp(900, 1150, ramp(F, 318, 385))} y={GROUND} s={1.3} facing={1} walk={F * 0.15} blink={blinkAt(F, 1)} mood="sad" sweat={1} look={[6, 14]} headTilt={22} bob={-30} />
      </g>
    );
  } },
  // 5 · until one day you tell someone: on a bench, you talk; your friend listens
  { from: 385, to: 470, z0: 1.03, z1: 1.08, fx: 1280, fy: 800, render: (f) => {
    const F = f + 385;
    const talk = F > 428 && F < 455 && Math.floor(F / 4) % 2 === 0;
    return (
      <g transform={hand(F)}>
        <Street f={F} warm={ramp(F, 420, 470) * 0.5} />
        <Bench x={1280} />
        <Backpack x={1080} y={GROUND} s={1.25} load={3} ghost={F > 440 ? 0 : 1} />
        <You x={1080} y={GROUND} s={1.25} facing={1} blink={blinkAt(F, 1)} mood={talk ? "surprised" : "sad"} look={[10, 2]} headTilt={14} bob={-16} />
        <Friend x={1500} y={GROUND} s={1.25} facing={-1} blink={blinkAt(F, 3)} mood={F < 440 ? "neutral" : "worried"} look={[10, 2]} />
      </g>
    );
  } },
  // 6 · and that person takes a part: your friend lifts stones out; you straighten up
  { from: 470, to: 552, z0: 1.03, z1: 1.08, fx: 1280, fy: 760, render: (f) => {
    const F = f + 470;
    const take1 = eio(ramp(F, 506, 520)), take2 = eio(ramp(F, 520, 534));
    const load = 3 - (take1 > 0.99 ? 1 : 0) - (take2 > 0.99 ? 1 : 0);
    const straight = (take1 + take2) / 2;
    const fromX = 1080 - 140 * 1.25, fromY = GROUND - 260 * 1.25;
    return (
      <g transform={hand(F)}>
        <Street f={F} warm={0.5} />
        <Bench x={1280} />
        <Backpack x={1080} y={GROUND} s={1.25} load={load} />
        <You x={1080} y={GROUND} s={1.25} facing={1} blink={blinkAt(F, 1)} mood={straight > 0.5 ? "happy" : "neutral"} look={[10, -2]} headTilt={14 * (1 - straight)} bob={-16 * (1 - straight)} />
        <Friend x={1500} y={GROUND} s={1.25} facing={-1} blink={blinkAt(F, 3)} mood="happy" look={[10, 0]} armR={keys(F, [[490, 10], [506, 110], [534, 60]])} elbowR={-20} />
        {[take1, take2].map((t, k) => t > 0 && t < 1 ? <g key={k} transform={`translate(${lerp(fromX, 1360, t)} ${lerp(fromY, GROUND - 330 * 1.25, t) - Math.sin(t * Math.PI) * 120})`}><Stone kind={2 - k} s={1.1} /></g> : null)}
        {take1 >= 1 && <g transform={`translate(1600 ${GROUND - 250})`}><Stone kind={2} s={0.9} /></g>}
        {take2 >= 1 && <g transform={`translate(1640 ${GROUND - 170})`}><Stone kind={1} s={0.9} /></g>}
      </g>
    );
  } },
  // 7 · asking for help doesn't make you weak — it makes you lighter: you walk on together, upright; you hop on "ligero"
  { from: 552, to: 664, z0: 1.0, z1: 1.06, fx: 1280, fy: 820, render: (f) => {
    const F = f + 552;
    const x = lerp(700, 1400, ramp(F, 552, 664));
    const hop = Math.sin(ramp(F, 632, 652) * Math.PI) * 60;
    return (
      <g transform={hand(F)}>
        <Street f={F} warm={1} />
        <Backpack x={x} y={GROUND - hop} s={1.2} load={1} />
        <You x={x} y={GROUND - hop} s={1.2} facing={1} walk={F * 0.3} blink={blinkAt(F, 1)} mood="happy" look={[10, -2]} />
        <Friend x={x + 330} y={GROUND} s={1.2} facing={1} walk={F * 0.3 + 1} blink={blinkAt(F, 3)} mood="happy" look={[-10, -2]} />
        <Glint x={x} y={GROUND - 600} t={ramp(F, 638, 656)} r={60} />
      </g>
    );
  } },
  // 8 · close-up: you hold an open hand out to the viewer. Who will you share your backpack with today?
  { from: 664, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1250, fy: 620, render: (f) => {
    const F = f + 664;
    const up = eout(ramp(F, 700, 716));
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.6} cx={1500} cy={760}><Street f={F} warm={1} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.2} />
        <You x={1450} y={1640} s={2.6} facing={-1} blink={blinkAt(F, 1)} mood={F < 696 ? "neutral" : "happy"} look={F < 690 ? [10, -4] : [0, 0]} armR={lerp(10, 80, up)} elbowR={lerp(0, -10, up)} />
        <Glint x={1000} y={600} t={ramp(F, 716, 736)} r={50} />
      </g>
    );
  } },
];

export const MochilaFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#1a1e34" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/la-mochila/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={FILM_FRAMES} amb="amb_city_night" ambVol={0.4} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="warmPool"><stop offset="0" stopColor={WARM} stopOpacity="0.4" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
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
