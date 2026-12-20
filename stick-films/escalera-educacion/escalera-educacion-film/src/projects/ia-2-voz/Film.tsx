import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Glint, INK, keys, lerp, pop, ramp, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "../el-samurai/kit";
import { Defs, Desk, DESK_Y, GOLD, GROUND, hand, Laptop, LAP_H, LAP_W, Mic, Panel, Scaled, ScriptPage, Studio, TEAL, Wave, You } from "../_tuto/set";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Cómo hacer vídeos con IA · 2: la voz" (16:9, 2D, Spanish). Tutorial series, episode 2 of 4.
// Acted out: you read the page but no sound comes out — a mic appears; paid voices = a waveform with a coin stack; free voices = three
// voice cards that run on your own laptop (coins vanish); line-by-line generation = each script line becomes its own wave block; a red
// glitchy block is thrown out and replaced; "…" opens a gap in the wave; headphones on, a playhead runs the whole wave; storyboard
// panels slide in for the next episode. Tool names only in the voice (ElevenLabs, Kokoro, Piper, Chatterbox).
// Narration: Chatterbox "voz 5" (intrigue), clean take per sentence, tempo 1.06.
// Key frames: "Ya tienes el guion" 22–70 · "necesita una voz" 116–170 · "voces de pago" 181–208 · "como ElevenLabs" 236–285 · "gratis" 322 ·
// "Kokoro" 333 · "Piper" 344 · "Chatterbox" 357 · "en tu ordenador" 395–435 · "frase por frase" 485–530 · "sale rara" 547–590 · "la repites" 594–630 ·
// "puntos suspensivos" 643–675 · "crear pausas" 688–725 · "escúchala entera" 734–795 · "En el próximo vídeo… le damos imagen" 798–887.
export const FILM_FRAMES = VOICE_END + 80;

const SFX: Sfx[] = [
  [44, "sfx_page", 0.3], [145, "sfx_reveal_hit", 0.3], [199, "sfx_cash", 0.35], [322, "sfx_whoosh", 0.2], [333, "sfx_pencil", 0.25], [344, "sfx_pencil", 0.25],
  [357, "sfx_pencil", 0.25], [395, "sfx_heart_chime", 0.3], [485, "sfx_scroll", 0.3], [557, "sfx_crumple", 0.4], [601, "sfx_heart_chime", 0.25],
  [656, "sfx_page", 0.3], [734, "sfx_clock_tick", 0.25], [863, "sfx_whoosh", 0.3], [877, "sfx_reveal_hit", 0.3],
];
const VOICE_C = ["#ff9a5a", "#8fd0ff", "#c7a6ff"];

const Headphones: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y - 352 * s}) scale(${s})`}>
    <path d="M -70,0 Q -74,-92 0,-94 Q 74,-92 70,0" fill="none" stroke={INK} strokeWidth={14} />
    {[-1, 1].map((d) => <rect key={d} x={d * 70 - 22} y={-26} width={44} height={64} rx={16} fill="#e5674a" stroke={INK} strokeWidth={7} />)}
  </g>
);
const Coins: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => k < 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={0} cy={-i * 22} rx={46} ry={16} fill={GOLD} stroke={INK} strokeWidth={6} />)}
  </g>
);
// three "voice cards" on the laptop screen (screen space)
const VoiceCards: React.FC<{ F: number; at: number[] }> = ({ F, at }) => (
  <g>{at.map((a, i) => F > a && (
    <g key={i} transform={`translate(${95 + i * 185} ${LAP_H / 2}) scale(${pop(F, a, 10)})`}>
      <rect x={-75} y={-100} width={150} height={200} rx={16} fill="#22304a" stroke={VOICE_C[i]} strokeWidth={6} />
      <circle cx={0} cy={-40} r={34} fill={VOICE_C[i]} stroke={INK} strokeWidth={5} />
      {[0, 1, 2, 3, 4].map((j) => <rect key={j} x={-50 + j * 22} y={30 - (10 + ((j * 7 + i * 3) % 4) * 9)} width={12} height={2 * (10 + ((j * 7 + i * 3) % 4) * 9)} rx={6} fill={VOICE_C[i]} />)}
    </g>
  ))}</g>
);
// a row of per-sentence wave blocks; bad = index drawn red & jittering, fixed = replaced
const Blocks: React.FC<{ x: number; y: number; F: number; n: number; shown: number; bad?: number; fixed?: number }> = ({ x, y, F, n, shown, bad = -1, fixed = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: n }, (_, i) => {
      if (i >= shown) return null;
      const isBad = i === bad && fixed < 0.5;
      const jx = isBad ? Math.sin(F * 2.3) * 6 : 0, drop = i === bad ? (fixed < 0.5 ? fixed * 2 * 300 : (1 - (fixed - 0.5) * 2) * -300) : 0;
      return (
        <g key={i} transform={`translate(${-((n - 1) * 170) / 2 + i * 170 + jx} ${drop})`} opacity={i === bad ? 1 - Math.abs(fixed - 0.5) * 0 : 1}>
          <rect x={-75} y={-55} width={150} height={110} rx={14} fill="#22304a" stroke={isBad ? "#e5674a" : TEAL} strokeWidth={6} />
          {Array.from({ length: 7 }, (_, j) => {
            const h = isBad ? 10 + ((j * 37 + Math.floor(F / 2)) % 70) : 14 + ((j * 13 + i * 7) % 5) * 12;
            return <rect key={j} x={-60 + j * 18} y={-h / 2} width={10} height={h} rx={5} fill={isBad ? "#e5674a" : TEAL} />;
          })}
        </g>
      );
    })}
  </g>
);

const SHOTS: ShotDef[] = [
  // 1 · you have the script. Now… it needs a voice: you read the page, an empty speech bubble — then a mic appears
  { from: 0, to: 170, z0: 1.02, z1: 1.08, fx: 1200, fy: 700, render: (f) => {
    const mic = eout(ramp(f, 140, 158));
    return (
      <g transform={hand(f)}>
        <Studio f={f} /><Desk />
        <You x={950} y={GROUND} s={1.5} facing={1} blink={blinkAt(f, 1)} mood={f > 73 ? "worried" : "neutral"} look={[10, 8]} armR={80} elbowR={-40}
          holdR={<g transform="translate(40 -60) scale(0.45)"><ScriptPage x={0} y={0} F={2000} at={0} n={8} /></g>} />
        {f > 80 && f < 150 && <g transform={`translate(1150 400) scale(${pop(f, 80, 10)})`}><path d="M -110,-60 Q -110,-100 -60,-100 L 60,-100 Q 110,-100 110,-60 L 110,20 Q 110,60 60,60 L -20,60 L -60,100 L -50,60 Q -110,60 -110,20 Z" fill="#ffffff" opacity={0.25} stroke="#ffffff" strokeWidth={6} strokeDasharray="14 10" /></g>}
        <Mic x={1450} y={DESK_Y} s={mic} on={ramp(f, 150, 165)} />
        <Glint x={1450} y={560} t={ramp(f, 150, 168)} r={60} />
      </g>
    );
  } },
  // 2 · there are very realistic paid voices, like ElevenLabs: the laptop plays a rich waveform; a coin stack pops beside it
  { from: 170, to: 286, z0: 1.04, z1: 1.1, fx: 1500, fy: 700, render: (f) => {
    const F = f + 170;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.6} cx={1500} cy={760}>
          <Studio f={F} /><Desk />
          <Laptop x={1500}><g transform={`translate(${LAP_W / 2} ${LAP_H / 2}) scale(0.5)`}><Wave x={0} y={0} F={F} play={ramp(F, 181, 280)} /></g></Laptop>
          <Coins x={1900} y={DESK_Y - 20} k={pop(F, 199, 12)} />
        </Scaled>
      </g>
    );
  } },
  // 3 · but there are free voices too — Kokoro, Piper or Chatterbox — that run on your own computer: coins vanish, three voice cards pop up
  { from: 286, to: 436, z0: 1.04, z1: 1.1, fx: 1500, fy: 700, render: (f) => {
    const F = f + 286;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.6} cx={1500} cy={760}>
          <Studio f={F} warm={0.6 + ramp(F, 395, 410) * 0.4} /><Desk />
          <Laptop x={1500} glow={1 + ramp(F, 395, 410)}><VoiceCards F={F} at={[333, 344, 357]} /></Laptop>
          <g opacity={1 - ramp(F, 300, 315)}><Coins x={1900} y={DESK_Y - 20} k={1 - ramp(F, 300, 315)} /></g>
        </Scaled>
        <Glint x={1500} y={560} t={ramp(F, 395, 412)} r={70} />
      </g>
    );
  } },
  // 4 · the trick: generate the voice sentence by sentence — each script line turns into its own wave block
  { from: 436, to: 532, z0: 1.02, z1: 1.07, fx: 1280, fy: 620, render: (f) => {
    const F = f + 436;
    const shown = Math.floor(lerp(0, 6, ramp(F, 457, 515)));
    return (
      <g transform={hand(F)}>
        <Studio f={F} />
        <ScriptPage x={620} y={560} s={0.9} F={2000} at={0} n={6} />
        {Array.from({ length: shown }, (_, i) => <path key={i} d={`M 820,${360 + i * 52} Q 1000,${360 + i * 52} 1050,640`} stroke="#6a789a" strokeWidth={4} fill="none" strokeDasharray="10 10" opacity={0.6} />)}
        <g transform="translate(1600 640) scale(1.5) translate(-1600 -640)"><Blocks x={1600} y={640} F={F} n={6} shown={shown} /></g>
        <You x={250} y={GROUND} s={1.3} facing={1} blink={blinkAt(F, 1)} mood="sly" look={[14, -4]} armR={100} elbowR={-10} />
      </g>
    );
  } },
  // 5 · if one sounds weird… you redo it: one block goes red and jittery, drops away, a fresh teal block replaces it
  { from: 532, to: 632, z0: 1.04, z1: 1.1, fx: 1500, fy: 640, render: (f) => {
    const F = f + 532;
    const fix = ramp(F, 575, 615);
    return (
      <g transform={hand(F)}>
        <Studio f={F} />
        <g transform="translate(1500 640) scale(1.5) translate(-1500 -640)"><Blocks x={1500} y={640} F={F} n={6} shown={6} bad={F > 545 ? 3 : -1} fixed={fix} /></g>
        {F > 590 && F < 620 && <g transform={`translate(1585 460) rotate(${(F - 590) * 14})`}><path d="M -40,0 A 40,40 0 1 1 0,40" stroke={GOLD} strokeWidth={10} fill="none" strokeLinecap="round" /><path d="M 0,40 L -20,26 L 6,22 Z" fill={GOLD} /></g>}
        <You x={500} y={GROUND} s={1.3} facing={1} blink={blinkAt(F, 1)} mood={F > 600 ? "happy" : "worried"} look={[14, -4]} armR={F > 590 ? 110 : 20} elbowR={-10} />
      </g>
    );
  } },
  // 6 · use "…" to make pauses: the wave splits apart and three dots pop into the gap
  { from: 632, to: 727, z0: 1.04, z1: 1.1, fx: 1280, fy: 640, render: (f) => {
    const F = f + 632;
    const gap = eout(ramp(F, 650, 672));
    return (
      <g transform={hand(F)}>
        <Studio f={F} />
        <g transform="translate(1280 640) scale(1.5) translate(-1280 -640)"><g transform={`translate(${-gap * 160} 0)`}><Wave x={900} y={640} w={700} F={F} n={20} /></g>
        <g transform={`translate(${gap * 160} 0)`}><Wave x={1660} y={640} w={700} F={F} n={20} /></g>
        {[0, 1, 2].map((i) => <circle key={i} cx={1230 + i * 50} cy={640} r={18 * pop(F, 660 + i * 5, 8)} fill={GOLD} stroke={INK} strokeWidth={5} />)}</g>
      </g>
    );
  } },
  // 7 · and listen to the whole thing before moving on: headphones on, eyes closed, a playhead runs the full wave
  { from: 727, to: 797, z0: 1.02, z1: 1.08, fx: 1280, fy: 680, render: (f) => {
    const F = f + 727;
    return (
      <g transform={hand(F)}>
        <Studio f={F} />
        <Wave x={1580} y={560} w={1300} F={F} play={ramp(F, 734, 795)} n={50} />
        <You x={800} y={GROUND} s={1.5} facing={1} blink={0.2} mood="calm" look={[0, 0]} headTilt={Math.sin(F * 0.35) * 6} />
        <g transform={`rotate(${Math.sin(F * 0.35) * 6} 800 ${GROUND - 302 * 1.5})`}><Headphones x={800} y={GROUND} s={1.5} /></g>
      </g>
    );
  } },
  // 8 · next video… we give it pictures: storyboard panels slide in around you; you point at us
  { from: 797, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 797;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.4} cx={1280} cy={760}><Studio f={F} /></Scaled>
        {[0, 1, 2].map((i) => <Panel key={i} x={1750 + (i % 2) * 380} y={420 + i * 230} w={340} h={190} kind={i} F={F} k={pop(F, 860 + i * 6, 10)} />)}
        <You x={1000} y={1720} s={2.5} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[0, 0]} armR={F > 868 ? 95 : 20} elbowR={-10} />
        <Glint x={1950} y={600} t={ramp(F, 877, 895)} r={70} />
      </g>
    );
  } },
];

export const Ia2VozFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#2e2840" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/ia-2-voz/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}><Defs /></svg>
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};

export const Ia2VozThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#2e2840" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <Defs />
      <g transform="translate(0 200)"><Studio f={0} warm={1} /><Desk x={1700} w={1200} /><Laptop x={1850} s={1.2}><VoiceCards F={999} at={[0, 0, 0]} /></Laptop><Mic x={1250} y={DESK_Y} s={1.2} on={1} /></g>
      <You x={650} y={GROUND + 200} s={2.3} facing={1} blink={0.2} mood="calm" look={[0, 0]} />
      <Headphones x={650} y={GROUND + 200} s={2.3} />
      <text x={1280} y={210} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={190} transform="rotate(-2 1280 210)" fill={GOLD} stroke={INK} strokeWidth={22} paintOrder="stroke" strokeLinejoin="round">VÍDEOS CON IA</text>
      <text x={1280} y={370} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={120} fill="#ffffff" stroke={INK} strokeWidth={16} paintOrder="stroke" strokeLinejoin="round">PASO 2: LA VOZ GRATIS</text>
    </svg>
  </AbsoluteFill>
);
