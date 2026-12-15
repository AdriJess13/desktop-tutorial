import React from "react";
import { AbsoluteFill, staticFile, useCurrentFrame } from "remotion";
import { Captions, eio, eout, Figure, FigureProps, Glint, INK, keys, lerp, mix, ramp, ShotDef, Shots, Sfx, Soundtrack, VH, VW, blinkAt } from "./kit";
import { CHUNKS, VOICE_END, WORDS } from "./words";

// "El samurái" (16:9, 2D, Spanish): the traditional Zen parable of heaven and hell (attributed to Hakuin), retold.
// A feared samurai asks an old monk what heaven and hell are. The monk laughs and insults him; the samurai draws his sword and
// raises it over the monk's head. The monk, calm: "that is hell". The samurai stops, sheathes the sword and bows, ashamed:
// "and that is heaven". Ends on a question to the viewer. Acted out with light: warm gold = heaven, red = hell; petals always drifting.
// Narration: Chatterbox "voz 5" (intrigue settings), tempo 1.06; line 4 re-generated and spliced.
// Key frames: "samurái" 28 · "viejo monje" 95–125 · "Maestro" 130 · "cielo" 211 · "infierno" 233 · "lo mira" 278 · "se ríe" 330–380 ·
// "¿Tú, un guerrero tan torpe?" 390–450 · "Nunca lo entenderías" 456–505 · "se enfurece" 565–610 · "Desenvaina" 634 · "espada" 664 ·
// "La alza" 693–707 · "cabeza del monje" 722–770 · "tranquilo" 797 · "susurra" 817 · "Eso… es el infierno" 847–925 · "se detiene" 949–980 ·
// "Guarda la espada" 984–1020 · "Se inclina" 1027–1070 · "avergonzado" 1076 · "Y eso… es el cielo" 1142–1215 · "¿Cuántas veces…?" 1226–1315.
export const FILM_FRAMES = VOICE_END + 90;

const SFX: Sfx[] = [
  [28, "sfx_reveal_hit", 0.25], [211, "sfx_heart_chime", 0.25], [233, "sfx_breath", 0.25], [330, "sfx_giggle", 0.4], [456, "sfx_whoosh", 0.15],
  [565, "sfx_breath", 0.4], [634, "sfx_zip", 0.45], [664, "sfx_reveal_hit", 0.35], [693, "sfx_whoosh", 0.35], [847, "sfx_breath", 0.3],
  [899, "sfx_reveal_hit", 0.35], [984, "sfx_zip", 0.35], [1001, "sfx_hand", 0.35], [1196, "sfx_heart_chime", 0.35],
];

export const RED = "#b3262e", ROBE = "#d98a2a", GOLD = "#ffcf5a", HELL = "#ff3a2a";
export const GROUND = 1180;

export const hand = (F: number, a = 6) =>
  `translate(${Math.sin(F * 0.051) * a + Math.sin(F * 0.131 + 1) * a * 0.4} ${Math.cos(F * 0.043) * a * 0.6 + Math.sin(F * 0.097) * a * 0.3})`;
const shake = (F: number, at: number, a = 14, d = 10) => { const t = ramp(F, at, at + d); return t > 0 && t < 1 ? `translate(${Math.sin(F * 3.1) * a * (1 - t)} ${Math.cos(F * 2.7) * a * (1 - t)})` : ""; };
export const Scaled: React.FC<{ k: number; cx: number; cy: number; children: React.ReactNode }> = ({ k, cx, cy, children }) => (
  <g transform={`translate(${VW / 2} ${VH / 2}) scale(${k}) translate(${-cx} ${-cy})`}>{children}</g>
);

// ---------- cast ----------
// samurai: dark red kimono top, black topknot (bun), a sheathed katana at the hip
export const Samurai: React.FC<Omit<FigureProps, "coat"> & { sheath?: boolean }> = ({ sheath = true, ...p }) => (
  <g>
    {sheath && <g transform={`translate(${p.x} ${p.y}) scale(${(p.s ?? 1) * (p.facing ?? 1)} ${p.s ?? 1})`}><Saya /></g>}
    <Figure {...p} coat={RED} hair="bun" hairColor="#16161d" />
  </g>
);
// old monk: bald, saffron robe
export const Monk: React.FC<Omit<FigureProps, "coat">> = (p) => <Figure {...p} coat={ROBE} hair="none" />;

// ---------- props ----------
// sheath at the hip (figure-local space)
export const Saya: React.FC = () => (
  <g>
    <path d="M 70,-160 L -170,-92" stroke={INK} strokeWidth={22} strokeLinecap="round" />
    <path d="M 70,-160 L -170,-92" stroke="#2a1a1a" strokeWidth={12} strokeLinecap="round" />
    <path d="M 70,-160 L 150,-183" stroke={INK} strokeWidth={18} strokeLinecap="round" />
    <path d="M 70,-160 L 150,-183" stroke="#e8e0cc" strokeWidth={8} strokeLinecap="round" strokeDasharray="10 8" />
    <ellipse cx={70} cy={-160} rx={8} ry={20} fill="#c9a24a" stroke={INK} strokeWidth={4} transform="rotate(-16 70 -160)" />
  </g>
);
// katana in hand-local space; rot = blade direction in degrees (0 = straight up); out = how much blade shows (0..1)
export const Katana: React.FC<{ rot: number; out?: number; s?: number; glint?: number }> = ({ rot, out = 1, s = 1, glint = 0 }) => (
  <g transform={`rotate(${rot}) scale(${s})`}>
    <path d="M 0,40 L 0,-46" stroke={INK} strokeWidth={22} strokeLinecap="round" />
    <path d="M 0,36 L 0,-42" stroke="#e8e0cc" strokeWidth={10} strokeDasharray="8 7" />
    <ellipse cx={0} cy={-50} rx={26} ry={8} fill="#c9a24a" stroke={INK} strokeWidth={5} />
    {out > 0.01 && <path d={`M -7,-56 L ${-7 + 30 * out},${-56 - 470 * out} L ${4 + 30 * out},${-56 - 470 * out + 26} L 7,-56 Z`} fill="#e6edf2" stroke={INK} strokeWidth={5} strokeLinejoin="round" />}
    {glint > 0.01 && <g transform={`translate(${20 * out} ${-56 - 300 * out})`}><Glint x={0} y={0} t={glint} r={60} /></g>}
  </g>
);
// cherry petals drifting through the frame
export const Petals: React.FC<{ f: number; n?: number; c?: string }> = ({ f, n = 26, c = "#f6b8c8" }) => (
  <g>{Array.from({ length: n }, (_, i) => {
    const sp = 1.2 + (i % 5) * 0.35, x = ((i * 397 + f * sp * 3) % (VW + 200)) - 100, y = ((i * 211 + f * sp * 1.6) % (VH + 100)) - 50 + Math.sin(f * 0.05 + i) * 30;
    return <ellipse key={i} cx={x} cy={y} rx={11} ry={6} fill={c} stroke={INK} strokeWidth={2} transform={`rotate(${(f * 3 + i * 40) % 360} ${x} ${y})`} opacity={0.85} />;
  })}</g>
);
// mountains at dusk + the temple on a hill
export const Outside: React.FC<{ f: number; tint?: number }> = ({ f, tint = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill="url(#dusk)" />
    <circle cx={1900} cy={430} r={130} fill="#ffd9a0" opacity={0.85} />
    <path d="M 0,820 L 380,460 L 700,760 L 1100,380 L 1500,780 L 1900,520 L 2300,800 L 2560,600 L 2560,1440 L 0,1440 Z" fill="#4a3a5a" opacity={0.85} />
    <path d="M 0,980 L 500,720 L 900,940 L 1400,700 L 2000,960 L 2560,780 L 2560,1440 L 0,1440 Z" fill="#2e2438" />
    <Temple x={1850} y={GROUND} s={1} />
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1e1822" /><line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <path d={`M 0,${GROUND + 70} Q 900,${GROUND + 20} 1700,${GROUND + 8}`} stroke="#3a3040" strokeWidth={40} fill="none" />
    {tint > 0 && <rect width={VW} height={VH} fill={HELL} opacity={tint * 0.25} style={{ mixBlendMode: "multiply" }} />}
    <Petals f={f} />
  </g>
);
export const Temple: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-340} y={-30} width={680} height={30} fill="#3a2a22" stroke={INK} strokeWidth={6} />
    <rect x={-280} y={-330} width={560} height={300} fill="#6a3a2a" stroke={INK} strokeWidth={7} />
    {[-200, -70, 70, 200].map((px) => <rect key={px} x={px - 50} y={-300} width={100} height={250} fill="#efe2c0" stroke={INK} strokeWidth={5} />)}
    {[-200, -70, 70, 200].map((px) => <path key={px} d={`M ${px},-300 L ${px},-50 M ${px - 50},-215 L ${px + 50},-215 M ${px - 50},-130 L ${px + 50},-130`} stroke="#8a6a4a" strokeWidth={4} />)}
    <path d="M -420,-320 Q -300,-360 -200,-430 L 200,-430 Q 300,-360 420,-320 Q 300,-336 0,-338 Q -300,-336 -420,-320 Z" fill="#2a2228" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -300,-440 Q -200,-470 -120,-530 L 120,-530 Q 200,-470 300,-440 Q 200,-452 0,-454 Q -200,-452 -300,-440 Z" fill="#2a2228" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <rect x={-160} y={-455} width={320} height={40} fill="#6a3a2a" stroke={INK} strokeWidth={6} />
  </g>
);
// temple interior: wooden floor, shoji screens, a hanging lantern
export const Inside: React.FC<{ f: number; hell?: number; heaven?: number; lamp?: number }> = ({ f, hell = 0, heaven = 0, lamp = 1 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#3a2c26", "#2a0c0c", hell)} />
    {Array.from({ length: 6 }, (_, k) => (
      <g key={k}>
        <rect x={60 + k * 420} y={160} width={380} height={GROUND - 200} fill={mix(mix("#d9c9a0", "#ff9a6a", hell), "#fff1c4", heaven)} stroke={INK} strokeWidth={8} opacity={0.9} />
        {[1, 2].map((c) => <line key={c} x1={60 + k * 420 + c * 127} y1={160} x2={60 + k * 420 + c * 127} y2={GROUND - 40} stroke="#6a4a32" strokeWidth={5} />)}
        {[1, 2, 3, 4].map((r) => <line key={r} x1={60 + k * 420} y1={160 + r * 190} x2={440 + k * 420} y2={160 + r * 190} stroke="#6a4a32" strokeWidth={5} />)}
      </g>
    ))}
    <rect y={GROUND - 40} width={VW} height={VH - GROUND + 40} fill={mix("#5a3a26", "#3a1410", hell)} /><line x1={0} y1={GROUND - 40} x2={VW} y2={GROUND - 40} stroke={INK} strokeWidth={8} />
    {Array.from({ length: 12 }, (_, k) => <line key={k} x1={k * 240} y1={GROUND - 40} x2={k * 240 - 120} y2={VH} stroke="#4a2e1e" strokeWidth={5} />)}
    <g transform={`translate(1280 0) rotate(${Math.sin(f * 0.05) * 2} 0 0)`}>
      <line x1={0} y1={0} x2={0} y2={150} stroke={INK} strokeWidth={5} />
      <ellipse cx={0} cy={210} rx={56} ry={70} fill={mix("#ffcf7a", "#ff5a3a", hell)} stroke={INK} strokeWidth={6} opacity={0.6 + 0.4 * lamp} />
    </g>
    <circle cx={1280} cy={500} r={1100} fill="url(#lampPool)" opacity={0.6 * lamp} style={{ mixBlendMode: "screen" }} />
    {hell > 0 && <rect width={VW} height={VH} fill={HELL} opacity={hell * 0.3} style={{ mixBlendMode: "multiply" }} />}
    {heaven > 0 && <circle cx={1280} cy={500} r={1300} fill="url(#heavenPool)" opacity={heaven} style={{ mixBlendMode: "screen" }} />}
    {Array.from({ length: 16 }, (_, i) => {
      const x = (i * 173 + f * (0.6 + (i % 3) * 0.3)) % VW, y = 200 + ((i * 97 + f * 0.4) % 900);
      return <circle key={i} cx={x} cy={y} r={3} fill={hell > 0.3 ? "#ff8a5a" : "#fff1c4"} opacity={0.5} />;
    })}
  </g>
);
// thought orbs for "cielo" (gold cloud) and "infierno" (red ember), acted out above the samurai's head
export const Cloud: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => k < 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M -90,20 a 40,40 0 0 1 20,-70 a 55,55 0 0 1 100,-10 a 40,40 0 0 1 60,70 Z" fill="#fff6d8" stroke={INK} strokeWidth={6} />
    <circle cx={0} cy={-10} r={120} fill="url(#heavenPool)" opacity={0.7} />
  </g>
);
export const Ember: React.FC<{ x: number; y: number; k: number; f: number }> = ({ x, y, k, f }) => k < 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d={`M 0,40 Q -50,0 -20,-40 Q -10,-10 0,-70 Q 10,-20 30,-40 Q 55,${-4 + Math.sin(f * 0.6) * 6} 0,40 Z`} fill="#ff5a2a" stroke={INK} strokeWidth={6} />
    <path d="M 0,30 Q -18,6 -6,-16 Q 4,-2 10,-20 Q 22,10 0,30 Z" fill="#ffcf5a" />
  </g>
);

const SHOTS: ShotDef[] = [
  // 1 · a samurai, feared by all, visits an old monk: dusk, mountains, petals; he walks the path toward the temple
  { from: 0, to: 125, z0: 1.0, z1: 1.08, fx: 1500, fy: 800, render: (f) => (
    <g transform={hand(f)}>
      <Outside f={f} />
      <Samurai x={lerp(300, 1150, eio(ramp(f, 0, 120)))} y={GROUND + 40} s={1.15} facing={1} walk={f * 0.28} blink={blinkAt(f, 1)} mood="angry" look={[10, 0]} />
      {f > 85 && <Monk x={1850} y={GROUND} s={0.85} facing={-1} blink={blinkAt(f, 2)} mood="calm" look={[-6, 4]} />}
    </g>
  ) },
  // 2 · "Master… teach me what heaven and hell are": inside, the samurai before the monk; a gold cloud on "heaven", an ember on "hell"
  { from: 125, to: 260, z0: 1.02, z1: 1.08, fx: 1280, fy: 760, render: (f) => {
    const F = f + 125;
    return (
      <g transform={hand(F)}>
        <Inside f={F} heaven={ramp(F, 211, 222) * (1 - ramp(F, 228, 236)) * 0.6} hell={ramp(F, 233, 245) * 0.4} />
        <Samurai x={900} y={GROUND} s={1.35} facing={1} headTilt={8} blink={blinkAt(F, 1)} mood="neutral" look={[10, -4]} armR={-10} armL={-30} />
        <Monk x={1700} y={GROUND} s={1.15} facing={-1} blink={blinkAt(F, 2)} mood="calm" look={[-8, 0]} />
        <Cloud x={1050} y={380} k={eout(ramp(F, 205, 218))} />
        <Ember x={1450} y={380} k={eout(ramp(F, 228, 240))} f={F} />
      </g>
    );
  } },
  // 3 · the monk looks at him… and laughs: close on the monk, he studies him, then shakes with laughter
  { from: 260, to: 386, z0: 1.02, z1: 1.1, fx: 1280, fy: 640, render: (f) => {
    const F = f + 260;
    const laugh = F > 325 ? Math.sin(F * 0.9) * 8 * (1 - ramp(F, 370, 386)) : 0;
    return (
      <g transform={hand(F)}>
        <Scaled k={1.4} cx={1280} cy={700}><Inside f={F} /></Scaled>
        <Monk x={1280} y={1700} s={2.5} facing={-1} blink={F > 325 ? 0.3 : blinkAt(F, 2)} mood={F > 325 ? "happy" : "neutral"} look={[F < 325 ? -10 : 0, -4]} bob={laugh} headTilt={laugh * 0.6} armR={F > 330 ? 100 : 10} elbowR={F > 330 ? 80 : 0} />
      </g>
    );
  } },
  // 4 · "You, such a clumsy warrior? You'd never understand": over the samurai's shoulder, the monk points at him; the samurai stiffens
  { from: 386, to: 510, z0: 1.02, z1: 1.07, fx: 1400, fy: 700, render: (f) => {
    const F = f + 386;
    return (
      <g transform={hand(F)}>
        <Inside f={F} />
        <Monk x={1750} y={GROUND} s={1.3} facing={-1} blink={blinkAt(F, 2)} mood="sly" look={[-10, 0]} armR={keys(F, [[390, 10], [400, 90], [450, 90], [460, 30]])} elbowR={-10} />
        <Samurai x={850} y={GROUND + 260} s={2.1} facing={1} blink={blinkAt(F, 1)} mood={F > 456 ? "angry" : "surprised"} look={[14, -6]} />
      </g>
    );
  } },
  // 5 · the samurai flies into a rage: close-up, red rises, he trembles, his fists clench
  { from: 510, to: 628, z0: 1.04, z1: 1.14, fx: 1280, fy: 620, render: (f) => {
    const F = f + 510;
    const rage = eout(ramp(F, 560, 600));
    const tr = rage * Math.sin(F * 2.3) * 5;
    return (
      <g transform={`${hand(F)} translate(${tr} 0)`}>
        <Scaled k={1.4} cx={1280} cy={700}><Inside f={F} hell={rage * 0.8} /></Scaled>
        <Samurai x={1280} y={1720} s={2.6} facing={1} blink={blinkAt(F, 1)} mood="angry" look={[0, 0]} armL={-20} armR={20} />
        {rage > 0.05 && [-1, 1].map((d) => <path key={d} d={`M ${1280 + d * 190},${560 - rage * 40} q ${d * 30},-40 0,-80 q ${-d * 30},-40 0,-80`} stroke={INK} strokeWidth={8} fill="none" opacity={rage} strokeLinecap="round" />)}
      </g>
    );
  } },
  // 6 · he draws his sword: insert on the hilt, the blade slides out of the sheath with a flash
  { from: 628, to: 690, z0: 1.02, z1: 1.1, fx: 1280, fy: 720, render: (f) => {
    const F = f + 628;
    const out = eout(ramp(F, 634, 660));
    return (
      <g transform={`${hand(F)} ${shake(F, 664)}`}>
        <rect width={VW} height={VH} fill="#2a0c0c" />
        <circle cx={1280} cy={720} r={900} fill="url(#lampPool)" opacity={0.5} />
        <g transform="translate(1600 680) rotate(-28)">
          <g transform={`translate(${-80 - out * 760} 0) rotate(90)`}><Katana rot={0} out={1} s={2} glint={ramp(F, 662, 680)} /></g>
          <path d="M -60,0 L 760,0" stroke={INK} strokeWidth={70} strokeLinecap="round" /><path d="M -60,0 L 760,0" stroke="#2a1a1a" strokeWidth={50} strokeLinecap="round" />
          <circle cx={-80 - out * 760} cy={0} r={40} fill="#fbfbf8" stroke={INK} strokeWidth={8} />
          <path d={`M ${-80 - out * 760},0 L ${-80 - out * 760 - 400},400`} stroke={INK} strokeWidth={14} strokeLinecap="round" />
        </g>
      </g>
    );
  } },
  // 7 · he raises it over the monk's head: wide, red light, the blade high above the calm monk
  { from: 690, to: 770, z0: 1.0, z1: 1.08, fx: 1280, fy: 700, render: (f) => {
    const F = f + 690;
    const up = eout(ramp(F, 693, 712));
    return (
      <g transform={hand(F)}>
        <Inside f={F} hell={0.9} lamp={0.6} />
        <Monk x={1560} y={GROUND} s={1.2} facing={-1} blink={0.25} mood="calm" look={[0, 6]} />
        <Samurai x={1050} y={GROUND} s={1.3} facing={1} sheath blink={blinkAt(F, 1)} mood="angry" look={[10, -4]} armR={lerp(30, 175, up)} elbowR={lerp(0, 10, up)} armL={lerp(-10, 160, up)} elbowL={10}
          holdR={<Katana rot={lerp(60, -30, up)} />} />
      </g>
    );
  } },
  // 8 · and the monk, calm, whispers: "that… is hell": close on the monk's quiet face under the blade, then the samurai frozen in red
  { from: 770, to: 925, z0: 1.02, z1: 1.1, fx: 1280, fy: 640, render: (f) => {
    const F = f + 770;
    return F < 845 ? (
      <g transform={hand(F, 4)}>
        <Scaled k={1.4} cx={1280} cy={700}><Inside f={F} hell={0.9} lamp={0.5} /></Scaled>
        <Monk x={1280} y={1720} s={2.6} facing={-1} blink={blinkAt(F, 3) * 0.3} mood="calm" look={[0, 0]} />
        <g transform="translate(900 -60)"><Katana rot={155} out={1} s={1.6} /></g>
      </g>
    ) : (
      <g transform={hand(F, 3)}>
        <Scaled k={1.45} cx={1280} cy={700}><Inside f={F} hell={1} lamp={0.4} /></Scaled>
        <Samurai x={1280} y={1720} s={2.6} facing={1} sheath={false} blink={1} mood={F > 899 ? "surprised" : "angry"} look={[0, 4]} armR={175} elbowR={10} armL={160} elbowL={10} holdR={<Katana rot={-30} s={1} />} />
      </g>
    );
  } },
  // 9 · the samurai stops. He sheathes the sword: the red drains away, blade lowers and slides home
  { from: 925, to: 1022, z0: 1.02, z1: 1.07, fx: 1280, fy: 720, render: (f) => {
    const F = f + 925;
    const down = eio(ramp(F, 955, 984));
    const home = eout(ramp(F, 984, 1004));
    return (
      <g transform={hand(F)}>
        <Inside f={F} hell={1 - ramp(F, 950, 1010)} lamp={0.4 + 0.6 * ramp(F, 950, 1010)} />
        <Monk x={1560} y={GROUND} s={1.2} facing={-1} blink={blinkAt(F, 2)} mood="calm" look={[-6, 0]} />
        <Samurai x={1050} y={GROUND} s={1.3} facing={1} blink={blinkAt(F, 1)} mood={F > 960 ? "worried" : "surprised"} look={[10, 4]}
          armR={lerp(175, 20, down)} elbowR={lerp(10, -40, down)} armL={lerp(160, -10, down)} elbowL={0}
          holdR={home < 0.98 ? <Katana rot={lerp(-30, 150, down)} out={1 - home} /> : undefined} />
      </g>
    );
  } },
  // 10 · he bows, ashamed: the samurai bends low before the monk; warm light returns
  { from: 1022, to: 1140, z0: 1.02, z1: 1.08, fx: 1300, fy: 760, render: (f) => {
    const F = f + 1022;
    const bow = eio(ramp(F, 1027, 1050));
    return (
      <g transform={hand(F)}>
        <Inside f={F} heaven={ramp(F, 1060, 1130) * 0.3} />
        <Monk x={1600} y={GROUND} s={1.2} facing={-1} blink={blinkAt(F, 2)} mood="calm" look={[-8, 6]} />
        <g transform={`rotate(${bow * 20} 1050 ${GROUND})`}>
          <Samurai x={1050} y={GROUND} s={1.3} facing={1} blink={F > 1076 ? 0.2 : blinkAt(F, 1)} mood="sad" look={[6, 10]} armR={-5} armL={-15} headTilt={15} />
        </g>
      </g>
    );
  } },
  // 11 · "and that… is heaven": the monk smiles, gold light fills the hall, petals drift in through the open screens
  { from: 1140, to: 1222, z0: 1.02, z1: 1.1, fx: 1400, fy: 640, render: (f) => {
    const F = f + 1140;
    return (
      <g transform={hand(F)}>
        <Inside f={F} heaven={0.3 + ramp(F, 1190, 1215) * 0.7} />
        <Petals f={F} n={14} />
        <g transform={`rotate(20 1050 ${GROUND})`}><Samurai x={1050} y={GROUND} s={1.3} facing={1} blink={0.2} mood="sad" look={[6, 10]} armR={-5} armL={-15} headTilt={15} /></g>
        <Monk x={1600} y={GROUND} s={1.2} facing={-1} blink={blinkAt(F, 2)} mood={F > 1190 ? "happy" : "calm"} look={[-8, 6]} armR={F > 1196 ? 60 : 10} elbowR={-20} />
        <Glint x={1600} y={640} t={ramp(F, 1196, 1214)} r={80} />
      </g>
    );
  } },
  // 12 · how many times do you let anger decide for you? Close-up: the samurai looks up at us, calm, petals drifting
  { from: 1222, to: FILM_FRAMES, z0: 1.02, z1: 1.08, fx: 1280, fy: 640, render: (f) => {
    const F = f + 1222;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.5} cx={1280} cy={700}><Outside f={F} /></Scaled>
        <Samurai x={1280} y={1720} s={2.6} facing={1} blink={blinkAt(F, 1)} mood={F > 1288 ? "calm" : "neutral"} look={[0, 0]} />
        <Petals f={F + 40} n={18} />
      </g>
    );
  } },
];

export const ElSamuraiFilm: React.FC = () => {
  const f = useCurrentFrame();
  const fade = Math.max(1 - ramp(f, 0, 9), ramp(f, FILM_FRAMES - 18, FILM_FRAMES - 1));
  return (
    <AbsoluteFill style={{ backgroundColor: "#2a2028" }}>
      <Soundtrack total={FILM_FRAMES} voice={staticFile("projects/el-samurai/narration.wav")} voiceEnd={VOICE_END}
        music="music_noir" musicLen={FILM_FRAMES} amb="amb_room_tone" ambVol={0.5} sfx={SFX} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a2a4a" /><stop offset="0.6" stopColor="#c46a5a" /><stop offset="1" stopColor="#ffb07a" /></linearGradient>
          <radialGradient id="lampPool"><stop offset="0" stopColor="#ffcf7a" stopOpacity="0.35" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient>
          <radialGradient id="heavenPool"><stop offset="0" stopColor={GOLD} stopOpacity="0.6" /><stop offset="1" stopColor={GOLD} stopOpacity="0" /></radialGradient>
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

// YouTube thumbnail: the samurai with the sword raised over the calm monk, red light — "EL CIELO Y EL INFIERNO"
export const ElSamuraiThumb: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: "#2a0c0c" }}>
    <svg width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}>
      <defs>
        <radialGradient id="lampPool"><stop offset="0" stopColor="#ffcf7a" stopOpacity="0.35" /><stop offset="1" stopColor="#ffcf7a" stopOpacity="0" /></radialGradient>
        <radialGradient id="heavenPool"><stop offset="0" stopColor={GOLD} stopOpacity="0.6" /><stop offset="1" stopColor={GOLD} stopOpacity="0" /></radialGradient>
      </defs>
      <g transform="translate(0 120)"><Inside f={0} hell={0.9} lamp={0.6} /></g>
      <Monk x={1560} y={1340} s={1.5} facing={-1} blink={0.25} mood="calm" look={[0, 6]} />
      <Samurai x={950} y={1340} s={1.6} facing={1} blink={1} mood="angry" look={[10, -4]} armR={175} elbowR={10} armL={160} elbowL={10} holdR={<Katana rot={-30} />} />
      <text x={1280} y={250} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={180} transform="rotate(-2 1280 250)" fill={GOLD} stroke={INK} strokeWidth={22} paintOrder="stroke" strokeLinejoin="round">¿CIELO O INFIERNO?</text>
    </svg>
  </AbsoluteFill>
);
