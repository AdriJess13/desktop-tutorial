import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Glint, INK, keys, lerp, pop, ramp, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "../el-samurai/kit";
import { Defs, Desk, DESK_Y, GOLD, GROUND, hand, Heart, Laptop, LAP_H, LAP_W, Mic, Panel, PAPER, Scaled, Studio, TEAL, You } from "../_tuto/set";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "Cómo conseguir una skill de stickman" (16:9, 2D, Spanish). How Claude learns to make stick-figure videos with a skill: a folder of
// instructions (SKILL.md) — get one by asking Claude to create it or by downloading one from GitHub, then in Claude go to Customize ›
// Skills, upload the .zip and switch it on. Facts checked against Claude's help centre ("How to create custom skills": a skill is a folder
// with SKILL.md; upload a ZIP with the folder at its top level from Customize › Skills, then enable it). Acted out: a skill folder with
// pages for drawing / voice / animation; a chat that builds the folder; a cloud dropping one; a settings window, a zip, a toggle;
// the laptop then plays a stick-figure video. No brand logos; names only in the voice.
// Narration: Chatterbox "voz 5" (intrigue), clean take per sentence, tempo 1.06.
// Key frames: "vídeos de stickman" 93–150 · "como este" 154–200 · "skill" 240 · "carpeta" 299 · "dibujar los muñecos" 349–380 · "qué voz" 382–400 ·
// "cómo animar" 404–440 · "¿Cómo consigues una?" 443–500 · "Opción uno" 502–518 · "pídele a Claude que te la cree" 519–585 · "Explícale tu estilo" 587–650 ·
// "guárdala" 659–690 · "Opción dos" 692–715 · "descarga una ya hecha de GitHub" 716–800 · "Personalizar" 852 · "Skills" 877 · "sube el archivo zip" 925–975 ·
// "Actívala" 977–1012 · "hazme un vídeo" 1081–1128 · "¿Qué skill crearías tú?" 1130–1167.
export const FILM_FRAMES = VOICE_END + 80;

const SFX: Sfx[] = [
  [93, "sfx_phone_buzz", 0.25], [240, "sfx_reveal_hit", 0.35], [299, "sfx_unfold", 0.35], [349, "sfx_page", 0.3], [389, "sfx_page", 0.3], [413, "sfx_page", 0.3],
  [451, "sfx_breath", 0.25], [519, "sfx_scroll", 0.3], [560, "sfx_heart_chime", 0.3], [612, "sfx_pencil", 0.3], [659, "sfx_zip", 0.3], [716, "sfx_whoosh", 0.3],
  [770, "sfx_book", 0.35], [852, "sfx_hand", 0.25], [877, "sfx_hand", 0.25], [925, "sfx_zip", 0.4], [951, "sfx_whoosh", 0.3], [977, "sfx_reveal_hit", 0.35],
  [1099, "sfx_heart_chime", 0.35], [1163, "sfx_heart_chime", 0.25],
];

// ---------- props ----------
// the skill: a folder with a SKILL.md page peeking out; open 0..1 fans the pages
const Folder: React.FC<{ x: number; y: number; s?: number; open?: number; glow?: number }> = ({ x, y, s = 1, open = 0, glow = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow > 0 && <circle cx={0} cy={-40} r={260} fill="url(#warmPool)" opacity={glow} />}
    <path d="M -180,-120 L -60,-120 L -30,-150 L 180,-150 L 180,110 L -180,110 Z" fill="#c98a3a" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <g transform={`translate(0 ${-open * 60}) rotate(${-open * 6})`}>
      <rect x={-130} y={-200} width={260} height={220} rx={8} fill={PAPER} stroke={INK} strokeWidth={6} />
      <text x={0} y={-150} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={36} fill={INK}>SKILL.md</text>
      {[0, 1, 2].map((i) => <rect key={i} x={-100} y={-120 + i * 34} width={160 + (i % 2) * 30} height={14} rx={7} fill="#9aa3b8" />)}
    </g>
    <path d="M -190,-60 L 190,-60 L 175,110 L -175,110 Z" fill="#e0a858" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
  </g>
);
// instruction cards that fly out of the folder: 0 drawing (pencil + stick), 1 voice (mic), 2 animation (film strip)
const Card: React.FC<{ x: number; y: number; kind: number; k: number }> = ({ x, y, kind, k }) => k < 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <rect x={-150} y={-120} width={300} height={240} rx={18} fill={PAPER} stroke={INK} strokeWidth={7} />
    {kind === 0 && <g><circle cx={-30} cy={-40} r={34} fill="#fbfbf8" stroke={INK} strokeWidth={6} /><path d="M -30,-6 L -30,50 M -30,50 L -60,90 M -30,50 L 0,90 M -30,10 L -70,30 M -30,10 L 10,30" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <g transform="translate(70 10) rotate(30)"><rect x={-12} y={-80} width={24} height={110} fill={GOLD} stroke={INK} strokeWidth={5} /><path d="M -12,30 L 12,30 L 0,56 Z" fill="#f6d9b0" stroke={INK} strokeWidth={5} /></g></g>}
    {kind === 1 && <g transform="translate(0 90) scale(0.7)"><Mic x={0} y={0} on={1} /></g>}
    {kind === 2 && <g><rect x={-120} y={-60} width={240} height={120} fill="#3a3a48" stroke={INK} strokeWidth={6} />
      {[0, 1, 2].map((i) => <rect key={i} x={-105 + i * 75} y={-40} width={60} height={80} fill={["#3a4a6a", "#4a3a5a", "#2e4a4a"][i]} stroke={INK} strokeWidth={4} />)}
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-112 + i * 30} y={-56} width={14} height={10} fill="#ffffff" />)}</g>}
  </g>
);
const Cloud: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => k < 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M -180,60 a 70,70 0 0 1 30,-130 a 100,100 0 0 1 190,-20 a 80,80 0 0 1 120,70 a 60,60 0 0 1 -20,80 Z" fill="#dfe6f2" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M 0,-40 L 0,40 M -30,10 L 0,40 L 30,10" stroke={TEAL} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);
const Zip: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-120} y={-100} width={240} height={200} rx={18} fill="#c98a3a" stroke={INK} strokeWidth={8} />
    <rect x={-14} y={-100} width={28} height={200} fill="#3a3a48" />
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={i % 2 ? -14 : 0} y={-96 + i * 24} width={14} height={12} fill="#c9c9d6" />)}
    <rect x={-22} y={40} width={44} height={40} rx={8} fill="#c9c9d6" stroke={INK} strokeWidth={5} />
  </g>
);
const Toggle: React.FC<{ x: number; y: number; on: number; s?: number }> = ({ x, y, on, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-120} y={-60} width={240} height={120} rx={60} fill={on > 0.5 ? TEAL : "#55556a"} stroke={INK} strokeWidth={8} />
    <circle cx={lerp(-60, 60, on)} cy={0} r={46} fill="#ffffff" stroke={INK} strokeWidth={7} />
  </g>
);
// settings window on the laptop screen: a left menu; row `sel` highlighted; right pane shows skill rows when `pane` > 0
const SettingsScreen: React.FC<{ sel: number; pane: number; added: number; on?: number }> = ({ sel, pane, added, on = 0 }) => (
  <g>
    <rect width={LAP_W} height={LAP_H} fill="#1a2238" />
    <rect width={170} height={LAP_H} fill="#14203a" />
    {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={16} y={30 + i * 50} width={138} height={30} rx={8} fill={i === sel ? TEAL : "#2e3a58"} />)}
    {pane > 0 && <g opacity={pane}>
      {[0, 1].map((i) => <g key={i}><rect x={200} y={40 + i * 70} width={330} height={52} rx={10} fill="#22304a" /><rect x={220} y={58 + i * 70} width={160} height={14} rx={7} fill="#9aa8c8" /><rect x={460} y={54 + i * 70} width={52} height={24} rx={12} fill="#55556a" /></g>)}
      {added > 0 && <g transform={`translate(0 ${(1 - added) * 30})`} opacity={added}><rect x={200} y={180} width={330} height={52} rx={10} fill="#2a3a5a" stroke={GOLD} strokeWidth={3} /><rect x={220} y={198} width={190} height={14} rx={7} fill={GOLD} />
        <rect x={460} y={194} width={52} height={24} rx={12} fill={on > 0.5 ? TEAL : "#55556a"} /><circle cx={lerp(472, 500, on)} cy={206} r={10} fill="#ffffff" /></g>}
    </g>}
  </g>
);
// a stick-figure video playing on the laptop
const StickVid: React.FC<{ F: number }> = ({ F }) => (
  <g>
    <rect width={LAP_W} height={LAP_H} fill="#2a2433" />
    <circle cx={LAP_W / 2} cy={LAP_H / 2} r={220} fill="url(#warmPool)" />
    <line x1={0} y1={LAP_H - 40} x2={LAP_W} y2={LAP_H - 40} stroke={INK} strokeWidth={4} />
    <g transform={`translate(${LAP_W / 2 - 80} ${LAP_H - 40}) scale(0.5)`}><You x={0} y={0} blink={blinkAt(F, 3)} mood="happy" look={[10, 0]} armR={100 + Math.sin(F * 0.3) * 40} /></g>
    <g transform={`translate(${LAP_W / 2 + 90} ${LAP_H - 40}) scale(0.5)`}><You x={0} y={0} facing={-1} blink={blinkAt(F, 5)} mood="surprised" look={[-10, 0]} /></g>
    <rect x={LAP_W / 2 - 130} y={LAP_H - 34} width={260} height={18} rx={9} fill="#ffffff" opacity={0.85} />
  </g>
);

const SHOTS: ShotDef[] = [
  // 1 · did you know Claude can learn to make stick-figure videos… like this one? You watch a stick-figure video on the laptop, amazed
  { from: 0, to: 202, z0: 1.02, z1: 1.08, fx: 1350, fy: 700, render: (f) => (
    <g transform={hand(f)}>
      <Studio f={f} /><Desk />
      <Laptop x={1550} s={1.15} glow={1.4}>{f > 90 ? <StickVid F={f} /> : <rect width={LAP_W} height={LAP_H} fill="#14203a" />}</Laptop>
      <You x={850} y={GROUND} s={1.5} facing={1} blink={blinkAt(f, 1)} mood={f > 100 ? "surprised" : "neutral"} look={[14, -4]} armR={f > 154 ? 100 : 20} elbowR={-10} />
    </g>
  ) },
  // 2 · the secret is called a skill: a glowing folder pops up with a SKILL.md page peeking out
  { from: 202, to: 268, z0: 1.04, z1: 1.1, fx: 1280, fy: 640, render: (f) => {
    const F = f + 202;
    return (
      <g transform={hand(F)}>
        <Studio f={F} />
        <Folder x={1400} y={720} s={1.6 * pop(F, 236, 12)} glow={ramp(F, 238, 250)} />
        <You x={600} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood="sly" look={[14, -4]} armR={F > 240 ? 90 : 20} elbowR={-10} />
        <Glint x={1650} y={420} t={ramp(F, 240, 258)} r={70} />
      </g>
    );
  } },
  // 3 · a skill is a folder of instructions: how to draw the figures, which voice to use, how to animate — three cards fly out
  { from: 268, to: 441, z0: 1.02, z1: 1.07, fx: 1280, fy: 640, render: (f) => {
    const F = f + 268;
    const open = eout(ramp(F, 295, 315));
    return (
      <g transform={hand(F)}>
        <Studio f={F} />
        <Folder x={1280} y={1050} s={1.2} open={open} />
        {[349, 389, 413].map((a, i) => { const t = eout(ramp(F, a - 4, a + 10)); return <Card key={i} x={lerp(1280, 600 + i * 680, t)} y={lerp(950, 470, t)} kind={i} k={t} />; })}
      </g>
    );
  } },
  // 4 · how do you get one? You scratch your head beside the closed folder
  { from: 441, to: 500, z0: 1.04, z1: 1.1, fx: 1280, fy: 640, render: (f) => {
    const F = f + 441;
    return (
      <g transform={hand(F)}>
        <Studio f={F} />
        <Folder x={1550} y={800} s={1.3} />
        <You x={900} y={GROUND} s={1.6} facing={1} blink={blinkAt(F, 1)} mood="worried" look={[14, -10]} headTilt={8} armL={160} elbowL={60} />
      </g>
    );
  } },
  // 5 · option one: ask Claude to create it. Explain your style… and save it — you type, the screen builds a folder; colour swatches for
  //     your style; the folder drops into place with a tick
  { from: 500, to: 690, z0: 1.02, z1: 1.07, fx: 1350, fy: 680, render: (f) => {
    const F = f + 500;
    const out = eout(ramp(F, 555, 580));
    const save = eio(ramp(F, 655, 675));
    return (
      <g transform={hand(F)}>
        <Studio f={F} /><Desk />
        <Laptop x={1450} s={1.05}>
          <rect x={LAP_W - 250} y={20} width={220 * Math.min(1, Math.max(0, (F - 519) / 8))} height={40} rx={18} fill={TEAL} />
          {Array.from({ length: 6 }, (_, i) => { const t = ramp(F, 530 + i * 4, 538 + i * 4); return t > 0 && <rect key={i} x={30} y={80 + i * 30} width={(200 + ((i * 53) % 150)) * t} height={14} rx={7} fill="#9aa8c8" />; })}
        </Laptop>
        <Folder x={lerp(1450, 2050, out) + save * 0} y={lerp(DESK_Y - 200, lerp(560, 900, save), out)} s={0.8 * out} glow={out * (1 - save)} />
        {[0, 1, 2].map((i) => F > 600 + i * 6 && <circle key={i} cx={1950 + i * 90} cy={330} r={34 * pop(F, 600 + i * 6, 8) * (1 - save)} fill={[TEAL, GOLD, "#e5674a"][i]} stroke={INK} strokeWidth={6} />)}
        {save > 0.95 && <path transform={`translate(2200 760) scale(${pop(F, 676, 8)})`} d="M -40,0 L -10,30 L 46,-34" stroke="#2f9a5a" strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
        <You x={800} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood={F > 587 ? "happy" : "neutral"} look={[14, 0]} armR={F > 587 && F < 650 ? 110 + Math.sin(F * 0.4) * 20 : 70} elbowR={-30} armL={60} elbowL={-40} />
      </g>
    );
  } },
  // 6 · option two: download a ready-made one from GitHub — a cloud with a download arrow drops a folder into your hands
  { from: 690, to: 802, z0: 1.02, z1: 1.07, fx: 1280, fy: 640, render: (f) => {
    const F = f + 690;
    const drop = eio(ramp(F, 735, 770));
    return (
      <g transform={hand(F)}>
        <Studio f={F} />
        <Cloud x={1450} y={330} k={pop(F, 712, 12)} />
        {F > 730 && drop < 0.99 && <Folder x={lerp(1450, 1150, drop)} y={lerp(430, 900, drop)} s={0.6} />}
        <You x={1000} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood={drop > 0.9 ? "happy" : "surprised"} look={[10, -14]} armR={drop > 0.9 ? 80 : 130} elbowR={-30}
          holdR={drop > 0.98 ? <g transform="translate(20 -60)"><Folder x={0} y={0} s={0.45} /></g> : undefined} />
      </g>
    );
  } },
  // 7 · then in Claude go to Customize, Skills… and upload the zip — settings menu, the Skills pane; the folder squeezes into a zip and flies in
  { from: 802, to: 975, z0: 1.02, z1: 1.06, fx: 1300, fy: 640, render: (f) => {
    const F = f + 802;
    const sel = F < 852 ? -1 : F < 877 ? 1 : 2;
    const squeeze = eout(ramp(F, 921, 935)), fly = eio(ramp(F, 945, 965));
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.3} cx={1300} cy={760}>
          <Studio f={F} /><Desk />
          <Laptop x={1450} s={1.05}><SettingsScreen sel={sel} pane={ramp(F, 880, 895)} added={ramp(F, 962, 972)} /></Laptop>
          {fly < 1 && (squeeze < 0.5 ? <Folder x={700} y={620} s={0.6 * (1 - squeeze * 0.6)} /> : <Zip x={lerp(700, 1450, fly)} y={lerp(620, DESK_Y - 200, fly)} s={0.7 * (1 - fly * 0.6)} />)}
        </Scaled>
      </g>
    );
  } },
  // 8 · switch it on: a big toggle flips to teal
  { from: 975, to: 1012, z0: 1.04, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 975;
    return (
      <g transform={hand(F, 4)}>
        <Studio f={F} warm={0.6 + ramp(F, 980, 990) * 0.4} />
        <Toggle x={1280} y={620} on={eout(ramp(F, 978, 988))} s={2.6} />
        <Glint x={1500} y={420} t={ramp(F, 984, 1000)} r={70} />
      </g>
    );
  } },
  // 9 · and from then on you just say: make me a video — you talk to the laptop; it plays a fresh stick-figure video, hearts float up
  { from: 1012, to: 1128, z0: 1.02, z1: 1.07, fx: 1350, fy: 680, render: (f) => {
    const F = f + 1012;
    return (
      <g transform={hand(F)}>
        <Studio f={F} /><Desk />
        <Laptop x={1550} s={1.15} glow={1.4}>{F > 1095 ? <StickVid F={F} /> : <SettingsScreen sel={2} pane={1} added={1} on={1} />}</Laptop>
        {F > 1063 && F < 1100 && <g transform={`translate(1150 360) scale(${pop(F, 1063, 10)})`}><path d="M -140,-70 Q -140,-110 -90,-110 L 90,-110 Q 140,-110 140,-70 L 140,20 Q 140,60 90,60 L -10,60 L -60,110 L -50,60 Q -140,60 -140,20 Z" fill="#ffffff" stroke={INK} strokeWidth={7} />
          <g transform="translate(0 -20) scale(0.5)"><Panel x={0} y={0} w={300} h={170} kind={1} F={F} /></g></g>}
        {F > 1100 && Array.from({ length: 6 }, (_, i) => { const t = ((F - 1100 + i * 8) % 48) / 48; return <Heart key={i} x={1550 + Math.sin(i * 2 + t * 5) * 140} y={460 - t * 300} s={1.5} o={1 - t} />; })}
        <You x={850} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[14, -4]} armR={F > 1063 && F < 1100 ? 80 : 30} elbowR={-20} />
      </g>
    );
  } },
  // 10 · which skill would you create? Close-up: you hold up the folder and look at us
  { from: 1128, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 1128;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.4} cx={1280} cy={760}><Studio f={F} warm={1} /></Scaled>
        <You x={1100} y={1720} s={2.5} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[0, 0]} armR={90} elbowR={-40} holdR={<g transform="translate(60 -80)"><Folder x={0} y={0} s={0.6} glow={0.6} /></g>} />
        <Glint x={1700} y={700} t={ramp(F, 1158, 1175)} r={70} />
      </g>
    );
  } },
];

export const SkillStickmanFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#2e2840" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/skill-stickman/narration.wav")} voiceEnd={VOICE_END}
        music="music_hope" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}><Defs /></svg>
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};

export const SkillStickmanThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#2e2840" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <Defs />
      <g transform="translate(0 200)"><Studio f={0} warm={1} /><Desk x={1800} w={1000} /><Laptop x={1850} s={1.2} glow={1.4}><StickVid F={20} /></Laptop></g>
      <Folder x={1100} y={1050} s={1.3} open={0.6} glow={1} />
      <You x={500} y={GROUND + 200} s={2.2} facing={1} blink={1} mood="surprised" look={[14, -4]} armR={100} elbowR={-10} />
      <text x={1280} y={210} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={180} transform="rotate(-2 1280 210)" fill={GOLD} stroke={INK} strokeWidth={22} paintOrder="stroke" strokeLinejoin="round">SKILLS DE STICKMAN</text>
      <text x={1280} y={370} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={120} fill="#ffffff" stroke={INK} strokeWidth={16} paintOrder="stroke" strokeLinejoin="round">CÓMO CONSEGUIRLAS</text>
    </svg>
  </AbsoluteFill>
);
