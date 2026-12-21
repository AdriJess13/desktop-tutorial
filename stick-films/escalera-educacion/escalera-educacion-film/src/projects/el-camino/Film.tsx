import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Glint, INK, keys, lerp, pop, ramp, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "../el-samurai/kit";
import { GROUND, hand, Monk, Outside, Petals, Samurai, Scaled } from "../el-samurai/Film";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "El camino" (16:9, 2D, Spanish) — episode 5 of the samurai series. The traditional Zen tale of the impatient student (told of
// Matajuro Yagyu and his master): "How long until I'm the best?" "Ten years." "If I train twice as hard?" "Twenty." "Day and night?"
// "Thirty." "Why?" "With one eye on the goal, you have only one left for the path."
// Acted out: a red flag on the far peak is the goal; a sapling grows into a big tree for each answer (10, 20, 30 years); day/night
// flicker as he trains frantically; walking the path staring at the flag he trips on stones; eyes on the path, he walks steadily.
// Narration: Chatterbox "voz 5" (intrigue), clean take per sentence, tempo 1.06.
// Key frames: "el mejor espadachín" 64–122 · "¿cuánto tardaré?" 138–188 · "Diez años" 191–258 · "el doble de duro" 286–340 · "Veinte años" 347–385 ·
// "día y noche, sin descansar" 412–480 · "Treinta años" 484–528 · "no lo entiende" 549–590 · "¿Por qué… más tardo?" 592–686 · "sonríe" 707 ·
// "un ojo en la meta" 763–812 · "solo te queda uno para el camino" 816–888 · "¿Y tú… miras el camino, o solo la meta?" 891–995.
export const FILM_FRAMES = VOICE_END + 90;

const SFX: Sfx[] = [
  [64, "sfx_whoosh", 0.25], [90, "sfx_whoosh", 0.25], [149, "sfx_breath", 0.2], [191, "sfx_heart_chime", 0.25], [286, "sfx_whoosh", 0.3],
  [300, "sfx_whoosh", 0.3], [347, "sfx_reveal_hit", 0.3], [412, "sfx_clock_fast", 0.35], [484, "sfx_reveal_hit", 0.4], [559, "sfx_breath", 0.3],
  [707, "sfx_giggle", 0.2], [781, "sfx_heart_chime", 0.2], [830, "sfx_crumple", 0.35], [860, "sfx_hand", 0.25], [985, "sfx_heart_chime", 0.3],
];
const WOOD = "#a8743a";

// wooden practice sword in hand-local space
const Bokken: React.FC<{ rot: number }> = ({ rot }) => (
  <g transform={`rotate(${rot})`}>
    <path d="M 0,40 L 0,-420" stroke={INK} strokeWidth={22} strokeLinecap="round" />
    <path d="M 0,36 L 0,-416" stroke={WOOD} strokeWidth={12} strokeLinecap="round" />
    <ellipse cx={0} cy={-40} rx={22} ry={7} fill="#3a2a1a" stroke={INK} strokeWidth={4} />
  </g>
);
// a tree that grows: g 0 (sapling) .. 1 (huge)
const Tree: React.FC<{ x: number; y: number; g: number }> = ({ x, y, g }) => {
  const h = lerp(80, 620, g), r = lerp(40, 300, g);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M ${-lerp(6, 40, g)},0 Q ${-lerp(4, 20, g)},${-h * 0.5} 0,${-h} Q ${lerp(4, 20, g)},${-h * 0.5} ${lerp(6, 40, g)},0 Z`} fill="#5a3a22" stroke={INK} strokeWidth={6} />
      {[[-0.5, 0.1], [0.5, 0.15], [0, -0.35], [-0.3, -0.2], [0.35, -0.25]].map(([dx, dy], i) => <circle key={i} cx={dx * r} cy={-h + dy * r} r={r * 0.6} fill={i % 2 ? "#e89ab0" : "#f6b8c8"} stroke={INK} strokeWidth={6} />)}
    </g>
  );
};
// the goal: a red flag on the far peak
const Flag: React.FC<{ x: number; y: number; s?: number; f: number }> = ({ x, y, s = 1, f }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-80} r={140} fill="url(#lampPool)" />
    <line x1={0} y1={0} x2={0} y2={-160} stroke={INK} strokeWidth={8} />
    <path d={`M 0,-160 Q 50,${-150 + Math.sin(f * 0.3) * 10} 100,-140 Q 50,${-125 + Math.sin(f * 0.3 + 1) * 10} 0,-110 Z`} fill="#e5374a" stroke={INK} strokeWidth={5} />
  </g>
);
const Stones: React.FC<{ y: number; x0?: number }> = ({ y, x0 = 0 }) => (
  <g>{Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={x0 + 200 + i * 260 + (i % 2) * 40} cy={y + (i % 3) * 8} rx={40 + (i % 3) * 14} ry={20} fill="#6a6070" stroke={INK} strokeWidth={6} />)}</g>
);

const SHOTS: ShotDef[] = [
  // 1 · the samurai wants to be the best swordsman in Japan: dusk, he drills cuts with a wooden sword; a red flag shines on the far peak
  { from: 0, to: 122, z0: 1.0, z1: 1.07, fx: 1200, fy: 760, render: (f) => {
    const sw = Math.sin(f * 0.25);
    return (
      <g transform={hand(f)}>
        <Outside f={f} />
        <Flag x={1100} y={400} s={0.8} f={f} />
        <Samurai x={800} y={GROUND + 40} s={1.3} facing={1} blink={blinkAt(f, 1)} mood="angry" look={[10, -8]} armR={lerp(170, 60, (sw + 1) / 2)} elbowR={10} armL={lerp(160, 50, (sw + 1) / 2)} holdR={<Bokken rot={lerp(-20, 80, (sw + 1) / 2)} />} />
      </g>
    );
  } },
  // 2 · "Master, how long will it take?" — he bows before the monk, eager
  { from: 122, to: 188, z0: 1.02, z1: 1.08, fx: 1300, fy: 760, render: (f) => {
    const F = f + 122;
    return (
      <g transform={hand(F)}>
        <Outside f={F} />
        <Tree x={350} y={GROUND + 20} g={0} />
        <Monk x={1450} y={GROUND} s={1.2} facing={-1} blink={blinkAt(F, 2)} mood="calm" look={[-8, 4]} />
        <Samurai x={900} y={GROUND + 20} s={1.3} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[10, -4]} armR={60} elbowR={-30} />
      </g>
    );
  } },
  // 3 · "Ten years," says the monk: the little sapling beside him grows into a young tree
  { from: 188, to: 258, z0: 1.04, z1: 1.1, fx: 1450, fy: 760, render: (f) => {
    const F = f + 188;
    return (
      <g transform={hand(F)}>
        <Outside f={F} />
        <Tree x={350} y={GROUND + 20} g={lerp(0, 0.3, eout(ramp(F, 191, 215)))} />
        <Monk x={1450} y={GROUND} s={1.2} facing={-1} blink={blinkAt(F, 2)} mood="calm" look={[-8, 4]} armR={F > 191 ? 100 : 10} elbowR={-60} />
        <Samurai x={900} y={GROUND + 20} s={1.3} facing={1} blink={blinkAt(F, 1)} mood="surprised" look={[10, -4]} />
      </g>
    );
  } },
  // 4 · "And if I train twice as hard?" "Twenty years." — he swings twice as fast, sweating; the tree shoots up
  { from: 258, to: 386, z0: 1.02, z1: 1.07, fx: 1300, fy: 760, render: (f) => {
    const F = f + 258;
    const sw = Math.sin(F * 0.6);
    return (
      <g transform={hand(F)}>
        <Outside f={F} />
        <Tree x={350} y={GROUND + 20} g={lerp(0.3, 0.6, eout(ramp(F, 347, 372)))} />
        <Monk x={1450} y={GROUND} s={1.2} facing={-1} blink={blinkAt(F, 2)} mood="calm" look={[-8, 4]} armR={F > 347 ? 100 : 10} elbowR={-60} />
        <Samurai x={850} y={GROUND + 20} s={1.3} facing={1} blink={blinkAt(F, 1)} mood={F > 347 ? "surprised" : "angry"} look={[10, -4]} sweat={ramp(F, 280, 320)}
          armR={F < 340 ? lerp(170, 60, (sw + 1) / 2) : 40} elbowR={F < 340 ? 10 : -110} armL={F < 340 ? lerp(160, 50, (sw + 1) / 2) : -10} holdR={<Bokken rot={F < 340 ? lerp(-20, 80, (sw + 1) / 2) : -10} />} />
      </g>
    );
  } },
  // 5 · "And if I train day and night, without rest?" "Thirty years." — sky flickers day/night as he swings frantically; the tree becomes huge
  { from: 386, to: 530, z0: 1.02, z1: 1.07, fx: 1300, fy: 760, render: (f) => {
    const F = f + 386;
    const sw = Math.sin(F * 0.9);
    const night = F < 480 ? (Math.sin(F * 0.35) + 1) / 2 : 0;
    return (
      <g transform={hand(F)}>
        <Outside f={F} />
        <rect width={VW} height={VH} fill="#0e1430" opacity={night * 0.6} />
        <Tree x={350} y={GROUND + 20} g={lerp(0.6, 1, eout(ramp(F, 484, 510)))} />
        <Monk x={1450} y={GROUND} s={1.2} facing={-1} blink={blinkAt(F, 2)} mood="calm" look={[-8, 4]} armR={F > 484 ? 100 : 10} elbowR={-60} />
        <Samurai x={850} y={GROUND + 20} s={1.3} facing={1} blink={blinkAt(F, 1)} mood={F > 484 ? "surprised" : "angry"} look={[10, -4]} sweat={1}
          armR={F < 480 ? lerp(170, 60, (sw + 1) / 2) : 40} elbowR={F < 480 ? 10 : -110} armL={F < 480 ? lerp(160, 50, (sw + 1) / 2) : -10} holdR={<Bokken rot={F < 480 ? lerp(-20, 80, (sw + 1) / 2) : -10} />} />
      </g>
    );
  } },
  // 6 · the samurai doesn't understand: why, the harder I try, the longer it takes? — close, arms spread, looking from the tree to the monk
  { from: 530, to: 688, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 530;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.4} cx={1280} cy={700}><Outside f={F} /><Tree x={600} y={GROUND + 20} g={1} /></Scaled>
        <Samurai x={1100} y={1720} s={2.5} facing={1} blink={blinkAt(F, 1)} mood="worried" look={[F > 600 ? 12 : -12, -4]} armR={F > 592 ? 110 : 10} armL={F > 592 ? 100 : -10} elbowR={-30} elbowL={-30} headTilt={F > 620 ? 8 : 0} />
      </g>
    );
  } },
  // 7 · the monk smiles. "If you keep one eye on the goal… you have only one left for the path" — the samurai walks staring at the far flag
  //     and trips on the stones; then, eyes on the path, he walks steadily and the flag comes closer
  { from: 688, to: 890, z0: 1.0, z1: 1.06, fx: 1280, fy: 760, render: (f) => {
    const F = f + 688;
    if (F < 760) return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.4} cx={1280} cy={700}><Outside f={F} /></Scaled>
        <Monk x={1280} y={1720} s={2.5} facing={-1} blink={blinkAt(F, 2)} mood={F > 705 ? "happy" : "calm"} look={[0, 0]} />
      </g>
    );
    const trip = F > 818 && F < 845 ? Math.sin((F - 818) / 27 * Math.PI) : 0;
    const steady = F >= 845;
    const x = steady ? lerp(500, 1300, ramp(F, 845, 890)) : lerp(400, 1000, ramp(F, 760, 818));
    return (
      <g transform={hand(F)}>
        <Outside f={F} />
        <Flag x={1100} y={400} s={steady ? lerp(0.8, 1.1, ramp(F, 845, 890)) : 0.8} f={F} />
        <Stones y={GROUND + 60} />
        <g transform={`rotate(${trip * 25} ${x} ${GROUND + 40})`}>
          <Samurai x={x} y={GROUND + 40} s={1.25} facing={1} walk={F * 0.3} blink={blinkAt(F, 1)} mood={trip > 0.1 ? "surprised" : steady ? "calm" : "neutral"} look={steady ? [10, 14] : [8, -16]} sweat={trip} />
        </g>
      </g>
    );
  } },
  // 8 · and you… do you watch the path, or only the goal? Close-up: he looks down at the path, then up at us
  { from: 890, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 890;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.45} cx={1280} cy={700}><Outside f={F} /></Scaled>
        <Petals f={F + 30} n={14} />
        <Samurai x={1280} y={1720} s={2.6} facing={1} blink={blinkAt(F, 1)} mood={F > 960 ? "calm" : "neutral"} look={[0, F < 931 ? 16 : 0]} />
      </g>
    );
  } },
];

const Defs: React.FC = () => (
  <defs>
    <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a2a4a" /><stop offset="0.6" stopColor="#c46a5a" /><stop offset="1" stopColor="#ffb07a" /></linearGradient>
    <radialGradient id="lampPool"><stop offset="0" stopColor="#ffcf7a" stopOpacity="0.35" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient>
    <radialGradient id="heavenPool"><stop offset="0" stopColor="#ffcf5a" stopOpacity="0.6" /><stop offset="1" stopColor="#ffcf5a" stopOpacity="0" /></radialGradient>
    <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#05070d" stopOpacity="0" /><stop offset="1" stopColor="#05070d" stopOpacity="0.6" /></radialGradient>
  </defs>
);

export const ElCaminoFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#2a2028" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/el-camino/narration.wav")} voiceEnd={VOICE_END}
        music="music_noir" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}><Defs /></svg>
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};

// thumbnail: the samurai sweating mid-swing beside a huge tree, the monk calm, the flag far away — "¿30 AÑOS?"
export const ElCaminoThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#2a2028" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <Defs />
      <g transform="translate(0 100)">
        <Outside f={0} />
        <Flag x={1100} y={400} s={0.8} f={0} />
        <Tree x={350} y={GROUND + 20} g={1} />
        <Monk x={1550} y={GROUND} s={1.3} facing={-1} blink={0.3} mood="calm" look={[-8, 4]} armR={100} elbowR={-60} />
        <Samurai x={850} y={GROUND + 40} s={1.4} facing={1} blink={1} mood="surprised" look={[10, -4]} sweat={1} armR={120} elbowR={10} armL={110} holdR={<Bokken rot={40} />} />
      </g>
      <text x={1280} y={230} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={200} transform="rotate(-2 1280 230)" fill="#ffcf5a" stroke={INK} strokeWidth={22} paintOrder="stroke" strokeLinejoin="round">¿30 AÑOS?</text>
    </svg>
  </AbsoluteFill>
);
