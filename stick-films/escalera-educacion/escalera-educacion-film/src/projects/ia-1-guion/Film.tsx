import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Glint, INK, keys, lerp, pop, ramp, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "../el-samurai/kit";
import { Bulb, ChatScreen, Defs, Desk, DESK_Y, GOLD, GROUND, hand, Laptop, LAP_H, LAP_W, Mic, PAPER, Phone, Scaled, ScriptPage, Studio, You } from "../_tuto/set";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Cómo hacer vídeos con IA · 1: la idea y el guion" (16:9, 2D, Spanish). Tutorial series, episode 1 of 4.
// Acted out at a night desk: a stick-figure video playing on your phone; a camera and a pencil sketch set aside; a bulb for the idea;
// a chat on the laptop listing ten ideas, one lights up gold; a script page fills — gold hook line, short lines, a red closing line;
// you strike two lines and rewrite; a mic slides in for the next episode. Tools named only in the voice (ChatGPT, Claude).
// Narration: Chatterbox "voz 5" (intrigue), clean take per sentence, tempo 1.06.
// Key frames: "vídeos como este" 45–100 · "sin cámara" 101–120 · "sin saber dibujar" 125–180 · "Paso uno: la idea" 186–240 ·
// "Pídele a una inteligencia artificial" 242–305 · "diez ideas" 350–370 · "sobre tu tema" 371–410 · "Quédate con la que" 415–440 ·
// "yo quiero ver eso" 463–505 · "Paso dos: el guion" 508–560 · "guion de cuarenta segundos" 581–640 · "gancho en la primera frase" 645–700 ·
// "Frases cortas" 702–745 · "un final que deje pensando" 751–810 · "cambia lo que no suene a ti" 827–890 · "En el próximo vídeo… le damos voz" 893–984.
export const FILM_FRAMES = VOICE_END + 80;

const SFX: Sfx[] = [
  [45, "sfx_phone_buzz", 0.3], [109, "sfx_whoosh", 0.25], [143, "sfx_crumple", 0.4], [212, "sfx_heart_chime", 0.35], [242, "sfx_scroll", 0.3],
  [350, "sfx_page", 0.3], [437, "sfx_reveal_hit", 0.3], [534, "sfx_heart_chime", 0.3], [581, "sfx_pencil", 0.35], [645, "sfx_reveal_hit", 0.25],
  [702, "sfx_paper", 0.3], [756, "sfx_heart_chime", 0.2], [827, "sfx_pencil", 0.4], [957, "sfx_whoosh", 0.3], [976, "sfx_reveal_hit", 0.3],
];

// a mini stick-figure "video" playing on the phone screen
const MiniVideo: React.FC<{ F: number }> = ({ F }) => (
  <g>
    <rect width={300} height={560} fill="#2a2433" />
    <circle cx={150} cy={260} r={170} fill="url(#warmPool)" />
    <g transform={`translate(150 420) scale(0.55)`}><You x={0} y={0} blink={blinkAt(F, 3)} mood="happy" look={[0, 0]} armR={100 + Math.sin(F * 0.3) * 40} /></g>
    <rect x={40} y={470} width={220} height={22} rx={11} fill="#ffffff" opacity={0.85} />
    <rect x={20} y={530} width={260} height={8} rx={4} fill="#55556a" /><rect x={20} y={530} width={(F * 2) % 260} height={8} rx={4} fill="#e5674a" />
  </g>
);
const Camera: React.FC<{ x: number; y: number; rot?: number; o?: number }> = ({ x, y, rot = 0, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    <rect x={-90} y={-70} width={180} height={120} rx={16} fill="#3a3a48" stroke={INK} strokeWidth={7} />
    <circle cx={0} cy={-10} r={42} fill="#22222c" stroke={INK} strokeWidth={7} /><circle cx={0} cy={-10} r={20} fill="#5a7aa8" />
    <rect x={-60} y={-92} width={50} height={24} rx={6} fill="#3a3a48" stroke={INK} strokeWidth={6} />
  </g>
);
const Sketch: React.FC<{ x: number; y: number; crumple?: number }> = ({ x, y, crumple = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${1 - crumple * 0.7}) rotate(${crumple * 40})`}>
    {crumple < 0.5 ? <g><rect x={-110} y={-80} width={220} height={160} fill={PAPER} stroke={INK} strokeWidth={6} />
      <path d="M -70,40 Q -40,-60 -10,20 T 60,-30 M -60,-40 L 40,50" stroke="#9aa3b8" strokeWidth={6} fill="none" strokeLinecap="round" /></g>
      : <path d="M -60,-30 L -20,-60 L 30,-50 L 60,-10 L 50,40 L 0,60 L -50,40 Z" fill={PAPER} stroke={INK} strokeWidth={6} strokeLinejoin="round" />}
  </g>
);
const Pencil: React.FC<{ rot?: number }> = ({ rot = 0 }) => (
  <g transform={`rotate(${rot})`}>
    <rect x={-10} y={-120} width={20} height={110} fill={GOLD} stroke={INK} strokeWidth={5} />
    <path d="M -10,-10 L 10,-10 L 0,14 Z" fill="#f6d9b0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);

const SHOTS: ShotDef[] = [
  // 1 · want to make videos like this… with no camera and no drawing skills? You watch a stick-figure video on your phone,
  //     push a camera aside, crumple a pencil sketch
  { from: 0, to: 183, z0: 1.02, z1: 1.08, fx: 1300, fy: 760, render: (f) => {
    const cam = eio(ramp(f, 105, 125)), cr = eout(ramp(f, 143, 160));
    return (
      <g transform={hand(f)}>
        <Studio f={f} /><Desk />
        <Camera x={lerp(1350, 2300, cam)} y={DESK_Y - 50} rot={cam * 30} o={1 - ramp(f, 120, 128)} />
        <Sketch x={1700} y={DESK_Y - 80} crumple={cr} />
        <You x={950} y={GROUND} s={1.5} facing={1} blink={blinkAt(f, 1)} mood={f > 101 ? "sly" : "surprised"} look={[8, -6]} armR={70} elbowR={-50}
          armL={keys(f, [[100, -10], [108, 80], [125, -10]])}
          holdR={<g transform="translate(20 -150) scale(0.42)"><Phone x={0} y={0}><MiniVideo F={f} /></Phone></g>} />
      </g>
    );
  } },
  // 2 · step one: the idea — a bulb pops over your head
  { from: 183, to: 240, z0: 1.04, z1: 1.1, fx: 1100, fy: 600, render: (f) => {
    const F = f + 183;
    return (
      <g transform={hand(F)}>
        <Studio f={F} warm={0.4 + ramp(F, 206, 220) * 0.6} /><Desk />
        <You x={950} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood={F > 206 ? "happy" : "neutral"} look={[0, -14]} armR={F > 206 ? 150 : 20} elbowR={0} />
        <Bulb x={950} y={430} k={pop(F, 206, 12)} />
      </g>
    );
  } },
  // 3 · ask an AI, like ChatGPT or Claude, for ten ideas on your topic: close on the laptop, you type, ten lines appear
  { from: 240, to: 412, z0: 1.02, z1: 1.08, fx: 1400, fy: 700, render: (f) => {
    const F = f + 240;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.6} cx={1400} cy={760}>
          <Studio f={F} /><Desk />
          <Laptop x={1500}><ChatScreen F={F} at={255} lines={F > 345 ? 10 : 2} /></Laptop>
          <You x={1080} y={GROUND} s={1.45} facing={1} blink={blinkAt(F, 1)} mood="neutral" look={[14, 6]} armR={70 + Math.sin(F * 1.4) * 6} elbowR={-40} armL={60 + Math.cos(F * 1.3) * 6} elbowL={-40} />
        </Scaled>
      </g>
    );
  } },
  // 4 · keep the one that makes you think "I want to watch that": one line lights up gold, you lean in
  { from: 412, to: 506, z0: 1.04, z1: 1.12, fx: 1500, fy: 660, render: (f) => {
    const F = f + 412;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={2.2} cx={1500} cy={DESK_Y - 190}>
          <Studio f={F} /><Desk />
          <Laptop x={1500} glow={1 + ramp(F, 437, 450)}><ChatScreen F={F + 200} at={255} lines={10} pick={F > 437 ? 4 : -1} /></Laptop>
        </Scaled>
        <Glint x={1100} y={610} t={ramp(F, 437, 455)} r={70} />
        <g transform="translate(300 0)"><You x={0} y={1900} s={2.4} facing={1} blink={blinkAt(F, 1)} mood={F > 463 ? "happy" : "surprised"} look={[16, -4]} /></g>
      </g>
    );
  } },
  // 5 · step two: the script — the bulb turns into a fresh page
  { from: 506, to: 562, z0: 1.04, z1: 1.1, fx: 1200, fy: 620, render: (f) => {
    const F = f + 506;
    const k = eout(ramp(F, 527, 540));
    return (
      <g transform={hand(F)}>
        <Studio f={F} /><Desk />
        <You x={950} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[10, -10]} armR={40} elbowR={-40} />
        <Bulb x={1300} y={430} k={1 - k} />
        <ScriptPage x={1300} y={480} s={0.8} F={F} at={9999} k={k} />
      </g>
    );
  } },
  // 6 · ask for a 40-second script, with a hook in the first line: lines write themselves; the top line glows gold
  { from: 562, to: 700, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 562;
    return (
      <g transform={hand(F, 4)}>
        <Studio f={F} /><Desk />
        <ScriptPage x={1500} y={560} s={1.3} F={F} at={580} n={8} />
        {F > 645 && <rect x={1500 - 220} y={560 - 300} width={450} height={56} rx={20} fill="none" stroke={GOLD} strokeWidth={8} opacity={0.6 + Math.sin(F * 0.4) * 0.4} />}
        <You x={800} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood="sly" look={[14, -6]} armR={F > 645 ? 110 : 30} elbowR={-10} />
        <Glint x={1720} y={300} t={ramp(F, 645, 662)} r={60} />
      </g>
    );
  } },
  // 7 · short sentences. And an ending that leaves you thinking: long lines shrink, the last line glows red-gold
  { from: 700, to: 812, z0: 1.02, z1: 1.08, fx: 1500, fy: 600, render: (f) => {
    const F = f + 700;
    const sh = eout(ramp(F, 702, 735));
    return (
      <g transform={hand(F, 4)}>
        <Studio f={F} /><Desk />
        <g transform={`translate(1500 560) scale(1.3)`}>
          <rect x={-200} y={-270} width={400} height={540} rx={10} fill={PAPER} stroke={INK} strokeWidth={8} />
          {Array.from({ length: 8 }, (_, i) => {
            const full = i === 0 ? 320 : 300 + ((i * 41) % 40), short = i === 0 ? 260 : 120 + ((i * 61) % 90);
            return <rect key={i} x={-160} y={-220 + i * 58} width={lerp(full, short, sh)} height={i === 0 ? 26 : 18} rx={9} fill={i === 0 ? GOLD : i === 7 ? "#e5674a" : "#9aa3b8"} opacity={i === 7 ? 0.6 + 0.4 * Math.sin(F * 0.3) * ramp(F, 751, 770) + 0.4 : 1} />;
          })}
        </g>
        <You x={800} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood={F > 751 ? "calm" : "neutral"} look={[14, F > 751 ? 6 : -6]} armR={30} />
        <Glint x={1680} y={950} t={ramp(F, 756, 775)} r={60} />
      </g>
    );
  } },
  // 8 · then change whatever doesn't sound like you: pencil in hand, you strike two lines and rewrite them
  { from: 812, to: 892, z0: 1.04, z1: 1.1, fx: 1400, fy: 620, render: (f) => {
    const F = f + 812;
    return (
      <g transform={hand(F, 4)}>
        <Studio f={F} /><Desk />
        <ScriptPage x={1500} y={560} s={1.3} F={F + 400} at={580} n={8} strike={F > 840 ? (F > 860 ? [2, 4] : [2]) : []} />
        <You x={1080} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood="sly" look={[14, -6]} armR={keys(F, [[815, 30], [830, 120], [860, 115], [875, 120]])} elbowR={-10}
          holdR={<g transform={`translate(0 -10) rotate(${Math.sin(F * 1.2) * 10})`}><Pencil rot={40} /></g>} />
      </g>
    );
  } },
  // 9 · next time… we give it a voice: you hold up the page, a microphone slides in beside you
  { from: 892, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 892;
    const mic = eout(ramp(F, 955, 975));
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.4} cx={1280} cy={760}><Studio f={F} /></Scaled>
        <You x={1100} y={1720} s={2.5} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[0, 0]} armR={80} elbowR={-40}
          holdR={<g transform="translate(40 -60) scale(0.45)"><ScriptPage x={0} y={0} F={2000} at={0} n={8} /></g>} />
        <Mic x={lerp(2900, 1950, mic)} y={1360} s={1.6} on={ramp(F, 970, 985)} />
        <Glint x={1950} y={950} t={ramp(F, 972, 990)} r={70} />
      </g>
    );
  } },
];

export const Ia1GuionFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#2e2840" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/ia-1-guion/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}><Defs /></svg>
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};

// thumbnail: you with the glowing script page and the laptop chat — "VÍDEOS CON IA · PASO 1"
export const Ia1GuionThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#2e2840" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <Defs />
      <g transform="translate(0 200)"><Studio f={0} warm={1} /><Desk x={1700} w={1200} /><Laptop x={1850} s={1.2}><ChatScreen F={400} at={255} lines={10} pick={4} /></Laptop></g>
      <You x={700} y={GROUND + 200} s={2.3} facing={1} blink={1} mood="happy" look={[14, -6]} armR={95} elbowR={-20} holdR={<g transform="translate(60 -80) scale(0.6)"><ScriptPage x={0} y={0} F={2000} at={0} n={8} /></g>} />
      <Bulb x={300} y={560} k={1} s={0.9} />
      <text x={1280} y={210} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={190} transform="rotate(-2 1280 210)" fill={GOLD} stroke={INK} strokeWidth={22} paintOrder="stroke" strokeLinejoin="round">VÍDEOS CON IA</text>
      <text x={1280} y={370} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={120} fill="#ffffff" stroke={INK} strokeWidth={16} paintOrder="stroke" strokeLinejoin="round">PASO 1: EL GUION</text>
    </svg>
  </AbsoluteFill>
);
