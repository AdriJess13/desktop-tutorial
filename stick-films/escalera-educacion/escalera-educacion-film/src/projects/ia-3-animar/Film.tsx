import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Glint, INK, keys, lerp, pop, ramp, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "../el-samurai/kit";
import { Calendar, Defs, Desk, DESK_Y, GOLD, GROUND, hand, Heart, Laptop, LAP_H, LAP_W, Mic, Panel, Phone, Scaled, ScriptPage, Studio, TEAL, You } from "../_tuto/set";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Cómo hacer vídeos con IA · 3: animar y subtitular" (16:9, 2D, Spanish). Tutorial series, episode 3 of 4.
// Acted out: an empty frame waits for pictures; an AI video clip renders on the laptop (a landscape + progress bar); the alternative —
// simple animated stick figures — bounces on screen; each script line becomes a storyboard panel; the frame cuts wide → close every few
// seconds; a muted speaker while a panel still tells the story; a phone gets one big subtitle line that grows with the voice; an app
// drops subtitle bars along a timeline automatically; hearts and a calendar for the next episode. Tool names only in the voice (CapCut).
// Narration: Chatterbox "voz 5" (intrigue), clean take per sentence, tempo 1.06.
// Key frames: "Tienes guion y voz" 22–80 · "la imagen" 126–158 · "generar clips" 172–195 · "inteligencia artificial de vídeo" 197–260 ·
// "lo que hago yo" 280–308 · "muñecos sencillos, animados" 310–375 · "Cada frase es una escena" 379–440 · "Cambia de plano" 445–468 ·
// "cada pocos segundos" 469–515 · "sin sonido" 565–598 · "los subtítulos" 618–648 · "una línea" 650 · "grandes" 672 · "al ritmo de la voz" 689–745 ·
// "CapCut" 768 · "automáticamente" 797–838 · "En el próximo vídeo… lo publicamos" 841–959.
export const FILM_FRAMES = VOICE_END + 80;

const SFX: Sfx[] = [
  [56, "sfx_reveal_hit", 0.2], [126, "sfx_whoosh", 0.25], [172, "sfx_clock_fast", 0.25], [236, "sfx_heart_chime", 0.25], [304, "sfx_hand", 0.3],
  [343, "sfx_giggle", 0.25], [389, "sfx_page", 0.3], [445, "sfx_whoosh", 0.25], [469, "sfx_whoosh", 0.25], [486, "sfx_whoosh", 0.25],
  [565, "sfx_breath", 0.25], [650, "sfx_pencil", 0.25], [672, "sfx_pencil", 0.25], [768, "sfx_heart_chime", 0.3], [797, "sfx_flutter", 0.3],
  [905, "sfx_cash", 0.25], [918, "sfx_reveal_hit", 0.3],
];

// AI clip on the laptop: a soft landscape rendering in, with a progress bar
const AiClip: React.FC<{ F: number; t: number }> = ({ F, t }) => (
  <g>
    <defs><linearGradient id="aisky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a7ac8" /><stop offset="1" stopColor="#ffb07a" /></linearGradient></defs>
    <rect width={LAP_W} height={LAP_H} fill="url(#aisky)" opacity={t} />
    <circle cx={400 + Math.sin(F * 0.05) * 10} cy={110} r={40} fill="#fff1c4" opacity={t} />
    <path d={`M 0,250 L 120,170 L 220,230 L 340,150 L 460,230 L ${LAP_W},180 L ${LAP_W},${LAP_H} L 0,${LAP_H} Z`} fill="#3a4a6a" opacity={t} />
    <rect x={20} y={LAP_H - 26} width={LAP_W - 40} height={10} rx={5} fill="#22304a" />
    <rect x={20} y={LAP_H - 26} width={(LAP_W - 40) * t} height={10} rx={5} fill={GOLD} />
    {t < 1 && Array.from({ length: 8 }, (_, i) => <rect key={i} x={(i * 71 + F * 9) % LAP_W} y={(i * 43 + F * 5) % (LAP_H - 40)} width={30} height={30} fill="#ffffff" opacity={0.15 * (1 - t)} />)}
  </g>
);
// a stick figure bouncing on the laptop screen
const StickClip: React.FC<{ F: number }> = ({ F }) => (
  <g>
    <rect width={LAP_W} height={LAP_H} fill="#2a2433" />
    <circle cx={LAP_W / 2} cy={LAP_H / 2} r={200} fill="url(#warmPool)" />
    <line x1={0} y1={LAP_H - 40} x2={LAP_W} y2={LAP_H - 40} stroke={INK} strokeWidth={4} />
    <g transform={`translate(${LAP_W / 2} ${LAP_H - 40 - Math.abs(Math.sin(F * 0.25)) * 40}) scale(0.55)`}><You x={0} y={0} blink={blinkAt(F, 3)} mood="happy" look={[0, 0]} armR={150} armL={-150} /></g>
  </g>
);
// mini video on the phone, with an optional plain subtitle line growing word by word
const PhoneClip: React.FC<{ F: number; sub?: number }> = ({ F, sub = 0 }) => (
  <g>
    <rect width={300} height={560} fill="#2a2433" />
    <circle cx={150} cy={260} r={170} fill="url(#warmPool)" />
    <g transform={`translate(150 400) scale(0.55)`}><You x={0} y={0} blink={blinkAt(F, 3)} mood="happy" look={[0, 0]} armR={100 + Math.sin(F * 0.3) * 40} /></g>
    {sub > 0.01 && <rect x={150 - 120 * sub} y={440} width={240 * sub} height={30} rx={10} fill="#ffffff" />}
  </g>
);
const Speaker: React.FC<{ x: number; y: number; muted: number }> = ({ x, y, muted }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -60,-30 L -20,-30 L 30,-80 L 30,80 L -20,30 L -60,30 Z" fill="#9aa3b8" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {[1, 2].map((i) => <path key={i} d={`M ${40 + i * 25},-${30 + i * 15} Q ${60 + i * 35},0 ${40 + i * 25},${30 + i * 15}`} stroke={INK} strokeWidth={7} fill="none" opacity={1 - muted} />)}
  </g>
);

const SHOTS: ShotDef[] = [
  // 1 · you have a script and a voice. Now… the pictures: page and mic on the desk; an empty picture frame drops in front of you
  { from: 0, to: 158, z0: 1.02, z1: 1.08, fx: 1300, fy: 700, render: (f) => {
    const fr = eout(ramp(f, 120, 140));
    return (
      <g transform={hand(f)}>
        <Studio f={f} /><Desk />
        <g transform={`translate(1350 ${DESK_Y - 140}) scale(0.5)`}><ScriptPage x={0} y={0} F={2000} at={0} n={8} /></g>
        <Mic x={1700} y={DESK_Y} s={0.9} on={1} />
        <You x={950} y={GROUND} s={1.5} facing={1} blink={blinkAt(f, 1)} mood={f > 126 ? "surprised" : "happy"} look={[10, f > 126 ? -14 : 4]} armR={f < 60 ? 60 : 10} elbowR={-30} />
        {fr > 0.01 && <rect x={1600 - 360} y={lerp(-500, 220, fr)} width={720} height={420} rx={14} fill="#1a1626" stroke="#ffffff" strokeWidth={10} strokeDasharray="30 18" />}
      </g>
    );
  } },
  // 2 · you can generate clips with AI video tools: on the laptop a landscape renders in under a gold progress bar
  { from: 158, to: 262, z0: 1.04, z1: 1.1, fx: 1500, fy: 700, render: (f) => {
    const F = f + 158;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.7} cx={1500} cy={DESK_Y - 190}>
          <Studio f={F} /><Desk />
          <Laptop x={1500}><AiClip F={F} t={eout(ramp(F, 172, 240))} /></Laptop>
        </Scaled>
        <Glint x={1700} y={520} t={ramp(F, 238, 256)} r={70} />
      </g>
    );
  } },
  // 3 · or do what I do: simple animated stick figures — a bouncing stick figure fills the screen; you point at yourself, proud
  { from: 262, to: 377, z0: 1.02, z1: 1.08, fx: 1300, fy: 700, render: (f) => {
    const F = f + 262;
    return (
      <g transform={hand(F)}>
        <Studio f={F} /><Desk />
        <Laptop x={1550} s={1.2}><StickClip F={F} /></Laptop>
        <You x={850} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood={F > 304 ? "happy" : "sly"} look={[F > 310 ? 12 : -4, -4]} armR={F > 280 && F < 330 ? -60 : 60} elbowR={F > 280 && F < 330 ? -110 : -40} />
      </g>
    );
  } },
  // 4 · each sentence is a scene: script lines connect to a row of storyboard panels popping in one by one
  { from: 377, to: 442, z0: 1.02, z1: 1.07, fx: 1280, fy: 640, render: (f) => {
    const F = f + 377;
    return (
      <g transform={hand(F)}>
        <Studio f={F} />
        <ScriptPage x={420} y={640} s={1.0} F={2000} at={0} n={4} />
        {[0, 1, 2, 3].map((i) => <g key={i}>
          {F > 384 + i * 8 && <path d={`M 590,${440 + i * 58} Q 900,${440 + i * 58} ${1000 + (i % 2) * 520},${420 + Math.floor(i / 2) * 330}`} stroke="#6a789a" strokeWidth={4} fill="none" strokeDasharray="10 10" />}
          <Panel x={1250 + (i % 2) * 520} y={420 + Math.floor(i / 2) * 330} w={460} h={270} kind={i} F={F} k={pop(F, 386 + i * 8, 10)} />
        </g>)}
      </g>
    );
  } },
  // 5 · change shots every few seconds: the frame cuts wide → close → wide on the same little scene
  { from: 442, to: 517, z0: 1.0, z1: 1.0, render: (f) => {
    const F = f + 442;
    const cut = F < 469 ? 0 : F < 486 ? 1 : 2;
    const k = [1, 2.2, 1.5][cut], cx = [1280, 1180, 1400][cut], cy = [640, 560, 700][cut];
    return (
      <g>
        <Scaled k={k} cx={cx} cy={cy}>
          <Studio f={F} /><Desk />
          <You x={1100} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood={cut === 1 ? "surprised" : "happy"} look={[10, -6]} armR={cut === 2 ? 150 : 20} />
          <Laptop x={1600}><StickClip F={F} /></Laptop>
        </Scaled>
        <rect x={40} y={40} width={VW - 80} height={VH - 80} fill="none" stroke="#ffffff" strokeWidth={6} opacity={0.35} />
        {[[40, 40], [VW - 40, 40], [40, VH - 40], [VW - 40, VH - 40]].map(([x, y], i) => <path key={i} d={`M ${x + (x > 100 ? -80 : 80)},${y} L ${x},${y} L ${x},${y + (y > 100 ? -80 : 80)}`} stroke="#ffffff" strokeWidth={12} fill="none" />)}
      </g>
    );
  } },
  // 6 · and the story should make sense with no sound: the speaker goes quiet, yet the panel plays clearly; you give a thumbs-up
  { from: 517, to: 600, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 517;
    return (
      <g transform={hand(F)}>
        <Studio f={F} />
        <Speaker x={600} y={560} muted={ramp(F, 560, 572)} />
        <Panel x={1400} y={600} w={760} h={440} kind={2} F={F} />
        <You x={2150} y={GROUND} s={1.3} facing={-1} blink={blinkAt(F, 1)} mood="happy" look={[-10, 0]} armR={F > 571 ? 150 : 20} elbowR={-90} />
      </g>
    );
  } },
  // 7 · then subtitles: one line, big, in time with the voice — a phone; a single white line grows word by word under the figure
  { from: 600, to: 747, z0: 1.02, z1: 1.08, fx: 1280, fy: 680, render: (f) => {
    const F = f + 600;
    const sub = F < 650 ? 0 : F < 672 ? 0.35 : F < 696 ? 0.7 : 1;
    return (
      <g transform={hand(F, 4)}>
        <Studio f={F} />
        <Phone x={1280} y={680} s={1.6}><PhoneClip F={F} sub={sub} /></Phone>
        {[650, 672, 696].map((a, i) => F > a && <circle key={i} cx={1700 + i * 60} cy={1060} r={16 * pop(F, a, 8)} fill={TEAL} stroke={INK} strokeWidth={4} />)}
        <You x={620} y={GROUND} s={1.4} facing={1} blink={blinkAt(F, 1)} mood="sly" look={[14, -4]} armR={100} elbowR={-10} />
      </g>
    );
  } },
  // 8 · apps like CapCut add them automatically: a sparkle sweeps a timeline strip and subtitle bars drop onto it by themselves
  { from: 747, to: 840, z0: 1.02, z1: 1.07, fx: 1280, fy: 700, render: (f) => {
    const F = f + 747;
    const sweep = ramp(F, 790, 830);
    return (
      <g transform={hand(F, 4)}>
        <Studio f={F} />
        <rect x={300} y={720} width={1960} height={180} rx={20} fill="#22304a" stroke={INK} strokeWidth={8} />
        {Array.from({ length: 10 }, (_, i) => <rect key={i} x={330 + i * 192} y={760} width={170} height={100} rx={10} fill={["#3a4a6a", "#4a3a5a", "#2e4a4a", "#5a4a3a"][i % 4]} stroke={INK} strokeWidth={4} />)}
        {Array.from({ length: 10 }, (_, i) => sweep > i / 10 && <rect key={i} x={340 + i * 192} y={lerp(560, 640, eout(ramp(F, 790 + i * 4, 800 + i * 4)))} width={150} height={34} rx={12} fill="#ffffff" stroke={INK} strokeWidth={4} />)}
        <g transform={`translate(${300 + sweep * 1960} 600)`}><Glint x={0} y={0} t={sweep > 0 && sweep < 1 ? 0.5 : 0} r={70} /></g>
        <Phone x={1280} y={330} s={0.7}><PhoneClip F={F} sub={ramp(F, 800, 810)} /></Phone>
      </g>
    );
  } },
  // 9 · next video… we publish it: you hold up the phone, hearts float out, a calendar slides in
  { from: 840, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 840;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.4} cx={1280} cy={760}><Studio f={F} /></Scaled>
        <You x={900} y={1720} s={2.5} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[0, 0]} armR={95} elbowR={-40} holdR={<g transform="translate(20 -150) scale(0.42)"><Phone x={0} y={0}><PhoneClip F={F} sub={1} /></Phone></g>} />
        {Array.from({ length: 6 }, (_, i) => { const t = ((F - 900 + i * 9) % 60) / 60; return F > 900 && <Heart key={i} x={1250 + Math.sin(i * 2 + t * 6) * 60} y={700 - t * 400} s={1.4} o={1 - t} />; })}
        <Calendar x={lerp(2900, 2000, eout(ramp(F, 905, 925)))} y={700} s={0.9} F={F} at={930} days={5} />
      </g>
    );
  } },
];

export const Ia3AnimarFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#2e2840" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/ia-3-animar/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}><Defs /></svg>
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};

export const Ia3AnimarThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#2e2840" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <Defs />
      <g transform="translate(0 200)"><Studio f={0} warm={1} /><Desk x={1700} w={1200} /><Laptop x={1850} s={1.2}><StickClip F={10} /></Laptop></g>
      <You x={650} y={GROUND + 200} s={2.3} facing={1} blink={1} mood="happy" look={[14, -6]} armR={95} elbowR={-40} holdR={<g transform="translate(20 -150) scale(0.42)"><Phone x={0} y={0}><PhoneClip F={10} sub={1} /></Phone></g>} />
      <text x={1280} y={210} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={190} transform="rotate(-2 1280 210)" fill={GOLD} stroke={INK} strokeWidth={22} paintOrder="stroke" strokeLinejoin="round">VÍDEOS CON IA</text>
      <text x={1280} y={370} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={120} fill="#ffffff" stroke={INK} strokeWidth={16} paintOrder="stroke" strokeLinejoin="round">PASO 3: ANIMAR</text>
    </svg>
  </AbsoluteFill>
);
