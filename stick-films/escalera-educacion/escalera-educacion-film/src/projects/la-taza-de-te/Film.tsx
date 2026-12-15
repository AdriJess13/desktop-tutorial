import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Glint, INK, keys, lerp, ramp, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "../el-samurai/kit";
import { GROUND, hand, Inside, Monk, Outside, Petals, Samurai, Scaled } from "../el-samurai/Film";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "La taza de té" (16:9, 2D, Spanish) — episode 2 of the samurai series. The traditional Zen parable of the overflowing cup
// (Nan-in and the visitor), retold with the same samurai and monk: the proud samurai asks for something new; the monk pours tea
// and keeps pouring until it spills over the table and floor. "Like this cup, you are full of yourself. Empty it first."
// Acted out: the cup brim, the spill spreading, the samurai standing inside a giant cup filled to his chin, the cup emptied and refilled.
// Narration: Chatterbox "voz 5" (intrigue), tempo 1.06; "Enséñame algo nuevo" re-generated and spliced.
// Key frames: "orgulloso" 47 · "viejo monje" 116–150 · "luchar" 188 · "mandar" 229 · "Enséñame algo nuevo" 256–310 · "sonríe" 340 ·
// "le sirve té" 384–415 · "se llena" 434–460 · "sigue sirviendo" 487–520 · "se derrama" 537 · "Por la mesa" 571 · "Por el suelo" 606 ·
// "¡Basta, maestro!" 641–700 · "¡Ya no cabe más!" 722–760 · "Exacto" 767 · "dice el monje" 792–840 · "Como esta taza" 857–900 ·
// "lleno de ti mismo" 924–965 · "Si no la vacías" 971–1000 · "primero" 1007 · "no cabe nada nuevo" 1025–1070 · "¿Y tú… qué necesitas vaciar?" 1082–1150.
export const FILM_FRAMES = VOICE_END + 90;

const SFX: Sfx[] = [
  [22, "sfx_reveal_hit", 0.2], [188, "sfx_zip", 0.25], [229, "sfx_hand", 0.3], [340, "sfx_giggle", 0.2], [384, "sfx_flutter", 0.3],
  [434, "sfx_heart_chime", 0.2], [537, "sfx_flutter", 0.35], [571, "sfx_flutter", 0.3], [606, "sfx_flutter", 0.3], [641, "sfx_reveal_hit", 0.35],
  [767, "sfx_phone_down", 0.35], [924, "sfx_breath", 0.3], [992, "sfx_flutter", 0.35], [1043, "sfx_heart_chime", 0.3], [1139, "sfx_heart_chime", 0.25],
];
const TEA = "#c98a3a", CERAMIC = "#e9e4d6";
const TABLE_Y = GROUND - 190;

// ---------- props ----------
const Table: React.FC<{ x: number; w?: number; wet?: number }> = ({ x, w = 520, wet = 0 }) => (
  <g>
    <rect x={x - w / 2} y={TABLE_Y} width={w} height={34} rx={6} fill="#5a3422" stroke={INK} strokeWidth={7} />
    {[-1, 1].map((d) => <rect key={d} x={x + d * (w / 2 - 40) - 14} y={TABLE_Y + 34} width={28} height={GROUND - 40 - TABLE_Y - 34} fill="#3e2416" stroke={INK} strokeWidth={6} />)}
    {wet > 0.01 && <ellipse cx={x} cy={TABLE_Y + 2} rx={w * 0.5 * wet} ry={10} fill={TEA} opacity={0.85} />}
  </g>
);
// cup: level 0..1 (1 = brim), spill = drips over the rim
const Cup: React.FC<{ x: number; y: number; s?: number; level?: number; spill?: number; f?: number; rot?: number }> = ({ x, y, s = 1, level = 0, spill = 0, f = 0, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <clipPath id={`cupIn${Math.round(x)}${Math.round(y)}`}><path d="M -56,-80 L 56,-80 Q 52,0 0,0 Q -52,0 -56,-80 Z" /></clipPath>
    <path d="M -60,-84 L 60,-84 Q 56,4 0,4 Q -56,4 -60,-84 Z" fill={CERAMIC} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    {level > 0.01 && <g clipPath={`url(#cupIn${Math.round(x)}${Math.round(y)})`}><rect x={-60} y={-80 * level} width={120} height={90} fill={TEA} /><ellipse cx={0} cy={-80 * level} rx={56} ry={6} fill="#e0a860" /></g>}
    {spill > 0.01 && [-1, 1].map((d) => <path key={d} d={`M ${d * 58},-84 q ${d * 14},${30 * spill} ${d * 6},${84 * spill + Math.sin(f * 0.5 + d) * 4}`} stroke={TEA} strokeWidth={14} strokeLinecap="round" fill="none" />)}
    <path d="M -60,-84 L 60,-84" stroke={INK} strokeWidth={7} strokeLinecap="round" />
  </g>
);
// teapot in hand-local space; tip 0..1 tilts it to pour; pour draws the stream of length `len`
const Teapot: React.FC<{ tip?: number; pour?: number; len?: number; f?: number; s?: number }> = ({ tip = 0, pour = 0, len = 200, f = 0, s = 1 }) => (
  <g transform={`scale(${s}) rotate(${tip * 55})`}>
    <ellipse cx={0} cy={20} rx={78} ry={62} fill="#3e5a4a" stroke={INK} strokeWidth={7} />
    <path d="M 70,10 Q 130,0 140,-40 L 122,-44 Q 112,-12 72,-14 Z" fill="#3e5a4a" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -76,0 Q -128,20 -76,52" fill="none" stroke={INK} strokeWidth={12} />
    <ellipse cx={0} cy={-38} rx={40} ry={12} fill="#2e4a3a" stroke={INK} strokeWidth={6} /><circle cx={0} cy={-54} r={10} fill="#2e4a3a" stroke={INK} strokeWidth={5} />
    {pour > 0.01 && <g transform={`translate(132 -42) rotate(${-tip * 55})`}><path d={`M 0,0 Q 6,${len * 0.5} ${2 + Math.sin(f * 0.8) * 3},${len * pour}`} stroke={TEA} strokeWidth={12} strokeLinecap="round" fill="none" /></g>}
  </g>
);

// teapot placed in the world over a cup at cx (spout lands on the cup when tipped); the monk's hand reaches its handle
const PotOver: React.FC<{ cx: number; tip: number; pour: number; f: number; rimY?: number }> = ({ cx, tip, pour, f, rimY = TABLE_Y - 84 }) => {
  const x = cx + 110 * tip + 40 * (1 - tip), y = TABLE_Y - 330;
  const sx = x - (132 * Math.cos(tip * 0.96) + 42 * Math.sin(tip * 0.96)), sy = y + (132 * Math.sin(tip * 0.96) - 42 * Math.cos(tip * 0.96));
  return (
    <g>
      {pour > 0.01 && <path d={`M ${sx},${sy} Q ${sx - 4},${(sy + rimY) / 2} ${cx + Math.sin(f * 0.8) * 3},${lerp(sy, rimY, pour)}`} stroke={TEA} strokeWidth={12} strokeLinecap="round" fill="none" />}
      <g transform={`translate(${x} ${y}) scale(-1 1)`}><Teapot tip={tip} /></g>
    </g>
  );
};

const SHOTS: ShotDef[] = [
  // 1 · a proud samurai visits the old monk again: dusk, he strides up the path, chin high
  { from: 0, to: 150, z0: 1.0, z1: 1.08, fx: 1500, fy: 800, render: (f) => (
    <g transform={hand(f)}>
      <Outside f={f} />
      <Samurai x={lerp(300, 1250, eio(ramp(f, 0, 140)))} y={GROUND + 40} s={1.15} facing={1} walk={f < 140 ? f * 0.28 : 0} blink={blinkAt(f, 1)} mood="sly" look={[10, -10]} headTilt={-6} />
      {f > 100 && <Monk x={1850} y={GROUND} s={0.85} facing={-1} blink={blinkAt(f, 2)} mood="calm" look={[-6, 4]} />}
    </g>
  ) },
  // 2 · "I already know how to fight. How to command. Teach me something new": he grips the hilt, points, folds his arms
  { from: 150, to: 315, z0: 1.02, z1: 1.08, fx: 1280, fy: 740, render: (f) => {
    const F = f + 150;
    return (
      <g transform={hand(F)}>
        <Inside f={F} />
        <Table x={1500} />
        <Cup x={1440} y={TABLE_Y} s={0.8} />
        <Monk x={1720} y={GROUND} s={1.15} facing={-1} blink={blinkAt(F, 2)} mood="calm" look={[-8, 0]} />
        <Samurai x={900} y={GROUND} s={1.35} facing={1} blink={blinkAt(F, 1)} mood="sly" look={[10, -6]} headTilt={F > 256 ? -8 : 0}
          armR={keys(F, [[180, 10], [190, -40], [215, -40], [225, 95], [250, 95], [258, 60]])} elbowR={F > 255 ? 90 : 0}
          armL={F > 255 ? 60 : -10} elbowL={F > 255 ? 90 : 0} />
      </g>
    );
  } },
  // 3 · the monk smiles… and pours him tea: medium on the monk lifting the teapot over the cup
  { from: 315, to: 415, z0: 1.04, z1: 1.1, fx: 1380, fy: 760, render: (f) => {
    const F = f + 315;
    const lift = eout(ramp(F, 380, 395));
    return (
      <g transform={hand(F)}>
        <Scaled k={1.35} cx={1380} cy={820}>
          <Inside f={F} />
          <Table x={1380} />
          <Cup x={1300} y={TABLE_Y} s={0.9} level={ramp(F, 398, 415) * 0.3} />
          <Monk x={1640} y={GROUND} s={1.2} facing={-1} blink={blinkAt(F, 2)} mood={F > 335 ? "happy" : "calm"} look={[-10, 4]}
            armR={lerp(10, 75, lift)} elbowR={lerp(0, -10, lift)} />
          {lift > 0.5 && <PotOver cx={1300} tip={ramp(F, 392, 400)} pour={ramp(F, 396, 404)} f={F} rimY={TABLE_Y - 84 * 0.9} />}
        </Scaled>
      </g>
    );
  } },
  // 4 · the cup fills. But the monk keeps pouring: insert, the tea rises to the brim and the stream doesn't stop
  { from: 415, to: 520, z0: 1.02, z1: 1.12, fx: 1280, fy: 760, render: (f) => {
    const F = f + 415;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={2.6} cx={1300} cy={TABLE_Y - 90}>
          <Inside f={F} />
          <Table x={1300} />
          <Cup x={1300} y={TABLE_Y} s={1} level={lerp(0.3, 1, eout(ramp(F, 420, 440)))} spill={ramp(F, 490, 520) * 0.4} f={F} />
          <path d={`M 1310,${TABLE_Y - 400} Q 1316,${TABLE_Y - 250} ${1312 + Math.sin(F * 0.8) * 3},${TABLE_Y - 84}`} stroke={TEA} strokeWidth={12} strokeLinecap="round" fill="none" />
        </Scaled>
        <Glint x={1500} y={560} t={ramp(F, 436, 452)} r={60} />
      </g>
    );
  } },
  // 5 · the tea spills over. Across the table. Onto the floor: the spill spreads, drips run off the table edge, a puddle grows
  { from: 520, to: 640, z0: 1.02, z1: 1.07, fx: 1300, fy: 800, render: (f) => {
    const F = f + 520;
    const table = eout(ramp(F, 540, 600)), floor = eout(ramp(F, 600, 640));
    return (
      <g transform={hand(F)}>
        <Scaled k={1.5} cx={1300} cy={860}>
          <Inside f={F} />
          <Table x={1300} wet={table} />
          {floor > 0.01 && [-1, 1].map((d) => <path key={d} d={`M ${1300 + d * 250},${TABLE_Y + 6} L ${1300 + d * 252},${TABLE_Y + 6 + (GROUND - 40 - TABLE_Y) * floor}`} stroke={"#c98a3a"} strokeWidth={10} strokeLinecap="round" />)}
          <ellipse cx={1300} cy={GROUND - 30} rx={420 * floor} ry={22 * floor} fill="#c98a3a" opacity={0.8} />
          <Cup x={1300} y={TABLE_Y} s={1} level={1} spill={0.6 + Math.sin(F * 0.3) * 0.05} f={F} />
          <path d={`M 1310,${TABLE_Y - 400} Q 1316,${TABLE_Y - 250} ${1312 + Math.sin(F * 0.8) * 3},${TABLE_Y - 84}`} stroke="#c98a3a" strokeWidth={12} strokeLinecap="round" fill="none" />
        </Scaled>
      </g>
    );
  } },
  // 6 · "Stop, master! There's no more room!": the samurai jumps back, arms up, tea pooling round his feet
  { from: 640, to: 765, z0: 1.02, z1: 1.1, fx: 1100, fy: 700, render: (f) => {
    const F = f + 640;
    return (
      <g transform={hand(F)}>
        <Inside f={F} />
        <ellipse cx={1280} cy={GROUND - 10} rx={600} ry={30} fill="#c98a3a" opacity={0.8} />
        <Table x={1500} wet={1} />
        <Cup x={1440} y={TABLE_Y} s={0.8} level={1} spill={0.6} f={F} />
        <Monk x={1720} y={GROUND} s={1.15} facing={-1} blink={blinkAt(F, 2)} mood="calm" look={[-8, 4]} armR={75} elbowR={-10} />
        <PotOver cx={1440} tip={1} pour={1} f={F} rimY={TABLE_Y - 84 * 0.8} />
        <Samurai x={lerp(980, 900, eout(ramp(F, 641, 655)))} y={GROUND} s={1.35} facing={1} blink={blinkAt(F, 1)} mood={F > 722 ? "worried" : "surprised"} look={[12, 6]}
          armR={keys(F, [[641, 10], [650, 140], [700, 140], [722, 100], [760, 100]])} elbowR={-20} armL={keys(F, [[641, -10], [650, 120], [760, 120]])} elbowL={-20} sweat={ramp(F, 700, 730)} />
      </g>
    );
  } },
  // 7 · "Exactly," says the monk: he stops, sets the teapot down, looks straight at the samurai
  { from: 765, to: 852, z0: 1.04, z1: 1.12, fx: 1500, fy: 640, render: (f) => {
    const F = f + 765;
    const down = eout(ramp(F, 770, 790));
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.5} cx={1500} cy={760}>
          <Inside f={F} />
          <Table x={1500} wet={1} />
          <Cup x={1400} y={TABLE_Y} s={0.8} level={1} spill={0.5} f={F} />
          {down > 0.95 ? <g transform={`translate(1600 ${TABLE_Y - 66}) scale(-0.8 0.8)`}><Teapot /></g> : <PotOver cx={1400} tip={1 - down} pour={0} f={F} />}
          <Monk x={1720} y={GROUND} s={1.15} facing={-1} blink={blinkAt(F, 2)} mood="calm" look={[-12, -2]} armR={lerp(75, 30, down)} elbowR={-40} />
        </Scaled>
      </g>
    );
  } },
  // 8 · "Like this cup… you are full of yourself": the samurai stands inside a giant cup filled up to his chin, spilling over
  { from: 852, to: 968, z0: 1.02, z1: 1.08, fx: 1280, fy: 720, render: (f) => {
    const F = f + 852;
    const fill = eout(ramp(F, 905, 950));
    const cupK = eout(ramp(F, 855, 875));
    return (
      <g transform={hand(F)}>
        <Inside f={F} />
        <g transform={`translate(1280 ${GROUND}) scale(${cupK})`}>
          <path d="M -380,-560 L 380,-560 Q 360,20 0,20 Q -360,20 -380,-560 Z" fill="#e9e4d6" opacity={0.25} stroke={INK} strokeWidth={10} />
        </g>
        <Samurai x={1280} y={GROUND} s={1.3} facing={1} blink={blinkAt(F, 1)} mood={fill > 0.6 ? "worried" : "neutral"} look={[0, fill * 8]} armR={-5} armL={-15} />
        <g transform={`translate(1280 ${GROUND}) scale(${cupK})`}>
          <clipPath id="bigCup"><path d="M -372,-552 L 372,-552 Q 352,14 0,14 Q -352,14 -372,-552 Z" /></clipPath>
          <g clipPath="url(#bigCup)"><rect x={-400} y={-560 * fill} width={800} height={600} fill="#c98a3a" opacity={0.7} /><ellipse cx={0} cy={-560 * fill} rx={380} ry={16} fill="#e0a860" opacity={0.8} /></g>
          <path d="M -380,-560 L 380,-560" stroke={INK} strokeWidth={10} strokeLinecap="round" />
          {fill > 0.95 && [-1, 1].map((d) => <path key={d} d={`M ${d * 378},-560 q ${d * 30},80 ${d * 14},${200 + Math.sin(F * 0.4) * 8}`} stroke="#c98a3a" strokeWidth={22} strokeLinecap="round" fill="none" />)}
        </g>
      </g>
    );
  } },
  // 9 · "If you don't empty it first, nothing new fits": the monk tips the cup out, pours fresh tea, and hands it over; the samurai takes it with a bow
  { from: 968, to: 1078, z0: 1.02, z1: 1.08, fx: 1300, fy: 760, render: (f) => {
    const F = f + 968;
    const tipOut = eio(ramp(F, 975, 995)) * (1 - eio(ramp(F, 1005, 1015)));
    const give = eout(ramp(F, 1030, 1048));
    return (
      <g transform={hand(F)}>
        <Inside f={F} heaven={ramp(F, 1040, 1075) * 0.35} />
        <Table x={1500} wet={1} />
        <Monk x={1720} y={GROUND} s={1.15} facing={-1} blink={blinkAt(F, 2)} mood="calm" look={[-8, 4]} armR={lerp(40, 95, Math.max(tipOut, give))} elbowR={-10}
          holdR={F < 1030 ? <g transform={`translate(0 -10) rotate(${tipOut * 120})`}><Cup x={0} y={0} s={0.7} level={lerp(1, 0, ramp(F, 980, 1000))} /></g> : undefined} />
        {tipOut > 0.5 && <path d={`M ${1540},${TABLE_Y - 230} Q 1520,${TABLE_Y - 120} 1515,${TABLE_Y}`} stroke="#c98a3a" strokeWidth={14} strokeLinecap="round" fill="none" opacity={1 - ramp(F, 1000, 1005)} />}
        <g transform={`rotate(${eout(ramp(F, 1048, 1062)) * 12} 950 ${GROUND})`}>
          <Samurai x={950} y={GROUND} s={1.35} facing={1} blink={blinkAt(F, 1)} mood="calm" look={[10, 6]} armR={lerp(10, 70, give)} elbowR={-50}
            holdR={F >= 1030 ? <g transform="translate(10 -10)"><Cup x={0} y={0} s={0.7} level={0.6} /></g> : undefined} />
        </g>
      </g>
    );
  } },
  // 10 · and you… what do you need to empty? Close-up: the samurai looks into his small cup, then up at us
  { from: 1078, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 1078;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.45} cx={1280} cy={700}><Inside f={F} heaven={0.3} /></Scaled>
        <Petals f={F} n={10} />
        <Samurai x={1280} y={1720} s={2.6} facing={1} blink={blinkAt(F, 1)} mood={F > 1117 ? "calm" : "neutral"} look={[0, F < 1117 ? 14 : 0]} armR={70} elbowR={-60}
          holdR={<g transform="translate(10 -10)"><Cup x={0} y={0} s={0.8} level={0.5} /></g>} />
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

export const LaTazaDeTeFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#2a2028" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/la-taza-de-te/narration.wav")} voiceEnd={VOICE_END}
        music="music_noir" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}><Defs /></svg>
      <Shots f={f} shots={SHOTS} />
      <svg width={VW} height={VH} style={{ position: "absolute", inset: 0 }}><rect width={VW} height={VH} fill="url(#vig)" /></svg>
      <Captions f={f} words={WORDS} chunks={CHUNKS} />
      <AbsoluteFill style={{ backgroundColor: "#000", opacity: fade }} />
    </AbsoluteFill>
  );
};

// YouTube thumbnail: tea overflowing everywhere, the samurai startled, the calm monk still pouring — "¿POR QUÉ NO PARA?"
export const LaTazaDeTeThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#3a2c26" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <Defs />
      <g transform="translate(-60 120) scale(1.1)">
        <Inside f={0} />
        <ellipse cx={1400} cy={GROUND - 10} rx={600} ry={30} fill="#c98a3a" opacity={0.8} />
        <Table x={1500} wet={1} />
        <Cup x={1440} y={TABLE_Y} s={1.1} level={1} spill={0.8} f={0} />
        <Monk x={1720} y={GROUND} s={1.15} facing={-1} blink={0.3} mood="calm" look={[-8, 4]} armR={75} elbowR={-10} />
        <PotOver cx={1440} tip={1} pour={1} f={0} rimY={TABLE_Y - 84 * 1.1} />
        <Samurai x={950} y={GROUND} s={1.35} facing={1} blink={1} mood="surprised" look={[12, 6]} armR={140} elbowR={-20} armL={120} elbowL={-20} sweat={1} />
      </g>
      <text x={1280} y={230} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={190} transform="rotate(-2 1280 230)" fill="#ffcf5a" stroke={INK} strokeWidth={22} paintOrder="stroke" strokeLinejoin="round">¿POR QUÉ NO PARA?</text>
    </svg>
  </AbsoluteFill>
);
