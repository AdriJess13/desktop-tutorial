import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Glint, INK, keys, lerp, pop, ramp, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "../el-samurai/kit";
import { Calendar, Defs, Desk, DESK_Y, GOLD, GROUND, hand, Heart, Laptop, LAP_H, LAP_W, Phone, Scaled, Studio, TEAL, You } from "../_tuto/set";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Cómo hacer vídeos con IA · 4: publicar" (16:9, 2D, Spanish). Tutorial series, episode 4 of 4.
// Acted out: the finished video on your phone, a crowd of little heads turns to look; a landscape frame rotates to vertical and a stopwatch
// ring stops before a minute; the phone shows a dark cover with a gold title bar; a long title bar shrinks short and a "?" / "7" pop;
// a calendar ticks day after day at the same clock time; one laptop sends the video to three phones at once; you hesitate over a big
// wobbly button, press it anyway — hearts burst; close-up, you point at us. Tool names only in the voice (Buffer, TikTok, YouTube, Instagram).
// Narration: Chatterbox "voz 5" (intrigue), clean take per sentence, tempo 1.06.
// Key frames: "El vídeo está listo" 22–70 · "que lo vea la gente" 117–160 · "Formato vertical" 165–210 · "Menos de un minuto" 214–262 ·
// "Una portada" 268–296 · "frase que dé intriga" 297–342 · "Un título corto" 347–374 · "pregunta" 390 · "número" 415 · "misma hora" 468–485 ·
// "varios días seguidos" 486–535 · "Buffer" 569 · "TikTok" 609 · "YouTube" 621 · "Instagram" 638 · "a la vez" 655–688 · "¿Lo más importante?" 690–745 ·
// "Publicar" 751 · "aunque no sea perfecto" 798–850 · "¿Cuál será tu primer vídeo?" 857–899.
export const FILM_FRAMES = VOICE_END + 80;

const SFX: Sfx[] = [
  [46, "sfx_reveal_hit", 0.2], [137, "sfx_giggle", 0.2], [179, "sfx_whoosh", 0.3], [236, "sfx_clock_tick", 0.3], [273, "sfx_unfold", 0.3],
  [317, "sfx_heart_chime", 0.25], [365, "sfx_crumple", 0.25], [390, "sfx_pencil", 0.25], [415, "sfx_pencil", 0.25], [468, "sfx_clock_tick", 0.3],
  [497, "sfx_page", 0.25], [569, "sfx_scroll", 0.25], [664, "sfx_whoosh", 0.35], [751, "sfx_reveal_hit", 0.4], [760, "sfx_cash", 0.3], [890, "sfx_heart_chime", 0.3],
];
const PH_C = ["#ff5a7a", "#e5674a", "#c7a6ff"];

const MiniVid: React.FC<{ F: number; cover?: boolean }> = ({ F, cover }) => (
  <g>
    <rect width={300} height={560} fill="#2a2433" />
    <circle cx={150} cy={260} r={170} fill="url(#warmPool)" />
    <g transform={`translate(150 420) scale(0.55)`}><You x={0} y={0} blink={blinkAt(F, 3)} mood={cover ? "surprised" : "happy"} look={[0, 0]} armR={cover ? 150 : 100 + Math.sin(F * 0.3) * 40} /></g>
    {cover && <g><rect x={20} y={40} width={260} height={46} rx={10} fill={GOLD} stroke={INK} strokeWidth={4} /><rect x={50} y={100} width={200} height={26} rx={8} fill="#ffffff" stroke={INK} strokeWidth={3} /></g>}
  </g>
);
const Crowd: React.FC<{ x: number; y: number; F: number; k: number }> = ({ x, y, F, k }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: 12 }, (_, i) => {
      const cx = (i % 6) * 70 - (Math.floor(i / 6) % 2) * 35, cy = Math.floor(i / 6) * 70, t = pop(F, 125 + i * 2, 8) * k;
      return t > 0.01 && <g key={i} transform={`translate(${cx} ${cy}) scale(${t})`}>
        <rect x={-24} y={18} width={48} height={50} rx={14} fill={["#5a6aa8", "#a85a6a", "#5aa87a", "#a8905a"][i % 4]} stroke={INK} strokeWidth={4} />
        <circle cx={0} cy={0} r={24} fill="#fbfbf8" stroke={INK} strokeWidth={4} />
        <circle cx={-8} cy={-2} r={3} fill={INK} /><circle cx={4} cy={-2} r={3} fill={INK} />
      </g>;
    })}
  </g>
);
const Stopwatch: React.FC<{ x: number; y: number; t: number; s?: number }> = ({ x, y, t, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-16} y={-150} width={32} height={30} rx={6} fill="#9aa3b8" stroke={INK} strokeWidth={6} />
    <circle cx={0} cy={0} r={120} fill="#ffffff" stroke={INK} strokeWidth={9} />
    <path d={`M 0,0 L 0,-100 A 100,100 0 ${t > 0.5 ? 1 : 0} 1 ${Math.sin(t * Math.PI * 2) * 100},${-Math.cos(t * Math.PI * 2) * 100} Z`} fill={TEAL} opacity={0.8} />
    <line x1={0} y1={0} x2={Math.sin(t * Math.PI * 2) * 90} y2={-Math.cos(t * Math.PI * 2) * 90} stroke={INK} strokeWidth={8} strokeLinecap="round" />
  </g>
);
const Clock: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={0} r={80} fill="#ffffff" stroke={INK} strokeWidth={8} />
    <line x1={0} y1={0} x2={0} y2={-55} stroke={INK} strokeWidth={8} strokeLinecap="round" /><line x1={0} y1={0} x2={38} y2={14} stroke={INK} strokeWidth={8} strokeLinecap="round" />
  </g>
);
const BigButton: React.FC<{ x: number; y: number; press: number; F: number }> = ({ x, y, press, F }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={40} rx={190} ry={50} fill="#3a3a48" stroke={INK} strokeWidth={8} />
    <path d={`M -160,${40 - 60 * (1 - press)} Q -150,${-50 + 40 * press} 0,${-56 + 50 * press + Math.sin(F * 0.6) * 3} Q 150,${-44 + 40 * press} 164,${40 - 60 * (1 - press)} Q 0,${80} -160,${40 - 60 * (1 - press)} Z`} fill={TEAL} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d={`M -30,${-10 + 30 * press} L 40,${10 + 20 * press} L -30,${30 + 10 * press} Z`} fill="#ffffff" />
  </g>
);

const SHOTS: ShotDef[] = [
  // 1 · the video is ready. Now… let people see it: you hold up the phone; a crowd of little heads pops up and turns to look
  { from: 0, to: 162, z0: 1.02, z1: 1.08, fx: 1300, fy: 700, render: (f) => (
    <g transform={hand(f)}>
      <Studio f={f} /><Desk />
      <You x={850} y={GROUND} s={1.5} facing={1} blink={blinkAt(f, 1)} mood={f > 117 ? "surprised" : "happy"} look={[f > 125 ? 14 : 4, -4]} armR={95} elbowR={-40}
        holdR={<g transform="translate(20 -150) scale(0.42)"><Phone x={0} y={0}><MiniVid F={f} /></Phone></g>} />
      <Crowd x={1600} y={560} F={f} k={1} />
    </g>
  ) },
  // 2 · vertical format. Under a minute: a landscape frame turns upright; a stopwatch ring stops just short of the top
  { from: 162, to: 264, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 162;
    const rot = eio(ramp(F, 168, 190));
    return (
      <g transform={hand(F)}>
        <Studio f={F} />
        <g transform={`translate(900 640) rotate(${rot * 90})`}><rect x={-330} y={-190} width={660} height={380} rx={24} fill="#22222c" stroke={INK} strokeWidth={8} /><rect x={-300} y={-160} width={600} height={320} fill="#2a2433" /></g>
        <Stopwatch x={1800} y={640} t={lerp(0, 0.85, eout(ramp(F, 214, 245)))} s={1.4} />
      </g>
    );
  } },
  // 3 · a cover with a line that makes people curious: close on the phone, the dark cover with a gold title bar
  { from: 264, to: 344, z0: 1.04, z1: 1.1, fx: 1280, fy: 640, render: (f) => {
    const F = f + 264;
    return (
      <g transform={hand(F, 4)}>
        <Studio f={F} />
        <Phone x={1280} y={660} s={1.7}><MiniVid F={F} cover={F > 270} /></Phone>
        <Glint x={1400} y={250} t={ramp(F, 312, 330)} r={70} />
      </g>
    );
  } },
  // 4 · a short title, with a question or a number: a long title strip shrinks short; a "?" and a "7" pop beside it
  { from: 344, to: 442, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 344;
    const w = lerp(1600, 700, eout(ramp(F, 355, 375)));
    return (
      <g transform={hand(F)}>
        <Studio f={F} />
        <rect x={1280 - w / 2} y={560} width={w} height={120} rx={30} fill={GOLD} stroke={INK} strokeWidth={8} />
        {F > 388 && <text x={1280 - 450} y={1000} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={300 * pop(F, 390, 10)} fill="#ffffff" stroke={INK} strokeWidth={18} paintOrder="stroke">?</text>}
        {F > 413 && <text x={1280 + 450} y={1000} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={300 * pop(F, 415, 10)} fill="#ffffff" stroke={INK} strokeWidth={18} paintOrder="stroke">7</text>}
      </g>
    );
  } },
  // 5 · publish at the same time, several days in a row: a clock, and a calendar ticking off day after day
  { from: 442, to: 537, z0: 1.02, z1: 1.07, fx: 1280, fy: 640, render: (f) => {
    const F = f + 442;
    return (
      <g transform={hand(F)}>
        <Studio f={F} />
        <Clock x={600} y={600} s={1.6} />
        <Calendar x={1550} y={640} s={1.5} F={F} at={486} days={7} />
      </g>
    );
  } },
  // 6 · tools like Buffer schedule it on TikTok, YouTube and Instagram at once: the laptop fires the video to three phones together
  { from: 537, to: 690, z0: 1.02, z1: 1.07, fx: 1280, fy: 640, render: (f) => {
    const F = f + 537;
    const send = ramp(F, 660, 680);
    return (
      <g transform={hand(F)}>
        <Studio f={F} /><Desk x={700} w={800} />
        <Laptop x={700}><g transform={`translate(${LAP_W / 2 - 150} 0) scale(0.6)`}><MiniVid F={F} /></g></Laptop>
        {[0, 1, 2].map((i) => {
          const at = [609, 621, 638][i], px = 1900, py = 300 + i * 360;
          return <g key={i}>
            {F > at && <path d={`M 1000,${DESK_Y - 200} Q 1400,${DESK_Y - 200} ${px - 150},${py}`} stroke={PH_C[i]} strokeWidth={6} fill="none" strokeDasharray="14 10" />}
            {send > 0 && send < 1 && <circle cx={lerp(1000, px - 150, send)} cy={lerp(DESK_Y - 200, py, send)} r={22} fill={PH_C[i]} stroke={INK} strokeWidth={5} />}
            <g transform={`translate(${px} ${py}) scale(${0.5 * pop(F, at, 10)})`}><rect x={-170} y={-310} width={340} height={620} rx={40} fill="#22222c" stroke={PH_C[i]} strokeWidth={14} />
              {send >= 1 && <svg x={-150} y={-280} width={300} height={560} viewBox="0 0 300 560"><MiniVid F={F} /></svg>}</g>
          </g>;
        })}
      </g>
    );
  } },
  // 7 · the most important thing? Publish… even if it isn't perfect: you hesitate over a big wobbly button, then slam it — hearts burst out
  { from: 690, to: 852, z0: 1.02, z1: 1.08, fx: 1280, fy: 700, render: (f) => {
    const F = f + 690;
    const press = F > 751 ? eout(ramp(F, 751, 757)) * (1 - ramp(F, 770, 790) * 0.6) : 0;
    return (
      <g transform={hand(F)}>
        <Studio f={F} warm={0.6 + ramp(F, 751, 770) * 0.4} />
        <g transform="translate(1450 1060) scale(1.7) translate(-1450 -1060)"><BigButton x={1450} y={1060} press={press} F={F} /></g>
        <You x={950} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood={F > 751 ? "happy" : "worried"} look={[14, 10]} sweat={F < 751 ? ramp(F, 700, 730) : 0}
          armR={F < 751 ? 80 + Math.sin(F * 0.5) * 6 : keys(F, [[751, 60], [758, 40]])} elbowR={F < 751 ? -20 : 0} />
        {F > 755 && Array.from({ length: 10 }, (_, i) => { const t = ((F - 755) * 0.02 + i * 0.1) % 1; return <Heart key={i} x={1450 + Math.sin(i * 2.4) * (100 + t * 300)} y={900 - t * 700} s={1.6} o={1 - t} />; })}
      </g>
    );
  } },
  // 8 · what will your first video be? Close-up: you point straight at us
  { from: 852, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 852;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.4} cx={1280} cy={760}><Studio f={F} warm={1} /></Scaled>
        <You x={1280} y={1720} s={2.6} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[0, 0]} armR={F > 866 ? 90 : 20} elbowR={-5} />
        <Glint x={1700} y={820} t={ramp(F, 885, 900)} r={70} />
      </g>
    );
  } },
];

export const Ia4PublicarFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#2e2840" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/ia-4-publicar/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}><Defs /></svg>
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};

export const Ia4PublicarThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#2e2840" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <Defs />
      <g transform="translate(0 200)"><Studio f={0} warm={1} /></g>
      <g transform="translate(1750 1260) scale(1.7) translate(-1750 -1260)"><BigButton x={1750} y={1260} press={0.6} F={0} /></g>
      {Array.from({ length: 8 }, (_, i) => <Heart key={i} x={1750 + Math.sin(i * 2.4) * (120 + i * 40)} y={1050 - i * 70} s={2} o={1} />)}
      <You x={800} y={GROUND + 200} s={2.3} facing={1} blink={1} mood="happy" look={[14, 10]} armR={60} elbowR={0} />
      <text x={1280} y={210} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={190} transform="rotate(-2 1280 210)" fill={GOLD} stroke={INK} strokeWidth={22} paintOrder="stroke" strokeLinejoin="round">VÍDEOS CON IA</text>
      <text x={1280} y={370} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={120} fill="#ffffff" stroke={INK} strokeWidth={16} paintOrder="stroke" strokeLinejoin="round">PASO 4: PUBLICAR</text>
    </svg>
  </AbsoluteFill>
);
