import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, ramp, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "../el-samurai/kit";
import { GROUND, hand, Inside, Monk, Outside, Petals, Samurai, Saya, Scaled } from "../el-samurai/Film";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "El regalo" (16:9, 2D, Spanish) — episode 3 of the samurai series. The traditional tale of the unaccepted gift (told of the Buddha
// and of old samurai masters), retold with our monk and samurai: an arrogant warrior insults the monk for hours and gets no reply;
// he tires and leaves. The samurai asks why he didn't defend himself. "If someone offers you a gift and you don't accept it, whose is
// it?" "The one who brought it." "With insults… it's the same." Acted out: insults are spiky dark scribbles that pile up at the monk's
// feet without touching him; at the end they turn into wrapped gifts and follow the warrior home on his back.
// Narration: Chatterbox "voz 5" (intrigue), tempo 1.06; five glitchy sentences re-generated clean and spliced.
// Key frames: "guerrero arrogante" 28–60 · "retar" 104 · "insulta" 164 · "grita" 199 · "provoca durante horas" 230–280 · "no responde" 300–330 ·
// "Ni una sola palabra" 336–380 · "se cansa" 420–455 · "se marcha" 461–490 · "no lo entiende" 512–550 · "¿por qué no te defendiste?" 576–670 ·
// "sonríe" 695 · "regalo" 762 · "no lo aceptas" 776–815 · "¿de quién es el regalo?" 822–875 · "Del que lo trajo" 880–915 · "Con los insultos" 917–985 ·
// "pasa lo mismo" 991–1030 · "¿Y tú… qué regalos aceptas cada día?" 1032–1113.
export const FILM_FRAMES = VOICE_END + 90;

const SFX: Sfx[] = [
  [28, "sfx_reveal_hit", 0.25], [164, "sfx_whoosh", 0.3], [199, "sfx_whoosh", 0.35], [230, "sfx_clock_fast", 0.3], [336, "sfx_breath", 0.25],
  [425, "sfx_breath", 0.35], [467, "sfx_whoosh", 0.2], [576, "sfx_hand", 0.25], [695, "sfx_giggle", 0.2], [762, "sfx_unfold", 0.35],
  [846, "sfx_heart_chime", 0.25], [895, "sfx_reveal_hit", 0.3], [942, "sfx_flutter", 0.4], [1007, "sfx_whoosh", 0.3], [1108, "sfx_heart_chime", 0.3],
];
const NAVY = "#2a3a6a", GIFT = "#b3262e", RIBBON = "#ffcf5a";

// ---------- cast ----------
const Ronin: React.FC<Omit<FigureProps, "coat">> = (p) => (
  <g>
    <g transform={`translate(${p.x} ${p.y}) scale(${(p.s ?? 1) * (p.facing ?? 1)} ${p.s ?? 1})`}><Saya /></g>
    <Figure {...p} coat={NAVY} hair="tuft" />
  </g>
);
// ---------- props ----------
// an insult: a spiky dark scribble (no words), wobbling
const Insult: React.FC<{ x: number; y: number; s?: number; f: number; seed?: number; o?: number }> = ({ x, y, s = 1, f, seed = 0, o = 1 }) => {
  const pts = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2, r = (i % 2 ? 26 : 52) + Math.sin(f * 0.5 + i + seed) * 5;
    return `${Math.cos(a) * r},${Math.sin(a) * r}`;
  }).join(" ");
  return (
    <g transform={`translate(${x} ${y}) rotate(${(f * 4 + seed * 50) % 360}) scale(${s})`} opacity={o}>
      <polygon points={pts} fill="#3a2a4a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -18,-6 L -4,6 L 4,-8 L 18,6" stroke="#ff6a5a" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};
const Gift: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-50} y={-40} width={100} height={80} rx={6} fill={GIFT} stroke={INK} strokeWidth={6} />
    <rect x={-10} y={-40} width={20} height={80} fill={RIBBON} /><rect x={-50} y={-8} width={100} height={16} fill={RIBBON} />
    <path d="M 0,-40 q -34,-34 -40,-4 q 20,6 40,4 q 20,2 40,-4 q -6,-30 -40,4" fill={RIBBON} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);
// insult (k=0) morphing into a gift (k=1)
const InsultOrGift: React.FC<{ x: number; y: number; s?: number; f: number; seed: number; k: number }> = ({ x, y, s = 1, f, seed, k }) => (
  <g>
    {k < 1 && <g opacity={1 - k}><Insult x={x} y={y} s={s * (1 - k * 0.5)} f={f} seed={seed} /></g>}
    {k > 0 && <g opacity={k}><Gift x={x} y={y} s={s * 0.8 * (0.5 + k * 0.5)} rot={(seed * 23) % 20 - 10} /></g>}
  </g>
);
// pile positions at the monk's feet
const PILE = Array.from({ length: 11 }, (_, i) => [1580 + ((i * 97) % 260) - 130 + (i % 3) * 30, GROUND - 40 - Math.floor(i / 4) * 60 - (i % 2) * 14] as [number, number]);

const SHOTS: ShotDef[] = [
  // 1 · an arrogant warrior comes to the temple to challenge the old monk: dusk, he swaggers up the path, hand on his sword
  { from: 0, to: 155, z0: 1.0, z1: 1.08, fx: 1500, fy: 800, render: (f) => (
    <g transform={hand(f)}>
      <Outside f={f} />
      <Ronin x={lerp(250, 1250, eio(ramp(f, 0, 140)))} y={GROUND + 40} s={1.15} facing={1} walk={f < 140 ? f * 0.3 : 0} blink={blinkAt(f, 4)} mood="sly" look={[10, -6]} armR={f > 100 ? -40 : 10} />
      {f > 110 && <Monk x={1850} y={GROUND} s={0.85} facing={-1} blink={blinkAt(f, 2)} mood="calm" look={[-6, 4]} />}
    </g>
  ) },
  // 2 · he insults him, shouts, provokes him for hours: spiky scribbles fly from his mouth and fall at the monk's feet; light sweeps by as hours pass
  { from: 155, to: 282, z0: 1.02, z1: 1.07, fx: 1280, fy: 760, render: (f) => {
    const F = f + 155;
    const hours = ramp(F, 230, 280);
    const thrown = (k: number) => 160 + k * 11;
    return (
      <g transform={hand(F)}>
        <Inside f={F} lamp={1 - Math.abs(Math.sin(hours * Math.PI * 2)) * 0.5} />
        <Monk x={1580} y={GROUND} s={1.2} facing={-1} blink={0.2} mood="calm" look={[0, 6]} />
        <Ronin x={900} y={GROUND} s={1.3} facing={1} blink={blinkAt(F, 4)} mood="angry" look={[10, 0]} bob={Math.sin(F * 0.9) * 6} armR={keys(F, [[160, 10], [168, 100], [190, 40], [199, 130], [215, 60], [230, 110], [280, 90]]) + Math.sin(F * 0.7) * 15} elbowR={-20} />
        {PILE.map(([px, py], k) => {
          const t = ramp(F, thrown(k), thrown(k) + 14);
          if (t <= 0) return null;
          const x = lerp(990, px, t), y = lerp(780, py, t) - Math.sin(t * Math.PI) * 220;
          return <Insult key={k} x={x} y={y} s={0.8} f={F} seed={k} />;
        })}
      </g>
    );
  } },
  // 3 · the monk does not answer. Not a single word: close on his calm face, eyes closed, scribbles bouncing off the air around him
  { from: 282, to: 384, z0: 1.02, z1: 1.1, fx: 1280, fy: 640, render: (f) => {
    const F = f + 282;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.4} cx={1280} cy={700}><Inside f={F} /></Scaled>
        <Monk x={1280} y={1720} s={2.6} facing={-1} blink={0.15} mood="calm" look={[0, 0]} />
        {[0, 1, 2].map((k) => {
          const t = ((F - 282) * 0.025 + k / 3) % 1;
          const x = lerp(-100, 1000 - k * 60, t), y = 400 + k * 160 + Math.sin(t * Math.PI) * -120;
          return <Insult key={k} x={x} y={y} s={1.3} f={F} seed={k + 3} o={t < 0.9 ? 1 : (1 - t) * 10} />;
        })}
      </g>
    );
  } },
  // 4 · in the end the warrior gets tired… and leaves: panting, sweating, he turns and walks out; the pile stays at the monk's feet
  { from: 384, to: 490, z0: 1.02, z1: 1.06, fx: 1280, fy: 760, render: (f) => {
    const F = f + 384;
    const go = eio(ramp(F, 461, 490));
    return (
      <g transform={hand(F)}>
        <Inside f={F} />
        <Monk x={1580} y={GROUND} s={1.2} facing={-1} blink={blinkAt(F, 2) * 0.3} mood="calm" look={[0, 6]} />
        {PILE.map(([px, py], k) => <Insult key={k} x={px} y={py} s={0.8} f={F} seed={k} />)}
        <Ronin x={lerp(900, 200, go)} y={GROUND} s={1.3} facing={F > 458 ? -1 : 1} walk={F > 461 ? F * 0.3 : 0} blink={blinkAt(F, 4)} mood={F > 420 ? "sad" : "angry"} look={[F > 458 ? -10 : 10, 6]} sweat={ramp(F, 420, 440)} bob={F > 420 && F < 461 ? Math.sin(F * 0.5) * 8 : 0} armR={-10} armL={-10} />
      </g>
    );
  } },
  // 5 · the samurai doesn't understand: "Master, why didn't you defend yourself?" — he steps in, arms spread at the pile
  { from: 490, to: 675, z0: 1.02, z1: 1.07, fx: 1280, fy: 760, render: (f) => {
    const F = f + 490;
    const inn = eout(ramp(F, 492, 520));
    return (
      <g transform={hand(F)}>
        <Inside f={F} />
        <Monk x={1580} y={GROUND} s={1.2} facing={-1} blink={blinkAt(F, 2)} mood="calm" look={[-8, 2]} />
        {PILE.map(([px, py], k) => <Insult key={k} x={px} y={py} s={0.8} f={F} seed={k} />)}
        <Samurai x={lerp(300, 950, inn)} y={GROUND} s={1.35} facing={1} walk={inn < 1 ? F * 0.3 : 0} blink={blinkAt(F, 1)} mood={F > 576 ? "worried" : "surprised"} look={[10, F > 553 && F < 600 ? 10 : 0]}
          armR={F > 576 ? 110 : 10} armL={F > 576 ? 100 : -10} elbowR={F > 576 ? -30 : 0} elbowL={F > 576 ? -30 : 0} headTilt={F > 600 ? 8 : 0} />
      </g>
    );
  } },
  // 6 · the monk smiles: "If someone offers you a gift and you don't accept it… whose is the gift?" He holds out a wrapped gift; the samurai keeps his hands back
  { from: 675, to: 878, z0: 1.02, z1: 1.08, fx: 1300, fy: 720, render: (f) => {
    const F = f + 675;
    const offer = eout(ramp(F, 755, 775));
    return (
      <g transform={hand(F)}>
        <Inside f={F} />
        <Monk x={1580} y={GROUND} s={1.2} facing={-1} blink={blinkAt(F, 2)} mood={F > 693 ? "happy" : "calm"} look={[-8, 2]} armR={lerp(10, 80, offer)} elbowR={-10}
          holdR={offer > 0.05 ? <g transform={`scale(${offer})`}><Gift x={0} y={-30} s={0.9} /></g> : undefined} />
        <Samurai x={950} y={GROUND} s={1.35} facing={1} blink={blinkAt(F, 1)} mood={F > 822 ? "neutral" : "surprised"} look={[12, 4]} armR={F > 776 ? -40 : 10} armL={F > 776 ? -40 : -10} headTilt={F > 830 ? 6 : 0} />
        <Glint x={1430} y={700} t={ramp(F, 760, 778)} r={60} />
      </g>
    );
  } },
  // 7 · "The one who brought it": the samurai points back at the gift; the monk nods, the gift stays in his own hands
  { from: 878, to: 915, z0: 1.04, z1: 1.08, fx: 1280, fy: 680, render: (f) => {
    const F = f + 878;
    return (
      <g transform={hand(F)}>
        <Scaled k={1.25} cx={1280} cy={760}>
          <Inside f={F} />
          <Monk x={1580} y={GROUND} s={1.2} facing={-1} blink={blinkAt(F, 2)} mood="happy" look={[-8, 2]} armR={80} elbowR={-10} headTilt={Math.sin(F * 0.4) * 5} holdR={<Gift x={0} y={-30} s={0.9} />} />
          <Samurai x={950} y={GROUND} s={1.35} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[12, 4]} armR={90} elbowR={-5} />
        </Scaled>
      </g>
    );
  } },
  // 8 · "With insults… it's the same": the pile of scribbles turns into wrapped gifts; cut outside, the warrior trudges off carrying the whole stack
  { from: 915, to: 1030, z0: 1.02, z1: 1.07, fx: 1280, fy: 760, render: (f) => {
    const F = f + 915;
    const k = eout(ramp(F, 935, 960));
    return F < 985 ? (
      <g transform={hand(F)}>
        <Inside f={F} heaven={k * 0.25} />
        <Monk x={1580} y={GROUND} s={1.2} facing={-1} blink={blinkAt(F, 2)} mood="calm" look={[0, 8]} armR={40} elbowR={-20} />
        {PILE.map(([px, py], i) => <InsultOrGift key={i} x={px} y={py} s={0.8} f={F} seed={i} k={ramp(F, 935 + i * 2, 955 + i * 2)} />)}
        <Samurai x={950} y={GROUND} s={1.35} facing={1} blink={blinkAt(F, 1)} mood="surprised" look={[14, 10]} />
        <Glint x={1600} y={1000} t={ramp(F, 955, 972)} r={80} />
      </g>
    ) : (
      <g transform={hand(F)}>
        <Outside f={F} />
        <g transform={`translate(${lerp(1300, 600, ramp(F, 985, 1030))} 0)`}>
          <Ronin x={0} y={GROUND + 40} s={1.15} facing={-1} walk={F * 0.25} blink={blinkAt(F, 4)} mood="sad" look={[-6, 8]} sweat={1} armR={150} armL={150} elbowR={10} elbowL={10} />
          {Array.from({ length: 7 }, (_, i) => <Gift key={i} x={(i % 2 ? 1 : -1) * 20 + Math.sin(F * 0.2 + i) * 4} y={GROUND + 40 - 470 - i * 82} s={0.85} rot={(i * 13) % 16 - 8} />)}
        </g>
      </g>
    );
  } },
  // 9 · and you… which gifts do you accept every day? Close-up: the samurai holds a small gift, looks at it, then at us
  { from: 1030, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 1030;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.45} cx={1280} cy={700}><Inside f={F} heaven={0.25} /></Scaled>
        <Petals f={F} n={10} />
        <Samurai x={1280} y={1720} s={2.6} facing={1} blink={blinkAt(F, 1)} mood={F > 1069 ? "calm" : "neutral"} look={[0, F < 1069 ? 14 : 0]} armR={70} elbowR={-60}
          holdR={<Gift x={10} y={-30} s={0.75} />} />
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

export const ElRegaloFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#2a2028" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/el-regalo/narration.wav")} voiceEnd={VOICE_END}
        music="music_noir" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}><Defs /></svg>
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};

// YouTube thumbnail: the warrior hurling spiky insults, the monk serene with eyes closed — "NO DIJO NI UNA PALABRA"
export const ElRegaloThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#3a2c26" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <Defs />
      <g transform="translate(0 120)">
        <Inside f={0} />
        <Monk x={1680} y={GROUND} s={1.4} facing={-1} blink={0.15} mood="calm" look={[0, 6]} />
        <Ronin x={800} y={GROUND} s={1.4} facing={1} blink={1} mood="angry" look={[10, 0]} armR={110} elbowR={-20} />
        {[[1150, 600], [1320, 480], [1250, 820], [1450, 640], [1560, 1100], [1700, 1110], [1820, 1100]].map(([x, y], i) => <Insult key={i} x={x} y={y} s={1} f={i * 7} seed={i} />)}
      </g>
      <text x={1280} y={230} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={180} transform="rotate(-2 1280 230)" fill="#ffcf5a" stroke={INK} strokeWidth={22} paintOrder="stroke" strokeLinejoin="round">NO DIJO NI UNA PALABRA</text>
    </svg>
  </AbsoluteFill>
);
