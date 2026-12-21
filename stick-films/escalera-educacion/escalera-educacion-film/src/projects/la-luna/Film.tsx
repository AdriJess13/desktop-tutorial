import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, pop, ramp, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "../el-samurai/kit";
import { GROUND, hand, Inside, Monk, Outside, Petals, Samurai, Scaled, ROBE } from "../el-samurai/Film";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "La luna" (16:9, 2D, Spanish) — episode 6 of the samurai series. The traditional Zen tale of Ryōkan and the thief, retold with our monk:
// a thief breaks into the monk's hut and finds nothing to take; the monk wakes and, since the man came so far, gives him his own robe.
// The thief flees, confused. The samurai: "Master, he robbed you!" The monk, looking up: "Poor man… I wish I could give him this moon too."
// Acted out: moonlit night, a masked thief tiptoeing; an empty chest; the monk handing over his saffron robe (left in a plain white shirt);
// the two under a huge full moon, the monk lifting his hands as if offering it. Ends on a question.
// Narration: Chatterbox "voz 5" (intrigue), clean take per sentence, tempo 1.06.
// Key frames: "ladrón" 43 · "entra en la cabaña" 55–100 · "Busca por todas partes" 131–188 · "No hay nada que robar" 192–245 · "despierta" 278 ·
// "Has venido de muy lejos" 314–385 · "manos vacías" 429–465 · "le da su propia ropa" 473–520 · "huye, confundido" 544–590 ·
// "no da crédito" 613–655 · "¡Maestro, te ha robado!" 658–720 · "mira al cielo" 738–775 · "Pobre hombre" 779–828 · "darle también esta luna" 853–905 ·
// "¿Y tú… qué das cuando no tienes nada?" 912–991.
export const FILM_FRAMES = VOICE_END + 90;

const SFX: Sfx[] = [
  [55, "sfx_whoosh", 0.2], [131, "sfx_paper", 0.3], [160, "sfx_book", 0.3], [204, "sfx_breath", 0.25], [278, "sfx_reveal_hit", 0.3],
  [429, "sfx_hand", 0.25], [487, "sfx_unfold", 0.4], [544, "sfx_whoosh", 0.35], [658, "sfx_reveal_hit", 0.35], [738, "sfx_heart_chime", 0.25],
  [876, "sfx_heart_chime", 0.35], [985, "sfx_heart_chime", 0.25],
];
const NIGHT = "#0e1430", MOON = "#fff4d6";

// ---------- cast / props ----------
const Thief: React.FC<Omit<FigureProps, "coat">> = (p) => {
  const s = p.s ?? 1, hy = p.y - (352 + (p.bob ?? 0)) * s;
  return (
    <g>
      <Figure {...p} coat="#3a3a4a" hair="none" />
      <rect x={p.x - 64 * s} y={hy - 14 * s} width={128 * s} height={30 * s} rx={10 * s} fill="#16161d" opacity={0.85} />
    </g>
  );
};
// the monk in a plain white shirt once he's given his robe away
const MonkShirt: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat="#e8e0cc" hair="none" />;
const Robe: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M -60,-30 L 60,-30 L 70,30 L -70,30 Z" fill={ROBE} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -60,-8 L 60,-8" stroke="#a8641a" strokeWidth={5} />
  </g>
);
const Moonlit: React.FC<{ f: number; moon?: number; mx?: number; my?: number; r?: number }> = ({ f, moon = 1, mx = 1900, my = 430, r = 150 }) => (
  <g>
    <Outside f={f} />
    <rect width={VW} height={VH} fill={NIGHT} opacity={0.72} />
    <circle cx={mx} cy={my} r={r * 3} fill="url(#moonPool)" opacity={moon} />
    <circle cx={mx} cy={my} r={r} fill={MOON} opacity={moon} />
    {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={(i * 397) % VW} cy={(i * 131) % 600} r={2 + (i % 3)} fill="#ffffff" opacity={0.3 + 0.4 * Math.abs(Math.sin(f * 0.05 + i))} />)}
  </g>
);
const DarkRoom: React.FC<{ f: number; dark?: number }> = ({ f, dark = 0.7 }) => (
  <g>
    <Inside f={f} lamp={0} />
    <rect width={VW} height={VH} fill={NIGHT} opacity={dark} />
    <path d={`M 1900,0 L 2300,0 L 1700,${GROUND} L 1100,${GROUND} Z`} fill={MOON} opacity={0.08} />
  </g>
);
const Chest: React.FC<{ x: number; y: number; open: number }> = ({ x, y, open }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-120} y={-110} width={240} height={110} fill="#6a4a32" stroke={INK} strokeWidth={7} />
    <rect x={-115} y={-104} width={230} height={20} fill="#1a1410" opacity={open} />
    <g transform={`rotate(${-open * 70} -120 -110)`}><rect x={-125} y={-140} width={250} height={34} rx={8} fill="#7a5a3a" stroke={INK} strokeWidth={7} /></g>
  </g>
);
// the monk asleep on a futon (laid down, head to the right)
const SleepMonk: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g>
    <rect x={x - 40} y={y - 40} width={480} height={40} rx={10} fill="#e8e0cc" stroke={INK} strokeWidth={6} />
    <g transform={`translate(${x} ${y - 100}) rotate(90)`}><Figure x={0} y={0} coat={ROBE} hair="none" blink={0.05} mood="calm" /></g>
    <rect x={x - 20} y={y - 120} width={280} height={70} rx={20} fill="#6a7aa8" stroke={INK} strokeWidth={6} />
  </g>
);

const SHOTS: ShotDef[] = [
  // 1 · one night a thief sneaks into the old monk's hut: moonlit hill, a masked figure tiptoes up to the temple door
  { from: 0, to: 128, z0: 1.0, z1: 1.07, fx: 1500, fy: 760, render: (f) => (
    <g transform={hand(f)}>
      <Moonlit f={f} />
      <Thief x={lerp(300, 1550, eio(ramp(f, 0, 120)))} y={GROUND + 40} s={1.1} facing={1} walk={f * 0.22} bob={Math.abs(Math.sin(f * 0.22)) * 10} blink={blinkAt(f, 4)} mood="sly" look={[10, 0]} armR={60} armL={50} elbowR={-60} elbowL={-60} />
    </g>
  ) },
  // 2 · he searches everywhere. There's nothing to steal: dark room, he opens an empty chest, looks around, shrugs; the monk sleeps
  { from: 128, to: 246, z0: 1.02, z1: 1.07, fx: 1280, fy: 780, render: (f) => {
    const F = f + 128;
    const open = eout(ramp(F, 150, 165));
    return (
      <g transform={hand(F)}>
        <DarkRoom f={F} />
        <SleepMonk x={1500} y={GROUND - 40} />
        <Chest x={700} y={GROUND - 40} open={open} />
        <Thief x={lerp(1100, 950, ramp(F, 131, 150))} y={GROUND} s={1.2} facing={-1} blink={blinkAt(F, 4)} mood={F > 192 ? "worried" : "sly"} look={[F > 192 ? (F % 40 < 20 ? -14 : 14) : -12, 10]}
          armR={F > 204 ? 100 : 60} armL={F > 204 ? 100 : 20} elbowR={-40} elbowL={-40} />
      </g>
    );
  } },
  // 3 · then the monk wakes up: he sits up on the futon (now standing); the thief freezes
  { from: 246, to: 312, z0: 1.04, z1: 1.1, fx: 1300, fy: 720, render: (f) => {
    const F = f + 246;
    const up = eout(ramp(F, 272, 290));
    return (
      <g transform={hand(F)}>
        <DarkRoom f={F} dark={0.6} />
        {up < 0.5 ? <SleepMonk x={1500} y={GROUND - 40} /> : <g><rect x={1460} y={GROUND - 80} width={480} height={40} rx={10} fill="#e8e0cc" stroke={INK} strokeWidth={6} /><Monk x={1700} y={GROUND - 40} s={1.15} facing={-1} blink={blinkAt(F, 2)} mood="calm" look={[-10, 0]} /></g>}
        <Thief x={950} y={GROUND} s={1.2} facing={1} blink={1} mood={up > 0.3 ? "surprised" : "worried"} look={[12, 0]} sweat={up} />
      </g>
    );
  } },
  // 4 · "You've come a long way," he says. "You can't leave empty-handed." — close on the calm monk, opening his hands
  { from: 312, to: 467, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 312;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.4} cx={1280} cy={700}><DarkRoom f={F} dark={0.55} /></Scaled>
        <Monk x={1280} y={1720} s={2.6} facing={-1} blink={blinkAt(F, 2)} mood={F > 380 ? "happy" : "calm"} look={[-6, 0]} armR={F > 425 ? 70 : 10} armL={F > 425 ? 60 : -10} elbowR={-50} elbowL={-50} />
      </g>
    );
  } },
  // 5 · and he gives him his own robe: the monk holds out the folded saffron robe — he's left in a plain white shirt
  { from: 467, to: 522, z0: 1.04, z1: 1.1, fx: 1280, fy: 720, render: (f) => {
    const F = f + 467;
    const give = eout(ramp(F, 475, 495));
    return (
      <g transform={hand(F)}>
        <DarkRoom f={F} dark={0.55} />
        <MonkShirt x={1550} y={GROUND} s={1.2} facing={-1} blink={blinkAt(F, 2)} mood="happy" look={[-10, 2]} armR={lerp(20, 80, give)} elbowR={-10} holdR={<g transform="translate(-10 -10)"><Robe s={1.1} /></g>} />
        <Thief x={1000} y={GROUND} s={1.2} facing={1} blink={1} mood="surprised" look={[12, 4]} armR={lerp(10, 60, give)} elbowR={-30} />
      </g>
    );
  } },
  // 6 · the thief runs off, confused: clutching the robe he dashes out, glancing back over his shoulder
  { from: 522, to: 592, z0: 1.02, z1: 1.06, fx: 1280, fy: 760, render: (f) => {
    const F = f + 522;
    return (
      <g transform={hand(F)}>
        <Moonlit f={F} />
        <Thief x={lerp(1600, 200, eio(ramp(F, 530, 592)))} y={GROUND + 40} s={1.1} facing={-1} walk={F * 0.5} blink={blinkAt(F, 4)} mood="worried" look={[14, -6]} headTilt={-10}
          armR={70} elbowR={-60} holdR={<Robe s={0.9} />} sweat={1} />
      </g>
    );
  } },
  // 7 · the samurai can't believe it: "Master, he robbed you!" — he bursts in, arms wide, at the monk in his shirt
  { from: 592, to: 724, z0: 1.02, z1: 1.07, fx: 1280, fy: 760, render: (f) => {
    const F = f + 592;
    const inn = eout(ramp(F, 595, 620));
    return (
      <g transform={hand(F)}>
        <DarkRoom f={F} dark={0.45} />
        <Chest x={400} y={GROUND - 40} open={1} />
        <MonkShirt x={1600} y={GROUND} s={1.2} facing={-1} blink={blinkAt(F, 2)} mood="calm" look={[-10, 0]} />
        <Samurai x={lerp(200, 1000, inn)} y={GROUND} s={1.35} facing={1} walk={inn < 1 ? F * 0.35 : 0} blink={blinkAt(F, 1)} mood={F > 655 ? "angry" : "surprised"} look={[12, -4]}
          armR={F > 658 ? 120 : 10} armL={F > 658 ? 110 : -10} elbowR={-20} elbowL={-20} />
      </g>
    );
  } },
  // 8 · the monk looks at the sky: "Poor man… I wish I could give him this moon too" — outside, both under a huge full moon; the monk lifts his hands to it
  { from: 724, to: 912, z0: 1.0, z1: 1.08, fx: 1400, fy: 640, render: (f) => {
    const F = f + 724;
    const lift = eout(ramp(F, 850, 880));
    return (
      <g transform={hand(F)}>
        <Moonlit f={F} mx={1900} my={430} r={lerp(170, 230, ramp(F, 724, 912))} />
        <MonkShirt x={1300} y={GROUND + 40} s={1.2} facing={1} blink={F > 779 && F < 840 ? 0.3 : blinkAt(F, 2)} mood={F > 779 ? "calm" : "neutral"} look={[8, -16]} armR={lerp(10, 150, lift)} armL={lerp(-10, 140, lift)} elbowR={-10} elbowL={-10} />
        <Samurai x={800} y={GROUND + 40} s={1.3} facing={1} blink={blinkAt(F, 1)} mood={F > 853 ? "surprised" : "neutral"} look={[12, -12]} />
        <Glint x={1900} y={430} t={ramp(F, 876, 895)} r={120} />
      </g>
    );
  } },
  // 9 · and you… what do you give when you have nothing? Close-up: the samurai, moonlit, looks at us
  { from: 912, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 912;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.45} cx={1280} cy={700}><Moonlit f={F} mx={1900} my={430} r={160} /></Scaled>
        <Petals f={F} n={10} />
        <Samurai x={1280} y={1720} s={2.6} facing={1} blink={blinkAt(F, 1)} mood={F > 953 ? "calm" : "neutral"} look={[0, F < 953 ? -10 : 0]} />
      </g>
    );
  } },
];

const Defs: React.FC = () => (
  <defs>
    <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a2a4a" /><stop offset="0.6" stopColor="#c46a5a" /><stop offset="1" stopColor="#ffb07a" /></linearGradient>
    <radialGradient id="lampPool"><stop offset="0" stopColor="#ffcf7a" stopOpacity="0.35" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient>
    <radialGradient id="heavenPool"><stop offset="0" stopColor="#ffcf5a" stopOpacity="0.6" /><stop offset="1" stopColor="#ffcf5a" stopOpacity="0" /></radialGradient>
    <radialGradient id="moonPool"><stop offset="0" stopColor="#fff4d6" stopOpacity="0.45" /><stop offset="1" stopColor="#fff4d6" stopOpacity="0" /></radialGradient>
    <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.55" stopColor="#05070d" stopOpacity="0" /><stop offset="1" stopColor="#05070d" stopOpacity="0.6" /></radialGradient>
  </defs>
);

export const LaLunaFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: NIGHT }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/la-luna/narration.wav")} voiceEnd={VOICE_END}
        music="music_noir" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}><Defs /></svg>
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};

// thumbnail: the monk handing his robe to the masked thief under the moon — "LE ROBÓ… Y LE DIO MÁS"
export const LaLunaThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: NIGHT }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <Defs />
      <g transform="translate(0 100)">
        <Moonlit f={0} mx={1900} my={430} r={220} />
        <MonkShirt x={1650} y={GROUND + 40} s={1.4} facing={-1} blink={1} mood="happy" look={[-10, 2]} armR={80} elbowR={-10} holdR={<g transform="translate(-10 -10)"><Robe s={1.2} /></g>} />
        <Thief x={900} y={GROUND + 40} s={1.4} facing={1} blink={1} mood="surprised" look={[12, 4]} armR={60} elbowR={-30} />
      </g>
      <text x={1280} y={230} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={180} transform="rotate(-2 1280 230)" fill="#ffcf5a" stroke={INK} strokeWidth={22} paintOrder="stroke" strokeLinejoin="round">LE ROBÓ… Y LE DIO MÁS</text>
    </svg>
  </AbsoluteFill>
);
