import React from "react";
import { blinkAt, eio, eout, Figure, Glint, INK, keys, lerp, mix, pop, ramp, rnd, ShotDef, Sfx, VH, VW } from "./kit";
import { Badge, Coin, GOLD, GROUND, hand, Motes, RED, Scaled, ShortFrame, TEAL, You } from "./common";
import { CHUNKS, VOICE_END, WORDS } from "./words-sueldo-en-tres";

// "Parte tu sueldo en tres" (9:16, Spanish): the 50/30/20 budget. Your pay arrives and scatters with no plan. Cut it in
// three: half for needs (home, food, bills), thirty per cent for what you enjoy, twenty for future you (an older you waves
// thanks). It's not a law, it's a starting point: adjust the slices to your life, but give every euro a job.
// Key frames: "sueldo llega" f22–33 · "desaparece" f69 · "partirlo en tres" f134–147 · "mitad" f178 · "necesario" f208 ·
// "casa" f242 · "comida" f257 · "facturas" f278 · "treinta" f317 · "gusta" f368 · "veinte" f404 · "futuro" f452 ·
// "ley" f500 · "partida" f541 · "Ajusta" f571 · "vida" f608 · "cada euro" f645–653 · "trabajo" f667 · "¿Cómo" f699 · end f747.
export const SUELDO_FRAMES = VOICE_END + 95;

const SFX: Sfx[] = [
  [20, "sfx_coin", 0.35], [30, "sfx_coin", 0.35], [70, "sfx_whoosh", 0.3], [134, "sfx_chalk", 0.35], [147, "sfx_chalk", 0.35],
  [178, "sfx_whoosh", 0.2], [242, "sfx_hand", 0.3], [257, "sfx_hand", 0.3], [278, "sfx_hand", 0.3],
  [317, "sfx_whoosh", 0.2], [368, "sfx_giggle", 0.25], [404, "sfx_whoosh", 0.2], [452, "sfx_heart_chime", 0.3],
  [500, "sfx_page", 0.3], [541, "sfx_reveal_hit", 0.2], [590, "sfx_unfold", 0.3], [645, "sfx_coin", 0.3], [655, "sfx_coin", 0.3], [665, "sfx_coin", 0.3], [720, "sfx_heart_chime", 0.2],
];

const C50 = "#5b8fd1", C30 = "#ee8a2a", C20 = "#5fd08a";
const arc = (r: number, a0: number, a1: number) => {
  const p = (a: number) => [Math.sin((a * Math.PI) / 180) * r, -Math.cos((a * Math.PI) / 180) * r];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M 0,0 L ${x0},${y0} A ${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1},${y1} Z`;
};
// the pay pie. cuts: show 0..1 knife lines; sep: slices pulled apart; parts: shares (sum 100); colour 0..1 tints slices
const Pie: React.FC<{ x: number; y: number; r: number; parts?: number[]; sep?: number; color?: number; labels?: number; only?: number }> = ({ x, y, r, parts = [50, 30, 20], sep = 0, color = 1, labels = 1, only }) => {
  let a = 0;
  const cols = [C50, C30, C20];
  return (
    <g transform={`translate(${x} ${y})`}>
      {parts.map((p, k) => {
        const a0 = a, a1 = a + p * 3.6; a = a1;
        if (only !== undefined && only !== k) return null;
        const mid = (((a0 + a1) / 2) * Math.PI) / 180, d = sep * r * 0.25;
        const lx = Math.sin(mid) * r * 0.58, ly = -Math.cos(mid) * r * 0.58;
        return (
          <g key={k} transform={`translate(${Math.sin(mid) * d} ${-Math.cos(mid) * d})`}>
            <path d={arc(r, a0, a1)} fill={mix(GOLD, cols[k], color)} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
            {labels > 0 && <text x={lx} y={ly + r * 0.09} textAnchor="middle" fontFamily="InterLocal" fontWeight={800} fontSize={r * 0.24} fill="#ffffff" stroke={INK} strokeWidth={r * 0.03} paintOrder="stroke" opacity={labels}>{Math.round(p)}%</text>}
          </g>
        );
      })}
    </g>
  );
};
const Home: React.FC<{ f: number; warm?: number }> = ({ f, warm = 0 }) => (
  <g>
    <rect width={VW} height={VH} fill={mix("#3a4a6e", "#5a4560", warm)} />
    {warm > 0 && <circle cx={VW / 2} cy={GROUND - 300} r={1000} fill="url(#warmPool)" opacity={warm} style={{ mixBlendMode: "screen" }} />}
    <rect y={GROUND} width={VW} height={VH - GROUND} fill="#1a1d2c" />
    <line x1={0} y1={GROUND} x2={VW} y2={GROUND} stroke={INK} strokeWidth={8} />
    <Motes f={f} n={14} y={200} h={1400} seed="home" />
  </g>
);
const HouseI = () => <g><path d="M -60,0 L 0,-56 L 60,0 L 60,56 L -60,56 Z" fill="#fbfbf8" stroke={INK} strokeWidth={7} strokeLinejoin="round" /><rect x={-14} y={16} width={28} height={40} fill={C50} stroke={INK} strokeWidth={5} /></g>;
const FoodI = () => <g><path d="M -64,0 Q 0,80 64,0 Z" fill="#fbfbf8" stroke={INK} strokeWidth={7} /><circle cx={-20} cy={-12} r={20} fill={RED} stroke={INK} strokeWidth={5} /><circle cx={18} cy={-16} r={18} fill={C20} stroke={INK} strokeWidth={5} /></g>;
const BillI = () => <g><rect x={-44} y={-60} width={88} height={120} rx={6} fill="#fbfbf8" stroke={INK} strokeWidth={7} />{[-30, -8, 14].map((y) => <path key={y} d={`M -26,${y} L 26,${y}`} stroke="#9aa2b4" strokeWidth={6} />)}</g>;
const HeartI = () => <path d="M 0,50 L -56,-4 C -86,-40 -40,-80 0,-40 C 40,-80 86,-40 56,-4 Z" fill={RED} stroke={INK} strokeWidth={7} strokeLinejoin="round" />;
const NoteI = () => <g><path d="M -20,40 L -20,-50 L 44,-62 L 44,28" fill="none" stroke={INK} strokeWidth={10} /><circle cx={-34} cy={42} r={20} fill={INK} /><circle cx={30} cy={30} r={20} fill={INK} /></g>;
const Jar: React.FC<{ x: number; fill: number }> = ({ x, fill }) => (
  <g>
    <rect x={x - 130} y={GROUND - 380} width={260} height={380} rx={40} fill="#dff4ff" stroke={INK} strokeWidth={9} opacity={0.95} />
    <rect x={x - 112} y={GROUND - 20 - 340 * fill} width={224} height={340 * fill} rx={24} fill={C20} opacity={0.85} />
    <rect x={x - 100} y={GROUND - 420} width={200} height={50} rx={12} fill="#8a8f9c" stroke={INK} strokeWidth={8} />
  </g>
);

const SHOTS: ShotDef[] = [
  // 1 · your pay arrives… and vanishes with no plan: coins land in your hands, then scatter off screen
  { from: 0, to: 118, z0: 1.02, z1: 1.07, fx: 720, fy: 1200, render: (f) => {
    const scatter = ramp(f, 66, 100);
    return (
      <g transform={hand(f)}>
        <Home f={f} />
        {Array.from({ length: 10 }, (_, k) => {
          const land = ramp(f, 14 + k * 3, 30 + k * 3);
          if (land <= 0) return null;
          const a = rnd("sa" + k) * Math.PI * 2;
          const x = 720 + (rnd("sx" + k) - 0.5) * 160 + Math.cos(a) * scatter * 1200, y = lerp(200, 1250, eio(land)) + Math.sin(a) * scatter * 1200 - (k % 3) * 30;
          return <Coin key={k} x={x} y={y} spin={f * 0.3 + k} />;
        })}
        <You x={720} y={GROUND} s={1.9} facing={1} blink={blinkAt(f, 1)} mood={f > 80 ? "surprised" : "happy"} look={f > 80 ? [10, -10] : [0, -12]} armL={-120} armR={120} />
      </g>
    );
  } },
  // 2 · try cutting it in three: a gold pie; two knife cuts split it 50/30/20
  { from: 118, to: 172, z0: 1.02, z1: 1.06, fx: 720, fy: 1000, render: (f) => {
    const F = f + 118;
    return (
      <g transform={hand(F)}>
        <Home f={F} />
        <Pie x={720} y={720} r={340 * pop(F, 118, 12)} sep={eio(ramp(F, 140, 156)) * 0.4} color={ramp(F, 148, 166)} labels={ramp(F, 150, 168)} />
        <You x={720} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood="neutral" look={[0, -14]} />
      </g>
    );
  } },
  // 3 · half for what you need: home, food, bills (the 50 slice, its icons pop)
  { from: 172, to: 305, z0: 1.02, z1: 1.06, fx: 720, fy: 1000, render: (f) => {
    const F = f + 172;
    return (
      <g transform={hand(F)}>
        <Home f={F} />
        <Pie x={720} y={860} r={360} only={0} sep={0.2} />
        <Badge x={300} y={1340} t={pop(F, 240, 10)}><HouseI /></Badge>
        <Badge x={720} y={1340} t={pop(F, 255, 10)}><FoodI /></Badge>
        <Badge x={1140} y={1340} t={pop(F, 276, 10)}><BillI /></Badge>
      </g>
    );
  } },
  // 4 · thirty per cent for what you enjoy: the 30 slice; a heart and a music note; you dance a little
  { from: 305, to: 390, z0: 1.02, z1: 1.06, fx: 720, fy: 1100, render: (f) => {
    const F = f + 305;
    const dance = F > 360 ? Math.sin(F * 0.4) : 0;
    return (
      <g transform={hand(F)}>
        <Home f={F} warm={0.3} />
        <g transform="translate(-260 140)"><Pie x={720} y={760} r={360} only={1} sep={0.2} /></g>
        <Badge x={360} y={520} t={pop(F, 352, 10)}><HeartI /></Badge>
        <Badge x={1100} y={1120} t={pop(F, 362, 10)}><NoteI /></Badge>
        <You x={900} y={GROUND} s={1.7} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[0, -6]} armL={-60 + dance * 40} armR={60 - dance * 40} headTilt={dance * 8} bob={Math.abs(dance) * 16} />
      </g>
    );
  } },
  // 5 · and twenty for future you: the 20 slice pours into a jar; an older you appears and waves thank you
  { from: 390, to: 480, z0: 1.02, z1: 1.06, fx: 720, fy: 1200, render: (f) => {
    const F = f + 390;
    const older = eout(ramp(F, 440, 460));
    return (
      <g transform={hand(F)}>
        <Home f={F} warm={0.3} />
        <g transform={`translate(720 ${lerp(700, 1100, eio(ramp(F, 404, 432)))}) scale(${lerp(1, 0.6, ramp(F, 404, 432))}) translate(-720 -700)`}>
          {F < 432 && <Pie x={720} y={700} r={360} only={2} sep={0.2} />}
        </g>
        <Jar x={720} fill={eio(ramp(F, 428, 446)) * 0.7} />
        <You x={330} y={GROUND} s={1.7} facing={1} blink={blinkAt(F, 1)} mood="happy" look={[12, 0]} />
        {older > 0 && <g opacity={older}><Figure x={1120} y={GROUND} s={1.7} facing={-1} coat={TEAL} hair="tuft" glasses hairColor="#cfcfcf" blink={blinkAt(F, 4)} mood="happy" look={[10, 0]} armR={150 + Math.sin(F * 0.4) * 20} elbowR={-20} bob={-10} headTilt={4} /></g>}
        <Glint x={1120} y={GROUND - 760} t={ramp(F, 452, 470)} r={50} />
      </g>
    );
  } },
  // 6 · it's not a law, it's a starting point: the pie on a start line with a little flag
  { from: 480, to: 565, z0: 1.02, z1: 1.06, fx: 720, fy: 1100, render: (f) => {
    const F = f + 480;
    return (
      <g transform={hand(F)}>
        <Home f={F} warm={0.2} />
        <Pie x={720} y={680} r={300} color={1} labels={1} />
        <path d={`M 220,${GROUND} L 220,${GROUND - 420}`} stroke={INK} strokeWidth={12} />
        <path d={`M 220,${GROUND - 420} L 400,${GROUND - 370} L 220,${GROUND - 320} Z`} fill={C20} stroke={INK} strokeWidth={7} opacity={pop(F, 536, 10)} />
        <path d={`M 160,${GROUND - 8} L ${VW - 100},${GROUND - 8}`} stroke="#fbfbf8" strokeWidth={10} strokeDasharray="40 30" opacity={ramp(F, 530, 545)} />
        <You x={720} y={GROUND} s={1.5} facing={1} blink={blinkAt(F, 1)} mood={F > 500 && F < 520 ? "sly" : "happy"} look={[0, -12]} armR={F > 498 && F < 520 ? 150 : 10} elbowR={-10} />
      </g>
    );
  } },
  // 7 · adjust the slices to your life… but give every euro a job: slices shift, then coins fly into home, heart and jar
  { from: 565, to: 695, z0: 1.02, z1: 1.06, fx: 720, fy: 1100, render: (f) => {
    const F = f + 565;
    const m = eio(ramp(F, 580, 615));
    const parts = [lerp(50, 55, m), lerp(30, 25, m), 20];
    const targets = [[300, 1400], [720, 1400], [1140, 1400]] as const;
    return (
      <g transform={hand(F)}>
        <Home f={F} warm={0.4} />
        <Pie x={720} y={720} r={300} parts={parts} />
        <Badge x={300} y={1400} t={pop(F, 630, 10)} fill="#e8f0ff"><HouseI /></Badge>
        <Badge x={720} y={1400} t={pop(F, 636, 10)} fill="#fff0e4"><HeartI /></Badge>
        <Badge x={1140} y={1400} t={pop(F, 642, 10)} fill="#e9fbef"><g transform="scale(0.45) translate(0 220)"><rect x={-130} y={-380} width={260} height={380} rx={40} fill="#dff4ff" stroke={INK} strokeWidth={14} /><rect x={-112} y={-260} width={224} height={240} rx={24} fill={C20} /></g></Badge>
        {Array.from({ length: 9 }, (_, k) => {
          const t = ramp(F, 644 + k * 4, 660 + k * 4);
          if (t <= 0 || t >= 1) return null;
          const [tx, ty] = targets[k % 3];
          return <Coin key={k} x={lerp(720, tx, eio(t))} y={lerp(720, ty, eio(t)) - Math.sin(t * Math.PI) * 160} s={0.8} spin={F * 0.4 + k} />;
        })}
      </g>
    );
  } },
  // 8 · close-up: you hold the pie out to the viewer. How would you split yours?
  { from: 695, to: SUELDO_FRAMES, z0: 1.02, z1: 1.08, fx: 720, fy: 1100, render: (f) => {
    const F = f + 695;
    return (
      <g transform={hand(F, 4)}>
        <Scaled k={1.4} cx={720} cy={1300}><Home f={F} warm={0.8} /></Scaled>
        <rect width={VW} height={VH} fill="#05070d" opacity={0.15} />
        <You x={560} y={2350} s={3.2} facing={1} blink={blinkAt(F, 1)} mood={F < 715 ? "neutral" : "happy"} look={F < 712 ? [12, -8] : [0, 0]} armR={100} elbowR={-20} />
        <Pie x={1100} y={1300} r={200} labels={0} />
        <Glint x={1180} y={1080} t={ramp(F, 718, 738)} r={50} />
      </g>
    );
  } },
];

export const SueldoFilm: React.FC = () => (
  <ShortFrame slug="sueldo-en-tres" total={SUELDO_FRAMES} voiceEnd={VOICE_END} shots={SHOTS} sfx={SFX} bg="#3a4a6e" words={WORDS} chunks={CHUNKS} />
);
