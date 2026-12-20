import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, ramp, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "../el-samurai/kit";
import { GROUND, hand, Inside, Katana, Petals, Samurai, Scaled } from "../el-samurai/Film";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "El pescador" (16:9, 2D, Spanish) — episode 4 of the samurai series. The traditional Japanese folk tale of the samurai and the
// fisherman, retold with our samurai: he lends money to a poor fisherman; a year later the man can't pay and the samurai draws his
// sword. "When your hand rises… calm your anger." He lowers it and gives him another year. That night at home he sees a shadow beside
// his sleeping wife and raises the sword — remembers the words — lights the lamp: it was his mother, caring for her.
// Acted out with light: dusk shore, red rage, a dark blue night room, the lamp's warm reveal. Ends on a question.
// Narration: Chatterbox "voz 5" (intrigue), every sentence generated as a clean take (no glitches), tempo 1.06.
// Key frames: "presta dinero" 46–70 · "pobre pescador" 78–118 · "Un año después" 122–150 · "cobrar" 170 · "no tiene nada" 227–262 ·
// "Furioso" 267 · "desenvaina su espada" 300–352 · "Espera" 356 · "Cuando tu mano se levante" 418–485 · "calma tu ira" 487–528 ·
// "baja la espada" 554–600 · "Le da un año más" 604–648 · "Esa noche llega a casa" 653–720 · "una sombra" 731–760 · "esposa dormida" 765–800 ·
// "Alza la espada" 806–858 · "Pero recuerda" 861–885 · "calma tu ira" 887–925 · "Enciende la lámpara" 932–978 · "Era su madre" 982–1000 ·
// "cuidando de ella" 1004–1045 · "Un segundo de calma" 1051–1115 · "lo cambió todo" 1117–1160 · "¿Cuántas veces…?" 1163–1229.
export const FILM_FRAMES = VOICE_END + 90;

const SFX: Sfx[] = [
  [58, "sfx_coin", 0.45], [122, "sfx_flutter", 0.3], [170, "sfx_hand", 0.25], [240, "sfx_breath", 0.3], [300, "sfx_zip", 0.45], [325, "sfx_reveal_hit", 0.35],
  [356, "sfx_hand", 0.3], [487, "sfx_heart_chime", 0.3], [571, "sfx_zip", 0.35], [653, "sfx_whoosh", 0.2], [737, "sfx_breath", 0.35],
  [806, "sfx_whoosh", 0.35], [887, "sfx_heart_chime", 0.25], [932, "sfx_unfold", 0.3], [982, "sfx_reveal_hit", 0.35], [1135, "sfx_heart_chime", 0.3],
];
const SEA = "#2e4a6a", NIGHT = "#0e1630";

// ---------- cast ----------
// fisherman: teal-grey jacket, straw kasa hat
const Kasa: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y - 400 * s}) scale(${s})`}>
    <path d="M -110,10 L 0,-60 L 110,10 Q 0,24 -110,10 Z" fill="#d9b86a" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -55,-26 L 55,-26" stroke="#a8884a" strokeWidth={4} />
  </g>
);
const Fisher: React.FC<Omit<FigureProps, "coat">> = (p) => (
  <g>
    <Figure {...p} coat="#4a7a8a" hair="none" />
    <Kasa x={p.x} y={p.y - (p.bob ?? 0)} s={p.s ?? 1} />
  </g>
);
const Mother: React.FC<Omit<FigureProps, "coat"> & { dark?: number }> = ({ dark = 0, ...p }) => (
  <g>
    {dark < 1 && <g opacity={1 - dark}><Figure {...p} coat="#6a3a6a" hair="bun" hairColor="#c8c4bc" /></g>}
    {dark > 0 && <g opacity={dark} style={{ filter: "brightness(0)" }}><Figure {...p} coat="#000" hair="bun" mood="neutral" blink={0.05} /></g>}
  </g>
);
// the wife asleep on a futon (figure laid down, head to the right)
const Sleeper: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g>
    <rect x={x - 40} y={y - 40} width={500 * s} height={40} rx={10} fill="#e8e0cc" stroke={INK} strokeWidth={6} />
    <g transform={`translate(${x} ${y - 100 * s}) rotate(90)`}><Figure x={0} y={0} s={s} coat="#4a8a6a" hair="bun" hairColor="#16161d" blink={0.05} mood="calm" /></g>
    <rect x={x - 20} y={y - 120 * s} width={300 * s} height={70 * s} rx={20} fill="#7a9ac8" stroke={INK} strokeWidth={6} />
  </g>
);
// ---------- props / sets ----------
const Purse: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M -30,-10 Q -40,40 0,44 Q 40,40 30,-10 Q 0,-24 -30,-10 Z" fill="#8a5a2a" stroke={INK} strokeWidth={5} />
    <path d="M -20,-14 L 20,-14" stroke="#ffcf5a" strokeWidth={6} />
  </g>
);
const Shore: React.FC<{ f: number; season?: number; snow?: number }> = ({ f, season = 0, snow = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill="url(#dusk)" />
    <rect width={VW} height={VH} fill="#a8c0e0" opacity={season * 0.5} />
    <circle cx={600} cy={420} r={120} fill="#ffd9a0" opacity={0.8 * (1 - season)} />
    <rect y={760} width={VW} height={260} fill={mix(SEA, "#7a90a8", season)} />
    {Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${((i * 330 + f * 2) % (VW + 300)) - 150},${820 + (i % 3) * 60} q 30,-14 60,0 q 30,14 60,0`} stroke="#8ab0d0" strokeWidth={5} fill="none" opacity={0.7} />)}
    <g transform={`translate(1950 ${800 + Math.sin(f * 0.08) * 6})`}>
      <path d="M -180,0 L 180,0 L 130,60 L -130,60 Z" fill="#6a4a32" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M 0,0 L 0,-220" stroke={INK} strokeWidth={8} /><path d="M 6,-210 L 120,-30 L 6,-30 Z" fill="#e8dcc0" stroke={INK} strokeWidth={5} />
    </g>
    <path d={`M 0,1020 Q 1280,960 ${VW},1020 L ${VW},${VH} L 0,${VH} Z`} fill={mix("#c8a878", "#e8eef4", snow)} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill={mix("#b89868", "#e8eef4", snow)} /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <g transform={`translate(400 ${GROUND})`}><path d="M -120,0 L -80,-120 L 80,-120 L 120,0" fill="none" stroke="#6a4a32" strokeWidth={8} /><path d="M -90,-110 Q 0,-30 90,-110" fill="none" stroke="#8a7a6a" strokeWidth={4} strokeDasharray="10 8" /></g>
    <Petals f={f} n={snow > 0.5 ? 30 : 16} c={snow > 0.5 ? "#ffffff" : "#f6b8c8"} />
  </g>
);
// the house at night: the temple-style room, dark blue, moonlight through the screens; `lamp` warms it
const NightRoom: React.FC<{ f: number; lamp?: number }> = ({ f, lamp = 0 }) => (
  <g>
    <Inside f={f} lamp={lamp} />
    <rect width={VW} height={VH} fill={NIGHT} opacity={0.72 * (1 - lamp)} />
    <rect width={VW} height={VH} fill="#ffb060" opacity={0.12 * lamp} style={{ mixBlendMode: "screen" }} />
    <g transform="translate(2120 1050)">
      <rect x={-40} y={-90} width={80} height={90} rx={8} fill={lamp > 0.2 ? "#ffd98a" : "#3a3a4a"} stroke={INK} strokeWidth={6} />
      {lamp > 0.2 && <circle cx={0} cy={-45} r={300} fill="url(#lampPool)" opacity={lamp} />}
    </g>
  </g>
);

const SHOTS: ShotDef[] = [
  // 1 · the samurai lends money to a poor fisherman: dusk shore, a boat; he hands over a purse, the fisherman bows deeply
  { from: 0, to: 118, z0: 1.0, z1: 1.07, fx: 1300, fy: 800, render: (f) => {
    const give = eout(ramp(f, 46, 62));
    return (
      <g transform={hand(f)}>
        <Shore f={f} />
        <Samurai x={1000} y={GROUND} s={1.25} facing={1} blink={blinkAt(f, 1)} mood="neutral" look={[10, 4]} armR={lerp(10, 75, give) * (f < 80 ? 1 : 1 - ramp(f, 80, 90))} elbowR={-10} holdR={f < 64 ? <Purse /> : undefined} />
        <g transform={`rotate(${f > 88 ? eout(ramp(f, 88, 100)) * 18 : 0} 1560 ${GROUND})`}>
          <Fisher x={1560} y={GROUND} s={1.15} facing={-1} blink={blinkAt(f, 3)} mood={f > 70 ? "happy" : "worried"} look={[-10, 6]} armR={f > 62 ? 60 : 10} elbowR={-40} holdR={f > 62 ? <Purse /> : undefined} />
        </g>
      </g>
    );
  } },
  // 2 · a year later he comes to collect; the fisherman has nothing: seasons flash (petals → snow → petals), then empty hands, an empty net
  { from: 118, to: 262, z0: 1.02, z1: 1.07, fx: 1300, fy: 780, render: (f) => {
    const F = f + 118;
    const yr = ramp(F, 120, 160);
    const snow = Math.sin(yr * Math.PI);
    return (
      <g transform={hand(F)}>
        <Shore f={F * (yr < 1 ? 4 : 1)} season={snow} snow={snow} />
        {F > 150 && <Samurai x={lerp(500, 1000, eout(ramp(F, 150, 175)))} y={GROUND} s={1.25} facing={1} walk={F < 175 ? F * 0.3 : 0} blink={blinkAt(F, 1)} mood="neutral" look={[10, 4]} armR={F > 175 ? 70 : 10} elbowR={-10} />}
        <Fisher x={1560} y={GROUND} s={1.15} facing={-1} blink={blinkAt(F, 3)} mood={F > 210 ? "worried" : "neutral"} look={[-10, 6]} sweat={ramp(F, 230, 250)}
          armR={F > 227 ? 70 : 10} armL={F > 227 ? 60 : -10} elbowR={-10} elbowL={-10} />
      </g>
    );
  } },
  // 3 · furious, the samurai draws his sword: close, red rises, blade comes up over the cowering fisherman
  { from: 262, to: 352, z0: 1.02, z1: 1.1, fx: 1280, fy: 700, render: (f) => {
    const F = f + 262;
    const up = eout(ramp(F, 300, 322));
    return (
      <g transform={hand(F)}>
        <Shore f={F} />
        <rect width={VW} height={VH} fill="#ff3a2a" opacity={0.25 * ramp(F, 267, 290)} style={{ mixBlendMode: "multiply" }} />
        <Fisher x={1560} y={GROUND} s={1.15} facing={-1} blink={blinkAt(F, 3)} mood="surprised" look={[-10, -10]} armR={140} armL={120} elbowR={-20} elbowL={-20} sweat={1} />
        <Samurai x={1000} y={GROUND} s={1.25} facing={1} blink={blinkAt(F, 1)} mood="angry" look={[10, -4]} armR={lerp(20, 170, up)} elbowR={lerp(-40, 10, up)} armL={lerp(-10, 155, up)} elbowL={10}
          holdR={up > 0.05 ? <Katana rot={lerp(90, -30, up)} /> : undefined} />
      </g>
    );
  } },
  // 4 · "Wait," says the fisherman. "When your hand rises… calm your anger": he lifts one calm palm; close on the samurai, frozen, the blade trembling
  { from: 352, to: 528, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 352;
    return F < 480 ? (
      <g transform={hand(F, 4)}>
        <Scaled k={1.4} cx={1450} cy={760}><Shore f={F} /></Scaled>
        <Fisher x={1450} y={1720} s={2.4} facing={-1} blink={blinkAt(F, 3)} mood={F > 418 ? "calm" : "worried"} look={[-6, 0]} armR={keys(F, [[356, 10], [366, 100], [470, 100]])} elbowR={-60} />
      </g>
    ) : (
      <g transform={hand(F, 3)}>
        <Scaled k={1.45} cx={1280} cy={700}><Shore f={F} /></Scaled>
        <rect width={VW} height={VH} fill="#ff3a2a" opacity={0.22 * (1 - ramp(F, 490, 525))} style={{ mixBlendMode: "multiply" }} />
        <Samurai x={1280 + Math.sin(F * 2) * 3} y={1720} s={2.6} facing={1} blink={F > 505 ? 0.3 : 1} mood={F > 495 ? "worried" : "angry"} look={[0, 4]} armR={175} elbowR={10} armL={160} elbowL={10} sheath={false} holdR={<Katana rot={-30 + Math.sin(F * 1.7) * 3} />} />
      </g>
    );
  } },
  // 5 · the samurai lowers the sword and gives him one more year: blade home, a small nod, he turns and walks off; the fisherman bows
  { from: 528, to: 648, z0: 1.02, z1: 1.06, fx: 1300, fy: 800, render: (f) => {
    const F = f + 528;
    const down = eio(ramp(F, 545, 575));
    const go = eio(ramp(F, 615, 648));
    return (
      <g transform={hand(F)}>
        <Shore f={F} />
        <g transform={`rotate(${eout(ramp(F, 604, 620)) * 18} 1560 ${GROUND})`}>
          <Fisher x={1560} y={GROUND} s={1.15} facing={-1} blink={blinkAt(F, 3)} mood={F > 604 ? "happy" : "surprised"} look={[-10, 6]} />
        </g>
        <Samurai x={lerp(1000, 300, go)} y={GROUND} s={1.25} facing={F > 615 ? -1 : 1} walk={F > 615 ? F * 0.3 : 0} blink={blinkAt(F, 1)} mood="calm" look={[10, 4]} headTilt={F > 600 && F < 612 ? 10 : 0}
          armR={lerp(170, 10, down)} elbowR={lerp(10, -30, down)} armL={lerp(155, -10, down)} holdR={down < 0.95 ? <Katana rot={lerp(-30, 150, down)} out={1 - ramp(F, 570, 585)} /> : undefined} />
      </g>
    );
  } },
  // 6 · that night he gets home… and sees a shadow beside his sleeping wife: dark blue room, moonlit screens, a black silhouette kneeling by the futon
  { from: 648, to: 803, z0: 1.02, z1: 1.08, fx: 1500, fy: 800, render: (f) => {
    const F = f + 648;
    const inn = eout(ramp(F, 660, 700));
    return (
      <g transform={hand(F)}>
        <NightRoom f={F} />
        <Sleeper x={1500} y={GROUND - 40} s={0.95} />
        <Mother dark={1} x={1700} y={GROUND - 40} s={1.0} facing={-1} blink={1} mood="neutral" look={[0, 10]} armR={60} elbowR={-40} />
        <Samurai x={lerp(200, 700, inn)} y={GROUND} s={1.3} facing={1} walk={inn < 1 ? F * 0.3 : 0} blink={blinkAt(F, 1)} mood={F > 731 ? "surprised" : "neutral"} look={[12, 4]} />
      </g>
    );
  } },
  // 7 · he raises the sword… but remembers: calm your anger — the blade high in the dark; a faint memory of the fisherman's raised palm
  { from: 803, to: 928, z0: 1.02, z1: 1.1, fx: 1280, fy: 640, render: (f) => {
    const F = f + 803;
    const up = eout(ramp(F, 806, 826));
    const mem = ramp(F, 861, 880) * (1 - ramp(F, 915, 928));
    return (
      <g transform={hand(F, 3)}>
        <Scaled k={1.45} cx={1280} cy={700}><NightRoom f={F} /></Scaled>
        <rect width={VW} height={VH} fill="#ff3a2a" opacity={0.18 * up * (1 - mem)} style={{ mixBlendMode: "multiply" }} />
        <Samurai x={1280 + (F > 861 ? Math.sin(F * 2) * 3 : 0)} y={1720} s={2.6} facing={1} sheath={false} blink={F > 890 ? 0.3 : 1} mood={F > 870 ? "worried" : "angry"} look={[10, 6]}
          armR={lerp(20, 175, up)} elbowR={10} armL={lerp(-10, 160, up)} elbowL={10} holdR={<Katana rot={lerp(90, -30, up) + (F > 861 ? Math.sin(F * 1.7) * 3 : 0)} />} />
        {mem > 0.01 && <g opacity={mem * 0.45}><Fisher x={2150} y={1500} s={1.5} facing={-1} blink={1} mood="calm" look={[-6, 0]} armR={100} elbowR={-60} /></g>}
      </g>
    );
  } },
  // 8 · he lights the lamp: it was his mother, caring for her — warm light floods in; the silhouette becomes his grey-haired mother with a cloth
  { from: 928, to: 1048, z0: 1.02, z1: 1.07, fx: 1500, fy: 800, render: (f) => {
    const F = f + 928;
    const lit = eout(ramp(F, 940, 960));
    return (
      <g transform={hand(F)}>
        <NightRoom f={F} lamp={lit} />
        <Sleeper x={1500} y={GROUND - 40} s={0.95} />
        <Mother dark={1 - ramp(F, 970, 990)} x={1700} y={GROUND - 40} s={1.0} facing={-1} blink={blinkAt(F, 5)} mood={F > 990 ? "happy" : "neutral"} look={[0, 10]} armR={60 + Math.sin(F * 0.3) * 10} elbowR={-40}
          holdR={<rect x={-20} y={-10} width={40} height={20} rx={6} fill="#ffffff" stroke={INK} strokeWidth={4} />} />
        <Samurai x={700} y={GROUND} s={1.3} facing={1} blink={blinkAt(F, 1)} mood="surprised" look={[12, 4]} armR={lerp(100, 10, eio(ramp(F, 990, 1020)))} elbowR={-30} />
        <Glint x={2120} y={1000} t={ramp(F, 942, 960)} r={70} />
      </g>
    );
  } },
  // 9 · one second of calm… changed everything: the samurai bows to his mother; the sword lies on the floor; the room glows
  { from: 1048, to: 1162, z0: 1.02, z1: 1.08, fx: 1300, fy: 760, render: (f) => {
    const F = f + 1048;
    const bow = eio(ramp(F, 1060, 1085));
    return (
      <g transform={hand(F)}>
        <NightRoom f={F} lamp={1} />
        <Sleeper x={1500} y={GROUND - 40} s={0.95} />
        <Mother x={1700} y={GROUND - 40} s={1.0} facing={-1} blink={blinkAt(F, 5)} mood="happy" look={[-10, 4]} />
        <g transform={`translate(900 ${GROUND - 10}) rotate(90)`}><Katana rot={0} s={0.9} /></g>
        <g transform={`rotate(${bow * 20} 700 ${GROUND})`}><Samurai x={700} y={GROUND} s={1.3} facing={1} sheath={false} blink={0.3} mood="sad" look={[6, 10]} headTilt={bow * 12} armR={-5} armL={-15} /></g>
        <Glint x={1700} y={640} t={ramp(F, 1117, 1135)} r={70} />
      </g>
    );
  } },
  // 10 · how many times has anger made you lose something? Close-up: the samurai, lamp-lit, looks at us
  { from: 1162, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 1162;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.45} cx={1280} cy={700}><NightRoom f={F} lamp={1} /></Scaled>
        <Samurai x={1280} y={1720} s={2.6} facing={1} blink={blinkAt(F, 1)} mood={F > 1213 ? "calm" : "neutral"} look={[0, 0]} />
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

export const ElPescadorFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#1a1828" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/el-pescador/narration.wav")} voiceEnd={VOICE_END}
        music="music_noir" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}><Defs /></svg>
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};

// YouTube thumbnail: dark room, the samurai's sword raised over a black silhouette by the sleeping wife — "¿QUIÉN ES LA SOMBRA?"
export const ElPescadorThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: NIGHT }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <Defs />
      <g transform="translate(0 120)">
        <NightRoom f={0} />
        <Sleeper x={1450} y={GROUND - 40} s={0.95} />
        <Mother dark={1} x={1650} y={GROUND - 40} s={1.05} facing={-1} blink={1} mood="neutral" look={[0, 10]} armR={60} elbowR={-40} />
        <Samurai x={850} y={GROUND} s={1.4} facing={1} sheath={false} blink={1} mood="angry" look={[12, 4]} armR={175} elbowR={10} armL={160} elbowL={10} holdR={<Katana rot={-30} />} />
      </g>
      <text x={1280} y={230} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={190} transform="rotate(-2 1280 230)" fill="#ffcf5a" stroke={INK} strokeWidth={22} paintOrder="stroke" strokeLinejoin="round">¿QUIÉN ES LA SOMBRA?</text>
    </svg>
  </AbsoluteFill>
);
