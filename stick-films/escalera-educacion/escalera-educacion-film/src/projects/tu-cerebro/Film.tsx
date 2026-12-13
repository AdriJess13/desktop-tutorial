import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "./kit";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Tu cerebro" (16:9, Spanish): letting AI do your homework vs using it to learn, acted out. Same cast: you (teal + tuft).
// Homework night: you open a laptop; a glowing AI orb answers; copy, paste, done (a tick). Day after day the pile of ticked sheets
// grows while the little glowing brain above your head dims. Exam day: no screen — your hand reaches for a laptop that isn't there;
// a blank sheet. Then the metaphor: the orb can light your brain up (understanding)… or think for you and switch it off. You use it
// to learn: you write in your own notebook, brain glowing. You end between your brain and the orb. Story only; no in-scene text.
// Narration: ElevenLabs eleven_v4, voice Brian, +15 frames.
// Key frames: "deberes" f29 · "Abres" f61 · "inteligencia artificial" f75–92 · "Copias" f125 · "Pegas" f152 · "Listo" f181 ·
// "otra vez" f267 · "otra" f301 · "examen" f349 · "no hay pantalla" f382–392 · "Solo tú" f423–433 · "hoja en blanco" f466–475 ·
// "IA" f512 · "entender" f547 · "piensa por ti" f586–603 · "apaga" f641 · "Úsala" f669 · "aprender" f686 · "Entonces" f772 ·
// "tú o la máquina" f838–860.
export const FILM_FRAMES = VOICE_END + 100;

const SFX: Sfx[] = [
  [61, "sfx_whoosh", 0.12], [92, "sfx_reveal_hit", 0.15], [125, "sfx_hand", 0.35], [152, "sfx_hand", 0.35], [181, "sfx_coin", 0.3],
  [267, "sfx_paper", 0.35], [301, "sfx_paper", 0.35], [349, "sfx_whoosh", 0.15], [392, "sfx_reveal_hit", 0.25], [466, "sfx_clock_tick", 0.35],
  [547, "sfx_heart_chime", 0.3], [641, "sfx_phone_down", 0.3], [686, "sfx_pencil", 0.4], [716, "sfx_heart_chime", 0.3], [838, "sfx_heart_chime", 0.25],
];

const TEAL = "#1fae9c", WARM = "#ffcf7a", PAPER = "#f6f1e6", AI = "#8fd3ff", BRAIN = "#f4a6c0", GREEN = "#5fc27a";
const GROUND = 1230;
const COATS = ["#6f8fb5", "#8a7a5c", "#5d8c74", "#9a6b8a", "#a58a5a"];

const hand = (F: number, a = 7) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3}) rotate(${Math.sin(F * 0.031) * 0.25} ${VW / 2} ${VH / 2})`;
const Scaled: React.FC<{ k: number; cx: number; cy: number; children: React.ReactNode }> = ({ k, cx, cy, children }) => (
  <g transform={`translate(${VW / 2} ${VH / 2}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>
);
const You: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={TEAL} hair="tuft" />;

// ---------- sets & props ----------
const DESK_Y = 880;
// your room at night: window, lamp, desk (top at DESK_Y)
const Room: React.FC<{ f: number; night?: number; lamp?: number; blue?: number }> = ({ f, night = 1, lamp = 0.6, blue = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#2c2433", "#1b1724", night * (1 - lamp * 0.5))} />
    {Array.from({ length: 14 }, (_, k) => <line key={k} x1={k * 190 + 40} y1={0} x2={k * 190 + 40} y2={VH} stroke="#241e2d" strokeWidth={10} />)}
    <rect x={160} y={220} width={520} height={400} fill={mix("#9ec3ea", "#141830", night)} stroke={INK} strokeWidth={12} />
    {night > 0.5 && <circle cx={560} cy={320} r={34} fill="#e8e6d6" opacity={(night - 0.5) * 1.6} />}
    <path d="M 420,220 L 420,620 M 160,420 L 680,420" stroke={INK} strokeWidth={9} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1b1621" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <rect x={980} y={DESK_Y} width={1000} height={30} rx={6} fill="#6b5442" stroke={INK} strokeWidth={7} />
    <path d={`M 1020,${DESK_Y + 30} L 1020,${GROUND} M 1940,${DESK_Y + 30} L 1940,${GROUND}`} stroke={INK} strokeWidth={12} />
    <path d={`M 1900,${DESK_Y} L 1900,620 L 1800,560`} fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    <path d="M 1740,520 L 1860,520 L 1830,600 L 1770,600 Z" fill="#e9c46a" stroke={INK} strokeWidth={7} transform="rotate(20 1800 560)" />
    <g style={{ mixBlendMode: "screen" }}>
      <circle cx={1700} cy={DESK_Y} r={700} fill="url(#lampPool)" opacity={lamp} />
      <circle cx={1450} cy={DESK_Y - 100} r={600} fill="url(#aiPool)" opacity={blue} />
    </g>
  </g>
);
const Laptop: React.FC<{ x: number; open?: number; glow?: number; lines?: number; f: number }> = ({ x, open = 1, glow = 1, lines = 0, f }) => {
  const h = 240 * open;
  return (
    <g>
      <rect x={x - 200} y={DESK_Y - 22} width={400} height={22} rx={6} fill="#3a3f4f" stroke={INK} strokeWidth={6} />
      {open > 0.02 && (
        <g>
          <rect x={x - 180} y={DESK_Y - 22 - h} width={360} height={h} rx={10} fill="#2a2f3c" stroke={INK} strokeWidth={7} />
          <rect x={x - 160} y={DESK_Y - 4 - h} width={320} height={Math.max(0, h - 36)} rx={6} fill={mix("#1c2340", "#2b4c74", glow)} />
          {open > 0.9 && glow > 0.1 && <Orb x={x} y={DESK_Y - 22 - h + 80} r={34} f={f} k={glow} />}
          {open > 0.9 && Array.from({ length: 4 }, (_, i) => {
            const w = Math.max(0, Math.min(1, lines * 4 - i)) * (220 - (i % 2) * 60);
            return w > 1 && <rect key={i} x={x - 120} y={DESK_Y - 22 - h + 130 + i * 22} width={w} height={10} rx={5} fill={AI} opacity={0.85} />;
          })}
        </g>
      )}
    </g>
  );
};
// the AI: a glowing orb with a sparkle
const Orb: React.FC<{ x: number; y: number; r: number; f: number; k?: number }> = ({ x, y, r, f, k = 1 }) => (
  <g opacity={k}>
    <circle cx={x} cy={y} r={r * 3} fill="url(#orbGlow)" style={{ mixBlendMode: "screen" }} />
    <circle cx={x} cy={y} r={r} fill={AI} stroke={INK} strokeWidth={Math.max(3, r * 0.12)} />
    <path transform={`translate(${x} ${y}) rotate(${f * 2}) scale(${r / 40})`} d="M 0,-24 L 6,-6 L 24,0 L 6,6 L 0,24 L -6,6 L -24,0 L -6,-6 Z" fill="#ffffff" />
  </g>
);
// a little brain; `on` 0..1 = glow/colour, grey when off
const Brain: React.FC<{ x: number; y: number; s?: number; on: number }> = ({ x, y, s = 1, on }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {on > 0.02 && <circle r={150} fill="url(#brainGlow)" opacity={on} style={{ mixBlendMode: "screen" }} />}
    <path d="M -70,10 C -96,-20 -70,-66 -34,-60 C -24,-86 24,-86 34,-60 C 70,-66 96,-20 70,10 C 84,40 50,64 26,52 C 14,70 -14,70 -26,52 C -50,64 -84,40 -70,10 Z"
      fill={mix("#7a7680", BRAIN, on)} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 0,-64 C -8,-30 8,-10 0,40 M -46,-30 C -30,-24 -30,0 -46,10 M 46,-30 C 30,-24 30,0 46,10" fill="none" stroke={mix("#55515a", "#c9708f", on)} strokeWidth={5} strokeLinecap="round" />
  </g>
);
const Sheet: React.FC<{ x: number; y: number; fill?: number; tick?: number; r?: number; s?: number }> = ({ x, y, fill = 0, tick = 0, r = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-90} y={-120} width={180} height={240} rx={6} fill={PAPER} stroke={INK} strokeWidth={6} />
    {Array.from({ length: 7 }, (_, i) => {
      const w = Math.max(0, Math.min(1, fill * 7 - i)) * (130 - (i % 3) * 25);
      return w > 1 && <rect key={i} x={-65} y={-90 + i * 28} width={w} height={9} rx={4} fill="#55607a" />;
    })}
    {tick > 0.02 && <path transform={`translate(50 70) scale(${tick})`} d="M -30,0 L -8,22 L 34,-26" fill="none" stroke={GREEN} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />}
  </g>
);
const Classroom: React.FC<{ f: number }> = ({ f }) => (
  <g>
    <rect width={VW} height={VH} fill="#252c42" />
    {Array.from({ length: 27 }, (_, k) => <line key={k} x1={k * 96 + 12} y1={0} x2={k * 96 + 12} y2={GROUND} stroke="#2a3149" strokeWidth={6} />)}
    <rect x={700} y={160} width={1160} height={420} rx={8} fill="#2f4a3e" stroke={INK} strokeWidth={12} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1a1f30" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    {Array.from({ length: 14 }, (_, k) => <circle key={k} cx={200 + ((rnd("c" + k) * 2100 + f * 0.6) % 2100)} cy={300 + ((rnd("d" + k) * 800 - f * 0.4 + 8000) % 800)} r={3} fill="#eaf2ff" opacity={0.3} />)}
  </g>
);
const BRAIN_DY = (s: number) => 470 * s; // brain centre above a standing figure's feet

const SHOTS: ShotDef[] = [
  // 1 · homework: a sheet on the desk; you open the laptop; the AI orb lights the room blue
  { from: 0, to: 120, z0: 1.02, z1: 1.08, fx: 1350, fy: 760, render: (f) => {
    const open = eout(ramp(f, 61, 80));
    return (
      <g transform={hand(f)}>
        <Room f={f} lamp={0.6} blue={ramp(f, 80, 100)} />
        <Sheet x={1750} y={DESK_Y - 30} r={-80} s={0.6} />
        <Laptop x={1450} open={open} glow={ramp(f, 78, 95)} f={f} />
        <You x={1100} y={GROUND} s={1.3} facing={1} blink={blinkAt(f, 1)} mood={f < 60 ? "worried" : "happy"} look={f < 55 ? [10, 10] : [12, 0]} armR={keys(f, [[50, 10], [62, 70], [80, 50]])} elbowR={-40} />
        <Glint x={1450} y={DESK_Y - 182} t={ramp(f, 90, 110)} r={60} />
      </g>
    );
  } },
  // 2 · copy. Paste. Done in a minute: answers stream onto the screen; the sheet fills itself; a green tick
  { from: 120, to: 225, z0: 1.05, z1: 1.1, fx: 1450, fy: 640, render: (f) => {
    const F = f + 120;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.7} cx={1500} cy={720}>
          <Room f={F} lamp={0.5} blue={1} />
          <Laptop x={1450} glow={1} lines={ramp(F, 122, 145)} f={F} />
          <Sheet x={1780} y={DESK_Y - 130} fill={ramp(F, 152, 178)} tick={pop(F, 181, 10)} s={0.8} />
          {F > 150 && F < 178 && <path d={`M 1600,${DESK_Y - 160} q 40,-60 90,-10`} fill="none" stroke={AI} strokeWidth={8} strokeLinecap="round" strokeDasharray="20 14" strokeDashoffset={-F * 3} />}
        </Scaled>
      </g>
    );
  } },
  // 3 · the next day, again. And again: the pile of ticked sheets grows; you lounge; the little brain over your head dims
  { from: 225, to: 325, z0: 1.0, z1: 1.05, fx: 1300, fy: 700, render: (f) => {
    const F = f + 225;
    const pile = F < 267 ? 1 : F < 301 ? 2 : 3;
    const on = F < 267 ? 0.9 : F < 301 ? 0.55 : 0.25;
    const flash = Math.max(F >= 267 ? 1 - ramp(F, 267, 276) : 0, F >= 301 ? 1 - ramp(F, 301, 310) : 0);
    return (
      <g transform={hand(F, 4)}>
        <Room f={F} night={F < 267 ? 1 : F < 301 ? 0.9 : 1} lamp={0.4} blue={0.8} />
        <Laptop x={1450} glow={1} lines={1} f={F} />
        {Array.from({ length: pile }, (_, i) => <Sheet key={i} x={1800} y={DESK_Y - 30 - i * 14} r={-90} s={0.6} fill={1} tick={i === pile - 1 ? 1 : 0} />)}
        <You x={1100} y={GROUND} s={1.3} facing={1} blink={blinkAt(F, 1)} mood="sly" look={[12, 2]} armL={-150} elbowL={-60} armR={30} />
        <Brain x={1100} y={GROUND - BRAIN_DY(1.3)} s={0.7} on={on} />
        <rect width={VW} height={VH} fill="#ffffff" opacity={flash * 0.3} />
      </g>
    );
  } },
  // 4 · until the exam comes… and there's no screen: in class, your hand reaches for a laptop that isn't there
  { from: 325, to: 420, z0: 1.02, z1: 1.08, fx: 1280, fy: 760, render: (f) => {
    const F = f + 325;
    const ghost = 1 - ramp(F, 382, 396);
    return (
      <g transform={hand(F)}>
        <Classroom f={F} />
        {[300, 2100].map((x, i) => <Figure key={i} x={x} y={GROUND} s={1.2} facing={1} coat={COATS[i + 1]} hair={i ? "bun" : "tuft"} hairColor="#3b2a22" mood="neutral" blink={blinkAt(F, i)} look={[8, 12]} />)}
        <rect x={980} y={DESK_Y + 60} width={620} height={26} rx={6} fill="#6b5442" stroke={INK} strokeWidth={6} />
        <path d={`M 1010,${DESK_Y + 86} L 1010,${GROUND} M 1570,${DESK_Y + 86} L 1570,${GROUND}`} stroke={INK} strokeWidth={10} />
        <g opacity={ghost * 0.5}><g transform="translate(0 86)"><Laptop x={1380} glow={0.6} f={F} /></g></g>
        <Sheet x={1180} y={DESK_Y + 20} r={-85} s={0.55} />
        <You x={900} y={GROUND} s={1.3} facing={1} blink={blinkAt(F, 1)} mood={F > 390 ? "surprised" : "neutral"} look={[12, 10]} armR={keys(F, [[360, 10], [380, 80], [400, 70]])} elbowR={-20} />
        <Brain x={900} y={GROUND - BRAIN_DY(1.3)} s={0.7} on={0.15} />
      </g>
    );
  } },
  // 5 · only you, and a blank sheet: close-up, sweat, an empty thought bubble
  { from: 420, to: 505, z0: 1.04, z1: 1.12, fx: 1280, fy: 700, render: (f) => {
    const F = f + 420;
    return (
      <g transform={hand(F, 5)}>
        <Scaled k={1.6} cx={1280} cy={760}><Classroom f={F} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.3} />
        <You x={1000} y={1700} s={2.6} facing={1} blink={blinkAt(F, 1)} mood="worried" sweat={1} look={[12, 14]} />
        <Sheet x={1700} y={1150} s={1.6} r={-6} />
        <g transform={`translate(1700 420) scale(${pop(F, 440, 12) * 1.3})`} opacity={0.9}>
          <path d="M -170,40 a 80,80 0 0 1 90,-110 a 90,90 0 0 1 160,-10 a 80,80 0 0 1 90,110 a 70,70 0 0 1 -40,120 a 90,90 0 0 1 -150,30 a 90,90 0 0 1 -140,-30 a 70,70 0 0 1 -10,-110 z" fill="none" stroke={PAPER} strokeWidth={6} strokeDasharray="18 14" />
        </g>
      </g>
    );
  } },
  // 6 · AI can help you understand (the orb sends light, your brain glows)… but if it thinks for you, your brain switches off
  { from: 505, to: 665, z0: 1.02, z1: 1.08, fx: 1280, fy: 620, render: (f) => {
    const F = f + 505;
    const help = ramp(F, 520, 550);
    const take = ramp(F, 586, 640);
    const on = Math.max(0, help - take * 1.1);
    const beam = F < 570 ? ramp(F, 515, 535) : 0;
    return (
      <g transform={hand(F, 4)}>
        <rect width={VW} height={VH} fill={mix("#1e2236", "#2c2440", on)} />
        <circle cx={1280} cy={700} r={1000} fill="url(#lampPool)" opacity={on * 0.6} style={{ mixBlendMode: "screen" }} />
        <You x={900} y={1640} s={2.2} facing={1} blink={blinkAt(F, 1)} mood={on > 0.5 ? "happy" : F > 620 ? "sad" : "neutral"} look={[12, -10]} />
        <Brain x={900} y={1640 - BRAIN_DY(2.2) + 10} s={1.3} on={on} />
        <Orb x={lerp(1800, lerp(1800, 1100, eio(take)), 1)} y={lerp(560, 300, eio(take))} r={70} f={F} />
        {beam > 0 && <line x1={1800} y1={560} x2={lerp(1800, 960, beam)} y2={lerp(560, 600, beam)} stroke={AI} strokeWidth={10} strokeDasharray="24 16" strokeDashoffset={-F * 4} opacity={0.8} />}
        <Glint x={900} y={570} t={ramp(F, 545, 565)} r={70} />
      </g>
    );
  } },
  // 7 · use it to learn: back at the desk, the orb small on the screen, you write in your own notebook, brain glowing bright
  { from: 665, to: 772, z0: 1.02, z1: 1.07, fx: 1400, fy: 720, render: (f) => {
    const F = f + 665;
    return (
      <g transform={hand(F)}>
        <Room f={F} lamp={1} blue={0.3} />
        <Laptop x={1600} glow={0.6} lines={0.5} f={F} />
        <Sheet x={1300} y={DESK_Y - 30} r={-82} s={0.7} fill={ramp(F, 686, 760)} tick={pop(F, 750, 10)} />
        <You x={1080} y={GROUND} s={1.3} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[12, 10]} armR={60 + Math.sin(F * 0.6) * 6} elbowR={-50} />
        <Brain x={1080} y={GROUND - BRAIN_DY(1.3)} s={0.8} on={ramp(F, 680, 716)} />
        <Glint x={1080} y={GROUND - BRAIN_DY(1.3)} t={ramp(F, 716, 734)} r={60} />
      </g>
    );
  } },
  // 8 · so… who's thinking today, you or the machine? You, brain lit, look at the orb, then at the viewer
  { from: 772, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 772;
    return (
      <g transform={hand(F, 5)}>
        <rect width={VW} height={VH} fill="#1e2236" />
        <circle cx={1000} cy={600} r={900} fill="url(#lampPool)" opacity={0.6} style={{ mixBlendMode: "screen" }} />
        <You x={1000} y={1700} s={2.5} facing={1} blink={blinkAt(F, 1)} mood={F < 836 ? "neutral" : "happy"} look={F < 836 ? [14, -6] : [0, 0]} />
        <Brain x={1000} y={1700 - BRAIN_DY(2.5) + 10} s={1.2} on={1} />
        <Orb x={1900} y={600} r={80} f={F} k={F > 850 ? 1 - ramp(F, 856, 880) * 0.4 : 1} />
      </g>
    );
  } },
];

export const TuCerebroFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#1e2236" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/tu-cerebro/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="lampPool"><stop offset="0" stopColor={WARM} stopOpacity="0.35" /><stop offset="1" stopColor={WARM} stopOpacity="0" /></radialGradient>
          <radialGradient id="aiPool"><stop offset="0" stopColor={AI} stopOpacity="0.35" /><stop offset="1" stopColor={AI} stopOpacity="0" /></radialGradient>
          <radialGradient id="orbGlow"><stop offset="0" stopColor={AI} stopOpacity="0.7" /><stop offset="1" stopColor={AI} stopOpacity="0" /></radialGradient>
          <radialGradient id="brainGlow"><stop offset="0" stopColor="#ffd6e4" stopOpacity="0.8" /><stop offset="1" stopColor="#ffd6e4" stopOpacity="0" /></radialGradient>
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
